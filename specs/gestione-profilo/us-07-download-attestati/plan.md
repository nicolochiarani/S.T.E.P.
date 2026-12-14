# Piano – US-07 Download attestati di tirocinio

## 1. Obiettivo e architettura della soluzione

### Obiettivo
Consentire allo studente autenticato di scaricare dalla propria area personale un documento ufficiale in formato PDF attestante lo storico completo di tutti i tirocini curriculari svolti e conclusi con successo (`status === 'completed'` e `certificateUnlocked === true`), contenente i dati anagrafici, l'istituto di provenienza, i dettagli delle esperienze formative, la scheda di valutazione aziendale a 6 categorie e i feedback formali ricevuti (`RF-06`, `UC-05`, `AC-US07-01`).
In assenza di percorsi completati, il download deve essere inibito a livello sia UI sia API (`AC-US07-02`).

### Architettura Backend
- **Generatore PDF dedicato (`src/utils/certificatePdfGenerator.js`)**: modulo di utilità che riceve i dati aggregati (studente, scuola, lista candidature completate con tirocinio e azienda) e il parametro lingua (`lang: 'it' | 'en'`, `RNF3`), generando in memoria tramite stream/Buffer un documento PDF impaginato professionalmente.
- **Scelta della libreria PDF**: adozione di `pdfkit` (da aggiungere alle `dependencies` in `package.json`), scelta per:
  - Architettura 100% JavaScript (nessun modulo binario nativo C++, massima portabilità cross-platform su Windows, Linux e macOS);
  - Generazione completamente in memoria (streaming su `Buffer`, nessun file temporaneo su disco, nessun rischio di leak I/O o concorrenza);
  - Basso overhead e tempi di rendering inferiori a 200 ms, ampiamente sotto il limite di 2 secondi prescritto da `RNF4`.
