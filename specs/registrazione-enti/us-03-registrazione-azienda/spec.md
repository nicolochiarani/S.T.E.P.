# US-03 – Registrazione e verifica di un utente azienda/ente nel sistema


## User story
Come azienda/ente, voglio poter registrarmi nel sistema e verificare la mia identità tramite Partita IVA, in modo da poter aggiungere e pubblicare offerte di tirocinio.


## Criteri di accettazione
- AC-US03-01: Given la schermata di registrazione azienda/ente, When l'utente inserisce la Partita IVA nell'apposito spazio, Then il sistema avvia la verifica dell'esistenza della Partita IVA.
- AC-US03-02: Given una Partita IVA valida ed esistente, When all'utente vengono richiesti i dati anagrafici, l'email e la password da associare all'account e li invia, Then il sistema registra l'account azienda/ente e risponde 201.
- AC-US03-03: Given una registrazione andata a buon fine, When il sistema completa la creazione dell'account, Then mostra la schermata principale del sistema.
- AC-US03-04: Given una Partita IVA non esistente, When l'utente tenta la registrazione o la verifica, Then il sistema risponde con un errore e mostra l'avviso di errore.
- AC-US03-05: Given la registrazione con uno o più campi obbligatori mancanti, When l'utente invia i dati, Then il sistema risponde 400 e mostra un messaggio di errore.


## Architettura (impatto sul diagramma dei componenti)
- Componente registrazione azienda/ente nel modulo di autenticazione/registrazione, con le interfacce per la verifica della Partita IVA e la registrazione dell'account.
- Integrazione con il servizio/fonte di verifica della Partita IVA e con il livello di persistenza per il salvataggio dell'azienda/ente.
- Il frontend ha una vista di registrazione azienda/ente accessibile dalla selezione ruolo/login (LoginView).


## Classi (impatto sul diagramma delle classi)
- Company: vatNumber, name, email, passwordHash, role, profilePicture, description.
- CompanyRouter: verifyVat(req), register(req).
- CryptoUtils: hashPassword(password), signToken(payload, secret, expiresIn).


## API endpoint
- POST /api/v1/companies/verify-vat: 200 Partita IVA valida; 400 Partita IVA mancante o non valida; 404 Partita IVA non trovata.
- POST /api/v1/companies/register: 201 account azienda/ente creato; 400 campi obbligatori mancanti o Partita IVA non valida; 409 email o Partita IVA già registrata.


## Schema DB
- Companies: vatNumber (unica), name, email (unica), passwordHash, role, profilePicture (facoltativa), description (facoltativa).
- Differenza rispetto alle classi: CompanyRouter e CryptoUtils non sono persistiti e profilePicture e description sono facoltative.
