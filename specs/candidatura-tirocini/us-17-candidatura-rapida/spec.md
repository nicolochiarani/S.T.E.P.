# US-17 – Candidatura rapida e trasparenza sulla concorrenza


## User story
Come studente, voglio poter candidarmi direttamente dalla piattaforma allegando eventuali documenti aggiuntivi e visualizzando il numero di candidati, in modo da inoltrare la richiesta velocemente avendo piena trasparenza sul livello di concorrenza.

**Metadati**: RF-08 (Candidatura e visualizzazione concorrenza); UC-07 (Offerte preferite e candidatura rapida); CH-S.T.E.P. 04 (Trasparenza del livello di concorrenza); 4 Story Points; Valore: 5; epica `candidatura-tirocini` (Sprint 3); mockup di riferimento `MU-Fig.13` (Dettaglio offerta e contatore concorrenza, già predisposto in US-09) e `MU-Fig.14` (Schermata invio candidatura rapida con allegati).



## Criteri di accettazione
- **AC-US17-01 (Invio rapido della candidatura — MU-Fig.13 -> MU-Fig.14):** Given uno studente autenticato (`role === 'student'`) nella schermata di candidatura rapida (`MU-Fig.14`, raggiungibile dal pulsante *"Invia candidatura"* della scheda di dettaglio offerta `MU-Fig.13`), When compila la richiesta e invia una chiamata `multipart/form-data` verso `POST /api/v1/internships/:id/apply`, Then il sistema verifica l'idoneità dell'offerta (`status === 'active'` e `availableSpots > 0`), crea un nuovo record nella collezione `Applications` associandolo allo studente (`studentId`), all'offerta (`internshipId`) e alla scuola di appartenenza dello studente (`schoolId = student.schoolId`), imposta lo stato iniziale `"pending"`, inizializza lo storico `statusHistory` con `{ status: "pending", changedAt: Date, changedBy: req.user.id, role: "student" }`, risponde con codice `201 Created` e restituisce i dati della candidatura creata.
- **AC-US17-02 (Caricamento documenti facoltativi e compatibilità US-13/US-16):** Given uno studente in fase di candidatura, When allega il curriculum vitae (`cv`, file binario in formato `.pdf`, `.doc`, `.docx`, dimensione max 5 MB), facoltativamente la lettera di motivazione (`coverLetter`, max 5 MB) e fino a 3 allegati integrativi (`extraAttachments`, max 5 MB ciascuno per certificati o portfolio), Then il sistema elabora i file in memoria tramite `multer` salvando i rispettivi payload binari nei campi `fileSchema` (`filename`, `contentType`, `size`, `data: Buffer`), garantendo la piena compatibilità con la visualizzazione, il dettaglio e il download lato azienda (US-13) e lato scuola (US-16).
- **AC-US17-03 (Trasparenza sulla concorrenza — CH-S.T.E.P. 04):** Given uno studente autenticato che consulta la scheda dell'annuncio (`MU-Fig.13`) o accede alla schermata di invio candidatura (`MU-Fig.14`), When visualizza la pagina, Then il sistema mostra in modo chiaro il numero totale di candidati concorrenti (`applicationsCount`) che hanno già inviato una candidatura per quell'offerta (conteggio calcolato su MongoDB escludendo le sole candidature annullate `"cancelled"`), garantendo la rigorosa tutela della privacy e dell'anonimato dei singoli candidati (`RNF9`).
- **AC-US17-04 (Aggiornamento in tempo reale del contatore e stato candidatura):** Given uno studente che ha completato l'invio della candidatura con successo (`201 Created`), When ritorna alla scheda di dettaglio dell'offerta (`MU-Fig.13`), Then il contatore `applicationsCount` risulta incrementato in tempo reale, il flag booleano `hasApplied` per lo studente corrente risulta `true`, e il pulsante d'azione della scheda viene disabilitato mostrando la dicitura *"Già candidato"* / *"Already applied"*, prevenendo inoltri accidentali duplicati.
- **AC-US17-05 (Blocco candidature duplicate, offerte chiuse, RBAC e validazione):**
  - **Candidatura duplicata (`409 Conflict`, `UC-07` Eccezione 1):** se lo studente ha già una candidatura attiva o non annullata per la medesima offerta, il sistema blocca l'operazione rispondendo `409 Conflict` con `{ "error": "Hai già inviato una candidatura per questa offerta di tirocinio" }` e il frontend inibisce il comando;
  - **Offerta archiviata (`400 Bad Request`):** se l'offerta di tirocinio è in stato `"archived"`, il sistema blocca la candidatura rispondendo `400 Bad Request` con `{ "error": "Impossibile candidarsi a un'offerta di tirocinio archiviata" }`;
  - **Posti esauriti (`400 Bad Request`):** se l'offerta presenta `availableSpots === 0`, il sistema blocca l'inoltro rispondendo `400 Bad Request` con `{ "error": "Posti disponibili esauriti per questa offerta" }`;
  - **Controllo ruoli e sicurezza:** `401 Unauthorized` in assenza di token o con token non valido; `403 Forbidden` per utenti con ruolo diverso da `student` (es. `company`, `school`);
  - **Identificativo non valido o inesistente:** `400 Bad Request` se `:id` non è un ObjectId valido; `404 Not Found` se l'offerta di tirocinio non esiste nel database;
  - **Validazione allegati:** `400 Bad Request` se i file superano il limite di 5 MB per file o presentano estensioni/tipi MIME non ammessi.
