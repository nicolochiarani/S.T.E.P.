# US-01 – Registrazione e verifica utente (studente) tramite e-mail istituzionale


## User story
Come utente sconosciuto al sistema, voglio potermi registrare come studente e verificare la mia identità tramite credenziali istituzionali in modo da poter utilizzare il sistema S.T.E.P. per la ricerca di tirocini.


## Criteri di accettazione
- AC-US01-01: Given un utente non autenticato, When utilizza le proprie credenziali Google d'istituto per identificarsi, Then il sistema verifica che il dominio della scuola sia presente nel sistema e risponde 200 con i dati precompilati e un registrationToken temporaneo.
- AC-US01-02: Given il form di completamento registrazione con i dati inseriti in automatico dal sistema, When lo studente verifica che i dati siano corretti, aggiunge quelli obbligatori (data di nascita, corso di studi, livello) e conferma, Then il sistema risponde 201 con il token di sessione JWT.
- AC-US01-03: Given il form di registrazione, When lo studente sceglie se inserire o meno i dati facoltativi (immagine profilo, descrizione), Then il sistema completa la registrazione salvando gli eventuali dati opzionali.
- AC-US01-04: Given una registrazione andata a buon fine, When il sistema restituisce il token di sessione, Then viene mostrata la schermata principale del sistema.
- AC-US01-05: Given un account Google con dominio scolastico non presente nel sistema, When l'utente tenta la verifica, Then il sistema risponde 403 e mostra l'avviso di errore.


## Architettura (impatto sul diagramma dei componenti)
- Componente StudentRegistrationService, sottomodulo dell'area autenticazione, con le interfacce /students/verify-google e /students/complete-registration.
- Integrazione con Google Identity (Google SSO) per la verifica delle credenziali istituzionali.
- Il frontend ha una StudentRegisterView accessibile dopo aver scelto di registrarsi come studente nella LoginView e dopo aver eseguito l’autenticazione con account GOOGLE (altra View).


## Classi (impatto sul diagramma delle classi)
- Student: email, name, surname, birthDate, degreeCourse, targetLevel, schoolId, role, profilePicture, description.
- School: name, schoolType, domain, email, password.
- StudentRouter: verifyGoogle(req), completeRegistration(req).
- CryptoUtils: signToken(payload, secret, expiresIn), verifyToken(token, secret).


## API endpoint
- POST /api/v1/students/verify-google: 200 con dati precompilati, schoolId e registrationToken; 400 token mancante; 401 token non valido; 403 dominio scolastico non presente.
- POST /api/v1/students/complete-registration: 201 con profilo studente e token JWT; 400 campi obbligatori mancanti o registrationToken non valido; 409 email già registrata.


## Schema DB
- Students: email (unica), name, surname, birthDate, degreeCourse, targetLevel (enum), schoolId (ref School), role, profilePicture (facoltativo), description (facoltativo).
- Schools: domain (unico, utilizzato per associare lo studente all'istituto).
- Differenza rispetto alle classi: StudentRouter e CryptoUtils non sono persistiti e profilePicture e description sono facoltative.
