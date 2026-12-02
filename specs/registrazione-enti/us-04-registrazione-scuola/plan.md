# Piano – US-04 Registrazione e verifica di un utente Scuola nel sistema
## Task
1. Modello `School` con validazione campi obbligatori (`vatNumber` unico, `name`, `schoolType`, `domain` unico, `email` unica, `passwordHash`, `role`) e facoltativi (`profilePicture`, `description`) – `app/models/school.js`
2. Servizio di verifica Partita IVA e riconoscimento natura/dati dell'istituto con gestione `400`/`404` (`AC-US04-01`, `AC-US04-04`) – `app/utils/vat.js`, `app/schools.js` (dipende da 1)
3. Hashing password con `node:crypto` (`hashPassword`), normalizzazione/validazione del dominio scolastico e generazione token JWT di sessione (`signToken`) – `app/utils/crypto.js`, `app/schools.js` (dipende da 1)
4. Route `POST /api/v1/schools/verify-vat` (`200`/`400`/`404`) e `POST /api/v1/schools/register` (`201`/`400`/`409`) con creazione e associazione del dominio istituzionale nel sistema (`AC-US04-02`, `AC-US04-03`) – `app/schools.js`, `app/app.js` (dipende da 2, 3)
5. Estensione del frontend in Vue 3 + Tailwind/DaisyUI con `fetch()` e stato reattivo/storage (riutilizzando la base grafica di US-01, collegando `MU-Fig.4` e `MU-Fig.5` per la scuola e applicando `AC-US04-01` – `AC-US04-04`):
   - **Verifica Partita IVA con rilevazione scuola (`MU-Fig.4`, `VatVerificationView.vue`)**: stessa schermata di verifica Partita IVA di `MU-Fig.4` (input in grigio chiaro + pulsante **Verifica** in verde acqua/teal `#3b9aa2` / `bg-teal-600` via `fetch()` a `POST /api/v1/schools/verify-vat`), che quando la Partita IVA risulta appartenente a una **Scuola** instrada verso la registrazione scuola con abilitazione del **dominio email istituzionale** (`AC-US04-02`, `AC-US04-03`), mostrando avviso di errore per P.IVA non valida/non trovata (`400`/`404`, `AC-US04-04`).
   - **Completamento registrazione scuola e dominio (`MU-Fig.5`, `SchoolRegisterView.vue`)**: struttura di `MU-Fig.5` con input in grigio chiaro e bottone **Conferma la registrazione** in verde acqua/teal, includendo esplicitamente l'inserimento/conferma obbligatoria del **dominio email istituzionale** (`domain`) accanto a `name`, `schoolType`, `email`, `password` e campi facoltativi (`profilePicture`, `description`), con invio via `fetch()` a `POST /api/v1/schools/register`, gestione errori (`400` campi/dominio mancanti o P.IVA non valida, `409` duplicati su email/P.IVA/dominio), salvataggio sessione in stato reattivo + `localStorage` e accesso alla piattaforma (`201`, `AC-US04-03`).
   – `frontend/src/router/index.js`, `frontend/src/states/loggedUser.js`, `frontend/src/views/VatVerificationView.vue`, `frontend/src/views/SchoolRegisterView.vue` (dipende da 4)


## Decisioni
- La verifica della Partita IVA (`MU-Fig.4`) è comune con le aziende, ma quando il soggetto verificato è una scuola viene attivata la creazione/registrazione del dominio email istituzionale (`AC-US04-03`) necessario per consentire la registrazione degli studenti (US-01).
- Il dominio della scuola viene normalizzato (es. lowercase, senza `@` o spazi superflui) e salvato in modo univoco su `School` per evitare conflitti tra istituti.
- I campi `profilePicture` e `description` sono facoltativi anche per la scuola.
