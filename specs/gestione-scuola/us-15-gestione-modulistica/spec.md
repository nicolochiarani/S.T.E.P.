# US-15 – Gestione e caricamento della modulistica scolastica


## User story
Come utente scuola/università, voglio poter caricare, aggiornare, attivare/disattivare ed eliminare la modulistica burocratica per i tirocini nella mia area riservata, in modo da organizzare i documenti ufficiali dell'istituto e renderli disponibili agli studenti associati.

**Metadati**: RF-13 (Gestione della modulistica - Scuola); UC-12 (Gestione della modulistica); 4 Story Points; epica `gestione-scuola` (Sprint 5); mockup di riferimento `MU-Fig.25` (Homepage utente scuola), `MU-Fig.26` (Caricamento documento), `MU-Fig.27` (Aggiornamento documento).



## Criteri di accettazione
- **AC-US15-01 (Caricamento nuovo documento):** Given un referente scolastico autenticato (`role === 'school'`) nella schermata di caricamento modulistica (`MU-Fig.26`), When invia una richiesta `multipart/form-data` verso `POST /api/v1/schools/me/documents` contenente il titolo obbligatorio (`title`), una descrizione facoltativa (`description`), lo stato di disponibilità (`active`, booleano facoltativo con default `true`) e un file allegato valido (`file`), Then il sistema memorizza il documento nella collezione `SchoolDocuments` associandolo al proprio identificativo scuola (`schoolId = req.user.id`), calcola e registra i metadati (`fileName`, `mimeType`, `fileSize`, `fileData`), risponde con codice `201 Created` e restituisce i metadati del documento creato escludendo il buffer binario `fileData`.
- **AC-US15-02 (Validazione e gestione errori di caricamento):** Given un tentativo di caricamento documento da parte di una scuola, When manca il campo `title` (o è vuoto), manca il file allegato, il tipo MIME del file non appartiene a quelli consentiti (documenti `.pdf`, `.doc`, `.docx`, `.odt` o immagini `.jpeg`, `.jpg`, `.png` come da `MU-Fig.26`) oppure la dimensione del file supera il limite massimo consentito di 10 MB, Then il sistema rifiuta l'operazione rispondendo `400 Bad Request` con un messaggio di errore chiaro nel formato standard `{ "error": "..." }`, senza persistere alcun dato.
- **AC-US15-03 (Consultazione elenco documenti della scuola):** Given un referente scolastico autenticato, When accede alla sezione di aggiornamento/gestione documenti (`MU-Fig.27`) invocando `GET /api/v1/schools/me/documents`, Then il sistema risponde `200 OK` restituendo l'elenco completo di tutti i documenti caricati dalla propria scuola (sia attivi che disattivati), ordinati per data decrescente (`updatedAt`/`createdAt`), ciascuno con `id`, `title`, `description`, `fileName`, `mimeType`, `fileSize`, `active`, `createdAt`, `updatedAt` (escludendo `fileData`); se la scuola non ha ancora caricato alcun documento, restituisce `200 OK` con un array vuoto.
- **AC-US15-04 (Modifica metadati, attivazione/disattivazione e sostituzione file):** Given un referente scolastico autenticato che intende modificare un documento esistente della propria scuola, When invia una richiesta `PATCH /api/v1/schools/me/documents/:documentId` (in `application/json` o `multipart/form-data`) con nuovi valori per `title`, `description`, `active` (booleano `true`/`false` per abilitare o disabilitare la visibilità agli studenti) o con un nuovo file sostitutivo, Then il sistema aggiorna i campi specificati, aggiorna `updatedAt` e risponde `200 OK` con il documento aggiornato; la modifica dello stato `active` ha effetto immediato sulla visibilità per gli studenti: l'endpoint studente `GET /api/v1/students/me/school-documents` (US-06 / US-10) restituisce unicamente i documenti aventi `active: true`.
- **AC-US15-05 (Download di verifica ed eliminazione definitiva):** Given un referente scolastico autenticato che seleziona un documento della propria scuola, When richiede il download di verifica (`GET /api/v1/schools/me/documents/:documentId/download`), Then il sistema restituisce `200 OK` con il flusso binario del file, impostando gli header `Content-Type: <mimeType>` e `Content-Disposition: attachment; filename="<fileName>"`; When invece richiede l'eliminazione definitiva del documento (`DELETE /api/v1/schools/me/documents/:documentId`), Then il sistema rimuove il record da `SchoolDocuments`, risponde `200 OK` con messaggio di conferma e rende il file immediatamente non più accessibile né alla scuola né agli studenti.
- **AC-US15-06 (Sicurezza, controllo accessi e isolamento multi-tenant):** Given una richiesta priva di header `Authorization` o con token JWT non valido/scaduto, When viene invocato un qualsiasi endpoint di gestione modulistica scuola, Then il sistema risponde `401 Unauthorized`; Given un token valido associato a un ruolo diverso da `school` (es. `student`, `company`), When viene invocato l'endpoint, Then il sistema risponde `403 Forbidden`; Given un utente scuola che tenta di consultare, modificare, scaricare o eliminare un `documentId` appartenente a un'altra scuola (`document.schoolId !== req.user.id`), Then il sistema risponde `403 Forbidden` garantendo l'isolamento rigoroso tra istituti; Given un `documentId` non valido (non ObjectId) o inesistente a database, Then il sistema risponde `404 Not Found`.
- **Requisiti non funzionali:**
  - `RNF2` (Interfaccia responsive): layout responsive conforme a `MU-Fig.25`, `MU-Fig.26` e `MU-Fig.27` per desktop, tablet e smartphone.
  - `RNF3` (Multilingua): supporto bilingue completo ITA/ENG tramite `frontend/src/states/language.js` per tutte le etichette, badge di stato, tooltip, modali di conferma e messaggi di errore.
  - `RNF4` (Efficienza e prestazioni): caricamento e interrogazione dell'elenco documenti entro 2 secondi grazie all'indice composto `{ schoolId: 1, active: 1 }` e all'esclusione di `fileData` dalle query di elenco.
  - `RNF7` (Tracciabilità): data di creazione e ultimo aggiornamento (`createdAt`, `updatedAt`) registrati automaticamente su ogni documento.
  - `RNF8` (Localizzazione dati UE): memorizzazione dei metadati e del payload binario su istanza MongoDB conforme alla normativa europea.
  - `RNF9` / `RNF10` (Privacy e sicurezza RBAC): controllo stretto dei permessi su `req.user.role === 'school'` e isolamento basato su `req.user.id`.



