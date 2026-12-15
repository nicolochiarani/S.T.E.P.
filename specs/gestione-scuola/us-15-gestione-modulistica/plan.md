# Piano – US-15 Gestione e caricamento della modulistica scolastica

## 1. Obiettivo e architettura della soluzione

### Obiettivo
Consentire all'utente scuola/università autenticato (`role === 'school'`) di gestire in autonomia il repository della modulistica burocratica ufficiale per i tirocini (convenzioni, modelli formativi, registri presenze, coperture assicurative) tramite la propria area riservata (`MU-Fig.25`, `MU-Fig.26`, `MU-Fig.27`), permettendo di caricare nuovi file con metadati, consultare l'elenco completo dei documenti della scuola, attivarne o disattivarne la visibilità per gli studenti, scaricare i file di verifica ed eliminarli definitivamente (`RF-13`, `UC-12`, `AC-US15-01` .. `AC-US15-06`).

### Architettura Backend
- **Controller & Router dedicati (`src/controllers/schoolDocumentController.js`, `src/routes/schoolDocumentRoutes.js`)**:
  - Router montato in `src/app.js` al path `/api/v1/schools/me/documents` (posizionato prima di `schoolRoutes` per evitare collisioni con i path parametrici `/schools/:id`).
  - Protetto dai middleware di sicurezza centralizzati `authenticateToken` e `requireRole("school")`.
  - Configurazione di `multer` con `memoryStorage()` per l'elaborazione dei file `multipart/form-data` direttamente in memoria senza scrittura temporanea su disco (Buffer memorizzato in `fileData`).
  - Validazione rigorosa dei file caricati: verifica dei tipi MIME ammessi (`application/pdf`, `.doc`, `.docx`, `.odt`, `.jpeg`, `.jpg`, `.png`) e della dimensione massima consentita (10 MB).
  - Implementazione delle 5 operazioni RESTful:
    1. `GET /api/v1/schools/me/documents` (elenco completo documenti della scuola, ordinato per data decrescente, con esclusione di `fileData`);
    2. `POST /api/v1/schools/me/documents` (caricamento nuovo documento associato a `schoolId = req.user.id`, risposta `201 Created`);
    3. `PATCH /api/v1/schools/me/documents/:documentId` (aggiornamento titolo, descrizione, switch stato `active: true/false` ed eventuale sostituzione del file binario, risposta `200 OK`);
    4. `GET /api/v1/schools/me/documents/:documentId/download` (streaming binario del file originale per verifica con header `Content-Disposition`);
    5. `DELETE /api/v1/schools/me/documents/:documentId` (eliminazione permanente del record da database).
  - Isolamento multi-tenant garantito: ogni richiesta su `:documentId` verifica `doc.schoolId.toString() === req.user.id` (`403 Forbidden` in caso di violazione della proprietà).

### Architettura Frontend
- **Dashboard Scuola (`SchoolHomeView.vue`, `MU-Fig.25`)**:
  - Sostituzione della simulazione fittizia con bottoni attivi: **"Carica documenti"** collegato a `/school/documents/upload` e **"Aggiorna documenti"** collegato a `/school/documents/manage`.
- **Vista Caricamento Documento (`SchoolUploadDocumentView.vue`, `MU-Fig.26`)**:
  - Schermata di caricamento con header S.T.E.P., freccia indietro verso la home e icona home.
  - Box sinistro con l'elenco dei documenti già presenti nell'istituto, limiti di dimensione (10 MB) e formati consentiti.
  - Box destro con form di caricamento file (selezione da disco e drag-and-drop), inserimento titolo e descrizione, switch per lo stato iniziale (`Attivo`/`Disattivato`), e pulsante di pubblicazione in stile teal `#3b9aa2`.
