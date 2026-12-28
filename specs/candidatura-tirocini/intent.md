# Intent: Candidatura rapida, trasparenza e download della modulistica burocratica
Autore: studente.

## Problema
Gli studenti registrati e autenticati sulla piattaforma S.T.E.P. necessitano di un canale diretto e integrato per adempiere a tutte le formalità necessarie all'attivazione del tirocinio curriculare o percorso PCTO.
Da un lato, per regolarizzare l'esperienza formativa prima o durante l'avvio del percorso, lo studente deve poter reperire in modo semplice e immediato i modelli burocratici ufficiali messi a disposizione dal proprio istituto scolastico o universitario (convenzioni, progetti formativi, autorizzazioni, informative sulla sicurezza), potendoli scaricare sia singolarmente sia in un unico archivio compresso `.zip` per comodità di consultazione offline e compilazione.
Dall'altro lato, nel momento in cui individua un'opportunità di tirocinio formativa di proprio interesse, lo studente necessita di un meccanismo di candidatura rapida e trasparente, che gli consenta di inviare la propria domanda (corredata da curriculum vitae, lettera motivazionale ed eventuali allegati integrativi) e al contempo di conoscere preventivamente il numero di concorrenti già candidati per la stessa offerta (`CH-S.T.E.P. 04`), così da valutare in modo informato le proprie opportunità di selezione.

## Risultato atteso
- Consultazione della modulistica ufficiale attiva della propria scuola di appartenenza (`SchoolDocument` con `active: true`), visualizzando titolo, descrizione, formato e dimensione di ciascun file.
- Download del singolo file originale (`.pdf`, `.docx`, `.odt`, `.png`, ecc.) con corretti header HTTP `Content-Type` e `Content-Disposition`.
- Download massivo di tutti i modelli burocratici attivi della scuola raggruppati in un unico archivio compresso in formato `.zip` generato dinamicamente in memoria (`US-10`, `UC-08` Estensione 1).
- Visualizzazione trasparente del numero di studenti già candidati per ciascuna offerta di tirocinio, garantendo il rispetto della privacy e dell'anonimato dei concorrenti (`US-17`, `RF-08`, `CH-S.T.E.P. 04`).
- Invio della candidatura rapida allegando CV obbligatorio, lettera di motivazione facoltativa/obbligatoria ed eventuali certificazioni o allegati extra, con transizione automatica allo stato `"pending"` e notifica all'azienda ospitante (`US-17`).
- L'epica `candidatura-tirocini` fa parte dello **Sprint 3** del progetto ed è considerata completata quando sia il download della modulistica burocratica (US-10) sia la candidatura rapida con trasparenza della concorrenza (US-17) sono implementate, collaudate e accettate end-to-end.

## Elenco User Story dell'Epica
L'epica `candidatura-tirocini` appartiene allo **Sprint 3** e comprende le seguenti User Story:
1. **US-10 — Download della modulistica burocratica scolastica**
   - *Collegamenti*: RF-09; UC-08; 2 Story Points; Valore: 4; Stato: Completata.
   - *Riferimenti*: `specs/candidatura-tirocini/us-10-download-modulistica/spec.md`, `specs/candidatura-tirocini/us-10-download-modulistica/plan.md`, test suite `test/candidatura-tirocini/schoolDocumentsDownload.test.js` (11 test [INT]), vista `frontend/src/views/SchoolDocumentsView.vue` (`MU-Fig.15`).
   - *Obiettivo*: Consentire allo studente di scaricare singolarmente o in un unico archivio compresso `.zip` i modelli e i documenti attivi predisposti dal proprio istituto scolastico.
