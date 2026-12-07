# US-13 – Gestione e approvazione digitale delle candidature


## User story
Come referente aziendale o di un ente locale autenticato, voglio poter consultare le candidature ricevute sulle mie offerte, esaminare i profili, i documenti allegati e lo storico formativo dei candidati ed effettuare la pre-accettazione o il rifiuto tramite la piattaforma, in modo da avviare l'iter approvativo digitale verso la scuola e lo studente eliminando la gestione cartacea.




## Criteri di accettazione
- AC-US13-01: Given un referente aziendale/ente autenticato nella propria area di gestione, When seleziona un'offerta pubblicata per consultarne le candidature, Then il sistema restituisce l'elenco dei candidati e consente di aprire il dettaglio completo di ciascun profilo (dati anagrafici, scuola/università, percorso di studi, descrizione e storico opzionale dei tirocini completati con i relativi feedback).
- AC-US13-02: Given un referente aziendale/ente nella schermata di dettaglio di una candidatura, When richiede la consultazione della documentazione allegata dallo studente, Then il sistema consente di visualizzare in formato PDF il curriculum vitae e la lettera di motivazione (obbligatoria) e di scaricare eventuali allegati aggiuntivi.
- AC-US13-03: Given una candidatura in stato `"pending"` relativa a un'offerta dell'azienda con posti disponibili, When il referente aziendale seleziona il comando di pre-accettazione, Then il sistema scala di 1 il contatore dei posti disponibili dell'offerta, aggiorna lo stato della candidatura in `"awaiting_school"` ("In attesa di approvazione scolastica") e registra data, ora e autore del cambio di stato (RNF7).
- AC-US13-04: Given una pre-accettazione andata a buon fine, When il sistema aggiorna lo stato in `"awaiting_school"`, Then invia automaticamente una notifica via email sia allo studente sia all'istituto scolastico/universitario di appartenenza (allegando anche i file della pratica) in attesa della conferma formale della scuola che attiverà ufficialmente il tirocinio (`"active"`).
- AC-US13-05: Given una candidatura in stato `"pending"`, When il referente aziendale seleziona il comando di rifiuto inserendo eventualmente una motivazione testuale facoltativa (`rejectionReason`), Then il sistema aggiorna lo stato in `"rejected"` ("Non selezionato"), registra la motivazione e invia automaticamente una notifica via email allo studente.
- AC-US13-06: Given un referente aziendale/ente autenticato nella propria dashboard, When accede alla sezione delle pratiche in attesa di conferma scolastica, Then il sistema restituisce e visualizza tutte le candidature dell'azienda in stato `"awaiting_school"`.
- AC-US13-07: Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta oppure che tenta di pre-accettare/rifiutare una candidatura non più in stato `"pending"` (o su un'offerta senza posti disponibili), When invoca gli endpoint di gestione candidature, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.




## Architettura (impatto sul diagramma dei componenti)
- Estensione del modulo di gestione offerte e candidature (`src/routes/internshipRoutes.js`, `src/controllers/internshipController.js` oppure nuovo modulo dedicato `src/routes/applicationRoutes.js` / `src/controllers/applicationController.js`) protetto dal middleware `auth` (`Company`) con verifica di proprietà sull'offerta collegata.
- Integrazione con le collezioni MongoDB `Applications` (candidature e file binari allegati dallo studente), `Internships` (decremento `availableSpots` alla pre-accettazione), `Students` (dati anagrafici, percorso di studi e `schoolId`) e `Schools` (recupero email istituzionale della scuola per l'inoltro della pratica), oltre a `MailerUtils` (`src/utils/mailer.js`) per l'invio delle email con allegati.
- Il frontend implementa le viste aziendali per la lista candidati dell'offerta (`MU-Fig.20`), il dettaglio della candidatura con visualizzazione/download documenti (`MU-Fig.21`) e l'elenco delle pratiche in stato di approvazione scolastica (`MU-Fig.19`), collegate dalla dashboard azienda (`MU-Fig.16`) e dalla lista offerte (`MU-Fig.18`).




## Classi (impatto sul diagramma delle classi)
- Application: studentId, internshipId, schoolId, cv, coverLetter, extraAttachments, status, rejectionReason, statusHistory, createdAt, updatedAt.
- Internship: companyId, title, availableSpots, status (modello definito in US-11/US-12, aggiornato nei `availableSpots` alla pre-accettazione).
- Student: email, name, surname, degreeCourse, targetLevel, schoolId, profilePicture, description (modello definito in US-01, letto insieme allo storico tirocini completati e feedback).
- School: name, email, domain (modello definito in US-04, letto per inviare la notifica email e i file della pre-accettazione).
- ApplicationRouter / ApplicationController: getInternshipApplications(req, res), getApplicationDetail(req, res), getApplicationDocument(req, res), preAcceptApplication(req, res), rejectApplication(req, res), getAwaitingSchoolApplications(req, res).
- MailerUtils: sendPreAcceptanceToStudentEmail(to, internshipTitle), sendPreAcceptanceToSchoolEmail(to, studentData, internshipTitle, attachments), sendApplicationRejectedEmail(to, internshipTitle, rejectionReason).




## API endpoint
- GET /api/v1/internships/:internshipId/applications: 200 con la lista delle candidature ricevute per l'offerta specificata; 401 non autenticato; 403 ruolo diverso da `Company` o offerta non appartenente all'azienda; 404 offerta non trovata.
- GET /api/v1/applications/awaiting-school: 200 con l'elenco di tutte le candidature dell'azienda autenticata in stato `"awaiting_school"`; 401 non autenticato; 403 ruolo diverso da `Company`.
- GET /api/v1/applications/:id: 200 con i dettagli completi della candidatura, del profilo studente, dello storico tirocini/feedback completati e i metadati dei documenti (`cv`, `coverLetter`, `extraAttachments`); 401 non autenticato; 403 non proprietario; 404 candidatura non trovata.
- GET /api/v1/applications/:id/documents/:docType: 200 con lo stream binario del documento richiesto (`cv` e `coverLetter` con `Content-Disposition: inline` in PDF, `extraAttachments` con `Content-Disposition: attachment` per il download); 401 non autenticato; 403 non proprietario; 404 candidatura o file non trovato.
- PATCH /api/v1/applications/:id/pre-accept: 200 con candidatura aggiornata in `"awaiting_school"`, decremento di `availableSpots` su `Internships` e invio email a studente e scuola (con allegati); 400 candidatura non in stato `"pending"` o posti disponibili esauriti; 401 non autenticato; 403 non proprietario; 404 candidatura non trovata.
- PATCH /api/v1/applications/:id/reject: 200 con candidatura aggiornata in `"rejected"`, salvataggio eventuale `rejectionReason` e invio email allo studente; 400 candidatura non in stato `"pending"`; 401 non autenticato; 403 non proprietario; 404 candidatura non trovata.




## Schema DB
- Viene definita/consolidata la collezione persistita `Applications` su MongoDB (in regione UE, conforme a RNF8 e RNF9 Art. 25) con i seguenti campi:
  - `studentId` (ObjectId, riferimento obbligatorio a `Students`),
  - `internshipId` (ObjectId, riferimento obbligatorio a `Internships`),
  - `schoolId` (ObjectId, riferimento obbligatorio a `Schools`),
  - `cv` (Oggetto `{ filename, contentType: "application/pdf", size, data: Buffer }`, obbligatorio),
  - `coverLetter` (Oggetto `{ filename, contentType: "application/pdf", size, data: Buffer }`, obbligatorio),
  - `extraAttachments` (Array di oggetti `{ filename, contentType, size, data: Buffer }`, opzionale),
  - `status` (String enum: `["pending", "awaiting_school", "active", "rejected", "cancelled", "completed"]`, default `"pending"`),
  - `rejectionReason` (String, opzionale, valorizzato in caso di rifiuto),
  - `statusHistory` (Array di oggetti `{ status, changedAt: Date, changedBy: ObjectId, role: String }`, obbligatorio per tracciabilità quinquennale RNF7),
  - `createdAt`, `updatedAt` (Date, timestamp automatici).
- Vengono inoltre interrogate/aggiornate in lettura e scrittura:
  - `Internships` (decremento atomico di `availableSpots` al momento della pre-accettazione),
  - `Students` e `Schools` (lettura anagrafica, indirizzo email scolastico e storico tirocini completati con feedback).
- Differenza rispetto alle classi: `ApplicationRouter`, `ApplicationController` e `MailerUtils` non sono persistiti.