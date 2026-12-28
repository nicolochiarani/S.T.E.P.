# Piano – US-17 Candidatura rapida e trasparenza sulla concorrenza

## 1. Obiettivo e architettura della soluzione

### Obiettivo
Permettere allo studente autenticato (`role === 'student'`) di candidarsi in modo rapido e guidato a un'offerta di tirocinio attiva direttamente dalla piattaforma (`RF-08`, `UC-07`, `CH-S.T.E.P. 04`, `AC-US17-01` .. `AC-US17-05`), passando dalla scheda di dettaglio offerta (`MU-Fig.13`, già completata in US-09) alla schermata di candidatura rapida (`MU-Fig.14`), visualizzando in tempo reale il numero totale di concorrenti già candidati (`applicationsCount`) per la massima trasparenza, allegando i documenti necessari (curriculum vitae, lettera di motivazione ed eventuali allegati integrativi) e ricevendo conferma immediata con aggiornamento in tempo reale dello stato dell'offerta (`hasApplied: true`).

### Architettura Backend
- **Endpoint di candidatura rapida (`POST /api/v1/internships/:id/apply`)**:
  - Implementazione del metodo `applyForInternship(req, res)` nel controller delle offerte/candidature (`src/controllers/internshipController.js` o controller dedicato `src/controllers/internshipApplyController.js`).
  - Registrazione della rotta in `src/routes/internshipRoutes.js` protetta a monte con i middleware centralizzati `authenticateToken` e `requireRole("student")`.
  - Configurazione di un middleware `multer` dedicato con `memoryStorage()` per l'acquisizione in memoria dei file binari `multipart/form-data`:
    - `cv`: max 1 file, max 5 MB;
    - `coverLetter`: max 1 file, max 5 MB;
    - `extraAttachments`: max 3 file, max 5 MB ciascuno.
  - Validazioni logiche e vincoli di dominio:
    1. Verifica validità ObjectId `:id` (`400 Bad Request` se non valido);
    2. Lookup dell'offerta `Internship.findById(id)` (`404 Not Found` se inesistente);
    3. Verifica stato offerta: se `status === 'archived'`, rifiuto con `400 Bad Request` (`AC-US17-05`);
    4. Verifica posti disponibili: se `availableSpots === 0`, blocco con `400 Bad Request` (`AC-US17-05`);
    5. Verifica candidatura duplicata: query su `Application.findOne({ studentId: req.user.id, internshipId: id, status: { $ne: 'cancelled' } })`. Se già presente, blocco con `409 Conflict` (`AC-US17-05`, `UC-07` Eccezione 1);
    6. Lookup dello studente per ricavare automaticamente `student.schoolId` da associare alla pratica;
    7. Creazione del record in `Application` con `status: "pending"`, metadati e payload binari dei file allegati (in formato `fileSchema`), e inizializzazione di `statusHistory` (`[{ status: "pending", changedAt: new Date(), changedBy: req.user.id, role: "student" }]`) conforme a `RNF7`;
    8. Risposta con codice `201 Created` e metadati della candidatura (senza buffer binari).

### Architettura Frontend
- **Scheda Dettaglio Offerta (`InternshipDetailView.vue`, `MU-Fig.13`)**:
  - Già implementata in US-09, espone già i contatori `interestedCount` e `applicationsCount` e il pulsante **"Invia candidatura"**.
  - Alla selezione, naviga verso la nuova rotta `/internships/:id/apply`.
  - Mostra il pulsante disabilitato con etichetta *"Già candidato"* se `hasApplied === true`, o *"Chiuso / Offerta archiviata"* se archiviata, o *"Posti esauriti"* se `availableSpots === 0`.
