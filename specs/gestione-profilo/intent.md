# Intent: Area personale utente, gestione profilo, area studente e attestati di tirocinio
Autore: studente / utente registrato.

## Problema
Gli utenti registrati sulla piattaforma S.T.E.P. (Studenti, Aziende/Enti e Scuole/Istituti) necessitano di un'area personale centralizzata e accessibile per consultare i propri dati anagrafici e istituzionali, aggiornare le informazioni facoltative del profilo o le credenziali modificabili, oppure richiedere l'eliminazione definitiva dell'account in conformità alle normative sulla privacy (GDPR / RNF9).
Inoltre, per l'utente studente il profilo richiede funzionalità specializzate: un cruscotto dedicato (`MU-Fig.7`) da cui monitorare in un unico punto le offerte di tirocinio salvate nei preferiti (`MU-Fig.9`), seguire lo stato di avanzamento delle candidature inviate (`MU-Fig.8`), consultare lo storico dei tirocini conclusi con le relative schede di valutazione delle competenze e i feedback aziendali, accedere alla modulistica burocratica predisposta dal proprio istituto scolastico (`MU-Fig.15`) e scaricare un attestato certificativo riepilogativo delle esperienze formative svolte.

## Risultato atteso
- Accesso all'area personale da parte di qualsiasi utente registrato (`Student`, `Company`, `School`) per visualizzare il proprio profilo, i dati anagrafici e lo stato dell'utenza.
- Aggiornamento in tempo reale dei soli dati personali facoltativi (`profilePicture`, `description`) per tutti gli utenti, e delle credenziali modificabili (`email`, `password`) per aziende e scuole (`US-05`, `AC-US05-01`).
- Segnalazione di errore esplicito e blocco della modifica nel caso in cui si tenti di alterare campi protetti o immutabili (`vatNumber`, `domain`, `role`, `schoolId`, email Google dello studente) o si inserisca un'email già utilizzata (`US-05`, `AC-US05-02`).
- Eliminazione definitiva del proprio account su richiesta dell'utente con cancellazione dal database e invalidazione della sessione (`US-05`, `AC-US05-03`).
- Visualizzazione del profilo arricchito per lo studente con i dati della scuola di appartenenza associata (`US-06`).
- Tracciamento e gestione persistente delle offerte di tirocinio preferite dallo studente, con consultazione dell'elenco e rimozione immediata con aggiornamento reattivo della vista (`US-06`, `AC-US06-01`).
- Monitoraggio delle candidature inviate dallo studente, con dettaglio di azienda, date, stato corrente (7 stati supportati) e motivazione di rifiuto (`US-06`, `AC-US06-02`).
- Consultazione dello storico delle esperienze passate e dei tirocini conclusi con successo (`status === 'completed'`), con scheda di valutazione su 6 categorie e feedback formale rilasciato dall'azienda (`US-06`, `AC-US06-02`).
- Accesso alla sezione dedicata alla modulistica burocratica attiva della scuola di appartenenza dello studente, con messaggio informativo in caso di assenza di documenti e pulsanti di download predisposti per US-10 (`US-06`, `AC-US06-03`).
- Possibilità per lo studente di generare e scaricare un attestato formale in formato PDF contenente lo storico certificativo di tutti i tirocini svolti (`US-07`, `AC-US07-01`).
- Blocco del download dell'attestato con opportuno messaggio di avviso nel caso in cui lo studente non abbia completato alcun tirocinio (`US-07`, `AC-US07-02`).

## Elenco User Story dell'Epica
L'epica `gestione-profilo` (Sprint 2) comprende le seguenti User Story:
1. **US-05 — Area personale di un utente e gestione del proprio profilo**
   - *Collegamenti*: RF-05; UC-04; 4 Story Points; Valore: 4.
   - *Obiettivo*: Visualizzazione, modifica dati facoltativi/credenziali ed eliminazione account per tutti i ruoli.
