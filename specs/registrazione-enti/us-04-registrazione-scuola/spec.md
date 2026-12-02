# US-04 – Registrazione e verifica di un utente Scuola nel sistema

## User story
Come scuola, voglio potermi registrare nel sistema e verificare la mia identità tramite Partita IVA, in modo da poter creare il mio dominio istituzionale e caricare la modulistica dei tirocini.


## Criteri di accettazione
- AC-US04-01: Given la schermata di registrazione scuola, When l'utente inserisce la Partita IVA nell'apposito spazio, Then il sistema avvia la verifica dell'esistenza della Partita IVA.
- AC-US04-02: Given una Partita IVA valida ed esistente, When l'utente inserisce i dati anagrafici dell'istituto, l'email, la password e obbligatoriamente il dominio email istituzionale e invia il form, Then il sistema valida i dati e procede alla registrazione rispondendo 201.
- AC-US04-03: Given una registrazione completata con successo, When il sistema salva l'account scuola, Then crea e associa nel sistema il dominio email istituzionale relativo alla scuola (consentendo la successiva registrazione dei suoi studenti) e restituisce i dati dell'istituto con token di sessione.
- AC-US04-04: Given una Partita IVA non esistente o non valida, When l'utente tenta la verifica o la registrazione, Then il sistema risponde con un errore (400/404) e mostra l'avviso di errore.


## Architettura (impatto sul diagramma dei componenti)
- Componente registrazione scuola nel modulo di autenticazione/registrazione (`SchoolRegistrationService` / `SchoolRouter`), con le interfacce per la verifica della Partita IVA e la creazione dell'account scuola con dominio istituzionale.
- Integrazione con il servizio/fonte di verifica della Partita IVA e con il livello di persistenza per la collezione `Schools` (utilizzata anche da `StudentRegistrationService` nella US-01 per validare il dominio email degli studenti).
- Il frontend ha una `SchoolRegisterView` accessibile dalla schermata `LoginView`.


## Classi (impatto sul diagramma delle classi)
- School: vatNumber, name, schoolType, domain, email, passwordHash, role, profilePicture, description.
- SchoolRouter: verifyVat(req), register(req).
- CryptoUtils: hashPassword(password), signToken(payload, secret, expiresIn).


## API endpoint
- POST /api/v1/schools/verify-vat: 200 Partita IVA valida; 400 Partita IVA mancante o formato non valido; 404 Partita IVA non trovata.
- POST /api/v1/schools/register: 201 account scuola creato con dominio istituzionale registrato; 400 campi obbligatori mancanti (incluso il dominio istituzionale) o Partita IVA non valida; 409 email, Partita IVA o dominio istituzionale già registrati.


## Schema DB
- Schools: vatNumber (unica), name, schoolType, domain (unico, utilizzato per associare gli studenti all'istituto), email (unica), passwordHash, role, profilePicture (facoltativa), description (facoltativa).
- Differenza rispetto alle classi: SchoolRouter e CryptoUtils non sono persistite e profilePicture e description sono facoltativi.
