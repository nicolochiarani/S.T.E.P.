# US-05 – Area personale di un utente e gestione del proprio profilo


## User story
Come utente, voglio poter accedere alla mia area personale, in modo da poter visualizzare, modificare o eliminare il mio profilo nel sistema.




## Criteri di accettazione
- AC-US05-01: Given un utente autenticato (`Student`, `Company` o `School`) nella propria area personale, When aggiorna i propri dati personali facoltativi (`profilePicture`, `description`) oppure le proprie credenziali modificabili (`email` e `password` per gli account con credenziali locali) e conferma, Then il sistema valida i dati, salva le modifiche nel database in tempo reale (eseguendo l'hashing della nuova password) e risponde 200 con il profilo aggiornato.
- AC-US05-02: Given un utente autenticato che tenta di modificare campi non modificabili o protetti (es. `vatNumber`, `domain`, `role`, `schoolId`, `email` istituzionale Google dello studente) oppure inserisce un'email già in uso, When invia la richiesta di aggiornamento, Then il sistema rifiuta la modifica rispondendo 400 (o 409 per email duplicata) e segnala un errore.
- AC-US05-03: Given un utente autenticato nella propria area personale, When richiede ed esegue l'eliminazione definitiva del proprio account, Then il sistema rimuove dal database i suoi dati e risponde 200 (o 204), invalidando la sessione corrente.






## Architettura (impatto sul diagramma dei componenti)
- Componente `ProfileService` / `ProfileRouter` nel modulo gestione utenti/profili, protetto da middleware di autenticazione JWT, con le interfacce per la lettura, l'aggiornamento e l'eliminazione del profilo dell'utente autenticato.
- Integrazione in lettura, aggiornamento ed eliminazione con le collezioni `Students`, `Companies` e `Schools` già definite in US-01, US-03 e US-04.
- Il frontend dispone di una `ProfileView` accessibile dall'area riservata per tutti i ruoli, che mostra i dati dell'utente, consente l'editing dei campi facoltativi e permette la cancellazione dell'account previa conferma.


## Classi (impatto sul diagramma delle classi)
- Student: email, name, surname, birthDate, degreeCourse, targetLevel, schoolId, role, profilePicture, description (modello già definito in US-01).
- Company: vatNumber, name, email, passwordHash, role, profilePicture, description (modello già definito in US-03).
- School: vatNumber, name, schoolType, domain, email, passwordHash, role, profilePicture, description (modello già definito in US-04).
- ProfileRouter: getMe(req), updateMe(req), deleteMe(req).
- AuthMiddleware: authenticateToken(req, res, next).
- CryptoUtils: hashPassword(password) (già definito in US-02/US-03).


## API endpoint
- GET /api/v1/users/me: 200 con dati completi del profilo dell'utente autenticato (`Student`, `Company` o `School`, escluso `passwordHash`); 401 token mancante o non valido; 404 utente non trovato.
- PATCH /api/v1/users/me: 200 con profilo aggiornato dopo il salvataggio dei campi modificabili (`profilePicture`, `description`, ed `email`/`password` per `Company` e `School`); 400 tentativo di modifica di campi non modificabili o formato dati non valido; 401 non autenticato; 409 email già associata a un altro account.
- DELETE /api/v1/users/me: 200 account eliminato definitivamente dal database; 401 non autenticato; 404 utente non trovato.


## Schema DB
- Nessuna nuova collezione persistita viene introdotta: la US-05 opera sulle collezioni già definite `Students` (US-01), `Companies` (US-03) e `Schools` (US-04).
- I campi aggiornabili da `PATCH /api/v1/users/me` sono i campi facoltativi (`profilePicture`, `description`) per tutti gli utenti e le credenziali (`email`, `password` salvata come `passwordHash`) per `Companies` e `Schools`; i campi identificativi/istituzionali (`vatNumber`, `domain`, `role`, `schoolId`, `email` Google istituzionale di `Students`) restano immutabili.
- Differenza rispetto alle classi: `ProfileRouter`, `AuthMiddleware` e `CryptoUtils` non sono persistiti.


