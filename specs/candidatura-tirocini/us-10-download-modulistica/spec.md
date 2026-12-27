# US-10 – Download della modulistica burocratica scolastica


## User story
Come utente studente, voglio poter scaricare singolarmente o in un unico archivio compresso (.zip) la modulistica burocratica messa a disposizione dalla mia scuola, in modo da disporre di tutti i documenti ufficiali necessari per attivare e regolarizzare il tirocinio.

**Metadati**: RF-09 (Download della modulistica burocratica); UC-08 (Download della modulistica - Studente); 2 Story Points; Valore: 4; epica `candidatura-tirocini` (Sprint 3); mockup di riferimento `MU-Fig.15` (Modulistica) e `MU-Fig.7` (Area riservata studente).



## Criteri di accettazione
- **AC-US10-01 (Consultazione elenco moduli attivi della propria scuola):** Given uno studente autenticato (`role === 'student'`) nella sezione della modulistica (`GET /api/v1/students/me/school-documents`), When il sistema interroga il database, Then restituisce codice `200 OK` con i dati della scuola associata e l'elenco dei soli documenti attivi (`active: true`) caricati dal proprio istituto (`SchoolDocument.schoolId === student.schoolId`), privi del buffer binario `fileData` (con `id`, `title`, `description`, `fileName`, `mimeType`, `fileSize`, `createdAt`), con i controlli di download abilitati sia per il singolo file che per il download cumulativo; se la scuola non ha documenti attivi, restituisce `200 OK` con `documents: []` e messaggio informativo dedicato (`UC-08` eccezione 1) e i controlli di download vengono disabilitati.
- **AC-US10-02 (Download singolo file originale):** Given uno studente autenticato, When richiede il download di un documento attivo della propria scuola (`GET /api/v1/students/me/school-documents/:docId/download`), Then il sistema estrae il payload binario originale da `SchoolDocument`, imposta gli header `Content-Type: <mimeType>` e `Content-Disposition: attachment; filename="<fileName>"`, risponde con codice `200 OK` e trasmette lo stream binario originale del file al browser.
- **AC-US10-03 (Download massivo in unico archivio compresso .zip):** Given uno studente autenticato il cui istituto ha caricato almeno un documento attivo, When richiede il download dell'intera modulistica (`GET /api/v1/students/me/school-documents/download-all`), Then il sistema genera dinamicamente in memoria (tramite libreria `jszip`) un archivio compresso `.zip` contenente tutti i documenti attivi della scuola con i rispettivi nomi file originali, imposta `Content-Type: application/zip` e `Content-Disposition: attachment; filename="modulistica-<domain>.zip"` e risponde `200 OK` trasmettendo il flusso dell'archivio (`UC-08` Estensione 1); se la scuola non ha alcun documento attivo, risponde `404 Not Found` (o `400 Bad Request`) impedendo la generazione di archivi vuoti.
- **AC-US10-04 (Isolamento multi-tenant, sicurezza RBAC e gestione errori):** Given una richiesta priva di header `Authorization` o con token JWT non valido/scaduto, When viene invocato qualsiasi endpoint di download modulistica, Then il sistema risponde `401 Unauthorized`; Given una richiesta con token di ruolo diverso da `student` (es. `school`, `company`), Then risponde `403 Forbidden`; Given un tentativo di download di un documento appartenente a una scuola diversa da quella dello studente (`document.schoolId !== student.schoolId`), Then risponde `403 Forbidden` garantendo l'isolamento multi-tenant tra istituti; Given un identificativo `:docId` non valido (non ObjectId), inesistente a database o associato a un documento disattivato (`active: false`), Then risponde `404 Not Found` (`UC-08` eccezione 2).
- **AC-US10-05 (Interfaccia utente responsive e bilingue — MU-Fig.15):** La vista `SchoolDocumentsView.vue` (`MU-Fig.15`), raggiungibile dal pulsante "Scarica modulistica" di `MU-Fig.7`, abilita il pulsante di download su ciascun documento attivo (rimuovendo il contrassegno provvisorio US-10) e integra il pulsante primario *"Scarica tutto (.zip)"* nell'header della card; la vista gestisce lo stato di caricamento con spinner durante la creazione dello zip, visualizza banner informativi/alert in caso di errore, attiva il download via `Blob` e `URL.createObjectURL` ed è conforme a `RNF2` (responsività mobile/desktop) e `RNF3` (supporto bilingue ITA/ENG).
- **Requisiti non funzionali:**
  - `RNF2` (Interfaccia responsive): layout responsive conforme a `MU-Fig.15` per desktop e mobile.
  - `RNF3` (Multilingua): supporto bilingue completo ITA/ENG tramite `frontend/src/states/language.js` per intestazioni, pulsanti di download singolo e zip, messaggi di caricamento e alert di errore.
  - `RNF4` (Efficienza e prestazioni): tempi di risposta inferiori a 2 secondi grazie all'indice composto `{ schoolId: 1, active: 1 }` su `SchoolDocuments` e alla generazione dell'archivio zip in memoria tramite streaming Buffer.
  - `RNF8` (Localizzazione dati UE): archiviazione e gestione dati conforme alle normative europee su storage MongoDB.
  - `RNF9` / `RNF10` (Privacy e sicurezza RBAC): accesso vincolato al ruolo `student` e limitato rigorosamente alla scuola associata (`Student.schoolId`).



