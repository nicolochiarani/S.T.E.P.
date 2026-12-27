# Piano – US-10 Download della modulistica burocratica scolastica

## 1. Obiettivo e architettura della soluzione

### Obiettivo
Completare la fruizione dei documenti burocratici per i tirocini lato studente (`role === 'student'`), abilitando nella vista `SchoolDocumentsView.vue` (`MU-Fig.15`) e nelle API dedicate:
1. Il download del singolo file originale attivo (`.pdf`, `.docx`, `.odt`, `.png`, ecc.) con corretti header HTTP `Content-Type` e `Content-Disposition` (`RF-09`, `UC-08`, `AC-US10-01`, `AC-US10-02`);
2. Il download massivo di tutti i modelli burocratici attivi della scuola in un unico archivio compresso `.zip`, generato dinamicamente in memoria (`AC-US10-03`, `UC-08` Estensione 1);
3. La garanzia dell'isolamento multi-tenant e della sicurezza: lo studente può accedere esclusivamente ai file della propria scuola (`student.schoolId === document.schoolId`) che risultano marcati come attivi (`active: true`) dalla scuola (US-15), con blocco immediato `403 Forbidden` per file di altri istituti e `404 Not Found` per file disattivati o inesistenti (`AC-US10-04`).

### Architettura Backend
- **Controller & Router (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`)**:
  - Estensione del controller dell'area studente (che già espone l'elenco metadati `GET /api/v1/students/me/school-documents` da US-06) con due nuovi metodi:
    1. `downloadSingleSchoolDocument(req, res)`: verifica identità studente, lookup documento con `active: true` e `schoolId === student.schoolId`, stream binario `200 OK` del campo `fileData`;
    2. `downloadAllSchoolDocuments(req, res)`: verifica identità studente, estrazione di tutti i record con `{ schoolId: student.schoolId, active: true }`, compressione in memoria via `JSZip` e invio dell'archivio `.zip` (`Content-Type: application/zip`, `Content-Disposition: attachment; filename="modulistica-<domain>.zip"`). Se non vi sono documenti attivi, risponde `404 Not Found` impedendo la generazione di zip vuoti.
  - Registrazione nel router `src/routes/studentAreaRoutes.js` (montato su `/api/v1/students/me`):
    - `router.get("/school-documents", getSchoolDocuments);` (già esistente)
    - `router.get("/school-documents/download-all", downloadAllSchoolDocuments);` (**ATTENZIONE: registrato prima della rotta parametrica**)
    - `router.get("/school-documents/:docId/download", downloadSingleSchoolDocument);`
- **Libreria di Compressione (`JSZip`)**:
  - Verifica della presenza di `jszip` in `package.json`: la libreria è **già presente** (`"jszip": "^3.10.2"`), per cui non è richiesta alcuna installazione npm aggiuntiva.
  - Generazione dell'archivio completamente in memoria tramite `zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" })`, garantendo efficienza, assenza di file temporanei su filesystem e rispetto dei tempi di risposta < 2s (`RNF4`).

### Architettura Frontend
- **Vista Modulistica (`frontend/src/views/SchoolDocumentsView.vue`, `MU-Fig.15`)**:
  - **Download singolo**: abilitazione del pulsante di download su ciascuna card documento dell'elenco, rimuovendo la disabilitazione e il badge provvisorio "US-10", associando il click alla funzione `handleDownloadSingle(doc)` che invoca `GET /api/v1/students/me/school-documents/:docId/download`, converte la risposta in `Blob` e attiva il download nel browser.
  - **Download cumulativo (.zip)**: inserimento nell'header della card principale di un pulsante primario *"Scarica tutto (.zip)"* / *"Download all (.zip)"* con icona archivio e spinner di caricamento, visibile e attivo solo se sono presenti documenti (`documents.length > 0`), che invoca `GET /api/v1/students/me/school-documents/download-all` e scarica l'archivio compresso.
  - **Stato vuoto e notifiche**: messaggio informativo dedicato se la scuola non ha documenti attivi, con disabilitazione dei controlli di download e alert inline in caso di errore di rete o risposta HTTP non-200.
  - **Dizionari bilingue (`frontend/src/states/language.js`)**: aggiornamento delle chiavi bilingue ITA/ENG (`RNF3`).



## 2. Specifiche UI/UX Frontend (Mockup MU-Fig.15)

L'interfaccia utente perfeziona la schermata `SchoolDocumentsView.vue` (`MU-Fig.15`, raggiungibile dal pulsante *"Scarica modulistica"* dell'area riservata studente `MU-Fig.7`):

