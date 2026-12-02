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
- [ ] **Vista Verifica P.IVA (`frontend/src/views/VatVerificationView.