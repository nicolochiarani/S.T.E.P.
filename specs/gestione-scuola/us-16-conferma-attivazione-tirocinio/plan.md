# Piano – US-16 Conferma e attivazione formale del tirocinio da parte della scuola

## 1. Obiettivo e architettura della soluzione

### Obiettivo
Completare l'iter approvativo digitale del tirocinio curriculare e PCTO dal lato dell'istituto scolastico o universitario (`role === 'school'`), consentendo alla scuola di:
1. Consultare l'elenco delle candidature dei propri studenti pre-accettate dalle aziende ospitanti nello stato `"awaiting_school"` (`RF-14`, `UC-13`, `AC-US16-01`, `MU-Fig.28`);
2. Esaminare la scheda dettagliata del candidato, dell'offerta e la documentazione allegata (CV, lettera motivazionale, allegati extra) con possibilità di scaricare i file originali (`AC-US16-02`, `MU-Fig.29`);
3. Confermare formalmente l'avvio del percorso attivando il tirocinio (`status: "active"`), registrando l'evento in `statusHistory` e notificando studente e azienda (`AC-US16-03`);
4. Rifiutare motivatamente la pratica (`status: "rejected"` con `rejectionReason`), ripristinando atomicamente di 1 il posto disponibile nell'offerta (`Internship.availableSpots + 1`) e notificando le parti (`AC-US16-04`).

### Architettura Backend
- **Nuovo Controller & Router (`src/controllers/schoolInternshipRequestController.js`, `src/routes/schoolInternshipRequestRoutes.js`)**:
  - Router Express montato in `src/app.js` al path `/api/v1/schools/me/internship-requests`.
  - Protetto a livello di router con i middleware centralizzati `authenticateToken` e `requireRole("school")`.
  - Implementazione dei 5 endpoint RESTful:
    1. `GET /api/v1/schools/me/internship-requests`: query `Application.find({ schoolId: req.user.id, status: "awaiting_school" })` con `populate` su studente, azienda e offerta, ordinato per data decrescente;
    2. `GET /api/v1/schools/me/internship-requests/:id`: estrazione dettaglio completo della pratica e metadati dei file allegati (`cv`, `coverLetter`, `extraAttachments`);
    3. `GET /api/v1/schools/me/internship-requests/:id/documents/:docType`: estrazione e streaming del file binario allegato alla candidatura (`cv`, `coverLetter` o `extraAttachments` tramite query parameter `index`);
    4. `PATCH /api/v1/schools/me/internship-requests/:id/approve`: validazione dello stato corrente `"awaiting_school"`, transizione atomica a `"active"`, inserimento del log in `statusHistory` (`role: "school"`) e invio email a studente e azienda;
    5. `PATCH /api/v1/schools/me/internship-requests/:id/reject`: validazione stato `"awaiting_school"`, transizione a `"rejected"`, salvataggio `rejectionReason`, accodamento in `statusHistory`, incremento atomico di `availableSpots` dell'offerta e invio email con motivazione.
  - Verifica sistematica dell'isolamento multi-tenant: ogni operazione su `:id` verifica che `application.schoolId.toString() === req.user.id`, restituendo `403 Forbidden` in caso di violazione.
- **Estensione del Servizio Mailer (`src/utils/mailer.js`)**:
  - Implementazione di `sendInternshipActivatedNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName })` per notificare l'avvio formale del tirocinio.
  - Implementazione di `sendInternshipRejectedBySchoolNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName, rejectionReason })` per informare dell'esito negativo e della motivazione.
  - Nessuna modifica alle firme delle funzioni già utilizzate da US-02, US-12, US-13 e US-14.

### Architettura Frontend
- **Homepage Scuola (`SchoolHomeView.vue`, `MU-Fig.25`)**:
  - Attivazione del pulsante **"Visualizza richieste di tirocinio"** con navigazione verso la rotta protetta `/school/internship-requests`.
- **Vista Elenco Richieste (`SchoolInternshipRequestsView.vue`, `MU-Fig.28`)**:
  - Header superiore con freccia indietro e icona Home.
  - Box sinistro con l'elenco delle pratiche in sospeso (`"awaiting_school"`) selezionabili tramite checkbox/radio (quadratino verde quando selezionato), con dati studente, offerta, azienda e data di ricezione.
  - Box destro con le azioni rapide: **"Visualizza dettagli"** (naviga al dettaglio `MU-Fig.29`), **"Approva tirocinio"** (con modale di conferma) e **"Rifiuta tirocinio"** (con modale e textarea per la motivazione).