- **Nuova Vista Candidatura Rapida (`InternshipApplyView.vue`, `MU-Fig.14`)**:
  - Header standard S.T.E.P. con freccia sinistra (ritorno a `/internships/:id`) e icona Home.
  - Box trasparenza concorrenza: evidenziazione visiva del numero di studenti già candidati (`applicationsCount`) per offrire piena consapevolezza sul livello di concorrenza (`CH-S.T.E.P. 04`).
  - Card riepilogativa dell'offerta (titolo, azienda, settore, modalità, periodo) e dei dati anagrafici dello studente.
  - Form interattivo di upload file con drag-and-drop:
    - Sezione Curriculum Vitae (`cv`);
    - Sezione Lettera di motivazione (`coverLetter`);
    - Sezione Allegati aggiuntivi (`extraAttachments`, fino a 3 file con indicatore numerico).
  - Pulsante primario teal `Invia candidatura` con gestione spinner di caricamento e disabilitazione per prevenire doppi invii concorrenti.
  - Banner inline per notifiche di successo (con redirect a `/internships/:id` o `/profile/applications`) e di errore (`400`, `401`, `403`, `404`, `409`, `500`).
- **Routing & i18n**:
  - Registrazione della rotta `/internships/:id/apply` in `frontend/src/router/index.js` con guardia sul ruolo `student`.
  - Estensione del dizionario bilingue in `frontend/src/states/language.js` (`RNF3`).



## 2. Specifiche UI/UX Frontend (Mockup MU-Fig.13, MU-Fig.14)

L'interfaccia utente garantisce continuità visiva con il design system S.T.E.P. (Vue 3, Tailwind CSS, DaisyUI, palette teal `#3b9aa2`, slate e gray):

### 1. Dettaglio Offerta e Contatore Concorrenza (`MU-Fig.13`, `InternshipDetailView.vue`)
- Il contatore di concorrenza nella card destra mostra in tempo reale:
  - *"Candidature inviate:"* con il valore numerico aggiornato di `applicationsCount` (`AC-US17-03`).
- Il pulsante d'azione principale:
  - Se `!hasApplied && status === 'active' && availableSpots > 0`: abilitato in verde acqua/teal (`bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl`), testo *"Invia Candidatura"* / *"Apply"*, conduce a `/internships/:id/apply`;
  - Se `hasApplied === true`: disabilitato con sfondo grigio chiaro, testo *"Già candidato"* / *"Already applied"* (`AC-US17-04`, `AC-US17-05`);
  - Se `status === 'archived'`: disabilitato con testo *"Chiuso / Offerta archiviata"*;
  - Se `availableSpots === 0`: disabilitato con testo *"Posti esauriti"*.

### 2. Schermata Candidatura Rapida (`MU-Fig.14`, `InternshipApplyView.vue`)
- **Header superiore**: barra orizzontale in grigio chiaro con freccia indietro a sinistra (ritorno a `/internships/:id`), titolo centrale *"Candidatura rapida"* e icona Home sulla destra (ritorno a `/student/dashboard`).
- **Box Trasparenza Concorrenza (`CH-S.T.E.P. 04`)**:
  - Banner informativo ad alto contrasto con icona utenti e badge evidenziato:
    - *"Livello di concorrenza: X studenti si sono già candidati a questa offerta."* / *"Competition level: X students have already applied to this offer."*
    - Testo di rassicurazione sull'anonimato: i dati dei singoli candidati concorrenti sono protetti e non visibili ad altri studenti (`RNF9`).
- **Card Dati Candidato e Offerta**:
  - Box compatto con riepilogo dati studente (nome, cognome, email istituzionale, scuola associata, corso di studi) e offerta (titolo, azienda ospitante, periodo, sede).
- **Form Upload Documenti**:
  - **Curriculum Vitae (CV)**: box drag-and-drop dedicato con indicazione formati consentiti (`.pdf`, `.doc`, `.docx`) e limite 5 MB; anteprima del file selezionato con nome, dimensione e pulsante di rimozione.
  - **Lettera di Motivazione**: box di upload opzionale per allegare la lettera in formato `.pdf`, `.doc` o `.docx`.
  - **Allegati Integrativi**: area per caricare fino a 3 allegati aggiuntivi (certificazioni linguistiche, attestati, portfolio) con contatore file allegati (`0/3`, `1/3`, ...).
