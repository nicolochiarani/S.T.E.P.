# US-16 – Conferma e attivazione formale del tirocinio da parte della scuola


## User story
Come referente di un istituto scolastico o ateneo universitario autenticato, voglio poter visualizzare le richieste di tirocinio pre-accettate dalle aziende per i miei studenti, esaminarne la documentazione e confermare formalmente l'attivazione del percorso oppure rifiutarla motivatamente, in modo da completare l'iter burocratico digitale e garantire la copertura curriculare e assicurativa del tirocinante.

**Metadati**: RF-14 (Conferma e attivazione del tirocinio - Scuola); UC-13 (Conferma e attivazione del tirocinio); 4 Story Points; epica `gestione-scuola` (Sprint 5); mockup di riferimento `MU-Fig.25` (Homepage utente scuola), `MU-Fig.28` (Richieste di tirocinio), `MU-Fig.29` (Dettagli tirocinio).



## Criteri di accettazione
- **AC-US16-01 (Consultazione elenco richieste di tirocinio in sospeso — MU-Fig.28):** Given un referente scolastico autenticato (`role === 'school'`) che accede alla sezione delle richieste di tirocinio (`GET /api/v1/schools/me/internship-requests`), When il sistema interroga il database, Then restituisce codice `200 OK` con l'elenco di tutte e sole le candidature dei propri studenti (`schoolId === req.user.id`) che si trovano nello stato `"awaiting_school"` ("In attesa di approvazione scolastica", impostato dall'azienda in US-13), ordinate per data di aggiornamento/creazione decrescente; ciascun elemento include identificativo candidatura, dati studente (nome, cognome, email, corso di studi), dati azienda ospitante (ragione sociale, email), dati offerta (titolo, settore, periodo `startDate`–`endDate`), data di invio e stato corrente; se non vi sono pratiche in sospeso, restituisce `200 OK` con un array vuoto.
- **AC-US16-02 (Consultazione dettaglio e documentazione della pratica — MU-Fig.29):** Given un referente scolastico autenticato che seleziona una richiesta di tirocinio, When invoca `GET /api/v1/schools/me/internship-requests/:id`, Then il sistema risponde `200 OK` fornendo la scheda completa della pratica (dati studente, azienda, offerta, storico stati `statusHistory`) e i metadati di tutti i documenti allegati dal candidato (curriculum vitae `cv`, lettera di motivazione `coverLetter` ed eventuali `extraAttachments`, con `filename`, `contentType`, `size`, escludendo il payload binario); When il referente richiede il download di uno specifico allegato (`GET /api/v1/schools/me/internship-requests/:id/documents/:docType`), Then il sistema restituisce `200 OK` con lo stream binario del file e header `Content-Disposition`.
- **AC-US16-03 (Conferma e approvazione formale del tirocinio — MU-Fig.28, MU-Fig.29):** Given una richiesta di tirocinio in stato `"awaiting_school"` appartenente all'istituto della scuola, When il referente seleziona il comando "Approva tirocinio" (`PATCH /api/v1/schools/me/internship-requests/:id/approve`), Then il sistema valida la transizione di stato, aggiorna la candidatura in `"active"`, registra l'evento in `statusHistory` (`{ status: "active", changedAt: Date, changedBy: req.user.id, role: "school" }`), invia una notifica email automatica di conferma e attivazione sia allo studente sia al referente aziendale, e risponde `200 OK` con la candidatura aggiornata.
- **AC-US16-04 (Rifiuto motivato della richiesta di tirocinio — MU-Fig.28, MU-Fig.29):** Given una richiesta di tirocinio in stato `"awaiting_school"` appartenente all'istituto della scuola, When il referente seleziona il comando "Rifiuta tirocinio" (`PATCH /api/v1/schools/me/internship-requests/:id/reject`) fornendo opzionalmente o obbligatoriamente una motivazione testuale (`rejectionReason`), Then il sistema aggiorna lo stato della candidatura in `"rejected"`, memorizza `rejectionReason`, registra l'evento in `statusHistory` (`role: "school"`), ripristina di 1 il contatore dei posti disponibili dell'offerta collegata (`Internship.availableSpots + 1`), invia una notifica email con la motivazione allo studente e all'azienda, e risponde `200 OK`; se la candidatura non è in stato `"awaiting_school"`, l'operazione viene bloccata con `400 Bad Request`.
- **AC-US16-05 (Sicurezza RBAC, autorizzazioni e isolamento multi-tenant):** Given una richiesta priva di header `Authorization` o con token JWT non valido/scaduto, When viene invocato qualsiasi endpoint di gestione richieste tirocinio, Then il sistema risponde `401 Unauthorized`; Given un token valido associato a un ruolo diverso da `school` (es. `student`, `company`), Then risponde `403 Forbidden`; Given un utente scuola che tenta di consultare, scaricare allegati, approvare o rifiutare una pratica relativa a uno studente di un'altra scuola (`application.schoolId !== req.user.id`), Then il sistema risponde `403 Forbidden` garantendo l'isolamento multi-tenant tra istituti; Given un identificativo `:id` non valido (non ObjectId) o inesistente a database, Then il sistema risponde `404 Not Found`.
- **Requisiti non funzionali:**
  - `RNF2` (Interfaccia responsive): layout responsive conforme a `MU-Fig.25`, `MU-Fig.28` e `MU-Fig.29` per dispositivi desktop, tablet e smartphone.
  - `RNF3` (Multilingua): supporto bilingue completo ITA/ENG tramite `frontend/src/states/language.js` per intestazioni, elenchi, badge di stato, modali di conferma e notifiche.
  - `RNF4` (Efficienza e prestazioni): tempi di risposta inferiori a 2 secondi grazie all'indice preesistente `{ schoolId: 1 }` su `Applications`.
  - `RNF7` (Tracciabilità e storicizzazione): ogni approvazione o rifiuto viene immutabilmente storicizzato in `statusHistory` con timestamp, id autore e ruolo `school` ai fini della conservazione quinquennale PCTO/CFU.
  - `RNF8` (Localizzazione dati UE): dati e log di cambio stato memorizzati su database in regione UE.
  - `RNF9` / `RNF10` (Privacy e sicurezza RBAC): accesso riservato al solo personale autorizzato della scuola dell'allievo (`schoolId === req.user.id`).