- **Vista Dettagli e Documentazione Pratica (`SchoolInternshipDetailView.vue`, `MU-Fig.29`)**:
  - Header superiore con freccia indietro (ritorno a `MU-Fig.28`) e icona Home.
  - Box sinistro con l'elenco della documentazione caricata dal candidato (CV, lettera motivazionale, allegati extra) selezionabile con checkbox/radio.
  - Box destro con le azioni: **"Scarica documento"** (download del file selezionato via Blob), **"Approva tirocinio"** e **"Rifiuta tirocinio"**.
- **Integrazione e Routing**:
  - Registrazione delle nuove rotte protette in `frontend/src/router/index.js` con guardia di ruolo `school`.
  - Estensione del dizionario bilingue `schoolRequestsTranslations` in `frontend/src/states/language.js` (`RNF3`).



## 2. Specifiche UI/UX Frontend (Mockup MU-Fig.25, MU-Fig.28, MU-Fig.29)

L'interfaccia utente aderisce fedelmente ai mockup approvati nella sezione 6 del D1, integrandosi con il design system S.T.E.P. (Vue 3, Tailwind CSS, DaisyUI, palette teal `#3b9aa2` / slate):

### 1. Homepage Utente Scuola (`MU-Fig.25`, `SchoolHomeView.vue`)
- Il pulsante esistente **"Visualizza richieste di tirocinio"** viene collegato tramite router alla nuova vista `/school/internship-requests`, rimuovendo l'alert provvisorio.
- Mostra un badge numerico dinamico (se ci sono pratiche in sospeso) per segnalare l'attività richiesta alla scuola.

### 2. Schermata Richieste di Tirocinio (`MU-Fig.28`, `SchoolInternshipRequestsView.vue`)
- **Header superiore**: barra orizzontale in grigio chiaro con freccia a sinistra per tornare a `SchoolHomeView.vue`, titolo centrale *"Richieste di tirocinio"* e icona Home sulla destra.
- **Griglia a due colonne (responsive desktop/mobile, `RNF2`)**:
  - **Colonna Sinistra ("Richieste di tirocinio in sospeso")**:
    - Card contenitore in grigio chiaro con l'elenco delle pratiche in stato `"awaiting_school"`.
    - Ciascun elemento presenta un selettore radio/checkbox stilizzato conforme al mockup: quadratino con bordo grigio neutro che diventa verde pieno con spunta bianca quando selezionato.
    - Accanto al selettore: identificativo pratica (es. *"Tirocinio032433"*), nome e cognome dello studente, titolo del tirocinio, denominazione dell'azienda ospitante e data di ricezione.
    - In caso di assenza di richieste in sospeso, viene visualizzato un messaggio informativo dedicato (*"Nessuna richiesta di tirocinio in attesa di approvazione"*).
  - **Colonna Destra (Azioni sulla richiesta selezionata)**:
    - Se nessuna richiesta è selezionata, i pulsanti sono disabilitati o viene mostrato un invito esplicito alla selezione.
    - Quando una pratica è selezionata, si abilitano i tre pulsanti azione conformi a `MU-Fig.28`:
      1. **"Visualizza dettagli"** (pulsante primario teal `#3b9aa2`): naviga verso `/school/internship-requests/:id` (`MU-Fig.29`) per esaminare la documentazione dello studente;
      2. **"Approva tirocinio"** (pulsante primario teal `#3b9aa2` con icona spunta): apre una modale di conferma per l'attivazione ufficiale del tirocinio;
      3. **"Rifiuta tirocinio"** (pulsante rosso/rose `bg-rose-500` con icona x): apre una modale con textarea per inserire la motivazione del rifiuto (`rejectionReason`).

