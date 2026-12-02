# Intent: Registrazione e verifica utenti Azienda/Ente e Scuola
Autore: studente. Stato: bozza.

## Problema
Le Aziende/Enti e le Scuole devono potersi registrare nel sistema verificando preventivamente la propria identità tramite Partita IVA (sul Registro delle Imprese / anagrafica di riferimento). Per le Aziende/Enti, la registrazione permette di aggiungere e pubblicare offerte di tirocinio. Per le Scuole, la registrazione consente di creare il proprio dominio scolastico (dominio email istituzionale obbligatorio per l'accesso dei propri studenti), caricare la modulistica dei tirocini e gestire l'approvazione dei percorsi, garantendo che tali enti esistano realmente.

## Risultato atteso
- Inserimento della Partita IVA nello spazio apposito da parte dell'utente Azienda/Ente o Scuola.
- Verifica dell'esistenza della Partita IVA; se non esiste, il sistema mostra un avviso di errore.
- Inserimento dei dati anagrafici (dell'azienda/ente o dell'istituto), email e password da associare all'account.
- Per le Scuole, obbligo di specificare il dominio email istituzionale che consentirà l'accesso ai propri studenti, con conseguente creazione del dominio relativo alla scuola nel sistema.
- Gestione dei campi obbligatori mancanti con visualizzazione di un messaggio di errore.
- Al termine della registrazione, il sistema mostra la schermata principale.

## Attori
Azienda/Ente, Scuola, Studenti (della scuola), sistema.

## Riferimenti
RF03, RF04, UC-03, US-03, US-04.

## Vincoli
- Verifica dell'identità tramite Partita IVA per Aziende/Enti e Scuole.
- Per la Scuola è obbligatorio specificare il dominio email istituzionale che consentirà l'accesso ai propri studenti.
- Nessun vincolo o dettaglio architetturale aggiuntivo non esplicitamente presente nei testi di riferimento o nei requisiti.

## Domande aperte
- Come viene verificata l'esistenza della Partita IVA (servizio/API esterno, elenco/database, regole di validazione) e quale errore viene mostrato se non esiste?
- Cosa comporta esattamente "creare il dominio relativo alla scuola nel sistema" (campo sull'entità scuola, collezione dedicata, formato con o senza `@`, vincolo di unicità)?
- Quali campi rientrano esattamente nei "dati anagrafici" (per Azienda/Ente e per Scuola) e quali sono tutti i campi obbligatori?
- Aziende/Enti e Scuole usano modelli/collezioni/ruoli distinti o uno schema condiviso?
- Al termine della registrazione della Scuola è previsto lo stesso comportamento di US-03 (schermata principale) o un flusso dedicato?