2. **US-06 — Area personale di un utente studente**
   - *Collegamenti*: RF-06; UC-05; 3 Story Points; Valore: 4.
   - *Obiettivo*: Cruscotto studente con dati profilo e scuola associata, gestione offerte preferite, consultazione candidature, storico tirocini conclusi con valutazione/feedback e accesso alla modulistica scolastica.
3. **US-07 — Scaricamento attestato con storico dei tirocini svolti**
   - *Collegamenti*: RF-06; UC-05; 3 Story Points; Valore: 3.
   - *Obiettivo*: Generazione e download dell'attestato certificativo in PDF con lo storico di tutti i percorsi conclusi.

## Attori
- **Utente registrato**: Studente, Azienda/Ente o Scuola/Istituto autenticato nel sistema.
- **Studente**: attore principale dell'area personale estesa, della gestione preferiti, del monitoraggio candidature ed esperienze e del download modulistica/attestati.
- **Azienda / Ente**: attore secondario (emittente delle offerte preferite, delle valutazioni e dei feedback).
- **Scuola / Ateneo**: istituto di appartenenza dello studente (fornitore del dominio e della modulistica).
- **Sistema S.T.E.P.**: gestore dei controlli di sicurezza, dell'integrità dei dati e dell'erogazione delle API REST.

## Riferimenti
- Requisiti funzionali: `RF-05` (Gestione account, credenziali e sicurezza), `RF-06` (Profilo dello studente).
- Casi d'uso: `UC-04` (Modifica/recupero password ed eliminazione account), `UC-05` (Gestione del proprio profilo Studente).
- User Story: `US-05`, `US-06`, `US-07`.
- Requisiti non funzionali: `RNF2` (Responsive desktop/mobile), `RNF3` (Multilingua ITA/ENG), `RNF4` (Performance < 2s), `RNF7` (Tracciabilità quinquennale), `RNF9` (GDPR e diritto all'oblio), `RNF10` (Sicurezza comunicazioni e token).

## Vincoli
- Solo gli utenti autenticati con token JWT valido possono accedere alla propria area personale.
- Le modifiche al profilo sono limitate rigorosamente ai dati facoltativi (`profilePicture`, `description`) e, per soli account locali di aziende e scuole, alle credenziali (`email`, `password`). I dati istituzionali e l'email Google istituzionale dello studente restano immutabili (`AC-US05-02`).
- L'eliminazione dell'account comporta la rimozione definitiva dei record dal database (`DELETE /api/v1/users/me`) e l'invalidazione della sessione utente (`AC-US05-03`).
- Gli endpoint dell'area studente (`/api/v1/students/me/*`) sono vincolati al ruolo `student`: tentativi di accesso con token di ruolo diverso (`company`, `school`) devono restituire `403 Forbidden`.
- I documenti burocratici visualizzati dallo studente devono appartenere esclusivamente al suo istituto scolastico di riferimento (`Student.schoolId`), garantendo l'isolamento tra istituti diversi.
- Il download dell'attestato riepilogativo dei tirocini (`US-07`) è consentito solo in presenza di almeno un'esperienza in stato `completed`; in caso contrario l'azione è bloccata.

## Domande aperte
- Quali metadati specifici e format grafico devono essere adottati per il PDF dell'attestato finale dei tirocini (`US-07`, es. logo S.T.E.P., monte ore PCTO/CFU, firma digitale o codice QR di verifica)?
- In caso di eliminazione account da parte di uno studente (`US-05`), qual è la politica di conservazione o anonimizzazione per le candidature pregresse collegate ad aziende e scuole nel rispetto del vincolo dei 5 anni (`RNF7`)?
- Il download massivo dell'intera modulistica scolastica in formato `.zip` tramite libreria `jszip` deve essere integrato con la ricerca e candidatura (`US-10`) o abilitato direttamente anche dall'area riservata dello studente?