- **Controller & Router (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`)**:
  - Nuovo handler `downloadCertificate(req, res)` registrato su `GET /api/v1/students/me/certificate`.
  - Protetto dai middleware già in uso: `authenticateToken` e `requireRole("student")`.
  - Esegue query MongoDB in sola lettura con `populate` su `Internships` e `Companies`.
  - Se non sono presenti tirocini conclusi (`completed`), risponde con `400 Bad Request` (o `404 Not Found`) con messaggio descrittivo.
  - Se presenti, invoca `generateCertificatePdf` e risponde `200 OK` con `Content-Type: application/pdf` e `Content-Disposition: attachment; filename="attestato-tirocini-<cognome>-<nome>.pdf"`.

### Architettura Frontend
- **Vista Esperienze (`frontend/src/views/StudentExperiencesView.vue`)**: integrazione del pulsante di download e della logica client di scaricamento file binario (Blob + `URL.createObjectURL`).
- **Vista Area Riservata (`frontend/src/views/ProfileAreaView.vue`)**: verifica e coerenza visiva con `MU-Fig.7` (accesso rapido alla sezione esperienze e attestati).
- **Stato e internazionalizzazione (`frontend/src/states/language.js`)**: estensione del dizionario bilingue con le etichette per l'attestato e passaggio del parametro `?lang=${languageState.lang}` nella richiesta HTTP.



## 2. Specifiche UI/UX Frontend (Mockup MU-Fig.7 & Viste attuali)

L'interfaccia si inserisce organicamente nella vista **Esperienze Passate** (`StudentExperiencesView.vue`, accessibile da `ProfileAreaView.vue` `MU-Fig.7`):

1. **Posizionamento e Stile Pulsante Primario**:
   - Collocato nell'header della vista delle esperienze, a destra del titolo della pagina e ben visibile sia su desktop che su mobile (`RNF2`).
   - Stile coerente con la palette S.T.E.P.: pulsante a pillola (`rounded-full`) in verde acqua/teal (`bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold`), con icona SVG di download e testo bilingue (*"Scarica attestato cumulativo"* / *"Download cumulative certificate"*).

2. **Stato Attivo (`AC-US07-01`)**:
   - Quando lo studente ha almeno un'esperienza in stato `completed` con `certificateUnlocked === true`, il pulsante è pienamente abilitato e cliccabile.
   - Al click:
     - Viene mostrato uno stato di caricamento inline (spinner animato e testo *"Generazione attestato in corso..."* / *"Generating certificate..."*);
     - Viene effettuata una chiamata `fetch` autenticata verso `/api/v1/students/me/certificate?lang=<it|en>` con header `Authorization: Bearer <token>`;
     - Alla risposta `200 OK`, la risposta binaria viene convertita in `Blob`, viene generato un URL temporaneo tramite `window.URL.createObjectURL` e viene simulato il download automatico del file PDF;
     - Viene rilasciato l'URL temporaneo (`URL.revokeObjectURL`) e il pulsante torna allo stato iniziale.

3. **Stato Disabilitato (`AC-US07-02`)**:
   - Quando lo studente ha uno storico privo di tirocini completati (`experiences.length === 0`):
     - Il pulsante viene renderizzato in stato disabilitato (`disabled`, opacità ridotta `opacity-50`, cursore `not-allowed`, sfondo grigio neutro `bg-gray-300 text-gray-500`);
     - Accanto al pulsante o all'interno della card dello stato vuoto viene mostrato un banner/tooltip informativo esplicito: *"L'attestato cumulativo sarà scaricabile al completamento del tuo primo tirocinio."* / *"The cumulative certificate will be available for download upon completion of your first internship."*.

4. **Gestione Errori e Feedback Visivo**:
   - In caso di errore API (`400`, `401`, `403`, `404`, `500`) o di mancata connessione, viene mostrato un alert visivo temporaneo in stile rose (`bg-rose-50 border-rose-200 text-rose-800 rounded-2xl`) con il messaggio di errore localizzato, senza bloccare l'interfaccia né disconnettere l'utente.



## 3. Piano di implementazione suddiviso in Task

Le task devono essere eseguite sequenzialmente, completando e verificando ciascun blocco prima di procedere al successivo:

### Task 1: Modulo Generazione PDF (`src/utils/certificatePdfGenerator.js`) e dipendenza `pdfkit`
- Aggiunta esplicita della dipendenza `pdfkit` in `package.json` (`dependencies`).
- Creazione del modulo `src/utils/certificatePdfGenerator.js` con export della funzione asincrona `generateCertificatePdf({ student, school, experiences, lang = 'it' })`:
  - Formato foglio A4, margini standard (40pt), gestione layout professionale con coordinate e stream in memoria (nessun file salvato su disco);
  - Intestazione formale con logo/titolo S.T.E.P., dicitura *"ATTESTATO DI TIROCINIO CURRICULARE"* / *"CURRICULAR INTERNSHIP CERTIFICATE"*;
  - Sezione anagrafica studente: nome, cognome, email istituzionale, data di nascita, corso di studi, livello target;
  - Sezione istituzione formativa: nome scuola/università, tipologia (`schoolType`), dominio email;
  - Sezione percorsi completati: elenco dei tirocini con azienda ospitante, titolo offerta, settore, periodo (`startDate` – `endDate`), data completamento (`completedAt`);
  - Sezione valutazioni e feedback: griglia visiva per ciascun tirocinio con le 6 categorie di valutazione (Puntualità, Affidabilità, Competenze tecniche, Autonomia, Lavoro di squadra, Comunicazione) e voto 1–4, unitamente al box contenente il feedback testuale rilasciato dal tutor aziendale;
  - Piè di pagina con data di rilascio, clausola di autenticità S.T.E.P. e numerazione pagine;
  - Supporto localizzazione dizionari IT/EN in base al parametro `lang`.

### Task 2: Controller e Route Backend (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`)
- Implementazione della funzione `downloadCertificate(req, res)` in `src/controllers/studentAreaController.js`:
  - Verifica identità dello studente tramite `req.user.id` (`404` se studente non trovato);
  - Recupero dati della scuola associata a `student.schoolId` (`404` se scuola non trovata);
  - Query MongoDB in sola lettura: `Application.find({ studentId: student._id, status: 'completed', certificateUnlocked: true })` con `populate` su `internshipId` (escludendo dati binari pesanti) e nested `populate` su `companyId`, ordinato per `completedAt: -1`;
  - Se l'elenco dei tirocini completati è vuoto (`applications.length === 0`), restituzione immediata di `400 Bad Request` (con codice/messaggio coerente con OpenAPI e `AC-US07-02`): `{ "error": "Nessun tirocinio completato disponibile per generare l'attestato" }`;
  - Parsing del parametro query facoltativo `req.query.lang` (`'it'` o `'en'`);
  - Invocazione di `generateCertificatePdf` e ricezione del `Buffer` PDF;
  - Sanitizzazione del nome del file per l'header `Content-Disposition`: `attestato-tirocini-<cognome>-<nome>.pdf`;
  - Invio risposta `200 OK` con header `Content-Type: application/pdf`, `Content-Disposition: attachment; filename="..."` e `Content-Length`.
  - Gestione errori con `try/catch` e risposta `500` in caso di anomalie non gestite.
- Registrazione dell'endpoint in `src/routes/studentAreaRoutes.js`:
  - `router.get("/certificate", downloadCertificate);` (eredita automaticamente i middleware `authenticateToken` e `requireRole("student")`).

### Task 3: Suite di Test Automatici (`test/gestione-profilo/studentCertificate.test.js`)
- Creazione della suite di test Jest + Supertest con `MongoMemoryServer` dedicata alla US-07:
  - Test `[INT]`: download con esito positivo (`200 OK`), verifica header `Content-Type: application/pdf`, verifica header `Content-Disposition` con nome file corretto, e verifica dei magic bytes iniziali del PDF (`%PDF-` / `0x25 0x50 0x44 0x46`) (`AC-US07-01`);
  - Test `[INT]`: supporto lingua inglese con `GET /certificate?lang=en` (`200 OK` e generazione PDF multilingua);
  - Test `[INT]`: tentativo di download con storico privo di tirocini completati (candidature `pending`, `active`, `rejected` ma nessuna `completed`), risposta `400 Bad Request` con payload di errore descrittivo (`AC-US07-02`);
  - Test `[INT]`: sicurezza e controllo accessi (`401 Unauthorized` senza token o con token non valido, `403 Forbidden` se invocato con token di ruolo `company` o `school`) (`AC-US07-03`);
  - Test `[INT]`: gestione record orfani (`404 Not Found` se studente o scuola associata non esistono);
  - Esecuzione dell'intera suite `npm test` per verificare la non regressione su tutti i 119 test preesistenti.