### 3. Schermata Dettagli e Documentazione Tirocinio (`MU-Fig.29`, `SchoolInternshipDetailView.vue`)
- **Header superiore**: barra orizzontale grigia chiara con freccia a sinistra per tornare a `MU-Fig.28`, titolo centrale *"Dettagli tirocinio"* e icona Home.
- **Griglia a due colonne**:
  - **Colonna Sinistra ("Documentazione Tirocinio <ID>")**:
    - Box riassuntivo con i dati essenziali: candidato (nome, cognome, email, corso di studi), azienda ospitante (nome, referente), tirocinio (titolo, settore, periodo `startDate`–`endDate`).
    - Elenco dei documenti caricati dallo studente per la candidatura:
      - *Curriculum Vitae* (`cv`);
      - *Lettera di motivazione* (`coverLetter`);
      - *Allegati aggiuntivi* (`extraAttachments`, con indice progressivo).
    - Ciascun documento presenta un selettore radio/checkbox (quadratino verde quando selezionato), nome file originale, tipo MIME e dimensione.
  - **Colonna Destra (Azioni sulla documentazione e pratica)**:
    - **"Scarica documento"** (pulsante teal `#3b9aa2` con icona download): scarica il file binario selezionato tramite Blob nel browser per permetterne l'analisi preventiva;
    - **"Approva tirocinio"** (pulsante teal `#3b9aa2`): attiva formalmente la pratica direttamente dalla schermata di dettaglio;
    - **"Rifiuta tirocinio"** (pulsante rosso/rose `bg-rose-500`): rifiuta la pratica con inserimento della motivazione.
- **Feedback e notifiche**:
  - Banner di stato temporanei per successo (`bg-emerald-50 border-emerald-200 text-emerald-800`) ed errore (`bg-rose-50 border-rose-200 text-rose-800`).
  - Selettore lingua globale ITA/ENG posizionato in basso a destra.



## 3. Piano di implementazione suddiviso in Task

Le task devono essere eseguite in sequenza rigorosa, una alla volta, verificando il corretto funzionamento di ciascun blocco prima di procedere al successivo. **Non modificare file di altre epiche o funzionalità se non per i collegamenti strettamente necessari**:

### Task 1: Controller, Router Backend e Notifiche Email
- **File coinvolti**:
  - `src/controllers/schoolInternshipRequestController.js` (nuovo)
  - `src/routes/schoolInternshipRequestRoutes.js` (nuovo)
  - `src/utils/mailer.js` (estensione non invasiva con nuove funzioni)
  - `src/app.js` (modifica minimale per montare il router)
- **Dettagli implementativi**:
  - Creazione di `src/controllers/schoolInternshipRequestController.js` con:
    - `getPendingRequests`: query `Application.find({ schoolId: req.user.id, status: "awaiting_school" })` con `populate` su `studentId`, `internshipId` e `internshipId.companyId`, ordinato per `updatedAt: -1, createdAt: -1`, restituisce `200 OK` (`AC-US16-01`).
    - `getRequestDetail`: verifica proprietà (`schoolId === req.user.id`), restituisce `200 OK` con scheda aggregata e metadati degli allegati senza payload binari (`AC-US16-02`).
    - `downloadRequestDocument`: verifica proprietà, estrazione del buffer (`cv.data`, `coverLetter.data` o `extraAttachments[index].data`), invio header `Content-Type` e `Content-Disposition`, restituisce `200 OK` binario (`AC-US16-02`).
    - `approveRequest`: verifica proprietà e stato `"awaiting_school"`, transizione atomica a `"active"`, inserimento log in `statusHistory` (`role: "school"`), invio notifica email a studente e azienda, restituisce `200 OK` (`AC-US16-03`).
    - `rejectRequest`: verifica proprietà e stato `"awaiting_school"`, transizione a `"rejected"`, salvataggio `rejectionReason`, accodamento in `statusHistory`, incremento atomico di `availableSpots` dell'offerta (`Internship.findByIdAndUpdate(..., { $inc: { availableSpots: 1 } })`), invio notifica email a studente e azienda, restituisce `200 OK` (`AC-US16-04`).
  - Creazione di `src/routes/schoolInternshipRequestRoutes.js`: applicazione a livello di router dei middleware `authenticateToken` e `requireRole("school")` e registrazione delle 5 rotte.
  - Estensione di `src/utils/mailer.js` con:
    - `sendInternshipActivatedNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName })`
    - `sendInternshipRejectedBySchoolNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName, rejectionReason })`
  - Modifica di `src/app.js`: import di `schoolInternshipRequestRoutes` e montaggio su `app.use("/api/v1/schools/me/internship-requests", schoolInternshipRequestRoutes);`.

