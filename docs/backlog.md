# Backlog – US-04: Registrazione e verifica di un utente Scuola nel sistema

* **Collegamenti:** RF04; UC-03
* **Story Points:** 4
* **Valore:** 4
* **Stato:** Completata (Implementata e verificata end-to-end)
---

## User Story
**Come** referente di un istituto scolastico,  
**voglio** registrarmi sulla piattaforma verificando la Partita IVA della scuola e associando il dominio email istituzionale dell'istituto,  
**in modo da** ottenere un account scuola attivo e consentire ai miei studenti di registrarsi tramite il loro indirizzo email scolastico.

---

## Criteri di Accettazione
- **AC-US04-01 (Verifica Partita IVA):** *Given* la schermata di verifica Partita IVA (`MU-Fig.4`), *When* l'utente inserisce una Partita IVA formalmente valida e clicca su **Verifica**, *Then* il sistema interroga il servizio di verifica (`POST /api/v1/schools/verify-vat`) e riconosce la natura e i dati dell'istituto (`200`).
- **AC-US04-02 (Rilevazione Scuola e abilitazione dominio):** *Given* una Partita IVA verificata appartenente a un istituto scolastico, *When* la verifica ha esito positivo, *Then* il sistema indirizza l'utente alla schermata di completamento registrazione scuola (`MU-Fig.5`) abilitando l'inserimento obbligatorio del **dominio email istituzionale** (`domain`).
- **AC-US04-03 (Completamento registrazione e accesso):** *Given* la schermata di registrazione scuola (`MU-Fig.5`) con tutti i campi obbligatori compilati correttamente (`vatNumber`, `name`, `schoolType`, `domain`, `email`, `password`) ed eventuali facoltativi (`profilePicture`, `description`), *When* l'utente clicca su **Conferma la registrazione**, *Then* il sistema salva la scuola normalizzando il dominio in modo univoco, risponde `201` con il token JWT di sessione e reindirizza alla dashboard della piattaforma.
- **AC-US04-04 (Gestione errori di validazione e conflitto):** *Given* una Partita IVA non valida o non trovata (`400`/`404`) oppure dati mancanti/duplicati su `email`, `vatNumber` o `domain` (`400`/`409`), *When* l'utente invia il form di verifica o registrazione, *Then* il sistema blocca l'operazione e mostra un avviso di errore chiaro nell'interfaccia.

---

## Task di Implementazione (Sprint Backlog)

### Backend
- [ ] **Modello `School` (`app/models/school.js`):** definizione schema e validazione campi obbligatori (`vatNumber` unico, `name`, `schoolType`, `domain` unico, `email` unica, `passwordHash`, `role`) e facoltativi (`profilePicture`, `description`).
- [ ] **Servizio verifica P.IVA (`app/utils/vat.js`):** validazione formato/checksum della Partita IVA e riconoscimento dati/natura scolastica dell'ente con gestione casistiche `400` e `404`.
- [ ] **Sicurezza e normalizzazione (`app/utils/crypto.js`, `app/schools.js`):** hashing password con `node:crypto` (`hashPassword`), normalizzazione univoca del dominio (lowercase, senza `@` o spazi) e firma del token JWT (`signToken`).
- [ ] **API Endpoint (`app/schools.js`, `app/app.js`):**
  - `POST /api/v1/schools/verify-vat` (`200`, `400`, `404`)
  - `POST /api/v1/schools/register` (`201`, `400`, `409`)