## Architettura (impatto sul diagramma dei componenti)
- **Nuovo modulo router e controller per la modulistica scuola**:
  - `src/routes/schoolDocumentRoutes.js`: router dedicato montato in `src/app.js` su `/api/v1/schools/me/documents` (posizionato prima di `schoolRoutes` per evitare collisioni di routing con `/api/v1/schools/:id`), protetto con `authenticateToken` e `requireRole("school")`.
  - `src/controllers/schoolDocumentController.js`: logica applicativa per le operazioni CRUD (elenco, caricamento con `multer.memoryStorage()`, modifica/attivazione, download binario, eliminazione definitiva con verifica proprietà).
- **Middleware di gestione upload**:
  - Configurazione di `multer` con `memoryStorage()` per gestire i file `multipart/form-data` direttamente in memoria (Buffer), validando estensione, tipo MIME e dimensione massima (10 MB).
- **Integrazione con la collezione esistente `SchoolDocuments`**:
  - Popolamento e manipolazione in scrittura della collezione `SchoolDocuments` (`src/models/schoolDocument.js`), precedentemente introdotta come stub in sola lettura dalla US-06 per la consultazione lato studente.
- **Frontend S.T.E.P.**:
  - Estensione della dashboard scuola (`SchoolHomeView.vue`, `MU-Fig.25`) per collegare i pulsanti di azione **"Carica documenti"** e **"Aggiorna documenti"**.
  - Creazione delle schermate dedicate conforme a D1:
    - `SchoolUploadDocumentView.vue` (`MU-Fig.26`): form di upload con titolo, descrizione, disponibilità iniziale, drag-and-drop o selezione file da disco, riepilogo documenti presenti e indicazioni su limiti/formati.
    - `SchoolUpdateDocumentView.vue` (`MU-Fig.27`): tabella/elenco con selezione documento, visualizzazione badge di stato (`Attivo` / `Disattivato`), pulsanti azione per download di verifica, sostituzione file/modifica metadati ed eliminazione definitiva con alert di conferma.
  - Registrazione delle nuove rotte protette in `frontend/src/router/index.js` con guardia di navigazione per `role === 'school'`.



