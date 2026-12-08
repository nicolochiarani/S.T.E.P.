# US-14 – Valutazione finale obbligatoria e rilascio feedback


## User story
Come referente aziendale o di un ente locale autenticato, voglio poter visualizzare l'elenco dei tirocini attivi, compilare la scheda di valutazione finale e rilasciare un feedback formale allo studente al termine del percorso formativo, in modo da certificare le competenze acquisite dal tirocinante e completare in modo strutturato la chiusura dell'esperienza.




## Criteri di accettazione
- AC-US14-01: Given un referente aziendale/ente autenticato nella propria dashboard, When accede alla sezione dei tirocini attivi, Then il sistema restituisce e visualizza l'elenco delle esperienze di tirocinio in stato `"active"` relative alle proprie offerte, indicando per ciascuna se la data di fine (`endDate`) è stata raggiunta.
- AC-US14-02: Given un referente aziendale/ente che apre la pratica di conclusione per un tirocinio attivo la cui `endDate` è stata raggiunta o superata, When compila il form di chiusura, Then il sistema richiede obbligatoriamente l'inserimento di un feedback formale sintetico (`feedback`, testo non vuoto fino a 1500 caratteri).
- AC-US14-03: Given un referente aziendale/ente nella pratica di conclusione tirocinio attivo, When compila la scheda di valutazione obbligatoria, Then il sistema richiede l'assegnazione di un punteggio intero da 1 (insufficiente) a 4 (ottimo) per tutte e 6 le categorie previste (`punctuality`, `reliability`, `technicalSkills`, `autonomy`, `teamwork`, `communication`).
- AC-US14-04: Given un tentativo di invio della conclusione tirocinio con feedback mancante/vuoto oppure con anche una sola delle 6 voci della scheda di valutazione non compilata o fuori dal range 1–4, When l'utente conferma l'operazione, Then il sistema blocca il completamento restituendo 400 ed evidenzia visivamente i campi mancanti o non validi.
- AC-US14-05: Given feedback e scheda di valutazione completi e validi per un tirocinio attivo con `endDate` raggiunta, When l'utente invia la valutazione finale, Then il sistema registra in modo immutabile la scheda e il feedback, aggiorna lo stato del tirocinio in `"completed"`, imposta lo sblocco dell'attestato finale (`certificateUnlocked: true`, `completedAt`) e invia una notifica via email sia allo studente sia alla scuola/università di appartenenza riportando la chiusura del tirocinio e il feedback rilasciato.
- AC-US14-06: Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta, oppure che tenta di concludere un tirocinio non in stato `"active"` o prima della `endDate` prevista, When invoca gli endpoint di gestione tirocini attivi/conclusione, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.




## Architettura (impatto sul diagramma dei componenti)
- Estensione del modulo di gestione candidature e iter tirocini (`src/routes/applicationRoutes.js`, `src/controllers/applicationController.js`) protetto dal middleware `auth` (`Company`) con verifica di proprietà sull'offerta collegata, aggiungendo gli endpoint per la consultazione dei tirocini attivi (`GET /api/v1/applications/active`) e la conclusione con valutazione obbligatoria (`POST /api/v1/applications/:id/complete`).
- Integrazione con le collezioni MongoDB `Applications` (salvataggio valutazione strutturata, feedback, stato `"completed"`, flag di sblocco attestato e storico cambio stato RNF7), `Internships` (verifica `companyId` e `endDate`), `Students` e `Schools` (recupero indirizzi email istituzionali per la notifica di chiusura).
- Estensione di `MailerUtils` (`src/utils/mailer.js`) per l'invio dell'email riepilogativa di fine tirocinio e feedback a studente e istituto scolastico.
- Il frontend implementa le viste aziendali per l'elenco dei tirocini attivi (`MU-Fig.22`) e per la compilazione della scheda di valutazione e feedback (`MU-Fig.23`), collegate dalla dashboard azienda (`MU-Fig.16`).




## Classi (impatto sul diagramma delle classi)
- Application: studentId, internshipId, schoolId, status, evaluation (`{ punctuality, reliability, technicalSkills, autonomy, teamwork, communication }`), feedback, certificateUnlocked, completedAt, statusHistory, updatedAt (estensione del modello definito in US-13).
- Internship: companyId, title, startDate, endDate (modello definito in US-11/US-12, letto per verificare la proprietà e il vincolo `now >= endDate`).
- Student: email, name, surname, schoolId (modello definito in US-01, letto per destinatario email e dati attestato).
- School: name, email (modello definito in US-04, letto per destinatario email di chiusura tirocinio).
- ApplicationRouter / ApplicationController: getActiveInternships(req, res), completeInternship(req, res).
- MailerUtils: sendInternshipCompletedEmail(studentEmail, schoolEmail, studentData, internshipTitle, evaluation, feedback).




## API endpoint
- GET /api/v1/applications/active: 200 con la lista dei tirocini dell'azienda autenticata in stato `"active"` (con dati studente, offerta, `startDate`, `endDate` e flag booleano `canComplete`); 401 token JWT mancante o non valido; 403 ruolo diverso da `Company`.
- POST /api/v1/applications/:id/complete: 200 con tirocinio aggiornato in stato `"completed"`, valutazione finale e feedback salvati in modo immutabile, `certificateUnlocked: true`, `completedAt` valorizzato e invio email a studente e scuola; 400 tirocinio non in stato `"active"`, `endDate` non ancora raggiunta, feedback mancante o scheda di valutazione incompleta/fuori range 1–4; 401 non autenticato; 403 ruolo diverso da `Company` o azienda non proprietaria dell'offerta; 404 tirocinio/candidatura non trovata.




## Schema DB
- Viene estesa la collezione persistita `Applications` (definita in US-13 su MongoDB in regione UE, conforme a RNF7 e RNF8) aggiungendo i seguenti campi:
  - `evaluation` (Oggetto `{ punctuality: Number, reliability: Number, technicalSkills: Number, autonomy: Number, teamwork: Number, communication: Number }`, ciascuno intero obbligatorio in `[1, 4]` al momento della chiusura),
  - `feedback` (String, max 1500 caratteri, obbligatorio al momento della chiusura),
  - `certificateUnlocked` (Boolean, default `false`, impostato a `true` alla conclusione del tirocinio per abilitare lo scaricamento in US-07),
  - `completedAt` (Date, opzionale, valorizzato al momento della conclusione).
- Alla conclusione viene inoltre accodato un nuovo record nell'array `statusHistory` (`{ status: "completed", changedAt: Date, changedBy: ObjectId, role: "company" }`) per garantire la tracciabilità quinquennale richiesta da RNF7.
- Differenza rispetto alle classi: `ApplicationRouter`, `ApplicationController` e `MailerUtils` non sono persistiti.