- **Requisiti non funzionali:**
  - `RNF2` (Interfaccia responsive): layout responsive conforme a `MU-Fig.13` e `MU-Fig.14` per dispositivi desktop, tablet e smartphone.
  - `RNF3` (Multilingua): supporto bilingue completo ITA/ENG tramite `frontend/src/states/language.js` per tutte le etichette, il contatore di concorrenza, i campi di upload e i messaggi di notifica/errore.
  - `RNF4` (Efficienza e prestazioni): verifica dell'esistenza e salvataggio della candidatura entro 2 secondi grazie agli indici composti `{ studentId: 1, internshipId: 1 }` e `{ schoolId: 1 }` su `Applications`.
  - `RNF7` (Tracciabilità e storicizzazione): ogni candidatura viene immutabilmente inizializzata con `status: "pending"` e storico `statusHistory` quinquennale.
  - `RNF9` (Privacy e minimizzazione dati): l'indicatore di concorrenza fornisce solo un dato numerico aggregato anonimo (`applicationsCount`) senza esporre nominativi, email o profili di altri studenti.
  - `RNF10` (Sicurezza RBAC e comunicazioni): accesso vincolato al ruolo `student` con firma JWT.



## Architettura (impatto sul diagramma dei componenti)
- **Modulo gestione offerte e candidature**:
  - `src/controllers/internshipController.js` (o controller dedicato di candidatura): implementazione del metodo `applyForInternship(req, res)` esposto sulla rotta `POST /api/v1/internships/:id/apply`.
  - `src/routes/internshipRoutes.js`: registrazione della rotta protetta da `authenticateToken` e `requireRole("student")`, preceduta dal middleware `multer` per l'elaborazione dei file in memoria.
- **Middleware di gestione upload candidature**:
  - Configurazione `multer.memoryStorage()` per gestire i campi file `multipart/form-data`:
    - `cv` (max 1 file, max 5 MB, formati: PDF, DOC, DOCX);
    - `coverLetter` (max 1 file, max 5 MB, formati: PDF, DOC, DOCX);
    - `extraAttachments` (max 3 file, max 5 MB ciascuno, formati: PDF, DOC, DOCX, JPEG, PNG).
- **Integrazione con le collezioni MongoDB preesistenti**:
  - `Applications`: creazione del nuovo record con `studentId = req.user.id`, `internshipId = req.params.id`, `schoolId = student.schoolId`, buffer binari degli allegati, `status: "pending"` e voce iniziale in `statusHistory`.
  - `Internships`: verifica esistenza, stato (`active`), posti disponibili (`availableSpots > 0`) e conteggio concorrenti (`applicationsCount` già calcolato in US-09).
  - `Students`: lettura anagrafica studente e identificazione della scuola associata (`schoolId`).
  - `Schools`: lettura denominazione istituto per conferme e storico.
  - `Companies`: proprietaria dell'annuncio.
- **Frontend S.T.E.P.**:
  - `frontend/src/views/InternshipDetailView.vue` (`MU-Fig.13`, già completato in US-09): il pulsante **"Invia candidatura"** invia alla rotta `/internships/:id/apply`, disabilitandosi automaticamente se `hasApplied === true`, se l'offerta è archiviata o se i posti sono esauriti.
  - `frontend/src/views/InternshipApplyView.vue` (`MU-Fig.14`, nuovo): schermata di candidatura rapida con riepilogo offerta, box di trasparenza concorrenza (*"X studenti già candidati"*), riepilogo profilo studente, aree di upload drag&drop per CV, lettera di motivazione ed allegati extra, pulsante primario teal `Invia candidatura` e gestione feedback visivo.
  - `frontend/src/router/index.js`: registrazione della nuova rotta protetta `/internships/:id/apply` per `role === 'student'`.