### Task 2: Aggiornamento Contratto API OpenAPI 3 (`docs/openapi3.yaml`)
- **File coinvolti**:
  - `docs/openapi3.yaml` (modifica)
- **Dettagli implementativi**:
  - Aggiunta del tag `SchoolInternshipRequests` (oppure estensione del tag `SchoolDocuments` o `Schools`).
  - Documentazione formale dei 5 percorsi:
    - `GET /schools/me/internship-requests` (`200`, `401`, `403`, `500`);
    - `GET /schools/me/internship-requests/{id}` (`200`, `400`, `401`, `403`, `404`, `500`);
    - `GET /schools/me/internship-requests/{id}/documents/{docType}` con parametro query opzionale `index` (`200`, `400`, `401`, `403`, `404`, `500`);
    - `PATCH /schools/me/internship-requests/{id}/approve` (`200`, `400`, `401`, `403`, `404`, `500`);
    - `PATCH /schools/me/internship-requests/{id}/reject` con body `{ rejectionReason }` (`200`, `400`, `401`, `403`, `404`, `500`).
  - Definizione dei relativi schemi in `components/schemas` (`SchoolInternshipRequestSummary`, `SchoolInternshipRequestDetail`, `SchoolInternshipRejectRequest`, `SchoolInternshipActionResponse`).
  - Verifica della validità sintattica del file con `js-yaml`.

### Task 3: Suite di Test Automatici (`test/gestione-scuola/schoolInternshipRequests.test.js`)
- **File coinvolti**:
  - `test/gestione-scuola/schoolInternshipRequests.test.js` (nuovo)
- **Dettagli implementativi**:
  - Configurazione suite Jest + Supertest con `MongoMemoryServer` e fixture complete (Scuola A, Scuola B per test multi-tenant, Studente A di Scuola A, Studente B di Scuola B, Azienda, Offerta con posti disponibili).
  - Copertura dei casi di test:
    - `AC-US16-01`: consultazione elenco richieste `"awaiting_school"`, verifica che la Scuola A veda solo le proprie e non quelle di Scuola B, ordinamento temporale decrescente;
    - `AC-US16-02`: consultazione dettaglio pratica e download degli allegati (CV, lettera, extraAttachments) con verifica del buffer binario;
    - `AC-US16-03`: approvazione della richiesta (`approve`), verifica transizione a `"active"`, presenza log in `statusHistory`, verifica mock invio email a studente e azienda;
    - `AC-US16-04`: rifiuto motivato della richiesta (`reject`), verifica transizione a `"rejected"`, memorizzazione `rejectionReason`, accodamento in `statusHistory`, ripristino di `availableSpots` dell'offerta (+1), blocco con `400` se la pratica non era in stato `"awaiting_school"`;
    - `AC-US16-05`: controlli di sicurezza `401` (senza token o token non valido), `403` per ruoli `student`/`company`, `403` per tentativi di approvazione/rifiuto/download su pratiche di un'altra scuola (isolamento multi-tenant), `404` per ID inesistente o malformato.
  - Esecuzione di `npm test` verificando il 100% di test passati e zero regressioni sui test preesistenti (149+ test verdi).

### Task 4: Sviluppo Frontend Vue 3, Navigazione e Build
- **File coinvolti**:
  - `frontend/src/views/SchoolHomeView.vue` (modifica)
  - `frontend/src/views/SchoolInternshipRequestsView.vue` (nuovo, `MU-Fig.28`)
  - `frontend/src/views/SchoolInternshipDetailView.vue` (nuovo, `MU-Fig.29`)
  - `frontend/src/router/index.js` (modifica)
  - `frontend/src/states/language.js` (modifica)
- **Dettagli implementativi**:
  - Aggiunta delle chiavi bilingue ITA/ENG in `frontend/src/states/language.js` per richieste in sospeso, approvazione, rifiuto, motivazioni, modali e messaggi operativi.
  - Modifica di `SchoolHomeView.vue`: collegamento del pulsante **"Visualizza richieste di tirocinio"** (`MU-Fig.25`) alla rotta `/school/internship-requests`.
  - Creazione di `SchoolInternshipRequestsView.vue` (`MU-Fig.28`): layout responsive a due box, elenco selezionabile con quadratino verde di selezione, azioni "Visualizza dettagli", "Approva tirocinio" e "Rifiuta tirocinio".
  - Creazione di `SchoolInternshipDetailView.vue` (`MU-Fig.29`): dettaglio pratica, box documentazione con selezione allegati, pulsante "Scarica documento" con conversione Blob, approvazione e rifiuto con textarea per la motivazione.
  - Registrazione delle nuove rotte protette in `frontend/src/router/index.js` con guardia di ruolo `school`.
  - Compilazione della build di produzione con `npm run build` in `frontend/` verificando l'assenza di errori Vite/Vue.



