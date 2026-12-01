# Requisiti S.T.E.P. (estratto dal D1)

## Attori
- **Utente Studente**: cerca tirocini, salva preferiti, invia candidature, scarica modulistica e attestati.
- **Utente Azienda/Ente**: pubblica e gestisce offerte di tirocinio, valuta candidature e rilascia feedback finali.
- **Utente Scuola/Ateneo**: registra il proprio dominio istituzionale, carica la modulistica e approva formalmente i tirocini.

## Requisiti funzionali
- **RF-01 Registrazione e Verifica Studenti**: registrazione tramite email istituzionale Google, consentita solo se l'istituto (dominio) è già registrato e validato sulla piattaforma.
- **RF-02 Accesso al sistema**: autenticazione per tutti gli utenti registrati in base al ruolo e recupero password via email.
- **RF-03 Registrazione e Validazione Aziende ed Enti**: registrazione previa verifica della Partita IVA sul Registro delle Imprese.
- **RF-04 Registrazione e Gestione Scuole/Istituti**: registrazione previa verifica della Partita IVA e inserimento del dominio email istituzionale per consentire l'accesso agli studenti.
- **RF-05 Gestione Account, Credenziali e Sicurezza**: modifica in autonomia delle credenziali (email/password) o eliminazione definitiva dell'account (GDPR) tramite area riservata.
- **RF-06 Profilo dello Studente**: area riservata per consultare dati, storico, feedback, offerte preferite e stato candidature.
- **RF-07 Ricerca Avanzata, per Keyword e Intelligente (IA)**: motore IA che suggerisce offerte compatibili, affiancato da ricerca per keyword manuale e pannello filtri (settore, periodo, area geografica).
- **RF-08 Offerte Preferite e Candidatura Rapida**: salvataggio offerte con attivazione notifiche, invio diretto della candidatura con allegati (CV, lettera) e visualizzazione trasparente dei contatori di concorrenza.
- **RF-09 Download della Modulistica**: lo studente può scaricare (singolarmente o in un unico archivio .zip) tramite la sua area riservata i documenti burocratici resi disponibili dalla propria scuola.
- **RF-10 Pubblicazione e Gestione Offerte di Tirocinio**: le aziende possono creare, modificare, archiviare e pubblicare annunci specificando il target (superiori o università), aggiungendo tag, requisiti ed eventuali allegati.
- **RF-11 Gestione e Approvazione delle Candidature**: l'azienda visualizza i candidati, effettua la pre-accettazione e il sistema trasmette digitalmente la richiesta alla scuola.
- **RF-12 Valutazione Obbligatoria del Tirocinio**: l'azienda è vincolata a compilare una scheda di valutazione e un feedback formale a fine tirocinio per sbloccare l'attestato.
- **RF-13 Gestione della Modulistica (Scuola)**: la scuola carica, aggiorna e organizza i file necessari per l'attivazione.
- **RF-14 Conferma e Attivazione del Tirocinio (Scuola)**: approvazione formale e verifica documentale da parte della scuola per attivare ufficialmente il percorso.

## Requisiti non funzionali
- **RNF1 Usabilità**: utilizzo intuitivo senza istruzioni entro 10 minuti.
- **RNF2 Compatibilità**: funzionante su Chrome, Firefox, Safari, Edge (desktop e mobile).
- **RNF3 Lingua**: Italiano e Inglese.
- **RNF4 Performance**: operazioni frequenti entro 2 secondi per il 95% delle richieste (1000 utenti simultanei).
- **RNF5 Affidabilità**: 99,5% disponibilità annua.
- **RNF6 Backup**: automatico giornaliero (ritenzione 30 gg).
- **RNF7 Tracciabilità**: log dei cambi di stato conservati per 5 anni.
- **RNF8 Localizzazione**: server in UE.
- **RNF9 Privacy (GDPR)**: minimizzazione dati, SSO studenti per consenso minori, cancellazione/oblio, RBAC.
- **RNF10 Sicurezza**: comunicazioni HTTPS, password hash, token crittografici.