## Architettura (impatto sul diagramma dei componenti)
- **Nuovo modulo router e controller per le richieste di tirocinio scuola**:
  - `src/routes/schoolInternshipRequestRoutes.js`: router Express montato in `src/app.js` su `/api/v1/schools/me/internship-requests`, protetto con `authenticateToken` e `requireRole("school")`.
  - `src/controllers/schoolInternshipRequestController.js`: logica applicativa per l'elenco delle richieste in attesa, la consultazione del dettaglio e degli allegati, l'approvazione formale (`approve`) e il rifiuto motivato (`reject`) con ripristino posti.
- **Integrazione con il servizio email (`src/utils/mailer.js`)**:
  - Estensione di `src/utils/mailer.js` con le funzioni `sendInternshipActivatedNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName })` e `sendInternshipRejectedBySchoolNotification({ studentEmail, companyEmail, studentName, internshipTitle, schoolName, rejectionReason })`, senza alterare le firme esistenti usate da US-02, US-12, US-13 e US-14.
- **Integrazione con le collezioni MongoDB preesistenti**:
  - `Applications`: filtro e aggiornamento delle candidature in stato `"awaiting_school"` (con transizione verso `"active"` o `"rejected"` e aggiornamento di `statusHistory`).
  - `Internships`: lettura dettagli offerta e incremento atomico `availableSpots: { $inc: 1 }` in caso di rifiuto della scuola.
  - `Students`: lettura dati anagrafici e percorso di studi del candidato.
  - `Schools`: verifica appartenenza istituto e intestazione notifiche.
  - `Companies`: lettura dati dell'ente ospitante per invio notifiche congiunte.