- **Pulsante di Sottomissione e Feedback**:
  - Pulsante primario pill in stile teal `#3b9aa2` (**"Invia candidatura"** / **"Submit application"**) con spinner animato durante l'invio.
  - Alert inline di successo con notifica chiara di ricezione della domanda e passaggio allo stato `"In attesa"` (`pending`), e redirect alla vista candidature dello studente (`/profile/applications`) o alla scheda offerta.
  - Alert inline di errore (`400`, `409`, `500`) con spiegazione chiara e preservazione dei file inseriti nel form.
- **Selettore Lingua ITA/ENG** posizionato in basso a destra.



## 3. Piano di implementazione suddiviso in Task

Le task devono essere eseguite in sequenza rigorosa, una alla volta, verificando il corretto funzionamento di ciascun blocco prima di procedere al successivo. **Non modificare file di altre epiche o funzionalità se non per i collegamenti strettamente necessari**:

### Task 1: Controller, Middleware Upload e Route Backend
- **File coinvolti**:
  - `src/controllers/internshipController.js` (estensione con `applyForInternship`)
  - `src/routes/internshipRoutes.js` (modifica)
  - `src/middleware/upload.js` (o middleware dedicato per upload candidatura)
- **Dettagli implementativi**:
  - Configurazione middleware `multer` con `memoryStorage()` per i campi `cv` (max 1), `coverLetter` (max 1), `extraAttachments` (max 3), con limite di dimensione a 5 MB per file e filtro sui tipi MIME ammessi (`application/pdf`, `.doc`, `.docx`, e per extra anche immagini `.png`, `.jpeg`).
  - Implementazione di `applyForInternship(req, res)`:
    - Validazione ObjectId `:id` dell'offerta (`400 Bad Request` se non valido);
    - Lookup offerta `Internship.findById(id)` (`404 Not Found` se inesistente);
    - Verifica vincolo offerta attiva: se `internship.status === 'archived'` -> `400 Bad Request` (`AC-US17-05`);
    - Verifica posti: se `internship.availableSpots === 0` -> `400 Bad Request`;
    - Verifica unicità: `Application.findOne({ studentId: req.user.id, internshipId: id, status: { $ne: 'cancelled' } })`. Se trovata -> `409 Conflict` con `{ error: "Hai già inviato una candidatura per questa offerta di tirocinio" }` (`AC-US17-05`);
    - Lookup studente per ricavare `student.schoolId`;
    - Mappatura dei buffer e metadati dei file allegati da `req.files` (`cv`, `coverLetter`, `extraAttachments`);
    - Creazione istanza `Application` con `status: "pending"` e voce iniziale in `statusHistory` (`changedBy: req.user.id, role: "student"`);
    - Salvataggio su database (`201 Created`) restituendo i metadati della candidatura senza i buffer binari.
  - Registrazione della rotta in `src/routes/internshipRoutes.js`:
    - `router.post("/:id/apply", authenticateToken, requireRole("student"), parseApplicationUpload, applyForInternship);`

### Task 2: Aggiornamento Contratto API OpenAPI 3 (`docs/openapi3.yaml`)
- **File coinvolti**:
  - `docs/openapi3.yaml` (modifica)
