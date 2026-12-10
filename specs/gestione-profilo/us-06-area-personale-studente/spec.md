# US-06 – Area personale di un utente studente


## User story
Come utente studente autenticato, voglio accedere alla mia area personale per visualizzare i miei dati di profilo e quelli della scuola di appartenenza, gestire le offerte di tirocinio salvate nei preferiti, monitorare le candidature inviate, consultare le esperienze passate con i relativi feedback e accedere alla modulistica messa a disposizione dalla mia scuola.

**Metadati**: RF-06; UC-05; 3 SP; epica `gestione-profilo` (Sprint 2); mockup di riferimento `MU-Fig.7`, `MU-Fig.8`, `MU-Fig.9`, `MU-Fig.15`.



## Criteri di accettazione
- AC-US06-01 (Offerte preferite): Given uno studente autenticato con offerte salvate in `favoriteInternships`, When consulta la sezione dei preferiti dalla propria area personale, Then il sistema tiene traccia persistente delle offerte salvate e restituisce `200` con l'elenco aggiornato (titolo, descrizione, settore, modalità di lavoro, periodo, posti disponibili, stato dell'offerta e denominazione dell'azienda); When seleziona la rimozione di un'offerta, Then il sistema la elimina da `favoriteInternships` e risponde `200` con la lista aggiornata, così che il frontend aggiorni immediatamente la vista; se l'offerta non è presente nei preferiti o non esiste risponde `404`.
- AC-US06-02 (Candidature ed esperienze passate): Given uno studente autenticato che ha inviato candidature, When consulta la sezione delle candidature, Then il sistema restituisce `200` con l'elenco delle candidature ordinate dalla più recente, ciascuna con il tirocinio collegato (titolo, azienda, settore, periodo), lo stato corrente (`pending`, `accepted`, `awaiting_school`, `active`, `rejected`, `cancelled`, `completed`), l'eventuale `rejectionReason` e le date di invio/aggiornamento; When consulta la sezione delle esperienze passate, Then il sistema restituisce `200` con le sole candidature in stato `completed`, ciascuna con tirocinio e azienda, `completedAt`, la scheda di valutazione (`evaluation` con le 6 categorie `punctuality`, `reliability`, `technicalSkills`, `autonomy`, `teamwork`, `communication` con punteggio 1–4), il `feedback` ricevuto e il flag `certificateUnlocked`; in assenza di candidature o esperienze restituisce `200` con un array vuoto.
- AC-US06-03 (Modulistica scolastica): Given uno studente autenticato associato a un istituto, When accede alla sezione della modulistica della propria scuola, Then il sistema verifica l'appartenenza all'istituto e restituisce `200` con i dati essenziali della scuola e l'elenco dei soli documenti attivi della scuola (metadati `id`, `title`, `description`, `fileName`, `mimeType`, `fileSize`, `createdAt`, senza il contenuto binario); se la scuola non ha documenti attivi restituisce `200` con `documents: []` e un messaggio informativo, e il frontend mostra lo stato vuoto con i pulsanti di download disabilitati.
- Gestione errori e sicurezza (trasversale a `AC-US06-01` – `AC-US06-03`): Given una richiesta priva di token, con token non valido oppure con ruolo diverso da `student` (es. `company`, `school`), When invoca uno degli endpoint dell'area personale studente, Then il sistema risponde rispettivamente `401` o `403`; tutte le query sono vincolate a `req.user.id`, per cui non è previsto alcun accesso a dati di altri studenti (`403`/`404` su identificativi non coerenti); errori imprevisti rispondono `500` solo in caso di guasto interno.
- Profilo e scuola di appartenenza (`MU-Fig.7`, estensione dell'area di US-05): l'area personale studente riutilizza la card profilo definita in `AC-US05-01` e la completa con i dati della scuola associata a `schoolId` (`name`, `schoolType`, `domain`, `email`, `profilePicture`, `description`, senza `passwordHash`); se lo studente o la scuola associata non esistono il sistema risponde `404`.
- Requisiti non funzionali: interfaccia responsive desktop/mobile (`RNF2`), testi bilingue ITA/ENG tramite `frontend/src/states/language.js` (`RNF3`), risposta entro 2 secondi grazie agli indici esistenti su `Applications` e al nuovo indice su `SchoolDocuments` (`RNF4`), isolamento dei dati per utente e ruolo (`RNF9`, `RNF10`).



## Architettura (impatto sul diagramma dei componenti)
- Nuovo componente `StudentAreaService` / `StudentAreaRouter` nel modulo gestione profilo, protetto da `authenticateToken` e `requireRole("student")` applicati a livello di router, con le interfacce per profilo+scuola, preferiti (lettura/rimozione), candidature, esperienze concluse e modulistica.
- Integrazione in sola lettura con le collezioni `Students` (profilo e `favoriteInternships`), `Schools` (dati istituto), `Internships` (offerte preferite e oggetto delle candidature), `Applications` (candidature, stato, valutazione e feedback) e `SchoolDocuments` (modulistica, introdotta come stub in questa US e popolata da US-15). L'unica scrittura della US è la rimozione di un elemento da `Student.favoriteInternships`.
- Il frontend estende `ProfileAreaView.vue` (`MU-Fig.7`) con i pulsanti riservati allo studente e aggiunge le viste dedicate `StudentApplicationsView.vue` (`MU-Fig.8`), `StudentFavoriteInternshipsView.vue` (`MU-Fig.9`), `StudentExperiencesView.vue` e `SchoolDocumentsView.vue` (`MU-Fig.15`, riutilizzabile da US-10), tutte raggiungibili dall'area riservata e protette da guardia di rotta sul ruolo `student`.
- In assenza di `DB_URL`, l'avvio in sviluppo usa `mongodb-memory-server` con un seed dimostrativo (scuola, studente con preferiti/candidature/esperienze/modulistica, azienda e offerte), così da poter provare subito l'area personale in locale senza database esterno.



## Classi (impatto sul diagramma delle classi)
- Student: email, name, surname, birthDate, degreeCourse, targetLevel, schoolId, role, profilePicture, description, favoriteInternships (modello già definito in US-01 e US-12; `favoriteInternships` è letto e aggiornato solo per rimozione).
- School: vatNumber, name, schoolType, domain, email, passwordHash, role, profilePicture, description (modello già definito in US-04; sola lettura, `passwordHash` mai esposto).
- Internship: companyId, title, description, activities, requirements, startDate, endDate, availableSpots, target, workMode, sector, keywords, status, archivedAt (modello già definito in US-11/US-12; sola lettura).
- Application: studentId, internshipId, schoolId, cv, coverLetter, extraAttachments, status, rejectionReason, statusHistory, evaluation, feedback, certificateUnlocked, completedAt (modello già definito in US-13/US-14; sola lettura).
- SchoolDocument (**stub introdotto in questa US**): schoolId, title, description, fileName, mimeType, fileSize, fileData (Buffer), active, createdAt, updatedAt. In US-06 viene solo letto (metadati, `fileData` escluso); caricamento/gestione in US-15 e download singolo/.zip in US-10.
- StudentAreaRouter / StudentAreaController: getMyProfile(req, res), getFavorites(req, res), removeFavorite(req, res), getApplications(req, res), getExperiences(req, res), getSchoolDocuments(req, res).
- AuthMiddleware: `authenticateToken(req, res, next)`, `requireRole(role)` (già definiti in US-05/US-11).



## API endpoint
- GET /api/v1/students/me: `200` con `{ student, school }` (dati del profilo studente e della scuola associata, `passwordHash` escluso) per l'area personale di `MU-Fig.7`; `401` token mancante/non valido; `403` ruolo diverso da `student`; `404` studente o scuola associata non trovati.
- GET /api/v1/students/me/favorites: `200` con l'array delle offerte preferite nello stesso ordine di salvataggio (`id`, `title`, `description`, `sector`, `workMode`, `target`, `startDate`, `endDate`, `availableSpots`, `status`, `companyId`, `companyName`, `createdAt`); `401` non autenticato; `403` ruolo diverso da `student`; `404` studente non trovato (`AC-US06-01`).
- DELETE /api/v1/students/me/favorites/{internshipId}: `200` con `{ message, favorites }` e lista aggiornata dopo la rimozione da `favoriteInternships`; `401` non autenticato; `403` ruolo diverso da `student`; `404` studente non trovato, offerta inesistente o non presente nei preferiti (`AC-US06-01`).
- GET /api/v1/students/me/applications: `200` con l'array delle candidature dello studente ordinate per data di invio decrescente (`id`, `internshipId`, `internshipTitle`, `companyId`, `companyName`, `sector`, `workMode`, `startDate`, `endDate`, `status`, `rejectionReason`, `statusHistory`, `createdAt`, `updatedAt`); `401` non autenticato; `403` ruolo diverso da `student`; `404` studente non trovato (`AC-US06-02`).
- GET /api/v1/students/me/experiences: `200` con l'array delle sole candidature `completed` (`id`, `internshipTitle`, `companyName`, `sector`, `startDate`, `endDate`, `completedAt`, `evaluation`, `feedback`, `certificateUnlocked`), ordinate per `completedAt` decrescente; `401` non autenticato; `403` ruolo diverso da `student`; `404` studente non trovato (`AC-US06-02`).
- GET /api/v1/students/me/school-documents: `200` con `{ school: { id, name, schoolType }, documents: [ { id, title, description, fileName, mimeType, fileSize, createdAt } ], message? }` limitatamente ai documenti `active` della scuola dello studente; in assenza di documenti `documents: []` e `message` informativo; `401` non autenticato; `403` ruolo diverso da `student`; `404` studente o scuola associata non trovati (`AC-US06-03`).
- NOTA: l'aggiunta ai preferiti (`POST`) è di US-09, il download singolo/.zip dei documenti è di US-10 e il caricamento della modulistica è di US-15; questa US non li implementa ma ne predispone modello e contratto di lettura.



## Schema DB
- Nessun nuovo campo sulle collezioni esistenti: `Students.favoriteInternships` (array di ObjectId → `Internships`) è già presente dalla US-12 ed è l'unica struttura modificata dalla US-06, in sola rimozione.
- Nuova collezione persistita `SchoolDocuments` (condivisa con US-15/US-10) con i campi:
  - `schoolId` (ObjectId, riferimento obbligatorio a `Schools`),
  - `title` (String, obbligatorio),
  - `description` (String, opzionale),
  - `fileName` (String, obbligatorio),
  - `mimeType` (String, obbligatorio),
  - `fileSize` (Number, dimensione in byte),
  - `fileData` (Buffer, contenuto binario; mai incluso nelle risposte di elenco),
  - `active` (Boolean, default `true`),
  - `createdAt`, `updatedAt` (Date, timestamp automatici).
- Indici: indice composto `{ schoolId: 1, active: 1 }` su `SchoolDocuments` per l'elenco dei moduli attivi entro 2 secondi (`RNF4`); restano validi gli indici `{ studentId: 1, internshipId: 1 }` e `{ schoolId: 1 }` su `Applications`.
- Collezioni interrogate in sola lettura: `Students`, `Schools`, `Internships`, `Applications`; `SchoolDocuments` è letta e predisposta per la scrittura da US-15.
- Differenza rispetto alle classi: `StudentAreaRouter`, `StudentAreaController` e `AuthMiddleware` non sono persistiti.
