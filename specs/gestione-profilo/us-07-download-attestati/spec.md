# US-07 – Download attestati di tirocinio


## User story
Come studente voglio poter scaricare lo storico di tutti i miei tirocini svolti in modo da avere un attestato che certifichi le mie esperienze e io possa mostrarle alle aziende in futuri colloqui.

**Metadati**: RF-06 (Profilo dello studente); UC-05 (Gestione del proprio profilo Studente); 3 Story Points; epica `gestione-profilo` (Sprint 2); mockup di riferimento `MU-Fig.7` (Area riservata studente) e sezione Esperienze passate / Attestati (`StudentExperiencesView.vue`).



## Criteri di accettazione
- **AC-US07-01 (Generazione e download attestato cumulativo):** Given uno studente autenticato con almeno un tirocinio concluso con successo nel proprio storico (candidatura con `status === "completed"` e flag `certificateUnlocked: true`), When richiede il download dell'attestato cumulativo dello storico tirocini dall'area personale o dalla vista delle esperienze passate (`GET /api/v1/students/me/certificate`), Then il sistema aggrega i dati anagrafici dello studente (`name`, `surname`, `email`, `birthDate`, `degreeCourse`, `targetLevel`), le informazioni dell'istituto scolastico o universitario associato (`name`, `schoolType`, `domain`), l'elenco completo dei tirocini svolti in ordine cronologico (denominazione azienda ospitante, titolo dell'offerta, settore, date di inizio e fine `startDate`/`endDate`, data di completamento `completedAt`, descrizione sintetica delle attività, scheda di valutazione con le 6 voci `punctuality`, `reliability`, `technicalSkills`, `autonomy`, `teamwork`, `communication` e relativo punteggio 1–4, feedback formale rilasciato dall'azienda), genera dinamicamente un documento in formato PDF e risponde `200` con `Content-Type: application/pdf` e header `Content-Disposition: attachment; filename="attestato-tirocini-<cognome>-<nome>.pdf"`.
- **AC-US07-02 (Blocco del download per storico vuoto):** Given uno studente autenticato che non ha svolto alcun tirocinio (nessuna candidatura in stato `"completed"` con `certificateUnlocked: true`), When visualizza la sezione Esperienze/Attestati o tenta di scaricare l'attestato, Then l'interfaccia frontend presenta il pulsante di download in stato disabilitato con messaggio/avviso informativo esplicito ("Nessun tirocinio completato: impossibile generare l'attestato") e l'endpoint backend risponde con errore `400` (Bad Request) o `404` (Not Found) con payload JSON `{ "error": "Nessun tirocinio completato disponibile per generare l'attestato" }`, impedendo la generazione e il download del documento.
- **AC-US07-03 (Sicurezza, autorizzazioni e gestione errori):** Given una richiesta priva di header di autorizzazione o con token JWT non valido/scaduto, When viene invocato l'endpoint di download dell'attestato, Then il sistema risponde `401 Unauthorized`; Given una richiesta autenticata con ruolo diverso da `student` (es. `company`, `school`), When viene invocato l'endpoint, Then il sistema risponde `403 Forbidden`; Given un token valido il cui identificativo non corrisponde ad alcuno studente presente a database o la cui scuola associata non è reperibile, Then il sistema risponde `404 Not Found`; anomalie interne non gestite durante la generazione dello stream o buffer PDF rispondono `500 Internal Server Error`.
- **Requisiti non funzionali:**
  - `RNF2` (Interfaccia responsive): il pulsante di download e gli indicatori visivi di stato vuoto o disabilitato si adattano a layout desktop e mobile (`MU-Fig.7`).
  - `RNF3` (Multilingua): supporto bilingue (italiano/inglese) tramite `frontend/src/states/language.js` per label, messaggi di notifica e diciture standard dell'attestato.
  - `RNF4` (Efficienza e prestazioni): generazione dell'attestato e avvio del download entro 2 secondi grazie agli indici preesistenti su `Applications` e query mirata sui soli record completati dello studente.
  - `RNF7` (Storicizzazione e integrità quinquennale): l'attestato certifica esclusivamente dati immutabili e storicizzati relativi a esperienze chiuse formalmente con valutazione aziendale (US-14).
  - `RNF9` / `RNF10` (Privacy, GDPR e riservatezza): isolamento rigoroso dei dati su base studente (`req.user.id`); nessun dato sensibile o credenziale (es. `passwordHash`) viene mai esposto o incluso nel documento.



## Architettura (impatto sul diagramma dei componenti)
- Estensione del modulo dedicato all'area personale studente (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`) montato su `/api/v1/students/me`, protetto da `authenticateToken` e `requireRole("student")`.
- Introduzione di un servizio/utility dedicato alla generazione dei certificati PDF (`src/utils/certificateGenerator.js` o modulo `CertificatePdfService`), responsabile di impaginare e renderizzare lo stream binario PDF con layout professionale conforme all'identità visiva di S.T.E.P. (intestazione con logo/titolo, anagrafica studente e scuola di riferimento, tabelle delle esperienze concluse, griglie delle valutazioni a 6 voci e box del feedback aziendale).
- Integrazione in sola lettura con le collezioni MongoDB esistenti:
  - `Students`: estrazione dati anagrafici, corso di studi e livello target;
  - `Schools`: estrazione denominazione, tipologia (`schoolType`) e dominio istituzionale;
  - `Applications`: estrazione delle sole candidature in stato `status: "completed"` e `certificateUnlocked: true`, con `evaluation`, `feedback` e data di chiusura `completedAt`;
  - `Internships` e `Companies`: estrazione dei metadati del tirocinio e della ragione sociale dell'azienda ospitante tramite `populate`.