- **Dettagli implementativi**:
  - Documentazione formale dell'endpoint `POST /internships/{id}/apply` sotto il tag `Internships` (o `Applications`):
    - Parametro path `id` (ObjectId dell'offerta);
    - `requestBody` in `multipart/form-data` con campi `cv`, `coverLetter`, `extraAttachments` e schema dedicato `ApplicationCreateRequest`;
    - Security `bearerAuth: []`;
    - Codici di risposta: `201 Created` con schema `ApplicationCreateResponse`, `400 Bad Request` (id non valido, offerta archiviata, posti esauriti, file non validi), `401 Unauthorized`, `403 Forbidden`, `404 Not Found` (offerta non trovata), `409 Conflict` (candidatura già inviata), `500 Internal Server Error`.
  - Verifica della validità sintattica del file con `js-yaml`.

### Task 3: Suite di Test Automatici (`test/candidatura-tirocini/internshipApply.test.js`)
- **File coinvolti**:
  - `test/candidatura-tirocini/internshipApply.test.js` (nuovo)
- **Dettagli implementativi**:
  - Configurazione suite Jest + Supertest con `MongoMemoryServer` e fixture complete (Azienda, Scuola, Studente, Offerta di tirocinio attiva con posti disponibili).
  - Copertura dei casi di test:
    - `AC-US17-01` & `AC-US17-02`: invio candidatura valido con allegati (`cv.pdf`, `coverLetter.pdf`, `extra.png`), risposta `201 Created`, verifica campi su database (presenza `studentId`, `schoolId`, `status: "pending"`, `statusHistory`, buffer binari corretti su DB e assenza di buffer nel JSON di risposta);
    - `AC-US17-03` & `AC-US17-04`: verifica che dopo la candidatura il contatore `applicationsCount` di `GET /api/v1/internships/:id` risulti incrementato e `hasApplied` sia `true`;
    - `AC-US17-05` (duplicati): secondo invio per la stessa offerta da parte dello stesso studente -> risposta `409 Conflict`;
    - `AC-US17-05` (archiviata): tentativo di candidatura su offerta in stato `status: "archived"` -> risposta `400 Bad Request`;
    - `AC-US17-05` (posti esauriti): tentativo su offerta con `availableSpots: 0` -> risposta `400 Bad Request`;
    - `AC-US17-05` (RBAC): `401 Unauthorized` senza token o con token non valido; `403 Forbidden` per utenti con ruolo `company` o `school`;
    - `AC-US17-05` (validazione): ID non valido o inesistente (`400`/`404`), file oltre la soglia massima consentita (`400`).
  - Esecuzione di `npm test` verificando il superamento al 100% dei nuovi test e l'assenza di regressioni sui test preesistenti (190+ test verdi).

### Task 4: Sviluppo Frontend Vue 3 (`MU-Fig.14`), Routing e Build
- **File coinvolti**:
  - `frontend/src/views/InternshipApplyView.vue` (nuovo, `MU-Fig.14`)
  - `frontend/src/views/InternshipDetailView.vue` (verifica e allineamento)
  - `frontend/src/router/index.js` (modifica)
  - `frontend/src/states/language.js` (modifica)
- **Dettagli implementativi**:
  - Aggiunta chiavi bilingue ITA/ENG in `frontend/src/states/language.js` per form di candidatura rapida, indicatore di concorrenza, etichette allegati, spinner di invio e messaggi di successo/conflitto.
  - Creazione di `frontend/src/views/InternshipApplyView.vue` (`MU-Fig.14`): layout responsive, banner trasparenza concorrenza con conteggio `applicationsCount`, form con selezione/drop file, invio `FormData` a `POST /api/v1/internships/:id/apply`, gestione feedback visivo.
  - Registrazione della rotta `/internships/:id/apply` in `frontend/src/router/index.js` con guardia sul ruolo `student`.
  - Verifica del comportamento di disabilitazione in `InternshipDetailView.vue` quando `hasApplied === true`.
  - Compilazione della build di produzione con `npm run build` in `frontend/` verificando 0 errori.



## 4. Strategia di verifica e Definition of Done (DoD)

La User Story US-17 sarà considerata completata e pronta per il merge solo al soddisfacimento dei seguenti criteri:

1. **Specifiche e contratti**:
   - `specs/candidatura-tirocini/us-17-candidatura-rapida/spec.md` approvato e allineato ai criteri di accettazione;
   - `docs/openapi3.yaml` aggiornato e sintatticamente valido con la specifica dell'endpoint di invio candidatura e dei codici di risposta;
   - `docs/backlog.md` aggiornato segnando la US-17 come completata.

2. **Qualità del codice e standard architetturali**:
   - Rispetto rigoroso dello stack ES Modules (`import`/`export`, nessun `require`);
   - Nessuna modifica agli schemi MongoDB esistenti (riutilizzo integrale del modello `Application`);
   - Gestione in memoria tramite `multer.memoryStorage()` memorizzando i buffer binari in `fileSchema` su MongoDB, in perfetta coerenza con `US-13` e `US-16`;
   - Controllo transazionale delle candidature duplicate (`409 Conflict`) ed ereditarietà automatica di `schoolId` dal profilo studente.

3. **Copertura Test**:
   - Nuova suite `test/candidatura-tirocini/internshipApply.test.js` passata con successo (100% test verdi);
   - Controllo di non regressione: tutti i 190 test preesistenti delle altre User Story passano senza errori (`npm test`).

4. **Frontend & UX**:
   - Piena conformità visiva e funzionale ai mockup `MU-Fig.13` e `MU-Fig.14`;
   - Trasparenza della concorrenza garantita esponendo il numero aggregato di candidati senza violare la privacy (`RNF9`, `CH-S.T.E.P. 04`);
   - Supporto bilingue ITA/ENG funzionante per tutte le sezioni;
   - Compilazione del frontend tramite `npm run build` completata con `0 errori`.



## 5. Decisioni

- **Sinergia e continuità con US-09**: la US-17 capitalizza l'infrastruttura già predisposta in US-09, dove la scheda di dettaglio (`GET /api/v1/internships/:id` e `InternshipDetailView.vue` `MU-Fig.13`) calcola già in tempo reale `applicationsCount` e `hasApplied` e collega il pulsante "Invia candidatura" verso `/internships/:id/apply`. La US-17 si concentra sulla schermata di candidatura rapida (`MU-Fig.14`) e sull'endpoint di creazione della candidatura.
- **Collocazione dell'endpoint (`POST /api/v1/internships/:id/apply`)**: l'endpoint viene posizionato nel router delle offerte (`src/routes/internshipRoutes.js`) al path `POST /:id/apply`, mantenendo coerenza semantica con la risorsa offerta verso cui lo studente si candida e integrando i controlli di ruolo `student`.
- **Upload binario in memoria (`multer.memoryStorage()`)**: i file allegati dallo studente (`cv`, `coverLetter`, `extraAttachments`) vengono elaborati come Buffer in memoria e salvati direttamente in MongoDB nel formato `fileSchema` (`{ filename, contentType, size, data: Buffer }`), garantendo immediata e totale compatibilità con gli endpoint di consultazione e download già implementati per l'azienda (US-13) e per la scuola (US-16).
- **Trasparenza e tutela della privacy (`CH-S.T.E.P. 04`, `RNF9`)**: l'indicatore di concorrenza mostra allo studente unicamente il conteggio numerico aggregato di quante domande sono state inviate per quel tirocinio, senza esporre alcun dato identificativo, email o profilo di altri studenti, rispettando rigorosamente le normative sulla privacy.
- **Gestione duplicati con codice standard HTTP `409 Conflict`**: tentativi di invio multipli per la stessa offerta da parte dello stesso studente vengono respinti a livello API con `409 Conflict` e prevenuti a livello client disabilitando il pulsante quando `hasApplied === true`.
- **Associazione automatica della scuola (`schoolId`)**: l'endpoint backend recupera automaticamente il valore di `schoolId` dal documento dello studente autenticato (`student.schoolId`), garantendo che la candidatura sia immediatamente instradata e visibile alla scuola di appartenenza dello studente quando l'azienda procederà alla pre-accettazione (US-16).