## Classi (impatto sul diagramma delle classi)
- `Application`: studentId (ref `Student`), internshipId (ref `Internship`), schoolId (ref `School`), status (default `"pending"`), cv, coverLetter, extraAttachments, statusHistory, createdAt, updatedAt (classe persistita in `src/models/application.js`, creata in scrittura da questa US e letta da US-13, US-14, US-16).
- `Internship`: companyId, title, availableSpots, status (modello persistito in `src/models/internship.js`, letto per verificare la validità dell'offerta e i posti disponibili).
- `Student`: name, surname, email, schoolId, role, favoriteInternships (modello persistito in `src/models/student.js`, letto per anagrafica e per ricavare `schoolId`).
- `School`: name, domain, email (modello persistito in `src/models/school.js`).
- `Company`: name, email (modello persistito in `src/models/company.js`).
- `InternshipRouter` / `ApplicationRouter`: componenti Express per l'esposizione degli endpoint REST.
- `InternshipApplyController`: controller applicativo con il metodo `applyForInternship(req, res)`.
- `UploadMiddleware`: configurazione `multer` con `memoryStorage()` per l'acquisizione in memoria dei file binari.
- `AuthMiddleware`: `authenticateToken`, `requireRole("student")` (`src/middleware/auth.js`).



## API endpoint

### 1. POST /api/v1/internships/:id/apply
- **Metodo**: `POST`
- **Autenticazione**: Bearer Token JWT (ruolo `student`).
- **Content-Type**: `multipart/form-data`.
- **Parametri URL**: `id` (ObjectId dell'offerta di tirocinio).
- **Body / File allegati**:
  - `cv` (File binario, facoltativo/consigliato, max 5 MB, formati: PDF, DOC, DOCX);
  - `coverLetter` (File binario, facoltativo, max 5 MB, formati: PDF, DOC, DOCX);
  - `extraAttachments` (File binari multipli, max 3 file, max 5 MB ciascuno, formati: PDF, DOC, DOCX, JPEG, PNG);
  - `notes` (String, facoltativo, eventuale messaggio o nota di presentazione dello studente).
- **Risposte HTTP**:
  - `201 Created`: Candidatura inviata con successo. Restituisce l'oggetto JSON con metadati della candidatura (`id`, `studentId`, `internshipId`, `schoolId`, `status: "pending"`, metadati allegati senza buffer binari, `createdAt`).
  - `400 Bad Request`: `id` offerta non valido, offerta archiviata (`status === 'archived'`), posti disponibili esauriti (`availableSpots === 0`), file superiori a 5 MB o formati non supportati.
  - `401 Unauthorized`: Token JWT mancante o non valido.
  - `403 Forbidden`: Ruolo utente diverso da `student`.
  - `404 Not Found`: Offerta di tirocinio non trovata nel database.
  - `409 Conflict`: Candidatura già inviata dallo studente per questa offerta e non annullata (`hasApplied === true`).
  - `500 Internal Server Error`: Errore interno del server durante l'elaborazione o il salvataggio.

### 2. GET /api/v1/internships/:id (già esistente da US-09, riutilizzato)
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `student`).
- **Descrizione**: Restituisce la scheda completa dell'annuncio (`MU-Fig.13`) includendo in tempo reale `applicationsCount` (numero totale concorrenti), `interestedCount`, `isFavorite` e `hasApplied` per lo studente corrente.



## Schema DB
- **Nessuna nuova collezione o modifica allo schema del database richiesta**:
  - Si riutilizza la collezione MongoDB `Applications` già definita in `src/models/application.js` con i campi:
    - `studentId` (ObjectId, ref `Student`, obbligatorio);
    - `internshipId` (ObjectId, ref `Internship`, obbligatorio);
    - `schoolId` (ObjectId, ref `School`, ereditato automaticamente da `student.schoolId`);
    - `cv`, `coverLetter`, `extraAttachments` (embedded subdocument `fileSchema` con `filename`, `contentType`, `size`, `data: Buffer`);
    - `status` (String, default `"pending"`);
    - `statusHistory` (array di subdocument con `{ status: "pending", changedAt: Date, changedBy: ObjectId, role: "student" }`);
    - `createdAt`, `updatedAt` (timestamp automatici Mongoose).
  - Indice composto esistente `{ studentId: 1, internshipId: 1 }` per il controllo immediato delle candidature duplicate e tempi di risposta < 2s (`RNF4`).
- **Classi non persistite**: `InternshipRouter`, `InternshipApplyController`, `UploadMiddleware` e `AuthMiddleware` sono componenti software applicativi e non corrispondono ad alcuna entità persistita nel database.