## Use Case
| ID | Use Case | Attore principale | RF |
| :--- | :--- | :--- | :--- |
| UC-01 | Registrazione e validazione di un nuovo utente (studente) nel sistema | Studente | RF-01 |
| UC-02 | Login di un utente qualsiasi già esistente | Studente/Azienda/Scuola | RF-02 |
| UC-03 | Registrazione e validazione di un nuovo utente (azienda/ente/scuola) | Azienda/Scuola | RF-03, RF-04 |
| UC-04 | Modifica/recupero password e eliminazione account | Utente qualsiasi | RF-05 |
| UC-05 | Gestione del proprio profilo (Studente) | Studente | RF-06 |
| UC-06 | Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini | Studente | RF-07 |
| UC-07 | Offerte Preferite e Candidatura Rapida | Studente | RF-08 |
| UC-08 | Download della modulistica (Studente) | Studente | RF-09 |
| UC-09 | Pubblicazione e Gestione Offerte di Tirocinio | Azienda/Ente | RF-10 |
| UC-10 | Gestione e Approvazione delle Candidature | Azienda/Ente | RF-11 |
| UC-11 | Valutazione Obbligatoria del Tirocinio e Feedback | Azienda/Ente | RF-12 |
| UC-12 | Gestione della modulistica | Scuola/Ateneo | RF-13 |
| UC-13 | Conferma e attivazione del tirocinio | Scuola/Ateneo | RF-14 |

## Product Backlog

**Epic: Autenticazione e Gestione Profili (RF-01, RF-02, RF-03, RF-04, RF-05)**
| ID | User Story | UC | SP | Valore | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- |
| US-01 | Come studente, voglio registrarmi e verificare l'identità tramite credenziali Google d'istituto (verificando il dominio). | UC-01 | 3 | 4 | Da fare |
| US-02 | Come utente, voglio effettuare il login o recuperare la password per accedere ai servizi. | UC-02 | 2 | 3 | Da fare |
| US-03 | Come azienda/ente, voglio registrarmi validando la mia Partita IVA. | UC-03 | 3 | 4 | Da fare |
| US-04 | Come scuola, voglio registrarmi validando la P.IVA e registrare il mio dominio email per i miei studenti. | UC-03 | 3 | 4 | Da fare |
| US-05 | Come utente, voglio modificare i miei dati o eliminare l'account dalla mia area personale. | UC-04 | 3 | 4 | Da fare |

**Epic: Area Studente e Ricerca (RF-06, RF-07, RF-08, RF-09)**
| ID | User Story | UC | SP | Valore | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- |
| US-06 | Come studente, voglio visualizzare le mie candidature, preferiti, storico ed esperienze passate. | UC-05 | 3 | 4 | Da fare |
| US-07 | Come studente, voglio scaricare l'attestato con lo storico di tutti i tirocini svolti. | UC-05 | 3 | 3 | Da fare |
| US-08 | Come studente, voglio cercare e filtrare tirocini usando l'IA, keyword e pannello filtri avanzati. | UC-06 | 5 | 5 | Da fare |
| US-09 | Come studente, voglio salvare offerte nei preferiti e inviare la candidatura rapida visualizzando i concorrenti. | UC-07 | 3 | 5 | Da fare |
| US-10 | Come studente, voglio scaricare la modulistica burocratica messa a disposizione dalla mia scuola. | UC-08 | 2 | 4 | Da fare |

**Epic: Area Azienda (RF-10, RF-11, RF-12)**
| ID | User Story | UC | SP | Valore | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- |
| US-11 | Come azienda, voglio creare e pubblicare annunci specificando requisiti, target e keyword. | UC-09 | 4 | 5 | Da fare |
| US-12 | Come azienda, voglio modificare, archiviare e visualizzare offerte già pubblicate. | UC-09 | 4 | 4 | Da fare |
| US-13 | Come azienda, voglio consultare le candidature e pre-accettarle per inviare il flusso digitale alla scuola. | UC-10 | 3 | 5 | Da fare |
| US-14 | Come azienda, voglio compilare la scheda di valutazione finale e rilasciare il feedback allo studente. | UC-11 | 3 | 4 | Da fare |

**Epic: Area Scuola (RF-13, RF-14)**
| ID | User Story | UC | SP | Valore | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- |
| US-15 | Come scuola, voglio caricare e gestire i modelli di modulistica burocratica per i tirocini. | UC-12 | 3 | 4 | Da fare |
| US-16 | Come scuola, voglio approvare o rifiutare la richiesta di tirocinio per attivarlo ufficialmente. | UC-13 | 3 | 5 | Da fare |

## Domande aperte
- Come viene popolato inizialmente l'elenco dei domini scolastici se US-01 (registrazione studente) viene sviluppata prima di US-04 (registrazione scuola)?
- Il mock-up della registrazione studente è diviso in due schermate: l'API backend dovrà gestire tutto in un solo colpo?
- L'azienda e la scuola si registrano nello stesso modo? Come viene creato il dominio scolastico?