- Il frontend estende `StudentExperiencesView.vue` (ed eventualmente `ProfileAreaView.vue` `MU-Fig.7`) con un pulsante primario dedicato al download dell'attestato PDF, integrando lo stato di caricamento con spinner, il download asincrono tramite Blob/Object URL e la gestione del blocco/disabilitazione in caso di storico vuoto.



## Classi (impatto sul diagramma delle classi)
- `Student`: email, name, surname, birthDate, degreeCourse, targetLevel, schoolId, role (modello preesistente in US-01/US-06, letto per i dati anagrafici dello studente).
- `School`: vatNumber, name, schoolType, domain, email, role (modello preesistente in US-04/US-06, letto per i dati dell'istituto scolastico/universitario).
- `Application`: studentId, internshipId, schoolId, status, evaluation (`punctuality`, `reliability`, `technicalSkills`, `autonomy`, `teamwork`, `communication`), feedback, certificateUnlocked, completedAt (modello preesistente in US-13/US-14, letto e filtrato per `status === "completed"` e `certificateUnlocked === true`).
- `Internship`: companyId, title, description, activities, sector, startDate, endDate (modello preesistente in US-11/US-12, letto per i dettagli dell'esperienza formativa).
- `Company`: name, vatNumber, email (modello preesistente in US-03, letto per la denominazione dell'ente ospitante).
- `StudentAreaController`: aggiunta del metodo controller `downloadCertificate(req, res)` (o `getCertificate(req, res)`).
- `CertificatePdfGenerator` / `CertificatePdfService`: modulo di utilità per la costruzione, lo styling e la serializzazione del documento PDF (definizione margini, tabelle, tipografia, stream/buffer `application/pdf`).
- `AuthMiddleware`: `authenticateToken(req, res, next)`, `requireRole(role)` (middleware preesistenti in `src/middleware/auth.js`).



## API endpoint
- **GET /api/v1/students/me/certificate**:
  - **Metodo**: `GET`
  - **Path**: `/api/v1/students/me/certificate`
  - **Autenticazione**: Bearer Token JWT nell'header `Authorization` (ruolo `student`).
  - **Descrizione**: Genera e restituisce in streaming o buffer l'attestato cumulativo in formato PDF relativo a tutti i tirocini completati con successo dallo studente autenticato.
  - **Risposte HTTP**:
    - `200 OK`: File binario PDF generato con successo (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="attestato-tirocini-<cognome>-<nome>.pdf"`).
    - `400 Bad Request` (oppure `404 Not Found` se inteso come assenza della risorsa documentale): `{ "error": "Nessun tirocinio completato disponibile per generare l'attestato" }` quando lo studente non ha alcuna esperienza con `status === "completed"` e `certificateUnlocked === true` (`AC-US07-02`).
    - `401 Unauthorized`: `{ "error": "Token JWT mancante o non valido" }` se l'header `Authorization` è assente o il token non è valido/scaduto (`AC-US07-03`).
    - `403 Forbidden`: `{ "error": "Utente autenticato con ruolo diverso da Student" }` se il token appartiene a un ruolo diverso da `student` (`AC-US07-03`).
    - `404 Not Found`: `{ "error": "Studente non trovato" }` o `{ "error": "Scuola associata non trovata" }` se i record referenziati non sono presenti nel database.
    - `500 Internal Server Error`: `{ "error": "Errore interno durante la generazione dell'attestato" }` in caso di anomalie impreviste nella creazione del file PDF.



## Schema DB
- **Nessuna nuova collezione o modifica allo schema del database**: la User Story US-07 opera esclusivamente in sola lettura aggregando dati già persistiti nelle collezioni esistenti:
  - `Students`: anagrafica dello studente e riferimento `schoolId`.
  - `Schools`: intestazione istituzionale dell'istituto di riferimento.
  - `Applications`: record storici con filtro `{ studentId: req.user.id, status: "completed", certificateUnlocked: true }`.
  - `Internships` e `Companies`: dati dell'annuncio e dell'azienda ospitante.
- **Indici utilizzati**:
  - Resta pienamente operativo l'indice composto su `Applications`: `{ studentId: 1, internshipId: 1 }` per il recupero rapido delle esperienze dello studente nel rispetto di `RNF4`.
  - Indice predefinito `_id` per le lookup dirette su `Students` e `Schools`.
- **Differenza rispetto alle classi**: `StudentAreaController`, `CertificatePdfGenerator` e `AuthMiddleware` sono componenti puramente software (controller, utility di generazione documentale e middleware di routing/sicurezza) e **non** corrispondono ad alcuna entità o collezione persistita nel database.