2. **US-17 — Candidatura rapida e trasparenza sulla concorrenza**
   - *Collegamenti*: RF-08; UC-07; CH-S.T.E.P. 04; 4 Story Points; Valore: 5; Stato: Completata.
   - *Riferimenti*: `specs/candidatura-tirocini/us-17-candidatura-rapida/spec.md`, `specs/candidatura-tirocini/us-17-candidatura-rapida/plan.md`, test suite `test/candidatura-tirocini/internshipApply.test.js` (17 test [INT]), vista `frontend/src/views/InternshipApplyView.vue` (`MU-Fig.14`).
   - *Obiettivo*: Permettere allo studente di visualizzare il numero di concorrenti già candidati per un'offerta e inviare la candidatura rapida corredata dai documenti richiesti (CV, lettera motivazionale e fino a 3 allegati extra facoltativi).

## Attori
- **Studente**: candidato e futuro tirocinante autenticato con credenziali istituzionali (`role === 'student'`).
- **Scuola / Ateneo**: istituto di riferimento dello studente (`Student.schoolId`), fornitore accreditato della modulistica burocratica attiva.
- **Azienda / Ente**: soggetto ospitante che pubblica le offerte e riceve le candidature con relativi allegati.
- **Sistema S.T.E.P.**: gestore dei controlli di sicurezza, dell'isolamento multi-tenant, della generazione degli archivi compressi in memoria e della trasparenza della concorrenza.

## Riferimenti
- Requisiti funzionali: `RF-08` (Candidatura e visualizzazione concorrenza), `RF-09` (Download della modulistica burocratica).
- Casi d'uso: `UC-07` (Offerte preferite e candidatura rapida), `UC-08` (Download della modulistica - Studente).
- Criteri di sfida progettuale: `CH-S.T.E.P. 04` (Trasparenza del numero di concorrenti).
- User Story: `US-10`, `US-17`.
- Requisiti non funzionali: `RNF2` (Interfaccia responsive desktop/mobile), `RNF3` (Multilingua ITA/ENG), `RNF4` (Tempi di risposta < 2s), `RNF7` (Tracciabilità), `RNF8` (Localizzazione dati UE), `RNF9` (GDPR, minimizzazione dati e anonimato concorrenti), `RNF10` (Sicurezza comunicazioni e token crittografici).

## Vincoli
- Solo gli studenti autenticati con token JWT valido e ruolo `student` possono accedere agli endpoint di download della modulistica e di invio candidature.
- Rigoroso isolamento multi-tenant: uno studente può consultare e scaricare unicamente i documenti appartenenti alla scuola a cui è iscritto (`Student.schoolId === SchoolDocument.schoolId`). Qualsiasi tentativo di accesso a file di altri istituti deve essere bloccato con `403 Forbidden`.
- Gli studenti possono accedere esclusivamente ai documenti marcati con `active: true`; i documenti disattivati dalla scuola (`active: false`) non devono essere visibili né scaricabili (`404 Not Found`).
- La generazione dell'archivio `.zip` cumulativo deve avvenire interamente in memoria tramite stream/Buffer (utilizzando la libreria `jszip` già inclusa nelle dipendenze), senza memorizzazione temporanea su filesystem locale per garantire sicurezza, concorrenza e conformità `RNF8`.
- In caso di assenza di documenti attivi per l'istituto, il download dell'archivio `.zip` deve essere bloccato (`404 Not Found` / `400 Bad Request`) e l'interfaccia deve presentare un chiaro messaggio informativo di stato vuoto.
- La trasparenza sul numero di concorrenti deve restituire unicamente il conteggio numerico aggregato senza esporre alcuna informazione personale o di contatto di altri candidati (`RNF9`).

## Domande aperte
- Quale convenzione di denominazione deve essere adottata per l'archivio compresso scaricato (es. `modulistica-<dominio-scuola>.zip` o `modulistica-<nome-scuola>.zip`)?
- In caso di file con nomi duplicati all'interno della stessa scuola, come gestisce la libreria `jszip` l'archiviazione (rinomina progressiva automatica o sovrascrittura)?
- Quali dimensioni massime aggregate sono tollerate per l'archivio compresso per evitare saturazione di memoria durante la generazione dello stream `.zip`?