### Frontend
- [ ] **Vista Verifica P.IVA (`frontend/src/views/VatVerificationView).


# Backlog – US-03: Registrazione e verifica di un utente azienda/ente nel sistema

* **Collegamenti:** RF03; UC-03
* **Story Points:** 3
* **Valore:** 4
* **Stato:** Completata (Implementata e verificata end-to-end)
---
---

## User Story
**Come** azienda o ente **voglio** potermi registrare nel sistema e verificare la mia identità tramite Partita IVA **in modo da** poter accedere alla piattaforma e pubblicare opportunità di tirocinio o progetti per scuole e studenti.

## Descrizione e Valore di Business
Questo tipo di registrazione garantisce al sistema, alle scuole e agli studenti l'autenticità delle aziende e degli enti iscritti tramite verifica della Partita IVA, consentendo la creazione di un account aziendale dedicato senza associare o generare domini email scolastici.

---

## Criteri di Accettazione
- **AC-US03-01:** L’utente inserisce nello spazio apposito la Partita IVA e il sistema ne verifica la validità formale e l'esistenza (`200`), proseguendo verso il form di registrazione aziendale senza richiedere o creare domini scolastici.
- **AC-US03-02:** Viene chiesto all’utente di inserire i dati anagrafici dell'azienda/ente (`name`), l'email, la password (salvata esclusivamente come hash tramite `node:crypto`) e gli eventuali campi facoltativi (`profilePicture`, `description`), registrando l'account (`201`) e rilasciando il token JWT di sessione.
- **AC-US03-03:** La sessione dell'azienda/ente viene salvata nello stato reattivo e in `localStorage`, reindirizzando automaticamente l'utente alla schermata principale dedicata (`CompanyHomeView.vue`).
- **AC-US03-04:** Se la Partita IVA non esiste (`404`) o è formalmente non valida (`400`), il sistema mostra l’avviso di errore e impedisce di proseguire.
- **AC-US03-05:** Se mancano campi obbligatori (`400`) oppure se email o Partita IVA risultano già registrate nelle collezioni `Company` o `School` (`409`), il sistema mostra un messaggio di errore appropriato.

---

## Task di Implementazione (Sprint Backlog)

### Backend
- [x] **Modello `Company` (`src/models/company.js`):** schema e validazione campi obbligatori (`vatNumber` unico, `name`, `email` unica, `passwordHash`, `role` con default `"company"`) e facoltativi (`profilePicture`, `description`).
- [x] **Servizio verifica P.IVA (`src/utils/vat.js`):** riutilizzo ed estensione della verifica Partita IVA condivisa con `US-04` con gestione `400`/`404` (`AC-US03-01`, `AC-US03-04`).
- [x] **Sicurezza e autenticazione (`src/utils/crypto.js`):** hashing password con `node:crypto` (`hashPassword`) e generazione token JWT di sessione (`signToken`) (`AC-US03-02`).
- [x] **Controller e Endpoint REST (`src/controllers/companyController.js`, `src/routes/companyRoutes.js`, `src/app.js`):** implementazione di `POST /api/v1/companies/verify-vat` (`200`/`400`/`404`) e `POST /api/v1/companies/register` (`201`/`400`/`404`/`409`) con controllo conflitti su `Company` e `School` (`AC-US03-01` – `AC-US03-05`).
- [x] **Specifiche OpenAPI (`docs/openapi3.yaml`):** aggiornamento dei contratti API per verifica Partita IVA e registrazione azienda/ente.

### Frontend
- [x] **Verifica Partita IVA (`frontend/src/views/VatVerificationView.vue` – `MU-Fig.4`):** condivisione del form di verifica Partita IVA con gestione avviso di errore (`400`/`404`) e instradamento alla registrazione (`AC-US03-01`, `AC-US03-04`).
- [x] **Registrazione Azienda/Ente (`frontend/src/views/SchoolRegisterView.vue` – `MU-Fig.5`):** collegamento del flusso ruolo azienda/ente via `fetch()` a `POST /api/v1/companies/register`, gestione errori (`400`/`404`/`409`), salvataggio sessione in stato reattivo + `localStorage` e redirect (`AC-US03-02`, `AC-US03-03`, `AC-US03-05`).
- [x] **Home Page Azienda e Routing (`frontend/src/views/CompanyHomeView.vue`, `frontend/src/router/index.js`, `frontend/src/states/loggedUser.js`):** creazione della dashboard dedicata all'azienda/ente sul modello di `SchoolHomeView.vue`, configurazione rotta e guardie di navigazione per `role === "company"` (`AC-US03-03`).

### Testing
- [x] **Test automatici (`test/registrazione-enti/`):** suite Jest + Supertest per `POST /api/v1/companies/verify-vat` e `POST /api/v1/companies/register` (`200`, `201`, `400`, `404`, `409`), verifica hash password e non regressione con `US-01` e `US-04`.

## US-01 — Registrazione e verifica utente (studente) tramite e-mail istituzionale

* **Collegamenti:** RF01; UC-01
* **Story Points:** 5
* **Valore:** 4
* **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente sconosciuto al sistema, voglio potermi registrare come studente e verificare la mia identità tramite credenziali istituzionali in modo da poter utilizzare il sistema S.T.E.P per la ricerca di tirocini.

**Descrizione / Valore di business:**
Questo tipo di registrazione garantisce al sistema e agli altri utenti che lo studente sia verificato e permette di collegarlo direttamente al proprio istituto scolastico o universitario tramite il dominio email.

### Criteri di Accettazione
* **AC-US01-01:** Lo studente dovrà utilizzare le proprie credenziali Google d'istituto per identificarsi e verificare che il dominio della scuola sia presente nel sistema.
* **AC-US01-02:** Lo studente dovrà verificare che i dati inseriti in automatico dal sistema siano corretti e aggiungere quelli obbligatori (`birthDate`, `degreeCourse`, `targetLevel`).
* **AC-US01-03:** Tra i dati di registrazione ci saranno dei dati facoltativi (`profilePicture`, `description`) che lo studente può scegliere se inserire.
* **AC-US01-04:** Se la registrazione va a buon fine viene mostrata la schermata principale del sistema (`StudentHomeView`).
* **AC-US01-05:** Se il dominio della scuola non è presente nel sistema viene mostrato l'avviso di errore (`403`).

### Task Tecnici Implementati
* **[BE-01] Modello Dati (`src/models/student.js`):** Definizione schema Mongoose `Student` con riferimento `schoolId`, campi obbligatori/facoltativi e vincolo di unicità globale dell'email.
* **[BE-02] Sicurezza & Token (`src/utils/crypto.js`):** Normalizzazione del dominio scolastico (`normalizeDomain`), emissione/verifica del `registrationToken` temporaneo HMAC-SHA256 e firma del JWT di sessione.
* **[BE-03] API & Controller (`src/controllers/studentController.js`, `src/routes/studentRoutes.js`):** Implementazione degli endpoint `POST /api/v1/students/verify-google` (verifica ID token Google su `GOOGLE_CLIENT_ID` e check dominio su `School`) e `POST /api/v1/students/complete-registration`.
* **[DOC-01] Contratto API (`docs/openapi3.yaml`):** Documentazione completa degli endpoint, payload, enum e codici di risposta (`200`, `201`, `400`, `401`, `403`, `409`) per US-01.
* **[FE-01] Flusso Autenticazione & Registrazione (`StudentGoogleAuthView.vue`, `StudentRegisterView.vue`):** Integrazione Google Identity Services (`VITE_GOOGLE_CLIENT_ID`), precompilazione anagrafica da Google, badge istituto verificato, validazione form e anteprima avatar live.
* **[FE-02] Home Page Studente & Navigazione (`StudentHomeView.vue`, `AccountSettingsView.vue`, `router/index.js`):** Redirect post-registrazione alla home studente e inserimento del pulsante *Impostazioni account* nell'header di tutte le home page.
* **[QA-01] Suite di Test (`test/autenticazione/`):** Test unitari (`[UNIT]`) e di integrazione (`[INT]` con Supertest) a copertura di tutti i criteri di accettazione e dei casi d'errore.

---

## US-02 — Login di un utente qualsiasi sulla piattaforma

- **Collegamenti:** RF02; UC-02
- **Story Points:** 3
- **Valore:** 3
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente già registrato voglio poter accedere al sistema usando le mie credenziali di accesso in modo da usufruire dei servizi offerti dalla piattaforma.

**Descrizione / Valore di business:**
Questo tipo di accesso rende unica la procedura di accesso per tutti gli utenti del sistema.

### Criteri di Accettazione
- **AC-US02-01:** L’utente inserisce le proprie credenziali di accesso nel sistema.
- **AC-US02-02:** Se le credenziali corrispondono a un account già presente nel sistema l’accesso va a buon fine.
- **AC-US02-03:** Al termine del login il sistema indirizza l’utente alla pagina principale.
- **AC-US02-04:** Se le credenziali non corrispondono a nessun account il sistema mostra l’avviso di errore.
- **AC-US02-05:** L’utente se si è scordato la password può richiedere la modifica di essa, questo viene fatto in modo sicuro attraverso un link spedito per email in modo sicuro.

### Task Tecnici Implementati
- **[BE-01] Modelli Dati (`src/models/student.js`, `src/models/company.js`, `src/models/school.js`):** Riutilizzo dei modelli esistenti per la verifica delle credenziali (`email`, `passwordHash`, `role`) senza introdurre nuove collezioni.
- **[BE-02] Sicurezza & Token (`src/utils/crypto.js`):** Verifica password (`verifyPassword`), firma JWT di sessione (`signToken`) ed emissione/validazione dei token temporanei firmati a scadenza breve con claim `purpose: 'password-reset'` (`signResetPasswordToken`, `verifyResetPasswordToken`).
- **[BE-03] Servizio Email (`src/utils/mailer.js`):** Implementazione di `sendResetPasswordEmail(to, resetLink)` tramite `nodemailer` configurato via `.env` con fallback sicuro `jsonTransport` in ambiente locale e di test.
- **[BE-04] API & Controller (`src/controllers/authController.js`, `src/routes/authRoutes.js`, `src/app.js`):** Implementazione degli endpoint `POST /api/v1/auth/login`, `POST /api/v1/auth/google-login`, `POST /api/v1/auth/forgot-password` e `POST /api/v1/auth/reset-password` con gestione stati `200`, `400`, `401`, `404`.
- **[DOC-01] Contratto API (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `Authentication` dei 4 endpoint della US-02, relativi payload e risposte.
- **[FE-01] Login Unificato & Reset Password (`LoginView.vue`, `ResetPasswordView.vue`, `loggedUser.js`, `router/index.js`):** Implementazione del login unificato (`MU-Fig.1`), flusso completo di richiesta link e impostazione nuova password (`MU-Fig.2`), persistenza sessione in `localStorage` e redirect automatico verso `StudentHomeView`, `CompanyHomeView` o `SchoolHomeView`.
- **[QA-01] Suite di Test (`test/autenticazione/`):** Test unitari (`[UNIT]`) su `CryptoUtils`/`MailerUtils` e test di integrazione (`[INT]` con Supertest) su tutti gli endpoint `/api/v1/auth/*` a copertura di `AC-US02-01` – `AC-US02-05`.



## US-05 — Area personale di un utente e gestione del proprio profilo

- **Collegamenti:** RF05; UC-04
- **Story Points:** 4
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente voglio poter accedere alla mia area personale in modo da poter visualizzare, modificare o eliminare il mio profilo nel sistema.

**Descrizione / Valore di business:**
In questa area è possibile visualizzare, modificare ed eliminare il proprio profilo in modo semplice e veloce.

### Criteri di Accettazione
- **AC-US05-01:** Il sistema deve permettere all’utente di aggiornare i propri dati personali facoltativi, salvando le modifiche nel database in tempo reale.
- **AC-US05-02:** Se i dati non sono modificabili il sistema lo segnala con un errore.
- **AC-US05-03:** Il sistema deve permettere all’utente di eliminare il proprio account nel sistema rimuovendo poi dal database i suoi dati.

### Task Tecnici Implementati
- **[BE-01] Modelli Dati (`src/models/student.js`, `src/models/company.js`, `src/models/school.js`):** Estensione degli schemi utente esistenti con i campi facoltativi aggiornabili (`profilePicture` e `description`) senza introdurre nuove collezioni.
- **[BE-02] Middleware di Autenticazione (`src/middleware/auth.js`):** Implementazione di `authenticateToken` per la validazione del token JWT nell'header `Authorization: Bearer <token>`, popolamento di `req.user` (`id`, `role`) e blocco degli accessi non autenticati (`401`).
- **[BE-03] API & Controller (`src/controllers/userController.js`, `src/routes/userRoutes.js`, `src/app.js`):** Implementazione degli endpoint protetti `GET /api/v1/users/me`, `PATCH /api/v1/users/me` e `DELETE /api/v1/users/me` con controllo granulare per ruolo (`profilePicture` e `description` per tutti; `email` e `password` con hashing tramite `node:crypto` e vincolo minimo di 6 caratteri solo per `company` e `school`), rifiuto (`400`) sui campi immutabili (`AC-US05-02`), verifica unicità email (`409`) e rimozione definitiva dal database (`AC-US05-03`).
- **[DOC-01] Contratto API (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `Users` degli endpoint `/api/v1/users/me`, schema `bearerAuth`, payload di aggiornamento e risposte (`200`, `400`, `401`, `404`, `409`).
- **[FE-01] Area Riservata & Modifica Profilo (`ProfileAreaView.vue`, `EditProfileView.vue`, `loggedUser.js`, `language.js`, `router/index.js`):** Implementazione dell'area riservata (`MU-Fig.6`) e della schermata di modifica profilo (`MU-Fig.10`) accessibili tramite il pulsante `"Area riservata"` dalle home dei tre ruoli, con aggiornamento in tempo reale dello stato reattivo e `localStorage`, conferma per l'eliminazione dell'account e selettore lingua globale `ITA/ENG`.
- **[QA-01] Suite di Test (`test/gestione-profilo/`):** Test unitari (`[UNIT]`) su `AuthMiddleware` e test di integrazione (`[INT]` con Supertest) sugli endpoint `GET / PATCH / DELETE /api/v1/users/me` per tutti e tre i ruoli (`student`, `company`, `school`) a copertura di `AC-US05-01` – `AC-US05-03`.

---

## US-06 — Area personale di un utente studente

- **Collegamenti:** RF-06; UC-05; epica `gestione-profilo`
- **Specifiche:** `specs/gestione-profilo/us-06-area-personale-studente/spec.md`, `specs/gestione-profilo/us-06-area-personale-studente/plan.md`, `specs/gestione-profilo/intent.md`
- **Story Points:** 3
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente studente autenticato, voglio accedere alla mia area personale per visualizzare i miei dati di profilo e della scuola associata, gestire le offerte preferite, monitorare le candidature inviate, consultare le esperienze passate con feedback e accedere alla modulistica scolastica.

**Descrizione / Valore di business:**
Questo modulo completa l'area personale riservata allo studente (MU-Fig.7), estendendo le funzionalità di base dell'utente (US-05) con la gestione persistente delle offerte salvate nei preferiti (MU-Fig.9), il monitoraggio dello stato di avanzamento delle candidature inviate con legenda stati e tracciabilità (MU-Fig.8), la consultazione dello storico dei tirocini conclusi con valutazione delle competenze e feedback aziendale, e l'accesso alla sezione dedicata alla modulistica burocratica della scuola di appartenenza (MU-Fig.15).

### Criteri di Accettazione
- **AC-US06-01 (Offerte preferite):** Given uno studente autenticato nella propria area personale, When consulta la sezione dei preferiti o rimuove un'offerta salvata, Then il sistema mantiene la persistenza dell'elenco aggiornato (`GET /api/v1/students/me/favorites`, `DELETE /api/v1/students/me/favorites/:internshipId`), restituisce 200 con la lista aggiornata e aggiorna immediatamente la vista frontend.
- **AC-US06-02 (Candidature ed esperienze passate):** Given uno studente autenticato, When consulta le candidature inviate (`GET /api/v1/students/me/applications`), Then il sistema restituisce 200 con l'elenco ordinato per data decrescente e relativo stato; When consulta le esperienze passate (`GET /api/v1/students/me/experiences`), Then restituisce 200 con i soli tirocini conclusi (`completed`), scheda di valutazione su 6 voci e feedback formale.
- **AC-US06-03 (Modulistica scolastica):** Given uno studente autenticato associato a un istituto scolastico, When accede alla sezione della modulistica (`GET /api/v1/students/me/school-documents`), Then il sistema restituisce 200 con i metadati dei soli documenti attivi caricati dalla scuola e mostra un messaggio informativo se non sono presenti documenti, predisponendo la vista con pulsanti di download disabilitati in attesa di US-10.

### Task Tecnici Implementati
- **[BE-01] Modello Dati `SchoolDocument` (`src/models/schoolDocument.js`):** Definizione dello schema Mongoose per la modulistica scolastica (stub in sola lettura per US-06 con `active: true` e indice composto `{ schoolId: 1, active: 1 }`, popolato da US-15 e scaricato da US-10).
- **[BE-02] Connessione Database (`src/app.js`):** Connessione standard a MongoDB tramite `mongoose.connect(DB_URL)` come in `main`, senza fallback in-memory né seed dimostrativo.
- **[BE-03] API & Controller Area Studente (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`, `src/app.js`):** Implementazione degli endpoint protetti da `authenticateToken` e `requireRole("student")` montati su `/api/v1/students/me` (`GET /`, `GET /favorites`, `DELETE /favorites/:internshipId`, `GET /applications`, `GET /experiences`, `GET /school-documents`) con gestione codici `200`, `401`, `403`, `404` ed esclusione di `passwordHash` e `fileData`.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Integrazione incrementale del tag `StudentArea`, dei 6 endpoint REST e dei relativi 7 schemi di risposta (`StudentAreaProfileResponse`, `FavoriteInternshipSummary`, `FavoriteRemovalResponse`, `StudentApplicationSummary`, `StudentExperienceSummary`, `SchoolDocumentSummary`, `SchoolDocumentsResponse`).
- **[FE-01] Internazionalizzazione & Routing (`frontend/src/states/language.js`, `frontend/src/router/index.js`):** Aggiunta delle chiavi bilingue ITA/ENG e helper (`tStatus`, `tEvaluation`, `tEvaluationScore`, `tStudent`), e registrazione delle 4 rotte protette (`/profile/applications`, `/profile/favorites`, `/profile/experiences`, `/profile/documents`) con guardia di ruolo `student`.
- **[FE-02] Area Riservata Studente & Viste Dedicate (`ProfileAreaView.vue`, `StudentApplicationsView.vue`, `StudentFavoriteInternshipsView.vue`, `StudentExperiencesView.vue`, `SchoolDocumentsView.vue`):** Estensione di `ProfileAreaView.vue` con i 4 pulsanti studente (`MU-Fig.7`) e implementazione delle viste dedicate per candidature (`MU-Fig.8`), preferiti con rimozione istantanea (`MU-Fig.9`), esperienze passate con valutazione e feedback, e modulistica scolastica (`MU-Fig.15`).
- **[QA-01] Suite di Test Automatici (`test/gestione-profilo/studentArea.test.js`):** Suite completa con Jest + Supertest (15 test `[INT]`) a verifica di tutti i criteri di accettazione, isolamento per istituto, rimozione preferiti, autorizzazioni e assenza di regressioni sui 119 test totali del progetto.

---

## US-07 — Scaricamento attestato con storico dei tirocini svolti

- **Collegamenti:** RF-06; UC-05; epica `gestione-profilo`
- **Specifiche:** `specs/gestione-profilo/us-07-download-attestati/spec.md`, `specs/gestione-profilo/us-07-download-attestati/plan.md`, `specs/gestione-profilo/intent.md`
- **Story Points:** 3
- **Valore:** 3
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come studente voglio poter scaricare lo storico di tutti i miei tirocini svolti in modo da avere un attestato che certifichi le mie esperienze e io possa mostrarle alle aziende in futuri colloqui.

**Descrizione / Valore di business:**
Questo modulo arricchisce l'area personale riservata allo studente (MU-Fig.7) e la sezione delle esperienze passate (`StudentExperiencesView.vue`), offrendo la generazione e il download automatico in formato PDF di un attestato ufficiale cumulativo. Il documento riepiloga e certifica le competenze acquisite dallo studente al termine di tutti i percorsi formativi conclusi con successo, riportando anagrafica, istituto di provenienza, dettagli del tirocinio, scheda di valutazione a 6 categorie (voti 1–4) e feedback aziendali, per agevolare la presentazione del proprio profilo nei colloqui di lavoro e la certificazione dei crediti/PCTO.

### Criteri di Accettazione
- **AC-US07-01 (Generazione e download attestato cumulativo):** Given uno studente autenticato con almeno un tirocinio concluso con successo nel proprio storico (candidatura con `status === "completed"` e `certificateUnlocked: true`), When richiede il download dell'attestato cumulativo dello storico tirocini dall'area personale o dalla vista delle esperienze passate (`GET /api/v1/students/me/certificate`), Then il sistema aggrega i dati anagrafici dello studente, le informazioni dell'istituto associato, l'elenco cronologico dei tirocini svolti con relative valutazioni a 6 voci (1–4) e feedback aziendale, genera dinamicamente un documento in formato PDF e risponde 200 con `Content-Type: application/pdf` e `Content-Disposition: attachment; filename="attestato-tirocini-<cognome>-<nome>.pdf"`.
- **AC-US07-02 (Blocco del download per storico vuoto):** Given uno studente autenticato che non ha svolto alcun tirocinio (nessuna candidatura in stato `"completed"` con `certificateUnlocked: true`), When visualizza la sezione Esperienze/Attestati o tenta di scaricare l'attestato, Then l'interfaccia frontend presenta il pulsante di download in stato disabilitato con avviso esplicito e l'endpoint backend risponde con errore 400 (`{ "error": "Nessun tirocinio completato disponibile per generare l'attestato" }`), impedendo la generazione e il download del documento.
- **AC-US07-03 (Sicurezza e autorizzazioni):** Given una richiesta priva di header di autorizzazione o con token non valido/scaduto, When invoca l'endpoint di download, Then il sistema risponde 401; Given una richiesta con token di ruolo diverso da `student` (es. `company`, `school`), When invoca l'endpoint, Then il sistema risponde 403; Given un token valido per uno studente o scuola non trovati nel database, Then risponde 404.

### Task Tecnici Implementati
- **[BE-01] Generatore PDF In-Memory (`src/utils/certificatePdfGenerator.js`, `package.json`):** Aggiunta della dipendenza pura JS `pdfkit` in `dependencies` e implementazione del modulo `generateCertificatePdf` con rendering A4 completamente in memoria (`Promise<Buffer>`), layout responsive e supporto bilingue IT/EN (`RNF3`) per intestazione S.T.E.P., dati studente/istituto, riepilogo tirocini, griglia di valutazione a 6 voci e feedback del tutor.
- **[BE-02] Controller & Route Download Attestato (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`):** Implementazione dell'handler `downloadCertificate` e registrazione della rotta protetta `GET /api/v1/students/me/certificate` (con `authenticateToken` e `requireRole("student")`), con query MongoDB in sola lettura, gestione parametro opzionale `?lang=it|en`, blocco `400` se lo storico tirocini è vuoto (`AC-US07-02`), sanificazione del nome file e restituzione dello stream PDF con header `Content-Disposition` (`AC-US07-01`).
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Aggiornamento della specifica OpenAPI 3 con documentazione completa dell'endpoint `GET /students/me/certificate` sotto il tag `StudentArea`, parametro query `lang`, security `bearerAuth` e risposte documentate (`200` con `application/pdf` binary e header `Content-Disposition`, `400`, `401`, `403`, `404`, `500`).
- **[FE-01] Internazionalizzazione & Traduzioni (`frontend/src/states/language.js`):** Aggiunta delle chiavi bilingue ITA/ENG in `studentAreaTranslations` per il pulsante di download, stato di caricamento spinner, tooltip per storico vuoto e notifiche di successo/errore.
- **[FE-02] Vista Esperienze Passate & Download PDF (`frontend/src/views/StudentExperiencesView.vue`, `frontend/dist/`):** Aggiunta nell'header della vista Esperienze del pulsante primario pill in palette teal (`#3b9aa2`) con icona download, gestione stato attivo/disabilitato se `experiences.length === 0`, download automatico del file binario via Blob e `URL.createObjectURL`, gestione banner informativi/alert e build di produzione Vite eseguita con successo.
- **[QA-01] Suite di Test Automatici (`test/gestione-profilo/studentCertificate.test.js`):** Suite di test Jest + Supertest con `MongoMemoryServer` (12 test `[INT]`) a copertura di download PDF `200` con verifica magic bytes `%PDF-` ed `%%EOF`, supporto multilingua `?lang=en` e fallback, blocco `400` su storico vuoto/incompleto, controlli di sicurezza `401`, `403`, `404` e verifica di non regressione sui 131 test totali del progetto.

---

## US-10 — Download della modulistica burocratica scolastica

- **Collegamenti:** RF-09; UC-08; epica `candidatura-tirocini` (Sprint 3)
- **Specifiche:** `specs/candidatura-tirocini/us-10-download-modulistica/spec.md`, `specs/candidatura-tirocini/us-10-download-modulistica/plan.md`, `specs/candidatura-tirocini/intent.md`
- **Story Points:** 2
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente studente, voglio poter scaricare singolarmente o in un unico archivio compresso (.zip) la modulistica burocratica messa a disposizione dalla mia scuola, in modo da disporre di tutti i documenti ufficiali necessari per attivare e regolarizzare il tirocinio.

**Descrizione / Valore di business:**
Questo modulo costituisce il ponte digitale lato studente verso la modulistica ufficiale caricata dal proprio istituto scolastico o universitario (US-15, SchoolDocuments). Lo studente può accedere alla vista dedicata (MU-Fig.15) dalla propria area riservata (MU-Fig.7), consultando l'elenco dei soli documenti attivi e scaricando i file originali (.pdf, .doc, .docx, .odt, immagini) singolarmente oppure raggruppati in un unico archivio compresso .zip generato dinamicamente in memoria (UC-08 Estensione 1). Il sistema garantisce il rigoroso isolamento multi-tenant (accesso limitato ai soli documenti della scuola di appartenenza dello studente), la protezione dei documenti disattivati e la gestione chiara degli stati vuoti.

### Criteri di Accettazione
- **AC-US10-01 (Consultazione elenco moduli attivi della propria scuola):** Given uno studente autenticato nella sezione della modulistica (`GET /api/v1/students/me/school-documents`), When interroga l'elenco, Then il sistema restituisce 200 OK con i metadati dei soli documenti con `active: true` caricati dalla propria scuola (privi del buffer binario `fileData`) e abilita i controlli di download singolo e cumulativo; se la scuola non ha documenti attivi, restituisce 200 OK con `documents: []` e messaggio informativo dedicato (`UC-08` eccezione 1) disabilitando i controlli di download.
- **AC-US10-02 (Download singolo file originale):** Given uno studente autenticato, When richiede il download di un documento attivo della propria scuola (`GET /api/v1/students/me/school-documents/:docId/download`), Then il sistema estrae il file originale da `SchoolDocument`, imposta gli header `Content-Type: <mimeType>` e `Content-Disposition: attachment; filename="<fileName>"`, risponde 200 OK e trasmette il payload binario originale integro.
- **AC-US10-03 (Download massivo archivio compresso .zip):** Given uno studente autenticato il cui istituto ha caricato almeno un documento attivo, When richiede il download di tutta la modulistica (`GET /api/v1/students/me/school-documents/download-all`), Then il sistema genera dinamicamente in memoria tramite `jszip` un archivio compresso `.zip` contenente tutti i documenti attivi con deduplicazione dei nomi file duplicati, imposta `Content-Type: application/zip` e `Content-Disposition: attachment; filename="modulistica-<domain>.zip"`, e risponde 200 OK trasmettendo l'archivio (`UC-08` Estensione 1); se la scuola non ha documenti attivi, risponde 404 Not Found.
- **AC-US10-04 (Isolamento multi-tenant, sicurezza RBAC e gestione errori):** Given una richiesta priva di token o con token non valido, Then il sistema risponde 401 Unauthorized; Given un token con ruolo diverso da `student` (es. `school`, `company`), Then risponde 403 Forbidden; Given un tentativo di download per un documento appartenente a un'altra scuola (`document.schoolId !== student.schoolId`), Then risponde 403 Forbidden; Given un identificativo `:docId` non valido, inesistente o associato a un documento disattivato (`active: false`), Then risponde 404 Not Found (`UC-08` eccezione 2).
- **AC-US10-05 (Interfaccia utente responsive e bilingue — MU-Fig.15):** La vista `SchoolDocumentsView.vue` (`MU-Fig.15`), raggiungibile dall'area riservata (`MU-Fig.7`), abilita il pulsante di download su ciascun modulo attivo (rimuovendo il contrassegno provvisorio US-10) e inserisce nell'header il pulsante primario *"Scarica tutto (.zip)"*, gestendo lo stato di caricamento con spinner, il download asincrono via `Blob` e `URL.createObjectURL`, messaggi informativi e conformità a `RNF2` (responsività) e `RNF3` (bilinguismo ITA/ENG).

### Task Tecnici Implementati
- **[BE-01] Controller e Routing (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`):** Implementazione degli endpoint protetti da `authenticateToken` e `requireRole("student")`: `downloadSingleSchoolDocument` (download singolo con isolamento `schoolId` e filtro `active: true`) e `downloadAllSchoolDocuments` (generazione in memoria dell'archivio `.zip` con `jszip ^3.10.2` già presente in `package.json`, deduplicazione automatica dei nomi file e blocco `404` se vuoto), montando tassativamente la rotta statica `/school-documents/download-all` prima di `/:docId/download` per prevenire collisioni Express, senza modifiche agli schemi DB.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `StudentArea` dei due nuovi percorsi REST `GET /students/me/school-documents/{docId}/download` e `GET /students/me/school-documents/download-all` (con aggiornamento descrittivo del tag e dell'endpoint di lista, 41 percorsi totali validati con `js-yaml`).
- **[FE-01] Internazionalizzazione ITA/ENG (`frontend/src/states/language.js`):** Aggiornamento del dizionario `studentAreaTranslations` con rimozione dei testi provvisori US-10 e introduzione delle chiavi bilingue per download singolo, download `.zip`, stati di caricamento/spinner, conferme ed errori operativi (`RNF3`).
- **[FE-02] Vista Download Modulistica (`frontend/src/views/SchoolDocumentsView.vue`, `frontend/dist/`):** Allineamento visivo e funzionale a `MU-Fig.15` (palette teal `#3b9aa2`), abilitazione download singolo (`handleDownloadSingle`) con aggiornamento automatico della lista su `404`, aggiunta del pulsante pill primario per il download massivo `.zip` (`handleDownloadAllZip`) via `Blob` e `URL.createObjectURL`, banner di successo/errore, stato vuoto informativo (`UC-08` eccezione 1) e build Vite `npm run build` completata in 992ms con 0 errori su 59 moduli.
- **[QA-01] Suite di Test Automatici (`test/candidatura-tirocini/schoolDocumentsDownload.test.js`):** Suite di test d'integrazione e autorizzazione con Jest + Supertest e `MongoMemoryServer` (11 test `[INT]`) a copertura completa di `AC-US10-01` .. `AC-US10-04`, inclusa verifica magic bytes ZIP (`PK\x03\x04`), decompressione asincrona con `JSZip.loadAsync` e verifica integrità file interni, isolamento multi-tenant (`403`), blocco documenti disattivati (`404`) e non regressione sui 190 test totali del repository (20/20 suite verdi).

---

## US-11 — Creazione e pubblicazione delle offerte di tirocinio

- **Collegamenti:** RF-10; UC-09; EP-04: Gestione del Ciclo di Vita delle Offerte di Tirocinio
- **Specifiche:** `specs/gestione-offerte/us-11-pubblicazione-offerte/spec.md`, `specs/gestione-offerte/us-11-pubblicazione-offerte/plan.md`, `specs/gestione-offerte/intent.md`
- **Story Points:** 4
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come azienda o ente locale autenticato, voglio poter creare, personalizzare e pubblicare annunci di tirocinio specificando il target formativo e aggiungendo keyword e allegati, in modo da raggiungere in modo mirato gli studenti delle scuole superiori o dell'università.

**Descrizione / Valore di business:**
Questo modulo permette alle aziende di promuovere direttamente i propri percorsi di tirocinio inserendo descrizioni, attività, requisiti e file (immagini di copertina, allegati). Le keyword inserite vengono normalizzate e salvate per facilitare l'indicizzazione e la ricerca immediata degli annunci da parte degli studenti idonei, garantendo un'ottima efficacia di match.

### Criteri di Accettazione
- **AC-US11-01:** Given un'azienda o un ente locale autenticato nella schermata di creazione offerta, When compila tutti i campi obbligatori (`title`, `activities`, `requirements`, `startDate`, `endDate`, `availableSpots`, `target`, `workMode`, `sector`, `description`) e opzionalmente carica un'immagine di copertina (max 2 MB) e fino a 3 allegati (max 3 MB ciascuno), Then il sistema valida i dati e i file inseriti.
- **AC-US11-02:** Given un'azienda o un ente locale in fase di compilazione dell'annuncio, When associa delle keyword personalizzate, Then il sistema le normalizza (lowercase e senza duplicati) salvandole per l'indicizzazione e la ricerca dell'annuncio.
- **AC-US11-03:** Given un tentativo di pubblicazione con campi obbligatori mancanti, date incoerenti (`endDate < startDate`) o file che superano formato/dimensione consentiti, When l'utente conferma l'invio, Then il sistema blocca il salvataggio restituendo 400 ed evidenzia visivamente i campi mancanti o non validi.
- **AC-US11-04:** Given dati validi inseriti dall'azienda/ente, When la creazione ha esito positivo, Then il sistema salva l'offerta su database in stato attivo, risponde 201 inviando una conferma visiva e rende l'offerta immediatamente ricercabile dagli studenti.
- **AC-US11-05:** Given un utente non autenticato o con ruolo diverso da `Company` (es. `Student` o `School`), When tenta di invocare la creazione di un'offerta, Then il sistema blocca l'operazione rispondendo 401 o 403.

### Task Tecnici Implementati
- **[BE-01] Controllo Ruolo (`src/middleware/auth.js`):** Implementazione della funzione `requireRole` per il controllo d'accesso centralizzato sul ruolo `Company`.
- **[BE-02] Modello Dati Mongoose (`src/models/internship.js`):** Definizione dello schema `Internship` con vincoli di validazione (spots >= 1, max 3 allegati), timestamp automatici ed indici efficienti composti e testuali per garantire tempi di risposta inferiori a 2 secondi (RNF4).
- **[BE-03] Middleware di Upload (`src/middleware/upload.js`):** Configurazione di `multer` in memoria con controlli stringenti di tipo MIME e dimensione per l'immagine di copertina (max 2MB) e per ciascun allegato (max 3MB).
- **[BE-04] API & Controller (`src/controllers/internshipController.js`, `src/routes/internshipRoutes.js`, `src/app.js`):** Implementazione dell'endpoint `POST /api/v1/internships` con validazione logica, normalizzazione keyword, salvataggio binario su MongoDB e risposta in formato `InternshipResponse` escludendo l'invio di buffer pesanti.
- **[DOC-01] Contratto API (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `Internships` dell'endpoint `/internships`, degli schemi `InternshipCreateRequest` e `InternshipResponse` e delle risposte di errore.
- **[FE-01] Dashboard Azienda & Navigazione (`CompanyHomeView.vue`, `router/index.js`):** Collegamento del pulsante "Crea offerta di tirocinio" in verde acqua alla rotta protetta del form di creazione.
- **[FE-02] Form Creazione & Caricamento (`CreateInternshipView.vue`):** Layout split con card form a sinistra verde acqua ed input tag/allegati a destra; validazione client-side con evidenziazione visiva e chiamata fetch FormData.
- **[QA-01] Suite di Test (`test/gestione-offerte/internship.test.js`):** Test d'integrazione con Jest + Supertest a copertura di tutte le casistiche (`201`, `400`, `401`, `403`), dell'upload dei file e della normalizzazione delle keyword.

---

## US-12 — Modifica e archiviazione dei tirocini

- **Collegamenti:** RF-10; UC-09; EP-04: Gestione del Ciclo di Vita delle Offerte di Tirocinio
- **Specifiche:** `specs/gestione-offerte/us-12-modifica-archiviazione-offerte/spec.md`, `specs/gestione-offerte/us-12-modifica-archiviazione-offerte/plan.md`, `specs/gestione-offerte/intent.md`
- **Story Points:** 3
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come azienda o ente locale autenticato, voglio poter modificare, archiviare o visualizzare un'offerta di tirocinio già pubblicata, in modo da aggiornare in tempo reale i dettagli dell'annuncio oppure chiuderlo definitivamente evitando la ricezione di nuove candidature.

**Descrizione / Valore di business:**
Questo modulo consente alle aziende di mantenere sempre aggiornate le proprie offerte di tirocinio, modificando i dettagli in tempo reale o archiviandole in modo irreversibile quando non più disponibili. L'archiviazione comporta l'annullamento automatico delle candidature collegate per rispetto dei flussi amministrativi degli studenti e la conservazione dei dati in archivio storico per 5 anni prima della rimozione (TTL). Entrambe le azioni inviano notifiche automatiche via email a tutti gli studenti che hanno l'offerta tra i preferiti o che si sono candidati, massimizzando l'efficacia e la trasparenza delle comunicazioni.

### Criteri di Accettazione
- **AC-US12-01:** Given un'azienda o un ente locale autenticato nella schermata di modifica di una propria offerta attiva, When aggiorna qualsiasi campo testuale, numerico, di data (`endDate >= startDate`), keyword o file (sostituzione/rimozione dell'immagine di copertina e aggiunta/rimozione di allegati entro i limiti previsti) e conferma, Then il sistema valida i dati aggiornati (bloccando con 400 in caso di campi mancanti o non validi) e salva le modifiche su database.
- **AC-US12-02:** Given una modifica o un'archiviazione di un'offerta andata a buon fine, When il sistema aggiorna lo stato o i dati su database, Then aggiorna l'annuncio in tempo reale e invia automaticamente una notifica via email a tutti gli studenti che risultano candidati per quell'offerta e/o che l'hanno salvata tra i preferiti.
- **AC-US12-03:** Given un'azienda o un ente locale autenticato che seleziona il comando di archiviazione su una propria offerta attiva, When conferma l'operazione, Then il sistema imposta in modo definitivo e irreversibile lo stato dell'offerta su `"archived"`, la rimuove dai risultati di ricerca degli studenti, annulla automaticamente eventuali candidature attive associate e imposta la conservazione in archivio per 5 anni prima dell'eliminazione definitiva.
- **AC-US12-04:** Given un'azienda o un ente locale autenticato nella propria area di gestione offerte, When accede alla sezione dedicata alle offerte archiviate, Then il sistema restituisce e visualizza in sola lettura l'elenco delle offerte archiviate dall'azienda negli ultimi 5 anni.
- **AC-US12-05:** Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta oppure che tenta di modificare/archiviare un'offerta già archiviata, When invoca gli endpoint di modifica o archiviazione, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.

### Task Tecnici Implementati
- **[BE-01] Estensione del Modello `Internship` (`src/models/internship.js`, `src/models/student.js`, `src/models/application.js`):** Aggiunta del campo opzionale `archivedAt` e del relativo indice TTL a 5 anni (`expireAfterSeconds: 157680000`). Estensione di `Student` con il campo `favoriteInternships` e creazione del modello `Application` per tenere traccia dello stato e consentire l'annullamento.
- **[BE-02] Estensione Servizio Notifiche (`src/utils/mailer.js`):** Implementazione delle funzioni di notifica bilingue `sendInternshipUpdatedEmail` e `sendInternshipArchivedEmail` con gestione de-duplicata dei destinatari.
- **[BE-03] API & Controller (`src/controllers/internshipController.js`, `src/routes/internshipRoutes.js`):** Implementazione degli endpoint protetti `GET /api/v1/internships/company`, `PUT /api/v1/internships/:id` (con gestione caricamento/sostituzione file) e `PATCH /api/v1/internships/:id/archive` con validazioni avanzate e controlli di proprietà.
- **[DOC-01] Contratto API (`docs/openapi3.yaml`):** Documentazione completa delle nuove rotte della US-12, con relativi parametri di query/path, payload e risposte d'errore appropriate.
- **[FE-01] Dashboard Azienda & Elenco Offerte (`CompanyHomeView.vue`, `CompanyInternshipsView.vue`, `ArchivedInternshipsView.vue`, `router/index.js`):** Integrazione dei collegamenti sulla home page aziendale e implementazione delle nuove viste per la gestione degli annunci attivi (con modale di archiviazione) e lo storico di sola lettura delle offerte archiviate.
- **[FE-02] Integrazione Modifica Form (`CreateInternshipView.vue`):** Adattamento del form esistente in modalità edit, con precompilazione reattiva e supporto alla rimozione/caricamento differenziale di copertina e allegati.
- **[QA-01] Suite di Test (`test/gestione-offerte/internship-management.test.js`):** Creazione di una suite completa di test d'integrazione e di sicurezza con Jest e Supertest, garantendo l'assenza di regressioni sulla suite complessiva della piattaforma.

---

## US-13 — Gestione e approvazione digitale delle candidature

- **Collegamenti:** RF-11; UC-10; EP-05: Gestione digitale delle candidature, valutazione finale e chiusura dei tirocini
- **Specifiche:** `specs/iter-tirocini/us-13-gestione-candidature/spec.md`, `specs/iter-tirocini/us-13-gestione-candidature/plan.md`, `specs/iter-tirocini/intent.md`
- **Story Points:** 3
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come referente aziendale o di un ente locale autenticato, voglio poter consultare le candidature ricevute sulle mie offerte, esaminare i profili, i documenti allegati e lo storico formativo dei candidati ed effettuare la pre-accettazione o il rifiuto tramite la piattaforma, in modo da avviare l'iter approvativo digitale verso la scuola e lo studente eliminando la gestione cartacea.

**Descrizione / Valore di business:**
Questo modulo digitalizza completamente il processo di gestione e approvazione delle candidature ricevute dalle aziende. Permette di consultare in modo sicuro i profili dei candidati e la loro documentazione allegata (CV, lettera di motivazione ed allegati extra) solo a seguito di candidatura volontaria (conforme a GDPR / RNF9), di pre-accettare candidati riducendo atomicamente i posti disponibili e avviando l'iter approvativo verso scuola e studente, oppure di rifiutare la candidatura con motivazione opzionale. Ogni cambio di stato è tracciato con marca temporale e autore nello storico della candidatura per una tracciabilità quinquennale (RNF7).

### Criteri di Accettazione
- **AC-US13-01:** Given un referente aziendale/ente autenticato nella propria area di gestione, When seleziona un'offerta pubblicata per consultarne le candidature, Then il sistema restituisce l'elenco dei candidati e consente di aprire il dettaglio completo di ciascun profilo (dati anagrafici, scuola/università, percorso di studi, descrizione e storico opzionale dei tirocini completati con i relativi feedback).
- **AC-US13-02:** Given un referente aziendale/ente nella schermata di dettaglio di una candidatura, When richiede la consultazione della documentazione allegata dallo studente, Then il sistema consente di visualizzare in formato PDF il curriculum vitae e la lettera di motivazione (obbligatoria) e di scaricare eventuali allegati aggiuntivi.
- **AC-US13-03:** Given una candidatura in stato `"pending"` relativa a un'offerta dell'azienda con posti disponibili, When il referente aziendale seleziona il comando di pre-accettazione, Then il sistema scala di 1 il contatore dei posti disponibili dell'offerta, aggiorna lo stato della candidatura in `"awaiting_school"` ("In attesa di approvazione scolastica") e registra data, ora e autore del cambio di stato (RNF7).
- **AC-US13-04:** Given una pre-accettazione andata a buon fine, When il sistema aggiorna lo stato in `"awaiting_school"`, Then invia automaticamente una notifica via email sia allo studente sia all'istituto scolastico/universitario di appartenenza (allegando anche i file della pratica) in attesa della conferma formale della scuola che attiverà ufficialmente il tirocinio (`"active"`).
- **AC-US13-05:** Given una candidatura in stato `"pending"`, When il referente aziendale seleziona il comando di rifiuto inserendo eventualmente una motivazione testuale facoltativa (`rejectionReason`), Then il sistema aggiorna lo stato in `"rejected"` ("Non selezionato"), registra la motivazione e invia automaticamente una notifica via email allo studente.
- **AC-US13-06:** Given un referente aziendale/ente autenticato nella propria dashboard, When accede alla sezione delle pratiche in attesa di conferma scolastica, Then il sistema restituisce e visualizza tutte le candidature dell'azienda in stato `"awaiting_school"`.
- **AC-US13-07:** Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta oppure che tenta di pre-accettare/rifiutare una candidatura non più in stato `"pending"` (o su un'offerta senza posti disponibili), When invoca gli endpoint di gestione candidature, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.

### Task Tecnici Implementati
- **[BE-01] Estensione del Modello `Application` e `Internship` (`src/models/application.js`, `src/models/internship.js`):** Consolidato lo schema `Application` con la tracciabilità `statusHistorySchema` per il rispetto dei requisiti quinquennali RNF7 e gestione di tutti i campi anagrafici e allegati. Aggiornato `availableSpots` di `Internship` con limite minimo `0`.
- **[BE-02] Estensione Servizio Notifiche (`src/utils/mailer.js`):** Implementazione delle funzioni di notifica `sendPreAcceptanceToStudentEmail`, `sendPreAcceptanceToSchoolEmail` (con allegati dinamici del candidato) e `sendApplicationRejectedEmail` (con motivazione opzionale).
- **[BE-03] API & Controller delle Candidature (`src/controllers/applicationController.js`, `src/routes/applicationRoutes.js`, `src/app.js`):** Implementati gli endpoint protetti `GET /api/v1/internships/:internshipId/applications`, `GET /api/v1/applications/awaiting-school`, `GET /api/v1/applications/:id`, `GET /api/v1/applications/:id/documents/:docType`, `PATCH /api/v1/applications/:id/pre-accept` (con decremento atomico) e `PATCH /api/v1/applications/:id/reject` con controllo dei permessi e di ruolo.
- **[DOC-01] Specifiche OpenAPI (`docs/openapi3.yaml`):** Documentazione dettagliata nel contratto OpenAPI dei nuovi schemi, tag e delle 6 rotte protette.
- **[FE-01] Dashboard & Integrazione Vista Offerte (`CompanyHomeView.vue`, `CompanyInternshipsView.vue`, `router/index.js`):** Inserimento dei pulsanti per accedere alle pratiche in attesa di approvazione scolastica e alle candidature ricevute su ciascun annuncio attivo.
- **[FE-02] Viste di Gestione Candidature (`InternshipApplicationsView.vue`, `ApplicationDetailView.vue`, `AwaitingSchoolApplicationsView.vue`):** Implementata la lista dei candidati dell'offerta, la vista dettagliata del profilo e dello storico con pulsanti di consultazione inline per i file e modali di pre-accettazione o rifiuto, e il monitoraggio delle pratiche in attesa scuola.
- **[QA-01] Suite di Test (`test/iter-tirocini/application-management.test.js`):** Creata una suite di test d'integrazione ed autorizzazione completa superando il 100% dei test senza alcuna regressione sulle funzionalità della piattaforma.

---

## US-14 — Valutazione finale obbligatoria e rilascio feedback

- **Collegamenti:** RF-12; UC-11; EP-05: Gestione digitale delle candidature, valutazione finale e chiusura dei tirocini
- **Specifiche:** `specs/iter-tirocini/us-14-conclusione-tirocini/spec.md`, `specs/iter-tirocini/us-14-conclusione-tirocini/plan.md`, `specs/iter-tirocini/intent.md`
- **Story Points:** 3
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come referente aziendale o di un ente locale autenticato, voglio poter visualizzare l'elenco dei tirocini attivi, compilare la scheda di valutazione finale e rilasciare un feedback formale allo studente al termine del percorso formativo, in modo da certificare le competenze acquisite dal tirocinante e completare in modo strutturato la chiusura dell'esperienza.

**Descrizione / Valore di business:**
Questo modulo digitalizza il completamento e la chiusura dell'esperienza di tirocinio formativo, vincolando il referente aziendale alla compilazione obbligatoria e immutabile di una scheda di valutazione finale strutturata (su 6 aree di competenza cruciali) e al rilascio di un giudizio di feedback. La conclusione formale sblocca istantaneamente l'attestato finale dello studente, ne notifica l'istituto scolastico garantendo la tracciabilità quinquennale dei PCTO/CFU richiesti e chiude formalmente l'iter burocratico.

### Criteri di Accettazione
- **AC-US14-01:** Given un referente aziendale/ente autenticato nella propria dashboard, When accede alla sezione dei tirocini attivi, Then il sistema restituisce e visualizza l'elenco delle esperienze di tirocinio in stato `"active"` relative alle proprie offerte, indicando per ciascuna se la data di fine (`endDate`) è stata raggiunta.
- **AC-US14-02:** Given un referente aziendale/ente che apre la pratica di conclusione per un tirocinio attivo la cui `endDate` è stata raggiunta o superata, When compila il form di chiusura, Then il sistema richiede obbligatoriamente l'inserimento di un feedback formale sintetico (`feedback`, testo non vuoto fino a 1500 caratteri).
- **AC-US14-03:** Given un referente aziendale/ente nella pratica di conclusione tirocinio attivo, When compila la scheda di valutazione obbligatoria, Then il sistema richiede l'assegnazione di un punteggio intero da 1 (insufficiente) a 4 (ottimo) per tutte e 6 le categorie previste (`punctuality`, `reliability`, `technicalSkills`, `autonomy`, `teamwork`, `communication`).
- **AC-US14-04:** Given un tentativo di invio della conclusione tirocinio con feedback mancante/vuoto oppure con anche una sola delle 6 voci della scheda di valutazione non compilata o fuori dal range 1–4, When l'utente conferma l'operazione, Then il sistema blocca il completamento restituendo 400 ed evidenzia visivamente i campi mancanti o non validi.
- **AC-US14-05:** Given feedback e scheda di valutazione completi e validi per un tirocinio attivo con `endDate` raggiunta, When l'utente invia la valutazione finale, Then il sistema registra in modo immutabile la scheda e il feedback, aggiorna lo stato del tirocinio in `"completed"`, imposta lo sblocco dell'attestato finale (`certificateUnlocked: true`, `completedAt`) e invia una notifica via email sia allo studente sia alla scuola/università di appartenenza riportando la chiusura del tirocinio e il feedback rilasciato.
- **AC-US14-06:** Given un utente non autenticato, con ruolo diverso da `Company`, non proprietario dell'offerta, oppure che tenta di concludere un tirocinio non in stato `"active"` o prima della `endDate` prevista, When invoca gli endpoint di gestione tirocini attivi/conclusione, Then il sistema blocca l'operazione rispondendo rispettivamente 401, 403 o 400.

### Task Tecnici Implementati
- **[BE-01] Estensione del Modello `Application` (`src/models/application.js`):** Esteso lo schema per memorizzare la scheda di valutazione `evaluation` (con validazione min: 1, max: 4 per ciascuna delle 6 categorie), il feedback testuale (con limite massimo a 1500 caratteri), il flag di sblocco attestato `certificateUnlocked` e la marca temporale `completedAt`.
- **[BE-02] Estensione Servizio Notifiche (`src/utils/mailer.js`):** Implementata la funzione bilingue `sendInternshipCompletedEmail` che invia una notifica via email simultanea e dettagliata a studente e istituto scolastico riportando l'esito, le valutazioni qualitative e il feedback.
- **[BE-03] API & Controller della Conclusione Tirocinio (`src/controllers/applicationController.js`, `src/routes/applicationRoutes.js`):** Implementati i nuovi endpoint protetti `GET /api/v1/applications/active` e `POST /api/v1/applications/:id/complete` comprensivi di validazione logico-temporale, controlli di ruolo (`Company`), proprietà dell'annuncio e tracciamento in `statusHistory` (conforme a RNF7).
- **[DOC-01] Specifiche OpenAPI (`docs/openapi3.yaml`):** Documentati i nuovi contratti API, i payload di richiesta/risposta e i relativi schemi per `EvaluationSchema`, `CompleteInternshipRequest`, `ActiveInternshipResponse` e `CompletedInternshipResponse`.
- **[FE-01] Integrazione Dashboard & Liste (`CompanyHomeView.vue`, `ActiveInternshipsView.vue`, `router/index.js`):** Aggiunto il pulsante "Esperienze di tirocinio attive" in dashboard e implementata la vista con griglia dei tirocini in corso, che abilita il completamento solo al sopraggiungere della data di fine prevista.
- **[FE-02] Modulo Chiusura Tirocinio e Valutazione (`CompleteInternshipView.vue`):** Realizzato il form interattivo a due sezioni (scheda di valutazione interattiva con radio-botton 1-4 per le 6 voci e textarea feedback con contatore caratteri), integrato con controlli reattivi ed evidenziazione visiva degli errori in caso di sottomissione incompleta.
- **[QA-01] Suite di Test (`test/iter-tirocini/internship-completion.test.js`):** Implementata la suite di test Jest + Supertest a copertura di tutti i percorsi di successo ed errore, con superamento al 100% dell'intero iter di tirocinio senza regressioni.

---

## US-15 — Gestione e caricamento della modulistica scolastica

- **Collegamenti:** RF-13; UC-12; epica `gestione-scuola` (Sprint 5)
- **Specifiche:** `specs/gestione-scuola/us-15-gestione-modulistica/spec.md`, `specs/gestione-scuola/us-15-gestione-modulistica/plan.md`, `specs/gestione-scuola/intent.md`
- **Story Points:** 4
- **Valore:** 4
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come utente scuola/università, voglio poter caricare, aggiornare, attivare/disattivare ed eliminare la modulistica burocratica per i tirocini nella mia area riservata, in modo da organizzare i documenti ufficiali dell'istituto e renderli disponibili agli studenti associati.

**Descrizione / Valore di business:**
Questo modulo consente agli istituti scolastici e universitari di gestire digitalmente la modulistica ufficiale e i modelli burocratici per i tirocini (convenzioni, progetti formativi, registri presenze, coperture assicurative) tramite la propria area riservata (MU-Fig.25). La scuola può caricare nuovi documenti allegando file fino a 10 MB in formati PDF, DOC, DOCX, ODT, JPEG, PNG (MU-Fig.26), consultare l'elenco completo dei file della scuola, attivarne o disattivarne la disponibilità per gli studenti, scaricare i file di verifica e procedere all'eliminazione definitiva (MU-Fig.27), garantendo il rigoroso isolamento multi-tenant dei dati tra istituti diversi.

### Criteri di Accettazione
- **AC-US15-01 (Caricamento nuovo documento):** Given un referente scolastico autenticato nella schermata di caricamento modulistica (`MU-Fig.26`), When invia una richiesta `multipart/form-data` verso `POST /api/v1/schools/me/documents` con `title`, `description` opzionale, `active` booleano (default `true`) e file allegato, Then il sistema salva il documento in `SchoolDocuments` associandolo al proprio `schoolId`, risponde con codice 201 Created e restituisce i metadati salvati escludendo il buffer binario `fileData`.
- **AC-US15-02 (Validazione e gestione errori di caricamento):** Given un tentativo di caricamento, When manca il campo `title` (o è vuoto), manca il file allegato, il tipo MIME/estensione non appartiene a quelli consentiti (PDF, DOC, DOCX, ODT, JPEG, PNG) oppure supera il limite di 10 MB, Then il sistema rifiuta l'operazione rispondendo 400 Bad Request con messaggio di errore descrittivo.
- **AC-US15-03 (Consultazione elenco documenti della scuola):** Given un referente scolastico autenticato, When accede alla gestione documenti (`MU-Fig.27`) invocando `GET /api/v1/schools/me/documents`, Then il sistema risponde 200 OK con l'elenco completo dei documenti della propria scuola (sia attivi che disattivati) ordinati per data decrescente e privi di `fileData`, oppure array vuoto se non vi sono documenti.
- **AC-US15-04 (Modifica metadati, attivazione/disattivazione e visibilità studente):** Given un referente scolastico autenticato, When invia `PATCH /api/v1/schools/me/documents/:documentId` aggiornando `title`, `description`, `active` (`true`/`false`) o un file sostitutivo, Then il sistema aggiorna i campi e risponde 200 OK; lo switch di `active` ha effetto immediato sulla visibilità per gli studenti: l'endpoint studente `GET /api/v1/students/me/school-documents` (US-06) restituisce solo i documenti con `active: true`.
- **AC-US15-05 (Download di verifica ed eliminazione definitiva):** Given un referente scolastico autenticato, When richiede il download di verifica (`GET /api/v1/schools/me/documents/:documentId/download`), Then il sistema restituisce 200 OK con lo stream binario del file e header `Content-Disposition`; When richiede l'eliminazione definitiva (`DELETE /api/v1/schools/me/documents/:documentId`), Then il sistema rimuove il record da `SchoolDocuments` e risponde 200 OK.
- **AC-US15-06 (Sicurezza, controllo accessi e isolamento multi-tenant):** Given una richiesta priva di token o con token non valido, Then il sistema risponde 401; Given una richiesta con ruolo diverso da `school` (es. `student`, `company`), Then risponde 403; Given un tentativo di accesso, modifica, download o cancellazione di un documento appartenente a un'altra scuola (`document.schoolId !== req.user.id`), Then il sistema risponde 403 Forbidden; Given un `documentId` non valido o inesistente, Then risponde 404 Not Found.

### Task Tecnici Implementati
- **[BE-01] Modello Dati e Upload Multer (`src/models/schoolDocument.js`, `src/controllers/schoolDocumentController.js`):** Riutilizzo del modello Mongoose `SchoolDocument` senza breaking changes (indice `{ schoolId: 1, active: 1 }`), configurazione di `multer` con `memoryStorage()` (max 10 MB e filtro su formati `.pdf`, `.doc`, `.docx`, `.odt`, `.jpeg`, `.jpg`, `.png`) ed esclusione sistematica di `fileData` dalle risposte JSON.
- **[BE-02] Controller & Router Modulistica Scuola (`src/controllers/schoolDocumentController.js`, `src/routes/schoolDocumentRoutes.js`, `src/app.js`):** Implementazione dei 5 endpoint RESTful protetti da `authenticateToken` e `requireRole("school")`: `GET /api/v1/schools/me/documents` (elenco completo), `POST /` (upload `201`), `PATCH /:documentId` (modifica/switch `active` `200`), `GET /:documentId/download` (stream binario con `Content-Disposition`), `DELETE /:documentId` (eliminazione `200`) e montaggio in `src/app.js` prima di `schoolRoutes`.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa del tag `SchoolDocuments`, dei 5 endpoint con parametri, security `bearerAuth`, payload `multipart/form-data` / `application/json` e schemi di risposta `SchoolDocumentDetailResponse`, `SchoolDocumentCreateRequest`, `SchoolDocumentUpdateRequest`, `SchoolDocumentUpdateMultipartRequest`, `SchoolDocumentDeleteResponse`.
- **[FE-01] Internazionalizzazione & Traduzioni (`frontend/src/states/language.js`):** Aggiunta del blocco bilingue `schoolDocumentsManageTranslations` e helper `tSchoolDoc` per formati, etichette, badge `Attivo`/`Disattivato`, modali di conferma e messaggi operativi.
- **[FE-02] Viste di Gestione Modulistica e Navigazione (`frontend/src/views/SchoolUploadDocumentView.vue`, `frontend/src/views/SchoolUpdateDocumentView.vue`, `frontend/src/views/SchoolHomeView.vue`, `frontend/src/views/ProfileAreaView.vue`, `frontend/src/router/index.js`):** Realizzazione conforme a D1 delle schermate `SchoolUploadDocumentView.vue` (`MU-Fig.26`, drag&drop, upload 10 MB, riepilogo presenti) e `SchoolUpdateDocumentView.vue` (`MU-Fig.27`, elenco con radio button selezionabile, badge stato, download verifica, modale modifica/sostituzione e modale eliminazione definitiva), attivazione bottoni in `SchoolHomeView.vue` (`MU-Fig.25`), blocco `school` in `ProfileAreaView.vue`, rotte protette in `router/index.js` e compilazione Vite `npm run build` con 0 errori.
- **[QA-01] Suite di Test Automatici (`test/gestione-scuola/schoolDocuments.test.js`):** Suite di test d'integrazione e autorizzazione con Jest + Supertest e `MongoMemoryServer` (18 test `[INT]`) a copertura completa di `AC-US15-01` .. `AC-US15-06`, inclusa verifica isolamento multi-tenant (`403`), download binario, eliminazione ed integrazione end-to-end con US-06 (visibilità lato studente condizionata a `active: true`), con superamento al 100% dei 149 test totali del repository.

---

## US-16 — Conferma e attivazione formale del tirocinio da parte della scuola

- **Collegamenti:** RF-14; UC-13; epica `gestione-scuola` (Sprint 5)
- **Specifiche:** `specs/gestione-scuola/us-16-conferma-attivazione-tirocinio/spec.md`, `specs/gestione-scuola/us-16-conferma-attivazione-tirocinio/plan.md`, `specs/gestione-scuola/intent.md`
- **Story Points:** 4
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come referente di un istituto scolastico o ateneo universitario autenticato, voglio poter visualizzare le richieste di tirocinio pre-accettate dalle aziende per i miei studenti, esaminarne la documentazione e confermare formalmente l'attivazione del percorso oppure rifiutarla motivatamente, in modo da completare l'iter burocratico digitale e garantire la copertura curriculare e assicurativa del tirocinante.

**Descrizione / Valore di business:**
Questo modulo completa l'iter approvativo digitale del tirocinio curriculare e PCTO lato scuola, integrandosi a valle della pre-accettazione aziendale (US-13). Il referente scolastico può accedere alla lista delle richieste in attesa (MU-Fig.25, MU-Fig.28), esaminare il dettaglio della candidatura e scaricare la documentazione allegata dallo studente (CV, lettera di motivazione, allegati extra) per la verifica preventiva di conformità didattica (MU-Fig.29). In caso di esito positivo, la scuola conferma e attiva formalmente il tirocinio (`status: "active"`), registrando l'evento immutabile in `statusHistory` e notificando studente e azienda; in caso contrario, la scuola può rifiutare la pratica con motivazione obbligatoria (`rejectionReason`), ripristinando atomicamente di 1 i posti disponibili nell'offerta aziendale e notificando le parti.

### Criteri di Accettazione
- **AC-US16-01 (Consultazione elenco richieste in sospeso):** Given un referente scolastico autenticato (`role === 'school'`) nella sezione richieste (`MU-Fig.28`), When interroga l'elenco delle pratiche (`GET /api/v1/schools/me/internship-requests`), Then il sistema restituisce 200 OK con tutte e sole le candidature dei propri studenti in stato `"awaiting_school"` ordinate per data decrescente (senza buffer binari nel JSON), oppure array vuoto se non vi sono richieste in sospeso.
- **AC-US16-02 (Consultazione dettaglio e documentazione pratica):** Given un referente scolastico autenticato, When accede alla scheda di una richiesta (`GET /api/v1/schools/me/internship-requests/:id`, `MU-Fig.29`), Then il sistema restituisce 200 OK con dati studente, azienda, offerta, storico stati e metadati degli allegati; When richiede il download di un file (`GET /.../documents/:docType?index=...`), Then restituisce 200 OK con lo stream binario originale e header `Content-Disposition`.
- **AC-US16-03 (Conferma e attivazione formale del tirocinio):** Given una richiesta in stato `"awaiting_school"` appartenente all'istituto, When il referente seleziona "Approva tirocinio" (`PATCH /api/v1/schools/me/internship-requests/:id/approve`), Then il sistema aggiorna lo stato in `"active"`, storicizza l'evento in `statusHistory` (`{ status: "active", changedAt, changedBy, role: "school" }`), invia una notifica email congiunta a studente e azienda e risponde 200 OK.
- **AC-US16-04 (Rifiuto motivato e ripristino posti disponibili):** Given una richiesta in stato `"awaiting_school"` appartenente all'istituto, When il referente seleziona "Rifiuta tirocinio" (`PATCH /api/v1/schools/me/internship-requests/:id/reject`) con motivazione obbligatoria (`rejectionReason`), Then il sistema aggiorna lo stato in `"rejected"`, memorizza la motivazione, accoda l'evento in `statusHistory`, incrementa atomicamente di 1 i posti disponibili dell'offerta collegata (`Internship.availableSpots + 1`), invia notifica email a studente e azienda e risponde 200 OK; se la pratica non era in stato `"awaiting_school"`, risponde 400 Bad Request.
- **AC-US16-05 (Sicurezza RBAC e isolamento multi-tenant):** Given una richiesta priva di token o con token non valido, Then il sistema risponde 401 Unauthorized; Given un token di ruolo non scuola (`student`, `company`), Then risponde 403 Forbidden; Given un tentativo di accesso, download, approvazione o rifiuto per una pratica di uno studente di un altro istituto (`application.schoolId !== req.user.id`), Then il sistema risponde 403 Forbidden; Given un identificativo non valido o inesistente, Then risponde 404 Not Found.

### Task Tecnici Implementati
- **[BE-01] Controller, Router e Notifiche Email (`src/controllers/schoolInternshipRequestController.js`, `src/routes/schoolInternshipRequestRoutes.js`, `src/utils/mailer.js`, `src/app.js`):** Implementazione dei 5 endpoint RESTful protetti da `authenticateToken` e `requireRole("school")` (`GET /`, `GET /:id`, `GET /:id/documents/:docType`, `PATCH /:id/approve`, `PATCH /:id/reject`), gestione della transizione a `"active"`, ripristino atomico di `availableSpots` su rifiuto con `rejectionReason` obbligatoria, montaggio in `src/app.js` prima di `schoolRoutes` e funzioni email non bloccanti `sendInternshipActivatedNotification` e `sendInternshipRejectedBySchoolNotification` in `mailer.js`.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa del tag `SchoolInternshipRequests`, dei 5 endpoint sotto `/schools/me/internship-requests`, security `bearerAuth` e schemi `SchoolInternshipRequestSummary`, `SchoolInternshipRequestDetail`, `SchoolInternshipRejectRequest`, `SchoolInternshipActionResponse` (38 percorsi totali validati con `js-yaml`).
- **[FE-01] Internazionalizzazione & Traduzioni (`frontend/src/states/language.js`):** Aggiunta del dizionario bilingue `schoolInternshipRequestsTranslations` e helper `tSchoolReq` per tutte le etichette, selezioni, modali di conferma e messaggi operativi ITA/ENG.
- **[FE-02] Viste Richieste Tirocinio e Documentazione (`frontend/src/views/SchoolInternshipRequestsView.vue`, `frontend/src/views/SchoolInternshipDetailView.vue`, `frontend/src/views/SchoolHomeView.vue`, `frontend/src/router/index.js`):** Implementazione conforme a D1 delle schermate `SchoolInternshipRequestsView.vue` (`MU-Fig.28`, lista pratiche in sospeso con selettore quadrato verde pieno, azioni dettagli/approva/rifiuta) e `SchoolInternshipDetailView.vue` (`MU-Fig.29`, schede anagrafiche, box documentazione con selezione e download binario via Blob, modali approva/rifiuta), collegamento pulsante Home Scuola (`MU-Fig.25`), rotte protette in `router/index.js` e compilazione Vite `npm run build` con 0 errori.
- **[QA-01] Suite di Test Automatici (`test/gestione-scuola/schoolInternshipRequests.test.js`):** Suite di test d'integrazione e autorizzazione con Jest + Supertest e `MongoMemoryServer` (14 test `[INT]`) a copertura completa di tutti i criteri `AC-US16-01` .. `AC-US16-05`, verifica isolamento multi-tenant (`403`), ripristino posti disponibili su rifiuto e non regressione sui 163 test totali del repository (17/17 suite verdi).

---

## US-08 — Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini

- **Collegamenti:** RF-07; UC-06; epica `ricerca-tirocini`
- **Specifiche:** `specs/ricerca-tirocini/us-08-ricerca-tirocini/spec.md`, `specs/ricerca-tirocini/us-08-ricerca-tirocini/plan.md`, `specs/ricerca-tirocini/intent.md`
- **Story Points:** 5
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come studente autenticato, voglio poter cercare e filtrare le offerte di tirocinio combinando l'Intelligenza Artificiale (tramite i dati pubblici del mio profilo e descrizioni in linguaggio naturale), ricerche per parole chiave e un pannello di filtri avanzati, in modo da individuare rapidamente le opportunità più compatibili con il mio percorso formativo e le mie aspirazioni.

**Descrizione / Valore di business:**
Questo modulo rende la ricerca del tirocinio semplice, rapida e intuitiva: fin dall'accesso nella Home Page (`MU-Fig.11`) e nella schermata dedicata (`MU-Fig.12`), lo studente riceve automaticamente un elenco ordinato di opportunità su misura nella sezione `"Consigliati dall'IA"` (senza esporre percentuali numeriche), e può affinare i risultati combinando ricerche per parole chiave o descrizioni in linguaggio naturale con un pannello di filtri mirati sulle proprietà dell'offerta.

### Criteri di Accettazione
- **AC-US08-01 (Consigli intelligenti basati su IA):** Given uno studente autenticato nella Home Page (`MU-Fig.11`) o nella schermata di ricerca (`MU-Fig.12`) senza keyword o filtri attivi, When carica l'elenco delle offerte, Then il sistema attiva il motore di Intelligenza Artificiale analizzando i dati pubblici del profilo dello studente (`degreeCourse`, `targetLevel`, `description`) ed eventuali preferenze in linguaggio naturale, restituendo e ordinando i tirocini attivi per compatibilità nella sezione `"Consigliati dall'IA"` (senza mostrare percentuali numeriche sulle card).
- **AC-US08-02 (Ricerca testuale per keyword e linguaggio naturale):** Given uno studente che inserisce una o più parole chiave o una frase in linguaggio naturale nella barra di ricerca (`q`), When avvia la ricerca, Then il sistema normalizza e tokenizza la query (rimuovendo le stopword comuni ITA/ENG) per individuare corrispondenze dirette e parziali nei titoli, settori, descrizioni, attività, requisiti e keyword delle offerte attive, ordinando i risultati prima per rilevanza rispetto ai termini cercati/filtri e, a parità di punteggio, per affinità calcolata dal motore IA.
- **AC-US08-03 (Pannello filtri combinabili in AND):** Given uno studente nella schermata di ricerca (`MU-Fig.12`), When imposta uno o più parametri dal pannello filtri (`targetLevel`, `sector`, `workMode`, `location`, `startDate`/`endDate`, `onlyAvailable`), Then il sistema affina i risultati combinando in AND tutti i filtri selezionati insieme all'eventuale ricerca per keyword/linguaggio naturale e all'ordinamento IA.
- **AC-US08-04 (Visualizzazione card e navigazione al dettaglio):** Given un elenco di tirocini restituito dalla ricerca o dai consigli IA, When viene renderizzato a schermo (`MU-Fig.11` e `MU-Fig.12`), Then ogni scheda evidenzia le informazioni principali dell'offerta (titolo, azienda/ente ospitante, luogo, settore, modalità di lavoro, periodo, posti disponibili e keyword) e consente di aprire la scheda di dettaglio (`/internships/:id` – `MU-Fig.13`).
- **AC-US08-05 (Sicurezza e controllo accessi):** Given un utente non autenticato oppure con ruolo diverso da `student` (es. `company`, `school`), When invoca gli endpoint di ricerca tirocini riservati agli studenti, Then il sistema blocca l'operazione rispondendo rispettivamente `401` o `403`.

### Task Tecnici Implementati
- **[BE-01] Modelli Dati e Indici di Ricerca (`src/models/internship.js`, `src/models/student.js`, `src/models/company.js`):** Consolidamento non distruttivo degli indici sulle offerte attive (`status: "active"`) e dei campi di profilo pubblico dello studente (`degreeCourse`, `targetLevel`, `description`) in sola lettura, garantendo tempi di risposta inferiori a 2 secondi (`RNF4`) e conformità GDPR (`RNF8`, `RNF9`).
- **[BE-02] Servizio di Raccomandazione IA e Ranking (`src/utils/aiMatcher.js`):** Implementazione di `AISearchService` (`rankInternshipsForStudent`, `tokenizeQuery`) con normalizzazione lessicale e rimozione stopword ITA/ENG, supporto opzionale gratuito a Google Gemini API (`GEMINI_API_KEY` se configurata in `.env`) e fallback deterministico locale in Node.js basato su punteggio pesato tra profilo pubblico dello studente, testo libero in linguaggio naturale e campi dell'offerta (`title`, `sector`, `keywords`, `description`, `activities`, `requirements`, `targetLevel`), con doppio criterio di ordinamento senza percentuali visibili (`AC-US08-01`, `AC-US08-02`).
- **[BE-03] Controller & Router Ricerca Tirocini (`src/controllers/internshipController.js`, `src/routes/internshipRoutes.js`):** Implementazione dell'endpoint protetto `GET /api/v1/internships/search` (registrato prima delle rotte parametriche `/:id` e protetto da `authenticateToken` e `requireRole("student")`) con validazione parametri (`400` su date malformate o `startDate > endDate`), filtro sulle sole offerte `status: "active"`, filtri combinabili in AND (`targetLevel`, `sector`, `workMode`, `location`, `startDate`, `endDate`, `onlyAvailable`), popolamento di `companyName` e restituzione di `{ isAiRecommended, internships }` (`AC-US08-01` – `AC-US08-05`).
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `Internships` dell'endpoint `GET /api/v1/internships/search`, dei 7 query parameter opzionali, della sicurezza `bearerAuth`, degli schemi `InternshipSearchCardResponse` e `InternshipSearchResponse` e delle risposte (`200`, `400`, `401`, `403`).
- **[FE-01] Internazionalizzazione & Routing (`frontend/src/states/language.js`, `frontend/src/router/index.js`):** Aggiunta delle chiavi bilingue ITA/ENG per consigli IA, barra di ricerca e filtri avanzati, e registrazione della rotta protetta `/student/search` con guardia di ruolo `student` (oltre al collegamento sicuro verso `/internships/:id`).
- **[FE-02] Home Page Studente e Ricerca Avanzata (`frontend/src/views/StudentHomeView.vue`, `frontend/src/views/StudentSearchView.vue`):** Aggiornamento della Home Page Studente (`MU-Fig.11`) con caricamento automatico al mount dei consigli IA via `fetch()`, griglia card teal senza percentuali e icona lente verso la ricerca; realizzazione della schermata `StudentSearchView.vue` (`MU-Fig.12`) con barra `Ricerca con Keyword...` (keyword e linguaggio naturale), sezione `"Consigliati dall'IA"` predefinita, pannello filtri laterale combinabile in AND e navigazione alla scheda dettaglio (`MU-Fig.13`).
- **[QA-01] Suite di Test Automatici (`test/ricerca-tirocini/internship-search.test.js`):** Suite completa di test unitari e d'integrazione con Jest + Supertest a copertura di consigli IA da profilo studente (`degreeCourse`, `targetLevel`, `description`), ricerca per keyword e linguaggio naturale, combinazione filtri in AND, ordinamento ibrido senza percentuali, esclusione offerte non `active`, validazione `400`, controlli `401`/`403` e verifica di non regressione sull'intera suite del progetto.

---

## US-09 — Aggiunta di tirocini ai preferiti, dettaglio offerta e monitoraggio dell'interesse

- **Collegamenti:** RF-08; UC-07; epica `ricerca-tirocini`
- **Specifiche:** `specs/ricerca-tirocini/us-09-preferiti-dettaglio/spec.md`, `specs/ricerca-tirocini/us-09-preferiti-dettaglio/plan.md`, `specs/ricerca-tirocini/intent.md`
- **Story Points:** 3
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end)

**User Story:**
Come studente autenticato, voglio poter aprire la scheda di dettaglio di un'offerta di tirocinio (`MU-Fig.13`), salvare o rimuovere l'offerta dai miei preferiti e visualizzare in tempo reale il numero di utenti interessati e di candidature inviate, in modo da monitorare le opportunità di mio interesse, ricevere aggiornamenti pertinenti e valutare l'attrattività degli annunci.

**Descrizione / Valore di business:**
Questo modulo completa l'esperienza di consultazione delle offerte di tirocinio offrendo allo studente una scheda di dettaglio trasparente (`MU-Fig.13`) con contatori aggiornati in tempo reale sull'interesse generato (`interestedCount`) e sulle candidature già ricevute (`applicationsCount`), permettendo il salvataggio rapido nei preferiti con attivazione automatica delle notifiche email sugli aggiornamenti dell'annuncio e gestendo in sola lettura anche le offerte archiviate.

### Criteri di Accettazione
- **AC-US09-01 (Salvataggio e rimozione preferiti con aggiornamento contatore):** Given uno studente autenticato nella scheda di dettaglio di un'offerta (`MU-Fig.13`), When clicca sul comando di salvataggio/rimozione preferiti (`POST /api/v1/students/me/favorites/:internshipId` oppure `DELETE /api/v1/students/me/favorites/:internshipId`), Then il sistema aggiunge o rimuove l'offerta nella lista `favoriteInternships` dello studente, risponde `200` aggiornando lo stato `isFavorite` e il contatore `interestedCount` in tempo reale.
- **AC-US09-02 (Attivazione notifiche sugli aggiornamenti):** Given uno studente che aggiunge un'offerta di tirocinio tra i propri preferiti, When il salvataggio va a buon fine, Then il sistema abilita automaticamente le notifiche via email sugli aggiornamenti o sull'archiviazione dell'offerta (tramite `Student.favoriteInternships`) e mostra una conferma visiva nell'interfaccia.
- **AC-US09-03 (Scheda dettaglio offerta e trasparenza):** Given uno studente che apre la scheda di dettaglio di un'offerta (`GET /api/v1/internships/:id`, `MU-Fig.13`), When la pagina viene caricata, Then il sistema mostra tutti i dettagli dell'offerta (titolo, azienda/ente ospitante, luogo, target, requisiti, attività, descrizione, settore, modalità di lavoro, numero di posti disponibili/totali, periodo, keyword), lo stato `isFavorite`, lo stato `hasApplied`, il numero totale di utenti interessati (`interestedCount`) e il numero totale di candidature inviate (`applicationsCount`).
- **AC-US09-04 (Consultazione offerte archiviate):** Given un'offerta che risulta in stato `"archived"`, When lo studente apre la relativa scheda di dettaglio (`GET /api/v1/internships/:id`), Then il sistema restituisce comunque i dettagli con `status: "archived"`, visualizza un badge esplicito `"Offerta archiviata"` e disabilita il salvataggio nei preferiti e l'invio di nuove candidature.
- **AC-US09-05 (Sicurezza e controllo accessi):** Given un utente non autenticato oppure con ruolo diverso da `student` (es. `company`, `school`), When invoca gli endpoint di dettaglio offerta lato studente o di gestione preferiti, Then il sistema blocca l'operazione rispondendo rispettivamente `401` o `403`; Given un `id` malformato o inesistente, Then risponde `400` o `404`.

### Task Tecnici Implementati
- **[BE-01] Modelli Dati e Indici (`src/models/student.js`, `src/models/internship.js`, `src/models/application.js`, `src/models/company.js`):** Verifica non distruttiva dei riferimenti e consolidamento degli indici su `Student.favoriteInternships` per il conteggio rapido in tempo reale degli utenti interessati (`RNF4`).
- **[BE-02] Gestione Preferiti Studente (`src/controllers/studentAreaController.js`, `src/routes/studentAreaRoutes.js`):** Implementazione dell'endpoint idempotente `POST /api/v1/students/me/favorites/:internshipId` (`200`/`400`/`401`/`403`/`404`) con aggiunta atomica in `favoriteInternships`, blocco salvataggio su offerte archiviate e restituzione di `interestedCount` aggiornato; estensione retrocompatibile di `DELETE /api/v1/students/me/favorites/:internshipId` con `isFavorite: false` e `interestedCount`.
- **[BE-03] Dettaglio Offerta Lato Studente (`src/controllers/internshipController.js`, `src/routes/internshipRoutes.js`):** Implementazione di `GET /api/v1/internships/:id` (registrato dopo `/search` e `/company` e protetto da `authenticateToken` e `requireRole("student")`) con supporto a offerte `active` e `archived`, calcolo di `interestedCount`, `applicationsCount`, `isFavorite` e `hasApplied`.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa degli schemi `InternshipStudentDetailResponse` e `FavoriteToggleResponse` e degli endpoint `GET /api/v1/internships/{id}` e `POST /api/v1/students/me/favorites/{internshipId}` (oltre all'aggiornamento retrocompatibile di `DELETE /api/v1/students/me/favorites/{internshipId}`).
- **[FE-01] Scheda Dettaglio Offerta e Navigazione (`frontend/src/views/InternshipDetailView.vue`, `frontend/src/router/index.js`, `frontend/src/states/language.js`):** Sostituzione del segnaposto con la vista completa `InternshipDetailView.vue` (`MU-Fig.13`) collegata a `/internships/:id`, con dettagli completi, badge `"Offerta archiviata"`, contatori trasparenti in tempo reale, toggle preferiti con toast di attivazione notifiche, pulsante **Invia candidatura** predisposto per `US-17` e traduzioni bilingue ITA/ENG.
- **[QA-01] Suite di Test Automatici (`test/ricerca-tirocini/internship-favorites-detail.test.js`):** Suite di test Jest + Supertest a copertura completa di dettaglio offerte attive e archiviate, aggiunta/rimozione preferiti, aggiornamento contatori in tempo reale, controlli `400`/`401`/`403`/`404` e non regressione sull'intera suite del progetto.

---

## US-17 — Candidatura rapida e trasparenza sulla concorrenza

- **Collegamenti:** RF-08; UC-07; CH-S.T.E.P. 04; epica `candidatura-tirocini` (Sprint 3)
- **Specifiche:** `specs/candidatura-tirocini/us-17-candidatura-rapida/spec.md`, `specs/candidatura-tirocini/us-17-candidatura-rapida/plan.md`, `specs/candidatura-tirocini/intent.md`
- **Story Points:** 4
- **Valore:** 5
- **Stato:** Completata (Implementata e verificata end-to-end: 21/21 suite, 207/207 test verdi)

**User Story:**
Come studente autenticato sulla piattaforma S.T.E.P., voglio poter visualizzare in modo trasparente il numero totale di concorrenti candidati per un'offerta di tirocinio e inviare la mia candidatura rapida allegando facoltativamente CV, lettera di motivazione e allegati integrativi, in modo da candidarmi con semplicità e consapevolezza conoscendo il livello di concorrenza.

**Descrizione / Valore di business:**
Questo modulo completa l'epica `candidatura-tirocini` e realizza la sfida progettuale `CH-S.T.E.P. 04` (Trasparenza sul livello di concorrenza) affiancata all'invio rapido della domanda di tirocinio (`UC-07`). Dalla scheda di dettaglio offerta (`MU-Fig.13`), lo studente accede alla vista dedicata `InternshipApplyView.vue` (`MU-Fig.14`), dove può visionare il contatore aggregato anonimo dei candidati concorrenti (`applicationsCount`), senza alcuna esposizione di dati personali o di contatto (`RNF9`). La procedura di candidatura rapida consente l'invio immediato anche senza documenti allegati oppure con il caricamento in memoria (tramite `multer.memoryStorage()`) di Curriculum Vitae, lettera motivazionale e fino a 3 allegati integrativi (certificati, portfolio), garantendo la sanitizzazione dei file contro path traversal e la piena compatibilità con i download aziendali (`US-13`) e scolastici (`US-16`). Il sistema gestisce in modo reattivo i blocchi preventivi per candidature duplicate (`409 Conflict`), offerte archiviate o con posti esauriti (`400 Bad Request`), aggiornando contestualmente lo stato dell'offerta (`hasApplied = true`) e il livello di concorrenza in tempo reale (`AC-US17-04`).

### Criteri di Accettazione
- **AC-US17-01 (Invio rapido candidatura e persistenza):** Given uno studente autenticato con ruolo `student` associato a una scuola, When invia una candidatura senza allegati (`POST /api/v1/internships/:id/apply` sia con body JSON `{}` sia con `multipart/form-data` privo di file), Then il sistema crea un record `Application` in stato `pending`, eredita `schoolId` dal profilo studente, inizializza `statusHistory` con `{ status: "pending", changedBy: student._id, role: "student", changedAt }`, risponde `201 Created` con i metadati della candidatura (`hasApplied: true`, `applicationsCount`), e non espone mai buffer binari `data` nel payload JSON di risposta.
- **AC-US17-02 (Upload allegati in memoria e compatibilità con US-13 e US-16):** Given uno studente che compila il form di candidatura, When seleziona e carica documenti opzionali (CV: PDF/DOC/DOCX max 5 MB; Lettera di motivazione: PDF/DOC/DOCX max 5 MB; Allegati extra: fino a 3 file PDF/DOC/DOCX/JPG/PNG max 5 MB cad.), Then il sistema acquisisce i file in memoria tramite `multer.memoryStorage()`, sanitizza i nomi dei file originali prevenendo path traversal, memorizza i `Buffer` binari nei relativi subdocumenti di `Application` e garantisce che i file siano scaricabili byte-per-byte sia dall'azienda ospitante (`US-13`, `/applications/:id/documents/:docType`) sia dalla scuola dello studente (`US-16`, `/schools/me/internship-requests/:id/documents/:docType`).
- **AC-US17-03 (Trasparenza sul livello di concorrenza — CH-S.T.E.P. 04):** Given un'offerta di tirocinio attiva, When lo studente consulta la schermata di candidatura rapida (`MU-Fig.14`), Then il sistema calcola ed espone il contatore aggregato `applicationsCount` escludendo le candidature in stato `cancelled`, garantendo la massima trasparenza sul livello di concorrenza e tutelando al 100% l'anonimato dei concorrenti (`RNF9`).
- **AC-US17-04 (Aggiornamento immediato dello stato e del contatore):** Given l'invio riuscito di una nuova candidatura (`201 Created`), Then il sistema aggiorna immediatamente `hasApplied = true` e incrementa `applicationsCount` sia nella risposta della richiesta sia nella successiva consultazione della scheda di dettaglio offerta (`GET /api/v1/internships/:id`).
- **AC-US17-05 (Blocchi preventivi, gestione duplicati, controllo stati e validazione):** Given uno studente che tenta di candidarsi nuovamente alla stessa offerta per la quale ha già una candidatura attiva (stato diverso da `cancelled`), Then il sistema blocca l'operazione con `409 Conflict`; Given un'offerta con `status: "archived"` o con `availableSpots === 0`, Then il sistema risponde `400 Bad Request`; Given richieste senza token (`401`) o con ruoli diversi da `student` (`company`, `school` -> `403`), o con ID malformato/inesistente (`400`/`404`), o con violazioni dei vincoli di file upload (`LIMIT_FILE_SIZE` > 5 MB, estensione/MIME non consentito, più di 3 allegati extra -> `400 Bad Request`), Then il sistema rifiuta la richiesta restituendo messaggio d'errore strutturato in JSON senza creare record a database.

### Task Tecnici Implementati
- **[BE-01] Controller e Routing Candidatura Rapida (`src/controllers/internshipController.js`, `src/routes/internshipRoutes.js`):** Implementazione di `applyForInternship` e configurazione della rotta `POST /:id/apply` protetta da `authenticateToken` e `requireRole("student")`. Gestione upload con `multer.memoryStorage()`, limite 5 MB per file, max 1 CV, max 1 lettera, max 3 allegati extra, validazione MIME/estensioni, sanitizzazione filename con regex `replace(/[^a-zA-Z0-9._-]/g, "_")`, eredità automatica di `schoolId`, inizializzazione `statusHistory` e prevenzione duplicati con `409 Conflict`.
- **[DOC-01] Contratto API OpenAPI 3 (`docs/openapi3.yaml`):** Documentazione completa sotto il tag `Internships` dell'operazione `POST /internships/{id}/apply` con `consumes: multipart/form-data`, schemi `ApplicationCreateRequest`, `ApplicationCreateResponse`, `ApplicationAttachmentMeta` e `ApplicationExtraAttachmentMeta` (con `required: [index, filename, contentType, size]`), risposte `201`, `400`, `401`, `403`, `404`, `409` (42 percorsi totali validati con `js-yaml`).
- **[FE-01] Vista Candidatura Rapida e Router (`frontend/src/views/InternshipApplyView.vue`, `frontend/src/router/index.js`, `frontend/dist/`):** Realizzazione della vista dedicata `InternshipApplyView.vue` conforme al mockup `MU-Fig.14` (palette teal `#3b9aa2`, banner concorrenza trasparente con conteggio aggregato e tutela privacy, schede riepilogo offerta e candidato, pulsanti pill con upload file integrato e rimozione singoli allegati, blocco preventivo form in caso di candidatura già inviata/offerta archiviata/posti esauriti), registrazione della rotta `/internships/:id/apply` con guardia auth/ruolo studente e build di produzione Vite `npm run build` completata con 0 errori.
- **[FE-02] Internazionalizzazione ITA/ENG (`frontend/src/states/language.js`):** Aggiunta del dizionario bilingue `internshipApplyTranslations` e dell'helper `tApply()` con traduzione completa in italiano e inglese per titoli, descrizioni, etichette allegati, limiti dimensionali, stati vuoti/disabilitati, validazioni client-side e notifiche di successo/errore (`RNF3`).
- **[QA-01] Suite di Test Automatici (`test/candidatura-tirocini/internshipApply.test.js`):** Suite completa di test d'integrazione e autorizzazione con Jest + Supertest e `MongoMemoryServer` (17 test `[INT]`) a copertura di `AC-US17-01` .. `AC-US17-05`, inclusi test senza allegati (JSON e multipart), test upload con verifica integrità byte-per-byte dei Buffer e compatibilità con il download di `US-13` e `US-16`, trasparenza concorrenza e anonimato `RNF9`, blocchi `409 Conflict`, controlli `400`/`401`/`403`/`404` e gestione errori `multer`, con mantenimento del 100% di esito positivo su tutti i test del repository (21/21 suite, 207/207 test verdi, 0 regressioni).