# Intent: Gestione della modulistica scolastica e attivazione formale dei tirocini
Autore: scuola / ateneo.

## Problema
Gli istituti scolastici superiori e gli atenei universitari registrati sulla piattaforma S.T.E.P. necessitano di un'area operativa dedicata per adempiere agli obblighi istituzionali e burocratici previsti dalla normativa sui percorsi formativi (PCTO e tirocini curriculari universitari).
In particolare, le scuole devono poter mettere a disposizione dei propri studenti associati i modelli ufficiali e la modulistica necessaria (convenzioni, patti formativi, registri presenze, coperture assicurative e informative sulla sicurezza), potendoli caricare, aggiornare, rendere attivi o inattivi e rimuovere in autonomia.
Parallelamente, quando un'azienda ospitante manifesta il proprio interesse per un candidato procedendo con la pre-accettazione della candidatura (`awaiting_school`), la scuola di appartenenza deve poter esaminare la pratica, verificare la conformità didattica e documentale e provvedere alla conferma formale per attivare ufficialmente il tirocinio (`active`), oppure motivarne il rifiuto.

## Risultato atteso
- Accesso autenticato da parte del referente scolastico/universitario alla dashboard e all'area gestionale dell'istituto (`role === 'school'`).
- Gestione centralizzata e digitalizzata della modulistica burocratica dell'istituto (`SchoolDocument`):
  - Caricamento di nuovi documenti con titolo, descrizione, file e metadati (formato, dimensione);
  - Consultazione dell'elenco dei documenti caricati dall'istituto;
  - Modifica dello stato di attivazione di ciascun documento (`active: true / false`), garantendo che gli studenti associati al dominio della scuola possano consultare e scaricare solo i moduli attivi;
  - Rimozione sicura dei documenti non più necessari.
- Gestione dell'iter autorizzativo delle richieste di tirocinio pre-accettate:
  - Ricezione delle notifiche e consultazione delle candidature dei propri studenti in stato "In attesa di approvazione scolastica" (`awaiting_school`);
  - Consultazione del dettaglio della candidatura, del profilo studente, dell'azienda ospitante, delle date concordate e del progetto formativo/allegati;
  - Approvazione formale con transizione dello stato a "Attivo" (`active`), registrazione dell'autore e data nel registro storico (`statusHistory`) e notifica contestuale a studente e azienda;
  - Rifiuto motivato della pratica in caso di difformità didattica o burocratica, con aggiornamento dello stato e notifica alle parti.
- L'epica `gestione-scuola` (Sprint 5) è considerata completata quando sia la gestione della modulistica (US-15) sia l'attivazione/conferma formale dei tirocini (US-16) sono implementate, collaudate e accettate.

## Elenco User Story dell'Epica
L'epica `gestione-scuola` fa parte dello **Sprint 5** e include le seguenti User Story:
1. **US-15 — Gestione e caricamento della modulistica scolastica**
   - *Collegamenti*: RF-13; UC-12; 4 Story Points; Valore: 4; Stato: Completata.
   - *Obiettivo*: Consentire alla scuola di caricare, consultare, aggiornare la disponibilità (attivo/inattivo) ed eliminare i file e i modelli burocratici destinati ai propri studenti.
2. **US-16 — Conferma e attivazione formale del tirocinio da parte della scuola**
   - *Collegamenti*: RF-14; UC-13; 4 Story Points; Valore: 5; Stato: Completata.
   - *Obiettivo*: Permettere alla scuola di verificare i tirocini pre-accettati dalle aziende per i propri studenti e confermarne formalmente l'avvio (stato `active`) oppure rifiutare la richiesta.

## Attori
- **Scuola / Ateneo**: referente scolastico/universitario autenticato (tutor scolastico, referente PCTO, ufficio stage/tirocini).
- **Studente**: candidato e futuro tirocinante associato alla scuola tramite dominio email istituzionale.
- **Azienda / Ente**: soggetto ospitante che ha pubblicato l'offerta e pre-accettato la candidatura.
- **Sistema S.T.E.P.**: gestore dei controlli di sicurezza, dell'integrità documentale, dei cambi di stato e dell'inoltro delle notifiche.

## Riferimenti
- Requisiti funzionali: `RF-13` (Gestione della modulistica - Scuola), `RF-14` (Conferma e attivazione del tirocinio - Scuola).
- Casi d'uso: `UC-12` (Gestione della modulistica), `UC-13` (Conferma e attivazione del tirocinio).
- User Story: `US-15`, `US-16`.
- Requisiti non funzionali: `RNF2` (Interfaccia responsive desktop/mobile), `RNF3` (Multilingua ITA/ENG), `RNF4` (Tempo di risposta < 2s), `RNF7` (Tracciabilità e storicizzazione quinquennale dei cambi di stato), `RNF8` (Localizzazione dati UE), `RNF9` (GDPR e controllo accessi basato sui ruoli - RBAC), `RNF10` (Sicurezza delle comunicazioni e dei token).

## Vincoli
- Solo gli utenti autenticati con ruolo `school` (`req.user.role === 'school'`) possono accedere agli endpoint e alle viste di gestione scuola.
- Ciascuna scuola può gestire unicamente la modulistica associata al proprio identificativo (`schoolId === req.user.id`), garantendo il rigoroso isolamento dei documenti tra istituti diversi.
- Gli studenti possono accedere in lettura e download unicamente ai documenti con `active === true` appartenenti al proprio istituto di riferimento (`Student.schoolId === SchoolDocument.schoolId`).
- L'attivazione o il rifiuto formale del tirocinio da parte della scuola può avvenire solo per candidature nello stato `"awaiting_school"` relative a studenti appartenenti all'istituto (`Application.schoolId === req.user.id`).
- Ogni cambio di stato della candidatura (`awaiting_school` -> `active` oppure `rejected`) deve registrare obbligatoriamente un record in `statusHistory` (`{ status, changedAt, changedBy, role: "school" }`) per garantire la conformità quinquennale richiesta da `RNF7`.
- I file di modulistica caricati devono rispettare i limiti di dimensione previsti (es. max 10 MB per file) ed essere archiviati in modo sicuro su database/storage conforme alla normativa europea (`RNF8`).

## Domande aperte
- Quali formati di file sono ammessi per il caricamento della modulistica (es. solo PDF o anche documenti modificabili DOCX/ODT e moduli compilabili)?
- In caso di rifiuto della richiesta di attivazione tirocinio da parte della scuola (US-16), quale deve essere lo stato registrato sulla candidatura (`rejected` o `cancelled`) e quale motivazione testuale obbligatoria o facoltativa deve essere inviata ad azienda e studente?
- La disattivazione temporanea di un documento scolastico (`active: false`) inibisce il download per gli studenti mantenendo il file visibile alla sola segreteria della scuola?
- Qual è il template grafico e il contenuto delle email di notifica trasmesse ad azienda e studente all'attivazione ufficiale del tirocinio?