- **Frontend S.T.E.P.**:
  - Collegamento in `SchoolHomeView.vue` (`MU-Fig.25`) del pulsante **"Visualizza richieste di tirocinio"** alla rotta `/school/internship-requests`.
  - Creazione di `SchoolInternshipRequestsView.vue` (`MU-Fig.28`): elenco delle pratiche in sospeso con selezione tramite checkbox/radio (quadratino verde quando selezionato), dettagli sintetici e pulsanti azione laterali (*"Visualizza dettagli"*, *"Approva tirocinio"*, *"Rifiuta tirocinio"*).
  - Creazione di `SchoolInternshipDetailView.vue` (`MU-Fig.29`): vista di dettaglio della pratica con documentazione dello studente selezionabile (CV, lettera, allegati), pulsante di download del documento selezionato e pulsanti di approvazione / rifiuto con modale per `rejectionReason`.
  - Registrazione delle nuove rotte in `frontend/src/router/index.js` con guardia sul ruolo `school`.



## Classi (impatto sul diagramma delle classi)
- `Application`: studentId (ref `Student`), internshipId (ref `Internship`), schoolId (ref `School`), status (enum: `pending`, `accepted`, `awaiting_school`, `active`, `rejected`, `cancelled`, `completed`), rejectionReason, statusHistory, cv, coverLetter, extraAttachments, evaluation, feedback, certificateUnlocked, completedAt (modello persistito in `src/models/application.js`, esteso nei valori dello stato senza modifiche allo schema).
- `Internship`: companyId, title, availableSpots, status (modello persistito in `src/models/internship.js`).
- `Student`: name, surname, email, degreeCourse, targetLevel, schoolId (modello persistito in `src/models/student.js`).
- `School`: name, email, schoolType, domain (modello persistito in `src/models/school.js`).
- `Company`: name, email, vatNumber (modello persistito in `src/models/company.js`).
- `SchoolInternshipRequestRouter`: router Express (`src/routes/schoolInternshipRequestRoutes.js`).
- `SchoolInternshipRequestController`: controller applicativo (`src/controllers/schoolInternshipRequestController.js`) con i metodi:
  - `getPendingRequests(req, res)`
  - `getRequestDetail(req, res)`
  - `downloadRequestDocument(req, res)`
  - `approveRequest(req, res)`
  - `rejectRequest(req, res)`
- `MailerUtils`: modulo di notifica (`src/utils/mailer.js`).
- `AuthMiddleware`: `authenticateToken(req, res, next)`, `requireRole(role)` (`src/middleware/auth.js`).



## API endpoint

### 1. GET /api/v1/schools/me/internship-requests
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Descrizione**: Restituisce tutte le candidature dei propri studenti in stato `"awaiting_school"` ("In attesa di approvazione scolastica"), ordinate per data decrescente.
- **Risposte HTTP**:
  - `200 OK`: Array JSON con l'elenco delle richieste in sospeso `[{ id, studentId, studentName, studentSurname, studentEmail, degreeCourse, internshipId, internshipTitle, companyId, companyName, startDate, endDate, status, createdAt, updatedAt }]`.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo utente diverso da `school`.
  - `500 Internal Server Error`: Errore interno del server.

### 2. GET /api/v1/schools/me/internship-requests/:id
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**: `id` (ObjectId della candidatura).
- **Descrizione**: Restituisce il dettaglio completo della pratica con anagrafica studente, azienda, offerta e metadati dei documenti allegati (`cv`, `coverLetter`, `extraAttachments`).
- **Risposte HTTP**:
  - `200 OK`: Oggetto JSON con dettaglio pratica e metadati file (senza buffer binari).
  - `400 Bad Request`: ID non valido.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non autorizzato o pratica appartenente a un'altra scuola.
  - `404 Not Found`: Candidatura non trovata.
  - `500 Internal Server Error`: Errore interno del server.

### 3. GET /api/v1/schools/me/internship-requests/:id/documents/:docType
- **Metodo**: `GET`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**:
  - `id`: ObjectId della candidatura.
  - `docType`: tipo di documento (`cv`, `coverLetter`, `extraAttachments`).