1. **Header e Sezione Principale**:
   - Barra superiore con freccia indietro (ritorno all'area riservata `/profile`) e icona Home (ritorno a `/student/dashboard`).
   - Badge superiore con il nome dell'istituto e la tipologia (`school.name`, `school.schoolType`).
   - Titolo della pagina (*"Modulistica Scolastica"* / *"School Documents"*) e sottotitolo descrittivo.

2. **Pulsante Primario "Scarica tutto (.zip)"**:
   - Posizionato nella barra azioni superiore dell'header della card (accanto al pulsante *"Area Riservata"*).
   - Stile coerente con la palette S.T.E.P.: pillola in verde acqua/teal (`bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full`), con icona SVG di download/archivio compresso e testo bilingue (*"Scarica tutto (.zip)"* / *"Download all (.zip)"*).
   - Se `documents.length === 0`: il pulsante non viene mostrato oppure è disabilitato con tooltip esplicito.
   - Durante il download: mostra uno spinner animato inline e il testo *"Creazione archivio..."* / *"Generating archive..."*, prevenendo click multipli concorrenti.

3. **Pulsanti di Download Singolo per ciascun Modulo (`MU-Fig.15`)**:
   - Sulle card dei singoli documenti, il pulsante di download viene abilitato:
     - Rimozione della proprietà `disabled` e del badge grigio provvisorio `"US-10"`;
     - Stile attivo in verde acqua/teal (`bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold text-xs rounded-full shadow-xs cursor-pointer`);
     - Testo bilingue: *"Scarica modulo"* / *"Download form"*;
     - Al click: avvia il download del singolo file originale preservandone il nome (`fileName`) e l'estensione, con spinner di caricamento individuale durante la ricezione dello stream.

4. **Stato Vuoto e Feedback Operativo**:
   - Se la scuola non ha ancora caricato moduli attivi (`documents.length === 0`), viene mostrata la card centrale informativa con icona dedicata e testo chiaro: *"La tua scuola non ha ancora caricato documenti attivi per i tirocini."* (`UC-08` eccezione 1).
   - Alert temporanei in stile rose (`bg-rose-50 border-rose-200 text-rose-800`) in caso di errore di connessione o rifiuto da parte del server (`400`, `401`, `403`, `404`, `500`).
   - Piena responsività desktop e mobile conforme a `RNF2`.



## 3. Piano di implementazione suddiviso in Task

Le task devono essere eseguite in sequenza rigorosa, una alla volta, verificando il corretto funzionamento di ciascun blocco prima di procedere al successivo. **Non modificare file di altre epiche o funzionalità se non per i collegamenti strettamente necessari**:

### Task 1: Controller e Router Backend (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`)
- **File coinvolti**:
  - `src/controllers/studentAreaController.js` (modifica)
  - `src/routes/studentAreaRoutes.js` (modifica)
- **Dettagli implementativi**:
  - Import di `JSZip from "jszip"` in `src/controllers/studentAreaController.js`.
  - Implementazione di `downloadSingleSchoolDocument(req, res)`:
    - Verifica identità dello studente tramite `findStudentByIdSafe(req.user.id)` (`404` se studente non trovato);
    - Validazione dell'ObjectId `req.params.docId` (`400` o `404`);
    - Lookup del documento: `SchoolDocument.findById(docId)`;
    - Se il documento non esiste o è disattivato (`active !== true`), restituzione di `404 Not Found` (`AC-US10-04`);
    - Verifica proprietà e isolamento multi-tenant: se `doc.schoolId.toString() !== student.schoolId.toString()`, restituzione immediata di `403 Forbidden` (`AC-US10-04`);
    - Sanitizzazione del nome file per l'header `Content-Disposition`: `attachment; filename="<sanitizedFileName>"`;
    - Impostazione degli header `Content-Type: <doc.mimeType>`, `Content-Length: <doc.fileSize>` e invio del buffer `doc.fileData` con `res.status(200).send(...)` (`AC-US10-02`).
  - Implementazione di `downloadAllSchoolDocuments(req, res)`:
    - Verifica identità studente e lookup della scuola associata (`student.schoolId`) per recuperare il dominio (`school.domain`);
    - Query dei soli documenti attivi della scuola: `SchoolDocument.find({ schoolId: student.schoolId, active: true })`;
    - Se non ci sono documenti attivi (`docs.length === 0`), restituzione di `404 Not Found` con payload JSON `{ error: "Nessun documento attivo disponibile per il download" }` (`AC-US10-03`);
    - Creazione istanza `new JSZip()` e aggiunta in memoria di ciascun file con `zip.file(doc.fileName, doc.fileData)`;
    - Gestione automatica di eventuali collisioni di nomi file identici tramite suffisso progressivo;
    - Generazione buffer zip asincrono con `zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } })`;
    - Definizione del nome archivio: `modulistica-${school.domain || 'istituto'}.zip`;
    - Impostazione header `Content-Type: application/zip`, `Content-Disposition: attachment; filename="..."`, `Content-Length: zipBuffer.length` e invio con `res.status(200).send(zipBuffer)` (`AC-US10-03`).
  - Registrazione delle rotte in `src/routes/studentAreaRoutes.js`:
    - `router.get("/school-documents/download-all", downloadAllSchoolDocuments);` (**ATTENZIONE: posizionato PRIMA di `/:docId/download` per evitare shadowing**);
    - `router.get("/school-documents/:docId/download", downloadSingleSchoolDocument);`
    - Entrambe le rotte ereditano i middleware di router `authenticateToken` e `requireRole("student")`.

### Task 2: Aggiornamento Contratto API OpenAPI 3 (`docs/openapi3.yaml`)
- **File coinvolti**:
  - `docs/openapi3.yaml` (modifica)
- **Dettagli implementativi**:
  - Aggiunta sotto il tag `StudentArea` dei due nuovi percorsi REST:
    - `GET /students/me/school-documents/download-all` con risposta `200` binaria (`Content-Type: application/zip`), `401`, `403`, `404` (se nessun documento attivo) e `500`;
    - `GET /students/me/school-documents/{docId}/download` con parametro path `docId`, risposta `200` binaria (`application/octet-stream`, `application/pdf`), `400`, `401`, `403` (isolamento scuola), `404` e `500`.
  - Verifica della validità sintattica del file con parser YAML (`js-yaml`).

### Task 3: Suite di Test Automatici (`test/candidatura-tirocini/schoolDocumentsDownload.test.js`)
- **File coinvolti**:
  - `test/candidatura-tirocini/schoolDocumentsDownload.test.js` (nuovo)
- **Dettagli implementativi**:
  - Configurazione suite Jest + Supertest con `MongoMemoryServer` e fixture dedicate (Scuola A, Scuola B per test multi-tenant, Studente A di Scuola A, Studente B di Scuola B, documenti attivi e disattivati).
  - Copertura dei casi di test:
    - `AC-US10-01`: consultazione elenco moduli attivi tramite `GET /api/v1/students/me/school-documents` e verifica dell'esclusione di `fileData`;
    - `AC-US10-02`: download con successo del singolo file originale (`200 OK`, verifica `Content-Type`, `Content-Disposition` con filename corretto, e uguaglianza del Buffer scaricato rispetto all'originale);
    - `AC-US10-03`: download massivo in unico archivio `.zip` (`200 OK`, verifica `Content-Type: application/zip`, magic bytes zip `PK\x03\x04` / `0x50 0x4B 0x03 0x04`, unzipping con `JSZip` e verifica dell'integrità di tutti i file contenuti);
    - `AC-US10-03` (caso vuoto): risposta `404 Not Found` per download massivo `.zip` se la scuola non ha documenti attivi;
    - `AC-US10-04` (isolamento multi-tenant): risposta `403 Forbidden` se lo Studente A tenta di scaricare un documento appartenente alla Scuola B;
    - `AC-US10-04` (documenti disattivati): risposta `404 Not Found` se lo studente tenta di scaricare un documento con `active: false`;
    - `AC-US10-04` (sicurezza RBAC): `401 Unauthorized` in assenza di token o con token malformato; `403 Forbidden` con token di ruolo `school` o `company`; `404 Not Found` per `docId` inesistente o non ObjectId;
    - Verifica di non regressione: esecuzione di `npm test` con esito positivo al 100% su tutti i test del repository (163+ test verdi).

### Task 4: Aggiornamento Frontend, Bilinguismo e Build
- **File coinvolti**:
  - `frontend/src/views/SchoolDocumentsView.vue` (modifica)
  - `frontend/src/states/language.js` (modifica)
- **Dettagli implementativi**:
  - Aggiornamento dizionario in `frontend/src/states/language.js`: aggiunta delle chiavi per *"Scarica tutto (.zip)"*, *"Creazione archivio in corso..."*, *"Download modulo"*, notifiche di successo ed errore download.
  - Modifica di `frontend/src/views/SchoolDocumentsView.vue` (`MU-Fig.15`):
    - Rimozione della disabilitazione e del badge provvisorio `"US-10"` dai pulsanti di download dei singoli file;
    - Implementazione del metodo `downloadSingleDocument(doc)` con chiamata `fetch` autenticata verso `/school-documents/${doc.id}/download`, conversione `Blob` e avvio automatico del download;
    - Aggiunta nell'header della card del pulsante primario *"Scarica tutto (.zip)"* con spinner e chiamata a `/school-documents/download-all`;
    - Gestione alert inline per eventuali errori di download (`400`, `401`, `403`, `404`, `500`);
    - Verifica del corretto adattamento responsive su mobile e desktop (`RNF2`).
  - Esecuzione del build di produzione con `npm run build` in `frontend/` verificando l'assenza di errori Vite/Vue.



## 4. Strategia di verifica e Definition of Done (DoD)

La User Story US-10 sarà considerata completata e pronta per il merge solo al soddisfacimento dei seguenti criteri:

1. **Specifiche e contratti**:
   - `specs/candidatura-tirocini/intent.md` e `specs/candidatura-tirocini/us-10-download-modulistica/spec.md` approvati e allineati ai criteri di accettazione;
   - `docs/openapi3.yaml` aggiornato e sintatticamente valido con la specifica degli endpoint di download singolo e cumulativo;
   - `docs/backlog.md` aggiornato segnando la US-10 come completata.

2. **Qualità del codice e standard architetturali**:
   - Rispetto rigoroso dello stack ES Modules (`import`/`export`, nessun `require`);
   - Nessuna scrittura non autorizzata su MongoDB (operazione in sola lettura);
   - Riutilizzo della libreria `jszip` già inclusa in `package.json`, con compressione in memoria via Buffer (nessun file temporaneo su disco);
   - Isolamento multi-tenant rigoroso tra istituti scolastici basato su `student.schoolId`;
   - Rigorosa esclusione dei documenti disattivati (`active: false`) da entrambi i flussi di download.

3. **Copertura Test**:
   - Nuova suite `test/candidatura-tirocini/schoolDocumentsDownload.test.js` passata con successo (100% test verdi);
   - Verifica dei magic bytes zip `PK\x03\x04` e dell'integrità dei file decompressi;
   - Controllo di non regressione: tutti i 163 test preesistenti delle altre User Story passano senza errori (`npm test`).

4. **Frontend & UX**:
   - Piena conformità visiva e funzionale al mockup `MU-Fig.15`;
   - Funzionalità di download singolo e cumulativo testata e funzionante con `Blob` nel browser;
   - Supporto bilingue ITA/ENG funzionante per tutte le sezioni;
   - Compilazione del frontend tramite `npm run build` completata con `0 errori`.



## 5. Decisioni

- **Riutilizzo di `jszip` già presente in `package.json`**: la libreria `"jszip": "^3.10.2"` è già presente nelle dipendenze del progetto. Viene utilizzata per costruire in memoria il file compresso `.zip` tramite streaming asincrono Node.js (`type: "nodebuffer"`), evitando qualsiasi scrittura temporanea su disco locale a vantaggio delle prestazioni e della pulizia del server.
- **Risoluzione delle collisioni di routing Express**: per evitare che la stringa fissa `"download-all"` venga interpretata come parametro dinamico `:docId`, la rotta `GET /school-documents/download-all` viene registrata rigorosamente **prima** di `GET /school-documents/:docId/download` all'interno di `src/routes/studentAreaRoutes.js`.
- **Filtro assoluto sui soli documenti attivi (`active: true`)**: in conformità a quanto stabilito in US-06 e US-15, lo studente può accedere e scaricare unicamente i documenti contrassegnati come attivi dalla propria scuola. Eventuali richieste dirette su documenti con `active === false` restituiscono `404 Not Found`, impedendo la fuga di bozze o modelli archiviati dalla segreteria scolastica.
- **Isolamento multi-tenant pervasivo**: sia il download del singolo file sia la generazione dello zip verificano che il documento appartenga esattamente alla scuola a cui lo studente è collegato (`Student.schoolId`), rispondendo `403 Forbidden` in caso di difformità tra istituti.
- **Nome parlante dell'archivio compresso**: l'archivio compresso scaricato viene denominato `modulistica-<domain>.zip` (utilizzando il dominio istituzionale della scuola dello studente, es. `modulistica-itismarconi.edu.zip`), offrendo un riferimento immediato per lo studente.
