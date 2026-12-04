# US-02 – Login di un utente qualsiasi sulla piattaforma

## User story
Come utente già registrato, voglio poter accedere al sistema usando le mie credenziali di accesso, in modo da usufruire dei servizi offerti dalla piattaforma.


## Criteri di accettazione
- AC-US02-01: Given un utente non autenticato nella schermata di accesso, When inserisce le proprie credenziali di accesso (email e password oppure autenticazione Google istituzionale per gli studenti) e conferma, Then il sistema avvia la verifica dell'identità.
- AC-US02-02: Given delle credenziali valide corrispondenti a un account già registrato nel sistema (`Student`, `Company` o `School`), When la verifica ha esito positivo, Then il sistema risponde 200 restituendo i dati essenziali del profilo, il ruolo e il token di sessione JWT.
- AC-US02-03: Given un login andato a buon fine, When il client riceve il token di sessione, Then salva la sessione e indirizza l'utente alla pagina principale del sistema.
- AC-US02-04: Given delle credenziali errate o non corrispondenti ad alcun account registrato, When l'utente tenta l'accesso, Then il sistema risponde 401 (o 400 se mancano campi obbligatori) e mostra l'avviso di errore.
- AC-US02-05: Given un utente registrato con password che l'ha dimenticata, When richiede il recupero password inserendo la propria email, Then il sistema genera un token temporaneo sicuro inviando un link per email che consente l'impostazione di una nuova password.


## Architettura (impatto sul diagramma dei componenti)
- Componente `AuthService` / `AuthRouter` nel modulo di autenticazione, con le interfacce per il login unificato (`POST /api/v1/auth/login`, `POST /api/v1/auth/google-login`) e il recupero/reimpostazione password (`POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`).
- Integrazione in lettura/aggiornamento con le tre collezioni utenti già definite (`Students`, `Companies`, `Schools`), con Google Identity per gli studenti già registrati e con un servizio di invio email per il link sicuro di reset password.
- Il frontend utilizza `LoginView` come punto di ingresso unico per tutti i ruoli e `ResetPasswordView` per il cambio password tramite link sicuro.


## Classi (impatto sul diagramma delle classi)
- Student: email, name, surname, birthDate, degreeCourse, targetLevel, schoolId, role, profilePicture, description (modello già definito in US-01).
- Company: vatNumber, name, email, passwordHash, role, profilePicture, description (modello già definito in US-03).
- School: vatNumber, name, schoolType, domain, email, passwordHash, role, profilePicture, description (modello già definito in US-04).
- AuthRouter: login(req), googleLogin(req), forgotPassword(req), resetPassword(req).
- CryptoUtils: verifyPassword(password, hash), hashPassword(password), signToken(payload, secret, expiresIn), verifyToken(token, secret).
- MailerUtils: sendResetPasswordEmail(to, resetLink).


## API endpoint
- POST /api/v1/auth/login: 200 con profilo utente, ruolo e token JWT; 400 credenziali mancanti; 401 credenziali non valide.
- POST /api/v1/auth/google-login: 200 con profilo studente e token JWT; 400 token Google mancante; 401 token Google non valido; 404 studente non ancora registrato.
- POST /api/v1/auth/forgot-password: 200 richiesta presa in carico con invio link sicuro via email (risposta neutra anche se l'email non è presente per sicurezza); 400 email mancante o non valida.
- POST /api/v1/auth/reset-password: 200 password aggiornata con successo; 400 token mancante/scaduto o nuova password non valida.


## Schema DB
- Nessuna nuova collezione persistita viene introdotta: la US-02 opera sulle collezioni già definite `Students` (US-01), `Companies` (US-03) e `Schools` (US-04), tutte dotate dei campi opzionali `profilePicture` e `description`.
- In `Companies` e `Schools` vengono letti `email`, `passwordHash` e `role` per il login (e aggiornato `passwordHash` in caso di reset password); in `Students` viene verificata l'esistenza tramite `email` e `role` per il login Google SSO.
- Differenza rispetto alle classi: `AuthRouter`, `CryptoUtils` e `MailerUtils` non sono persistiti; il token di reset password è un token firmato temporaneo a scadenza breve.
