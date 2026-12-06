# US-12 – Modifica e archiviazione dei tirocini


## User story
Come azienda o ente locale autenticato, voglio poter modificare, archiviare o visualizzare un'offerta di tirocinio già pubblicata, in modo da aggiornare in tempo reale i dettagli dell'annuncio oppure chiuderlo definitivamente evitando la ricezione di nuove candidature.




## Criteri di accettazione
- AC-US12-01: Given un'azienda o un ente locale autenticato nella schermata di modifica di una propria offerta attiva, When aggiorna qualsiasi campo testuale, numerico, di data (`endDate >= startDate`), keyword o file (sostituzione/rimozione dell'immagine di copertina e aggiunta/rimozione di allegati entro i limiti previsti) e conferma, Then il sistema valida i dati aggiornati (bloccando con 400 in caso di campi mancanti o non validi) e salva le modifiche su database.
- AC-US12-02: Given una modifica o un'archiviazione di un'offerta andata a buon fine, When il sistema aggiorna lo stato o i dati su database, Then aggiorna l'annuncio in tempo reale e invia automaticamente una notifica via email a tutti gli studenti che risultano candidati per quell'offerta e/o che l'hanno salvata tra i preferiti.
- AC-US12-03: Given un'azienda o un ente locale autenticato che seleziona il comando di archiviazione su una propria offerta attiva, When conferma l'operazione, Then il sistema imposta in modo definitivo e irreversibile lo stato dell'offerta su `"archived"`, la rimuove dai risultati di ricerca degli studenti, annulla automaticamente eventuali candidature attive associate e imposta la conservazione in archivio per 5 anni prima dell'eliminazione definitiva.
- AC-US12-04: Given un'azienda o un ente locale autenticato nella propria area di gestione offerte, When accede alla sezione dedicata alle offerte archiviate, Then il sistema restituisce e visualizza in sola lettura l'elenco delle offerte archiviate dall'azienda negli ultimi 5 anni.
- AC-US12-05: Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta oppure che tenta di modificare/archiviare un'offerta già archiviata, When invoca gli endpoint di modifica o archiviazione, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.




## Architettura (impatto sul diagramma dei componenti)
- Estensione del modulo `InternshipRouter` / `InternshipController` nel dominio di gestione offerte (`src/routes/internshipRoutes.js`, `src/controllers/internshipController.js`), protetto dal middleware `auth` (`Company`), con le nuove rotte per la lettura delle offerte aziendali (`GET /api/v1/internships/company` o filtro per stato), l'aggiornamento (`PUT/PATCH /api/v1/internships/:id`) e l'archiviazione definitiva (`PATCH /api/v1/internships/:id/archive`).
- Integrazione con `UploadMiddleware` (`multer` in memoria) per gestire la sostituzione/rimozione di immagine e allegati su MongoDB, con `MailerUtils` (`src/utils/mailer.js`) per l'invio asincrono delle notifiche email agli studenti candidati/interessati, e con le collezioni `Applications` (candidature) e `Students` (preferiti e indirizzi email).
- Il frontend riutilizza `CreateInternshipView` (in modalità modifica, `MU-Fig.17`) e introduce le viste di elenco offerte attive (`MU-Fig.18`) e offerte archiviate (`MU-Fig.24`), collegate dalla dashboard azienda (`MU-Fig.16`).




## Classi (impatto sul diagramma delle classi)
- Internship: companyId, title, description, activities, requirements, startDate, endDate, availableSpots, target, workMode, sector, keywords, coverImage, attachments, status, archivedAt, createdAt, updatedAt (estensione del modello definito in US-11 con `archivedAt` e indice TTL a 5 anni).
- Student: email, name, surname, favoriteInternships, role (modello già definito in US-01, interrogato per individuare gli studenti interessati).
- Application: studentId, internshipId, status, updatedAt (collezione candidature interrogata e aggiornata a `"cancelled"` in caso di archiviazione dell'offerta).
- InternshipRouter / InternshipController: getCompanyInternships(req, res), updateInternship(req, res), archiveInternship(req, res).
- MailerUtils: sendInternshipUpdatedEmail(to, internshipTitle), sendInternshipArchivedEmail(to, internshipTitle).




## API endpoint
- GET /api/v1/internships/company: 200 con la lista delle offerte dell'azienda autenticata (filtrabile per `status=active` o `status=archived`); 401 token mancante/non valido; 403 ruolo diverso da `Company`.
- PUT /api/v1/internships/:id: 200 con i dati dell'offerta attiva aggiornata e invio notifiche email agli studenti candidati/preferiti; 400 dati mancanti, date non valide, file non conformi o offerta già archiviata; 401 non autenticato; 403 ruolo diverso da `Company` o azienda non proprietaria dell'annuncio; 404 offerta non trovata.
- PATCH /api/v1/internships/:id/archive: 200 con conferma di archiviazione definitiva (`status: "archived"`, `archivedAt` valorizzato), annullamento candidature associate e invio notifiche email; 400 offerta già archiviata; 401 non autenticato; 403 ruolo diverso da `Company` o azienda non proprietaria; 404 offerta non trovata.




## Schema DB
- Viene estesa la collezione persistita `Internships` (introdotta in US-11) su MongoDB aggiungendo:
  - `archivedAt` (Date, opzionale, valorizzato al momento dell'archiviazione definitiva);
  - Indice TTL su `archivedAt` con scadenza impostata a 5 anni (`expireAfterSeconds: 157680000`, conforme a `RNF7` per la conservazione storica di 5 anni seguita da eliminazione automatica definitiva).
- Vengono inoltre interrogate/aggiornate in lettura e scrittura:
  - La collezione `Students` per recuperare le email degli studenti che hanno inserito l'`internshipId` tra i preferiti;
  - La collezione `Applications` (candidature) per recuperare le email degli studenti candidati all'`internshipId` e impostarne lo stato su `"cancelled"` in caso di archiviazione dell'offerta.
- Differenza rispetto alle classi: `InternshipRouter`, `InternshipController` e `MailerUtils` non sono persistiti.