## Architettura (impatto sul diagramma dei componenti)
- **Estensione del modulo di gestione area studente**:
  - `src/controllers/studentAreaController.js`: aggiunta dei metodi `downloadSingleSchoolDocument` (estrazione e streaming del singolo file con verifica di appartenenza alla scuola dello studente e `active: true`) e `downloadAllSchoolDocuments` (aggregazione in memoria dei documenti attivi della scuola e serializzazione `.zip` tramite `JSZip`).
  - `src/routes/studentAreaRoutes.js`: registrazione delle rotte `GET /school-documents/download-all` e `GET /school-documents/:docId/download` montate sotto `/api/v1/students/me`, protette con `authenticateToken` e `requireRole("student")`.
  - **Vincolo di routing**: la rotta `/school-documents/download-all` deve essere montata prima della rotta parametrica `/school-documents/:docId/download` per prevenire collisioni di routing.
- **Modulo di compressione in memoria**:
  - Utilizzo della libreria pura JavaScript `jszip` (già presente nelle `dependencies` in `package.json`), per generare l'archivio compresso `.zip` completamente in memoria via `JSZip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })`, senza scritture temporanee su filesystem né dipendenze binarie native.
- **Integrazione con le collezioni MongoDB preesistenti**:
  - `SchoolDocuments`: estrazione in sola lettura dei documenti con `schoolId === student.schoolId` e `active === true` (sfruttando l'indice `{ schoolId: 1, active: 1 }`), includendo `fileData` solo durante le chiamate di download.
  - `Students`: recupero dell'istituto associato (`student.schoolId`).
  - `Schools`: lettura del dominio istituzionale per la denominazione parlante dell'archivio zip (`modulistica-<domain>.zip`).
- **Frontend S.T.E.P.**:
  - Aggiornamento della vista esistente `SchoolDocumentsView.vue` (`MU-Fig.15`):
    - Abilitazione del pulsante di download su ciascun elemento dell'elenco con stile teal `#3b9aa2`, icona download e download via `Blob`;
    - Inserimento nell'header del pulsante primario *"Scarica tutto (.zip)"*;
    - Gestione dello stato di caricamento inline con spinner e blocco se la scuola non ha documenti attivi;
    - Aggiornamento delle traduzioni bilingue in `language.js`.



## Classi (impatto sul diagramma delle classi)
- `SchoolDocument`: schoolId (ref `School`), title, description, fileName, mimeType, fileSize, fileData (Buffer), active (Boolean), createdAt, updatedAt (modello persistito in `src/models/schoolDocument.js`, letto in sola lettura).
- `Student`: name, surname, email, schoolId, role (modello persistito in `src/models/student.js`, letto per determinare l'istituto di riferimento dello studente).
- `School`: name, schoolType, domain (modello persistito in `src/models/school.js`, letto per intestazioni e filename zip).
- `StudentAreaRouter`: router Express (`src/routes/studentAreaRoutes.js`).
- `StudentAreaController`: controller (`src/controllers/studentAreaController.js`) con i nuovi metodi:
  - `downloadSingleSchoolDocument(req, res)`
  - `downloadAllSchoolDocuments(req, res)`
- `JSZip` / `ZipGenerator`: classe/utility di compressione per la serializzazione di stream binari in formato ZIP.
- `AuthMiddleware`: `authenticateToken(req, res, next)`, `requireRole(role)` (`src/middleware/auth.js`).



## API endpoint

### 1. GET /api/v1/students/me/school-documents
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `student`).
- **Descrizione**: Restituisce i metadati di tutti i documenti attivi (`active: true`) della scuola di appartenenza dello studente, escludendo il buffer binario `fileData` (già predisposto in US-06).
- **Risposte HTTP**:
  - `200 OK`: `{ "school": { "id", "name", "schoolType" }, "documents": [ { "id", "title", "description", "fileName", "mimeType", "fileSize", "createdAt" } ], "message"?: string }`.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo diverso da `student`.
  - `404 Not Found`: Studente o scuola associata non trovati.
  - `500 Internal Server Error`: Errore interno del server.

### 2. GET /api/v1/students/me/school-documents/:docId/download
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `student`).
- **Parametri URL**: `docId` (ObjectId del documento da scaricare).
- **Descrizione**: Consente allo studente di scaricare il singolo file originale di un documento attivo della propria scuola.
- **Risposte HTTP**:
  - `200 OK`: Stream binario del file originale con header `Content-Type: <mimeType>`, `Content-Disposition: attachment; filename="<fileName>"` e `Content-Length`.
  - `400 Bad Request`: `docId` malformato.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non autorizzato o documento appartenente a un'altra scuola (`document.schoolId !== student.schoolId`).
  - `404 Not Found`: Documento non trovato o disattivato (`active: false`).
  - `500 Internal Server Error`: Errore interno del server.