- **Vista Aggiornamento e Gestione Documenti (`SchoolUpdateDocumentView.vue`, `MU-Fig.27`)**:
  - Schermata di gestione con elenco selezionabile dei documenti della scuola e radio/checkbox di selezione del documento corrente.
  - Badge cromatici per lo stato di visibilità (`Attivo` verde per gli studenti vs `Disattivato` grigio).
  - Box destro con le azioni sul documento selezionato:
    - **"Scarica documento selezionato"** (download di verifica);
    - **"Modifica / Sostituisci documento"** (pannello/form di modifica per aggiornare titolo, descrizione, stato `active` o caricare un file sostitutivo);
    - **"Elimina documento selezionato"** (pulsante rosso/rose con modale di conferma per l'eliminazione definitiva).
- **Integrazione e Routing**:
  - Registrazione delle nuove rotte protette in `frontend/src/router/index.js` con guardia sul ruolo `school`.
  - Estensione dei dizionari bilingue in `frontend/src/states/language.js` (`RNF3`).



## 2. Specifiche UI/UX Frontend (Mockup MU-Fig.25, MU-Fig.26, MU-Fig.27)

L'esperienza utente riflette fedelmente i mockup di riferimento del D1, integrandosi con la visual identity S.T.E.P. (Vue 3, Tailwind CSS, DaisyUI, palette teal `#3b9aa2` / slate):

### 1. Homepage Utente Scuola (`MU-Fig.25`, `SchoolHomeView.vue`)
- Header standard con logo S.T.E.P., badge ruolo `school`, pulsante **"Area riservata"** e pulsante **"Esci"**.
- Layout centrale con pulsanti di navigazione orizzontali ad alto contrasto:
  - **"Carica documenti"**: naviga a `/school/documents/upload` (`MU-Fig.26`);
  - **"Aggiorna documenti"**: naviga a `/school/documents/manage` (`MU-Fig.27`);
  - **"Visualizza richieste di tirocinio"**: pulsante riservato all'attivazione tirocini (US-16, `MU-Fig.28`);
  - Box riepilogativo delle informazioni dell'istituto e stato del dominio studenti accreditato.

### 2. Schermata Caricamento Documento (`MU-Fig.26`, `SchoolUploadDocumentView.vue`)
- **Header superiore**: barra grigia chiara con freccia sinistra di ritorno alla dashboard, titolo centrale *"Caricamento documento"* e icona Home sulla destra.
- **Griglia a due colonne (responsive desktop/mobile, `RNF2`)**:
  - **Colonna Sinistra ("Documenti presenti")**: card contenitore in grigio chiaro con l'elenco dei documenti correntemente caricati dalla scuola; sotto il box, etichette informative chiare: *"Dimensione massima: 10 MB"* e *"Formati consentiti: PDF, DOC, DOCX, ODT, JPEG, PNG"*.
  - **Colonna Destra (Form di Caricamento)**:
    - Input testuale per il **Titolo del documento** (obbligatorio, es. *"Convenzione quadro PCTO"*);
    - Area di testo per la **Descrizione** (opzionale);
    - Toggle / Switch per definire se il documento deve essere **Immediatamente attivo per gli studenti** (default `true`);
    - Area di upload drag-and-drop con pulsante **"Trascina qui il file"** o **"Seleziona da memoria"**;
    - Indicatore del file selezionato con nome, estensione e dimensione;
    - Pulsante primario pill in stile teal `#3b9aa2` (**"Carica documento"**) con spinner animato durante il caricamento.

### 3. Schermata Aggiornamento Documento (`MU-Fig.27`, `SchoolUpdateDocumentView.vue`)
- **Header superiore**: barra grigia chiara con freccia sinistra di ritorno, titolo centrale *"Aggiornamento documento"* e icona Home.
- **Griglia a due colonne**:
  - **Colonna Sinistra ("Documenti presenti")**: elenco dei documenti dell'istituto con radio/checkbox di selezione del documento attivo. Ogni riga riporta:
    - Titolo del documento e nome file;
    - Badge di stato: `Attivo` (verde/emerald con icona spunta, visibile agli studenti) oppure `Disattivato` (grigio/slate, nascosto agli studenti);
    - Dimensione file e data di ultimo aggiornamento.
  - **Colonna Destra (Azioni sul documento selezionato)**:
    - **"Scarica documento selezionato"** (pulsante teal con icona download): scarica il file binario nel browser per verificarne il contenuto;
    - **"Modifica / Sostituisci documento"** (pulsante teal con icona modifica): apre un pannello dedicato (o modale) per aggiornare titolo, descrizione, alternare lo stato attivo/disattivato oppure caricare un file sostitutivo;
    - **"Elimina documento selezionato"** (pulsante rosso/rose con icona cestino): apre un dialogo di conferma e rimuove definitivamente il documento dal database.
- **Stato vuoto e feedback**: banner informativo quando la scuola non ha ancora caricato alcun documento; alert temporanei di successo (verde) e di errore (rose) in caso di fallimento delle operazioni.



## 3. Piano di implementazione suddiviso in Task

Le task devono essere eseguite in sequenza rigorosa, una alla volta, verificando il corretto funzionamento di ciascun blocco prima di procedere al successivo. **Non modificare file di altre epiche o funzionalità se non per i collegamenti strettamente necessari**:

### Task 1: Controller, Router Backend e middleware Multer
- **File coinvolti**:
  - `src/controllers/schoolDocumentController.js` (nuovo)
  - `src/routes/schoolDocumentRoutes.js` (nuovo)
  - `src/app.js` (modifica minimale per montare il router)
- **Dettagli implementativi**:
  - Configurazione di `multer` con `memoryStorage()` e filtro sui tipi MIME ammessi (`application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `application/vnd.oasis.opendocument.text`, `image/jpeg`, `image/png`) e limite di 10 MB (`limits: { fileSize: 10 * 1024 * 1024 }`).
  - Creazione di `src/controllers/schoolDocumentController.js` con:
    - `getMyDocuments`: query `SchoolDocument.find({ schoolId: req.user.id }).select("-fileData").sort({ updatedAt: -1, createdAt: -1 })`; restituisce `200 OK` (`AC-US15-03`).
    - `createDocument`: validazione campi, memorizzazione in `SchoolDocument` con `fileData: req.file.buffer`, restituisce `201 Created` escludendo `fileData` (`AC-US15-01`, `AC-US15-02`).
    - `updateDocument`: validazione proprietà (`schoolId === req.user.id`), aggiornamento facoltativo di `title`, `description`, `active` (booleano) ed eventuale nuovo file `req.file`, restituisce `200 OK` (`AC-US15-04`, `AC-US15-06`).
    - `downloadDocument`: verifica proprietà, recupero del record comprensivo di `fileData`, invio headers `Content-Type: doc.mimeType`, `Content-Disposition: attachment; filename="..."` e `Content-Length`, restituisce `200 OK` binario (`AC-US15-05`, `AC-US15-06`).
    - `deleteDocument`: verifica proprietà, rimozione con `findByIdAndDelete`, restituisce `200 OK` (`AC-US15-05`, `AC-US15-06`).
  - Creazione di `src/routes/schoolDocumentRoutes.js`: applicazione a livello di router dei middleware `authenticateToken` e `requireRole("school")` e definizione delle 5 rotte.
  - Modifica di `src/app.js`: import di `schoolDocumentRoutes` e montaggio su `app.use("/api/v1/schools/me/documents", schoolDocumentRoutes);` prima di `schoolRoutes`.

### Task 2: Aggiornamento Contratto API OpenAPI 3 (`docs/openapi3.yaml`)
- **File coinvolti**:
  - `docs/openapi3.yaml` (modifica)
- **Dettagli implementativi**:
  - Aggiunta del tag `SchoolDocuments` (o estensione dei tag correlati).
  - Documentazione formale dei 5 percorsi:
    - `GET /schools/me/documents` (`200`, `401`, `403`, `500`);
    - `POST /schools/me/documents` con `requestBody` in `multipart/form-data` (`201`, `400`, `401`, `403`, `500`);
    - `PATCH /schools/me/documents/{documentId}` con supporto sia a `application/json` sia a `multipart/form-data` (`200`, `400`, `401`, `403`, `404`, `500`);
    - `GET /schools/me/documents/{documentId}/download` con risposta binaria `application/octet-stream` / `application/pdf` (`200`, `400`, `401`, `403`, `404`, `500`);
    - `DELETE /schools/me/documents/{documentId}` (`200`, `400`, `401`, `403`, `404`, `500`).
  - Definizione dei relativi schemi in `components/schemas` (`SchoolDocumentResponse`, `SchoolDocumentCreateRequest`, `SchoolDocumentUpdateRequest`, `SchoolDocumentDeleteResponse`).
  - Verifica della validità sintattica del file con `js-yaml`.

### Task 3: Suite di Test Automatici (`test/gestione-scuola/schoolDocuments.test.js`)
- **File coinvolti**:
  - `test/gestione-scuola/schoolDocuments.test.js` (nuovo)
- **Dettagli implementativi**:
  - Configurazione suite Jest + Supertest con `MongoMemoryServer` e fixture per scuola A, scuola B (per test multi-tenant), studente e azienda.
  - Copertura dei casi di test:
    - `AC-US15-01`: caricamento con successo di un file PDF/DOCX con risposta `201`, verifica persistenza su database e assenza di `fileData` nella risposta JSON;
    - `AC-US15-02`: tentativo di caricamento con titolo mancante, senza file, con formato non consentito (es. `.exe`, `.txt`) o dimensione superiore a 10 MB, con risposta `400`;
    - `AC-US15-03`: recupero elenco documenti della scuola con `200`, verifica ordinamento temporale e correttezza dei flag `active`;
    - `AC-US15-04`: aggiornamento metadati, disattivazione (`active: false`) e riattivazione (`active: true`), verifica che lo studente veda solo i documenti attivi (`GET /api/v1/students/me/school-documents`);
    - `AC-US15-05`: download del file con verifica del contenuto binario `200` ed eliminazione con risposta `200`, verificando che il file non sia più presente nel database;
    - `AC-US15-06`: controlli di sicurezza `401` (senza token o token non valido), `403` per ruoli diversi (`student`, `company`), `403` per tentativi di accesso a documenti appartenenti a un'altra scuola (isolamento multi-tenant), `404` per ID inesistente o malformato.
  - Esecuzione di `npm test` per verificare il superamento al 100% dei nuovi test e la totale assenza di regressioni sui test preesistenti (131+ test verdi).

### Task 4: Sviluppo Frontend, Navigazione e Build
- **File coinvolti**:
  - `frontend/src/views/SchoolHomeView.vue` (modifica)
  - `frontend/src/views/SchoolUploadDocumentView.vue` (nuovo)
  - `frontend/src/views/SchoolUpdateDocumentView.vue` (nuovo)
  - `frontend/src/router/index.js` (modifica)
  - `frontend/src/states/language.js` (modifica)
- **Dettagli implementativi**:
  - Aggiunta delle chiavi bilingue ITA/ENG in `frontend/src/states/language.js` per tutte le etichette, bottoni, badge, messaggi di caricamento/errore e modali di conferma.
  - Aggiornamento di `SchoolHomeView.vue`: collegamento dei pulsanti **"Carica documenti"** (`/school/documents/upload`) e **"Aggiorna documenti"** (`/school/documents/manage`).
  - Creazione di `SchoolUploadDocumentView.vue` (`MU-Fig.26`): layout a due colonne con lista documenti già presenti, box drag&drop, upload `multipart/form-data` con barra/spinner di caricamento e alert di successo/errore.
  - Creazione di `SchoolUpdateDocumentView.vue` (`MU-Fig.27`): tabella con selezione documento, badge `Attivo`/`Disattivato`, bottoni per download di verifica, modale/form per modifica metadati / switch attivo-disattivato e modale con pulsante rosso per eliminazione sicura.
  - Configurazione delle rotte protette in `frontend/src/router/index.js` con guardia di ruolo `school`.
  - Compilazione della build di produzione con `npm run build` in `frontend/` verificando l'assenza di errori Vite/Vue.



## 4. Strategia di verifica e Definition of Done (DoD)

La User Story US-15 sarà considerata completata e pronta per il merge solo al soddisfacimento dei seguenti criteri:

1. **Specifiche e contratti**:
   - `specs/gestione-scuola/us-15-gestione-modulistica/spec.md` approvato e allineato ai criteri di accettazione;
   - `docs/openapi3.yaml` aggiornato e sintatticamente valido con la specifica dei 5 endpoint di gestione modulistica;
   - `docs/backlog.md` aggiornato segnando la US-15 come completata.

2. **Qualità del codice e standard architetturali**:
   - Rispetto rigoroso dello stack ES Modules (`import`/`export`, nessun `require`);
   - Gestione sicura dei file con `multer.memoryStorage()`, salvando il payload binario su MongoDB senza file temporanei su filesystem;
   - Isolamento multi-tenant rigoroso tra istituti scolastici basato su `req.user.id`;
   - Esclusione categorica del payload binario `fileData` dalle risposte JSON di elenco e metadati.

3. **Copertura Test**:
   - Nuova suite `test/gestione-scuola/schoolDocuments.test.js` passata con successo (100% test verdi);
   - Controllo di non regressione: tutti i test preesistenti delle altre User Story passano senza errori (`npm test`);
   - Verifica specifica dell'interazione con US-06: i documenti disattivati (`active: false`) non compaiono nell'elenco studente `GET /api/v1/students/me/school-documents`.

4. **Frontend & UX**:
   - Piena conformità visiva e funzionale ai mockup `MU-Fig.25`, `MU-Fig.26` e `MU-Fig.27`;
   - Supporto bilingue ITA/ENG funzionante per tutte le sezioni;
   - Compilazione del frontend tramite `npm run build` completata con `0 errori`.



## 5. Decisioni tecniche adottate

- **Riutilizzo del modello `SchoolDocument` senza breaking changes**: il modello introdotto come stub in US-06 (`src/models/schoolDocument.js`) contiene già tutti i campi necessari (`schoolId`, `title`, `description`, `fileName`, `mimeType`, `fileSize`, `fileData`, `active`). Nessuna modifica allo schema del database è richiesta, garantendo la compatibilità a ritroso con `GET /api/v1/students/me/school-documents` (US-06) e con il futuro download studenti in US-10.
- **Upload binario in memoria (`multer.memoryStorage`)**: in continuità con la gestione degli allegati delle candidature (`Application.cv`, `coverLetter`), i file caricati dalla scuola vengono ricevuti come Buffer in memoria e memorizzati direttamente nel campo `fileData` di MongoDB. Questo approccio evita dipendenze da storage su filesystem locale o bucket esterni, assicurando la portabilità immediata e la localizzazione in UE (`RNF8`).
- **Isolamento multi-tenant stringente**: tutte le operazioni di scrittura, aggiornamento, download ed eliminazione sono vincolate all'identificativo dell'istituto autenticato (`req.user.id`). Un tentativo di accesso a un documento appartenente a un'altra scuola restituisce `403 Forbidden`, impedendo fughe di dati o cancellazioni non autorizzate.
- **Separazione visuale Caricamento / Aggiornamento conforme a D1**: vengono implementate le due schermate distinte `SchoolUploadDocumentView.vue` (`MU-Fig.26`) e `SchoolUpdateDocumentView.vue` (`MU-Fig.27`), accessibili rispettivamente dai pulsanti *"Carica documenti"* e *"Aggiorna documenti"* della dashboard scuola `MU-Fig.25`, garantendo una corrispondenza 1:1 con i mockup approvati.
- **Supporto multilingua (`RNF3`)**: l'interfaccia adotta lo store reattivo globale `language.js` con dizionari dedicati per l'area scuola (`schoolDocumentsTranslations`), consentendo l'alternanza immediata tra italiano e inglese.
