# Backlog – US-04: Registrazione e verifica di un utente Scuola nel sistema

## Riepilogo User Story

| Campo | Dettaglio |
| :--- | :--- |
| **ID** | `US-04` |
| **Titolo** | Registrazione e verifica di un utente Scuola nel sistema |
| **Attore** | Referente Istituto Scolastico (`school`) |
| **Priorità** | Must Have |
| **Stato** | In Progress |
| **Mockup di riferimento** | `MU-Fig.4` (Verifica P.IVA), `MU-Fig.5` (Registrazione Scuola) |
| **Sblocca / Dipendenze** | Abilita `US-01` (registrazione studenti tramite dominio email scolastico) |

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

## Riepilogo User Story

| Campo | Dettaglio |
| :--- | :--- |
| **ID** | `US-03` |
| **Titolo** | Registrazione e verifica di un utente azienda/ente nel sistema |
| **Collegamenti** | `RF03`, `UC-02` |
| **Story Points** | `4` |
| **Valore** | `4` |
| **Attore** | Azienda / Ente (`company`) |
| **Mockup di riferimento** | `MU-Fig.4` (Verifica P.IVA), `MU-Fig.5` (Registrazione Azienda/Ente) |
| **Dipendenze** | Condivide il flusso di verifica Partita IVA con `US-04` (senza creazione di domini scolastici) |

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