## 4. Strategia di verifica e Definition of Done (DoD)

La User Story US-16 sarà considerata completata e pronta per il merge solo al soddisfacimento dei seguenti criteri:

1. **Specifiche e contratti**:
   - `specs/gestione-scuola/us-16-conferma-attivazione-tirocinio/spec.md` approvato e allineato ai criteri di accettazione;
   - `docs/openapi3.yaml` aggiornato e sintatticamente valido con la specifica dei 5 endpoint di gestione richieste tirocinio;
   - `docs/backlog.md` aggiornato segnando la US-16 come completata.

2. **Qualità del codice e standard architetturali**:
   - Rispetto rigoroso dello stack ES Modules (`import`/`export`, nessun `require`);
   - Nessuna modifica agli schemi MongoDB esistenti (riutilizzo integrale di `Application`, `Internship`, `Student`, `School`, `Company`);
   - Isolamento multi-tenant rigoroso tra istituti scolastici basato su `req.user.id`;
   - Transizione di stato conforme al ciclo di vita del tirocinio e storicizzazione immutabile in `statusHistory` (`RNF7`).

3. **Copertura Test**:
   - Nuova suite `test/gestione-scuola/schoolInternshipRequests.test.js` passata con successo (100% test verdi);
   - Controllo di non regressione: tutti i 149 test preesistenti delle altre User Story passano senza errori (`npm test`).

4. **Frontend & UX**:
   - Piena conformità visiva e funzionale ai mockup `MU-Fig.25`, `MU-Fig.28` e `MU-Fig.29`;
   - Supporto bilingue ITA/ENG funzionante per tutte le sezioni;
   - Compilazione del frontend tramite `npm run build` completata con `0 errori`.



## 5. Decisioni

- **Integrazione perfetta con il ciclo di vita del tirocinio**: la US-16 completa l'anello mancante del workflow dei tirocini:
  - `US-13` (Azienda): pre-accetta la candidatura dello studente (`pending` -> `awaiting_school`) e scala di 1 i posti disponibili (`availableSpots - 1`);
  - `US-16` (Scuola): la scuola dell'allievo esamina la pratica e la documentazione:
    - Se approva, la candidatura diventa `"active"` e il tirocinio ha formalmente inizio;
    - Se rifiuta, la candidatura diventa `"rejected"` con `rejectionReason` e il posto disponibile viene ripristinato nell'offerta (`availableSpots + 1`);
  - `US-14` (Azienda): a conclusione del tirocinio attivo, l'azienda compila la valutazione e il feedback sbloccando lo stato `"completed"`;
  - `US-07` (Studente): lo studente scarica l'attestato cumulativo dei percorsi completati.
- **Nessuna alterazione degli schemi MongoDB**: lo schema `Application` supporta già nativamente i valori di stato `"awaiting_school"`, `"active"` e `"rejected"`, oltre ai campi `rejectionReason` e `statusHistory`. L'implementazione non richiede modifiche o migrazioni del database.
- **Ripristino atomico dei posti disponibili (`$inc: { availableSpots: 1 }`)**: in caso di rifiuto della scuola, il posto nell'offerta viene ripristinato atomicamente su database, permettendo all'azienda di considerare altri candidati.
- **Notifiche email congiunte**: sia in caso di approvazione sia in caso di rifiuto, il sistema invia comunicazioni chiare e contestuali a entrambi i soggetti coinvolti (studente e tutor aziendale), garantendo massima trasparenza e conformità ai requisiti di dominio.
- **Separazione visuale conforme a D1 (`MU-Fig.28` e `MU-Fig.29`)**: vengono implementate le schermate dedicate per l'elenco delle pratiche in sospeso (`MU-Fig.28`) e per l'analisi approfondita della documentazione dello studente (`MU-Fig.29`), accessibili e collegate dalla dashboard scuola `MU-Fig.25`.