### Task 4: Integrazione Frontend e Build (`frontend/src/views/StudentExperiencesView.vue`, `language.js`)
- Aggiunta chiavi i18n in `frontend/src/states/language.js` per il pulsante, lo spinner, i messaggi di successo/errore e il tooltip di blocco.
- Modifica di `frontend/src/views/StudentExperiencesView.vue`:
  - Inserimento del pulsante primario nell'header con gestione visiva dello stato abilitato/disabilitato;
  - Funzione `downloadCertificate()` per eseguire il `fetch` autenticato con `response.blob()`, creazione Object URL e download programmatico;
  - Visualizzazione feedback/alert in caso di errore di rete o risposta HTTP non-200;
  - Messaggio esplicito di avviso se `experiences.length === 0`.
- Verifica responsività desktop e mobile (`RNF2`).
- Esecuzione del build di produzione del frontend con `npm run build` in `frontend/` per verificare l'assenza di errori di compilazione Vite/Vue.



## 4. Strategia di verifica e Definition of Done (DoD)

La User Story US-07 sarà considerata completata e pronta per il merge solo al soddisfacimento dei seguenti criteri:

1. **Specifiche e contratti**:
   - `specs/gestione-profilo/us-07-download-attestati/spec.md` approvato e allineato ai criteri di accettazione;
   - `docs/openapi3.yaml` aggiornato e sintatticamente valido con la definizione dell'endpoint `GET /students/me/certificate` e di tutti i codici di risposta;
   - `docs/backlog.md` aggiornato segnando la US-07 come completata con i dettagli dei task implementati.

2. **Qualità del codice e standard**:
   - Rispetto rigoroso dello stack ES Modules (`import`/`export`, nessun `require`);
   - Nessuna scrittura non autorizzata su MongoDB (operazione puramente in sola lettura aggregata);
   - Dipendenza `pdfkit` aggiunta in modo pulito ed esplicito in `package.json`;
   - Gestione delle risorse in memoria (stream bufferizzati senza memorizzazione temporanea su filesystem).

3. **Copertura Test**:
   - Suite dedicata `test/gestione-profilo/studentCertificate.test.js` passata con successo (100% test verdi);
   - Controllo non regressione: tutti i 119 test preesistenti delle altre User Story passano senza errori (`npm test`);
   - Verifica dei magic bytes `%PDF-` e della correttezza degli header HTTP.

4. **Frontend & UX**:
   - Verifica del download fluido nei browser moderni;
   - Pulsante disabilitato con avviso esplicito se non ci sono tirocini completati;
   - Test bilingue ITA/ENG funzionante sia a livello di interfaccia utente che di contenuto generato nel PDF;
   - Build di produzione `npm run build` completato con `0 errori`.



## 5. Decisioni

- **Dipendenza per la generazione PDF (`pdfkit`)**: anziché usare motori headless pesanti come Puppeteer o dipendenze con binari nativi C++ (node-gyp/canvas), si utilizza `pdfkit`, una libreria pura JavaScript estremamente efficiente per costruire documenti PDF vettoriali direttamente in memoria via stream Node.js.
- **Collocazione dell'endpoint**: l'endpoint è inserito all'interno del router dell'area personale studente (`src/routes/studentAreaRoutes.js`) al path `GET /api/v1/students/me/certificate`. Questa scelta mantiene coerenza con gli endpoint US-06 (`/me/applications`, `/me/experiences`, `/me/school-documents`) e garantisce automaticamente l'applicazione dei controlli di autenticazione e ruolo studente.
- **Scelta dello status code su storico vuoto (`400 Bad Request`)**: se lo studente non ha alcun tirocinio con `status === 'completed'` e `certificateUnlocked === true`, il server risponde con `400 Bad Request` indicando che la richiesta di attestato non è valida per lo stato attuale dell'account (in conformità con `AC-US07-02`).
- **Nessuna modifica allo schema del database**: la US-07 sfrutta interamente i dati già storicizzati da US-01 (anagrafica studente), US-04 (dati scuola), US-11 (dettagli tirocinio) e US-14 (valutazione a 6 categorie, feedback e sblocco attestato `certificateUnlocked: true`).
- **Multilingua (`RNF3`)**: il parametro query opzionale `?lang=it|en` permette al frontend di richiedere l'attestato nella lingua attualmente selezionata dall'utente in `languageState.lang`, con fallback di sicurezza su `it`.
