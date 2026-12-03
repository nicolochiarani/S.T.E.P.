# Intent: Registrazione studente tramite email istituzionale e login sulla piattaforma
Autore: studente.

## Problema
Gli studenti non ancora registrati devono potersi iscrivere al sistema S.T.E.P. verificando la propria identità tramite le credenziali Google d'istituto, così da garantire agli altri utenti l'autenticità dello studente, collegarlo direttamente alla propria scuola registrata nel sistema e consentirgli la ricerca di tirocini. Inoltre, tutti gli utenti già registrati (studenti, aziende/enti e scuole) necessitano di una procedura unica per accedere alla piattaforma tramite le proprie credenziali e per recuperare o reimpostare in modo sicuro la password in caso di smarrimento.

## Risultato atteso
- Identificazione dello studente tramite le proprie credenziali Google d'istituto, con verifica della presenza del dominio scolastico nel sistema; se il dominio non è presente, viene mostrato un avviso di errore.
- Verifica da parte dello studente dei dati inseriti in automatico dal sistema e compilazione dei dati obbligatori (con possibilità di inserire eventuali dati facoltativi).
- Reindirizzamento alla schermata principale del sistema al termine della registrazione andata a buon fine.
- Inserimento delle credenziali di accesso da parte di un utente già registrato e reindirizzamento alla pagina principale in caso di corrispondenza con un account esistente; visualizzazione di un avviso di errore se le credenziali non corrispondono a nessun account.
- Possibilità per l'utente che ha dimenticato la password di richiederne la modifica tramite un link inviato per email in modo sicuro.

## Attori
Utente sconosciuto (studente), utente già registrato (studente, azienda/ente, scuola), scuola (dominio istituzionale), Google (fornitore credenziali d'istituto), sistema S.T.E.P.

## Riferimenti
RF01, RF02, UC-01, UC-02, US-01, US-02.

## Vincoli
- L'identificazione dello studente in fase di registrazione deve avvenire tramite credenziali Google d'istituto e il dominio della scuola deve risultare già registrato nel sistema.
- La procedura di accesso tramite credenziali deve essere unica per tutti gli utenti già registrati nel sistema.
- Il recupero/modifica della password dimenticata deve avvenire attraverso un link spedito per email in modo sicuro.
- Nessun vincolo o dettaglio architetturale aggiuntivo non esplicitamente presente nei testi di riferimento o nei requisiti.

## Domande aperte
- Quali dati vengono precompilati automaticamente dall'account Google d'istituto e quali sono invece i campi obbligatori e facoltativi che lo studente deve completare in fase di registrazione?
- Lo studente registrato tramite credenziali Google d'istituto imposta anche una password locale per il login unificato di US-02 oppure può accedere anche tramite Google SSO?
- Quali sono le credenziali richieste nel login unificato (email e password) e come vengono gestiti i ruoli diversi (studente, scuola, azienda/ente) al reindirizzamento verso la pagina principale?
- Qual è la struttura, la durata di validità (scadenza) e il flusso del link sicuro spedito per email per la reimpostazione della password dimenticata (inclusi i requisiti minimi della nuova password)?
- Che messaggio di errore specifico viene mostrato quando il dominio scolastico non è censito nel sistema oppure quando le credenziali di login non corrispondono ad alcun account?