- **Query parameters**: `index` (integer opzionale, indice dell'allegato se `docType === 'extraAttachments'`).
- **Descrizione**: Restituisce il flusso binario del file richiesto per consentire la verifica documentale da parte della scuola prima dell'attivazione.
- **Risposte HTTP**:
  - `200 OK`: Stream binario del file con `Content-Type: <contentType>` e `Content-Disposition: attachment; filename="<filename>"`.
  - `400 Bad Request`: `id` non valido o `docType` non supportato / indice non valido.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Pratica non appartenente alla scuola o ruolo non autorizzato.
  - `404 Not Found`: Candidatura o documento non trovato.
  - `500 Internal Server Error`: Errore interno del server.

### 4. PATCH /api/v1/schools/me/internship-requests/:id/approve
- **Metodo**: `PATCH`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**: `id` (ObjectId della candidatura).
- **Descrizione**: Conferma formalmente l'avvio del tirocinio: aggiorna lo stato in `"active"`, aggiunge la voce in `statusHistory`, invia la notifica email a studente e azienda.
- **Risposte HTTP**:
  - `200 OK`: `{ "message": "Tirocinio approvato e attivato formalmente con successo", "application": { id, status: "active", ... } }`.
  - `400 Bad Request`: `id` non valido o candidatura non in stato `"awaiting_school"`.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non autorizzato o pratica non appartenente alla scuola.
  - `404 Not Found`: Candidatura non trovata.
  - `500 Internal Server Error`: Errore interno del server.

### 5. PATCH /api/v1/schools/me/internship-requests/:id/reject
- **Metodo**: `PATCH`
- **Autenticazione**: Bearer Token JWT (ruolo `school`).
- **Parametri URL**: `id` (ObjectId della candidatura).
- **Body JSON**:
  - `rejectionReason` (String, opzionale o consigliato): motivazione del rifiuto della pratica da parte della scuola.
- **Descrizione**: Rifiuta la richiesta di attivazione tirocinio: aggiorna lo stato in `"rejected"`, memorizza la motivazione, aggiorna `statusHistory`, incrementa di 1 i posti disponibili dell'offerta (`availableSpots + 1`), invia notifica email con la motivazione a studente e azienda.
- **Risposte HTTP**:
  - `200 OK`: `{ "message": "Richiesta di tirocinio rifiutata con successo", "application": { id, status: "rejected", rejectionReason, ... } }`.
  - `400 Bad Request`: `id` non valido o candidatura non in stato `"awaiting_school"`.
  - `401 Unauthorized`: Token mancante o non valido.
  - `403 Forbidden`: Ruolo non autorizzato o pratica non appartenente alla scuola.
  - `404 Not Found`: Candidatura non trovata.
  - `500 Internal Server Error`: Errore interno del server.



## Schema DB
- **Nessuna nuova collezione o modifica allo schema del database**: la User Story US-16 opera esclusivamente sulle collezioni preesistenti senza alterarne campi o indici:
  - `Applications`: aggiornamento dello stato da `"awaiting_school"` a `"active"` (in caso di approvazione) o a `"rejected"` (in caso di rifiuto con eventuale `rejectionReason`), con accodamento di un nuovo elemento nell'array `statusHistory` (`{ status, changedAt, changedBy, role: "school" }`) conforme a `RNF7`.
  - `Internships`: incremento atomico dei posti disponibili (`availableSpots: { $inc: 1 }`) unicamente nel flusso di rifiuto (`reject`) per ripristinare il posto scalato in US-13.
  - `Students`, `Schools`, `Companies`: interrogate in sola lettura per recuperare i recapiti email e i dati visualizzati nelle schede e nelle notifiche.
- **Indici utilizzati**:
  - Indice esistente su `Applications`: `{ schoolId: 1 }` per estrarre istantaneamente tutte le pratiche dell'istituto garantendo tempi inferiori a 2 secondi (`RNF4`).
  - Indice esistente su `Applications`: `{ studentId: 1, internshipId: 1 }`.
- **Classi non persistite**: `SchoolInternshipRequestRouter`, `SchoolInternshipRequestController`, `MailerUtils` e `AuthMiddleware` sono componenti software applicativi di routing, business logic, sicurezza e notifica e non corrispondono ad alcuna entità persistita nel database.