## Classi (impatto sul diagramma delle classi)
- `SchoolDocument`: schoolId (ref `School`), title, description, fileName, mimeType, fileSize, fileData (Buffer), active (Boolean), createdAt, updatedAt (classe persistita su MongoDB, già presente in `src/models/schoolDocument.js`).
- `School`: vatNumber, name, schoolType, domain, email, role, profilePicture, description (modello persistito, letto per verificare la validità dell'istituto).
- `SchoolDocumentRouter`: componente di routing Express (`src/routes/schoolDocumentRoutes.js`) che espone le rotte REST protette.
- `SchoolDocumentController`: controller applicativo (`src/controllers/schoolDocumentController.js`) con i metodi:
  - `getMyDocuments(req, res)`
  - `createDocument(req, res)`
  - `updateDocument(req, res)`
  - `downloadDocument(req, res)`
  - `deleteDocument(req, res)`
- `AuthMiddleware`: `authenticateToken(req, res, next)`, `requireRole(role)` (middleware di sicurezza in `src/middleware/auth.js`).



## API endpoint

### 1. GET /api/v1/schools/me/documents
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Descrizione**: Restituisce tutti i documenti burocratici caricati dall'istituto autenticato (sia attivi che disattivati), con proiezione `.select("-fileData")`.
- **Risposte HTTP**:
  - `200 OK`: Array JSON con l'elenco dei documenti `[{ id, title, description, fileName, mimeType, fileSize, active, createdAt, updatedAt }]`.
  - `401 Unauthorized`: Token mancante, malformato o scaduto.
  - `403 Forbidden`: Ruolo utente diverso da `school`.
  - `500 Internal Server Error`: Errore interno del server.

### 2. POST /api/v1/schools/me/documents
- **Metodo**: `POST`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Content-Type**: `multipart/form-data`.
- **Body**:
  - `title` (String, obbligatorio): titolo descrittivo del documento.
  - `description` (String, facoltativo): breve nota o istruzioni d'uso.
  - `active` (Boolean / String, facoltativo, default `true`): indica se il documento è attivo per gli studenti.
  - `file` (File binario, obbligatorio): file allegato (max 10 MB, formati ammessi: `.pdf`, `.doc`, `.docx`, `.odt`, `.jpeg`, `.jpg`, `.png`).
- **Risposte HTTP**:
  - `201 Created`: Documento creato e persistito con successo. Restituisce il JSON con i metadati del documento (senza `fileData`).
  - `400 Bad Request`: Campo `title` mancante/vuoto, file non allegato, formato non supportato o dimensione superiore a 10 MB.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo utente diverso da `school`.
  - `500 Internal Server Error`: Errore interno del server.

### 3. PATCH /api/v1/schools/me/documents/:documentId
- **Metodo**: `PATCH`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Content-Type**: `application/json` oppure `multipart/form-data` (se viene inviato un file sostitutivo).
- **Parametri URL**: `documentId` (ObjectId del documento da aggiornare).
- **Body (facoltativi, almeno uno presente)**:
  - `title` (String): nuovo titolo del documento.
  - `description` (String): nuova descrizione.
  - `active` (Boolean): stato di attivazione/visibilità per gli studenti (`true` o `false`).
  - `file` (File binario, opzionale): nuovo file sostitutivo.
- **Risposte HTTP**:
  - `200 OK`: Documento aggiornato con successo. Restituisce i metadati aggiornati.
  - `400 Bad Request`: `documentId` non valido, nessun campo di aggiornamento fornito, nuovo file non valido (formato o dimensione errati).
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo utente non autorizzato o documento appartenente a un'altra scuola.
  - `404 Not Found`: Documento non trovato.
  - `500 Internal Server Error`: Errore interno del server.

### 4. GET /api/v1/schools/me/documents/:documentId/download
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**: `documentId` (ObjectId del documento).
- **Descrizione**: Consente al referente scolastico di scaricare il file originale per verifica della conformità.
- **Risposte HTTP**:
  - `200 OK`: Stream binario del file con header `Content-Type: <mimeType>` e `Content-Disposition: attachment; filename="<fileName>"`.
  - `400 Bad Request`: `documentId` malformato.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non `school` o documento appartenente ad altra scuola.
  - `404 Not Found`: Documento non trovato.
  - `500 Internal Server Error`: Errore interno del server.

### 5. DELETE /api/v1/schools/me/documents/:documentId
- **Metodo**: `DELETE`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**: `documentId` (ObjectId del documento).
- **Descrizione**: Elimina definitivamente il documento dal database.
- **Risposte HTTP**:
  - `200 OK`: `{ "message": "Documento eliminato con successo", "id": "<documentId>" }`.
  - `400 Bad Request`: `documentId` malformato.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non `school` o documento appartenente ad altra scuola.
  - `404 Not Found`: Documento non trovato.
  - `500 Internal Server Error`: Errore interno del server.



## Schema DB
- **Nessuna nuova collezione introdotta**: si riutilizza la collezione MongoDB `SchoolDocuments` definita in `src/models/schoolDocument.js` con lo schema:
  - `schoolId`: `ObjectId`, riferimento obbligatorio a `Schools` (`ref: "School"`).
  - `title`: `String`, obbligatorio, con `trim: true`.
  - `description`: `String`, facoltativo, con `trim: true`.
  - `fileName`: `String`, obbligatorio (nome originale del file sanitizzato).
  - `mimeType`: `String`, obbligatorio (tipo MIME validato, es. `application/pdf`).
  - `fileSize`: `Number`, obbligatorio, dimensione in byte (`min: 0`).
  - `fileData`: `Buffer`, obbligatorio (payload binario; **mai** incluso nelle risposte di elenco o metadati JSON).
  - `active`: `Boolean`, default `true`.
  - `createdAt`, `updatedAt`: `Date`, timestamp automatici di Mongoose.
- **Indici**:
  - Indice composto esistente `{ schoolId: 1, active: 1 }` per query rapide sia lato studente (filtro `schoolId` + `active: true`) sia lato scuola (filtro `schoolId`).
- **Classi non persistite**: `SchoolDocumentRouter`, `SchoolDocumentController`, `AuthMiddleware` e middleware `multer` sono componenti software di controllo e gestione HTTP e non corrispondono ad alcuna entità persistita nel database.
