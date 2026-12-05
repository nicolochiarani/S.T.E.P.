# US-11 – Creazione e pubblicazione delle offerte di tirocinio


## User story
Come azienda o ente locale autenticato, voglio poter creare, personalizzare e pubblicare annunci di tirocinio specificando il target formativo e aggiungendo keyword e allegati, in modo da raggiungere in modo mirato gli studenti delle scuole superiori o dell'università.




## Criteri di accettazione
- AC-US11-01: Given un'azienda o un ente locale autenticato nella schermata di creazione offerta, When compila tutti i campi obbligatori (`title`, `activities`, `requirements`, `startDate`, `endDate`, `availableSpots`, `target`, `workMode`, `sector`, `description`) e opzionalmente carica un'immagine di copertina (max 2 MB) e fino a 3 allegati (max 3 MB ciascuno), Then il sistema valida i dati e i file inseriti.
- AC-US11-02: Given un'azienda o un ente locale in fase di compilazione dell'annuncio, When associa delle keyword personalizzate, Then il sistema le normalizza (lowercase e senza duplicati) salvandole per l'indicizzazione e la ricerca dell'annuncio.
- AC-US11-03: Given un tentativo di pubblicazione con campi obbligatori mancanti, date incoerenti (`endDate < startDate`) o file che superano formato/dimensione consentiti, When l'utente conferma l'invio, Then il sistema blocca il salvataggio restituendo 400 ed evidenzia visivamente i campi mancanti o non validi.
- AC-US11-04: Given dati validi inseriti dall'azienda/ente, When la creazione ha esito positivo, Then il sistema salva l'offerta su database in stato attivo, risponde 201 inviando una conferma visiva e rende l'offerta immediatamente ricercabile dagli studenti.
- AC-US11-05: Given un utente non autenticato o con ruolo diverso da `Company` (es. `Student` o `School`), When tenta di invocare la creazione di un'offerta, Then il sistema blocca l'operazione rispondendo 401 o 403.




## Architettura (impatto sul diagramma dei componenti)
- Componente `InternshipRouter` / `InternshipController` nel modulo di gestione offerte, esposto tramite `POST /api/v1/internships` e protetto dal middleware di autenticazione e verifica ruolo `auth` (`Company`).
- Integrazione con il middleware di parsing multipart in memoria (`multer`) per acquisire immagine e allegati e salvarli direttamente nella collezione MongoDB `Internships` (in regione UE, conforme a RNF8), oltre al riferimento relazionale verso la collezione `Companies` già definita in US-03.
- Il frontend utilizza una vista dedicata alla pubblicazione offerta (es. `CreateInternshipView`) collegata all'area riservata azienda, con validazione lato client e feedback visivo di errore o conferma pubblicazione.




## Classi (impatto sul diagramma delle classi)
- Internship: companyId, title, description, activities, requirements, startDate, endDate, availableSpots, target, workMode, sector, keywords, coverImage, attachments, status, createdAt, updatedAt.
- Company: vatNumber, name, email, passwordHash, role, profilePicture, description (modello già definito in US-03, referenziato tramite `companyId`).
- InternshipRouter / InternshipController: createInternship(req, res).
- AuthMiddleware: verifyToken(req, res, next), requireRole(role).
- UploadMiddleware: parseInternshipMedia(req, res, next).




## API endpoint
- POST /api/v1/internships: 201 con i dati dell'offerta creata (incluso `id` e stato `"active"`); 400 campi obbligatori mancanti, date non valide (`endDate < startDate`) o file non conformi per formato/dimensione; 401 token JWT mancante o non valido; 403 utente autenticato con ruolo diverso da `Company`.




## Schema DB
- Viene introdotta la nuova collezione persistita `Internships` su MongoDB con i seguenti campi:
  - `companyId` (ObjectId, riferimento obbligatorio a `Companies`),
  - `title`, `description`, `activities`, `requirements`, `sector` (String, obbligatori),
  - `startDate`, `endDate` (Date, obbligatori, con vincolo `endDate >= startDate`),
  - `availableSpots` (Number, intero >= 1, obbligatorio),
  - `target` (String enum: `["high_school", "university", "both"]`, obbligatorio),
  - `workMode` (String enum: `["onsite", "remote", "hybrid"]`, obbligatorio),
  - `keywords` (Array di String normalizzate, opzionale),
  - `coverImage` (Oggetto `{ filename, contentType, size, data: Buffer }`, opzionale, max 1 immagine),
  - `attachments` (Array di oggetti `{ filename, contentType, size, data: Buffer }`, opzionale, max 3 file),
  - `status` (String enum: `["active", "archived"]`, default `"active"`),
  - `createdAt`, `updatedAt` (Date, timestamp automatici per tracciabilità RNF7).
- Indici: indice composto/testuale su `status`, `target`, `sector`, `title`, `keywords` e `companyId` per garantire tempi di risposta inferiori ai 2 secondi (RNF4).
- Differenza rispetto alle classi: `InternshipRouter`, `InternshipController`, `AuthMiddleware` e `UploadMiddleware` non sono persistiti.