### 3. GET /api/v1/students/me/school-documents/download-all
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `student`).
- **Descrizione**: Genera in memoria e restituisce un archivio compresso `.zip` contenente tutti i documenti attivi della scuola dello studente.
- **Risposte HTTP**:
  - `200 OK`: File binario compresso con header `Content-Type: application/zip`, `Content-Disposition: attachment; filename="modulistica-<domain>.zip"` e `Content-Length`.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo diverso da `student`.
  - `404 Not Found`: Studente non trovato, scuola non trovata o nessun documento attivo disponibile per generare l'archivio.
  - `500 Internal Server Error`: Errore interno durante la generazione dell'archivio compresso.



## Schema DB
- **Nessuna nuova collezione o modifica allo schema del database**: la User Story US-10 opera esclusivamente in sola lettura sulle collezioni già definite nel repository:
  - `SchoolDocuments`: estrazione dei record dove `{ schoolId: student.schoolId, active: true }`, includendo `fileData` unicamente durante il download del singolo file o la generazione del pacchetto `.zip`.
  - `Students`: consultazione di `schoolId` dello studente autenticato.
  - `Schools`: consultazione di `domain` e `name` della scuola.
- **Indici utilizzati**:
  - Indice composto esistente `{ schoolId: 1, active: 1 }` su `SchoolDocuments`, che garantisce query rapide e filtraggio selettivo dei soli documenti attivi della scuola nel pieno rispetto di `RNF4`.
  - Indice predefinito `_id` su `Students` e `Schools`.
- **Classi non persistite**: `StudentAreaRouter`, `StudentAreaController`, `JSZip` e `AuthMiddleware` sono componenti software applicativi di routing, business logic, compressione in memoria e sicurezza e non corrispondono ad alcuna entità persistita nel database.
