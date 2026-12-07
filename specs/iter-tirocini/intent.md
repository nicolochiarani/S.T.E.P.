# Intent: Gestione digitale delle candidature, valutazione finale e chiusura dei tirocini
Autore: azienda/ente locale.

## Problema
I referenti aziendali e degli enti locali necessitano di un flusso interamente digitalizzato per consultare le candidature ricevute sulle proprie offerte, esaminare i profili e i documenti allegati dagli studenti ed effettuare la pre-accettazione o il rifiuto senza ricorrere a scambi cartacei o comunicazioni manuali verso scuole e candidati. Inoltre, al termine dei percorsi di tirocinio attivi, l'azienda deve essere vincolata a compilare una scheda di valutazione strutturata e un feedback formale prima di poter concludere l'esperienza e sbloccare l'attestato finale per lo studente.

## Risultato atteso
- Consultazione dell'elenco delle candidature ricevute per ciascuna offerta e accesso al dettaglio del profilo dello studente, con possibilità di visualizzare in formato PDF curriculum e lettera di motivazione e scaricare eventuali allegati aggiuntivi.
- Pre-accettazione di una candidatura da parte dell'azienda, con aggiornamento dello stato in "In attesa di approvazione scolastica", invio automatico di una notifica alla scuola e allo studente e possibilità per l'azienda di monitorare le pratiche in attesa di conferma scolastica.
- Rifiuto di una candidatura con aggiornamento dello stato in "Non selezionato" e invio automatico di una notifica allo studente.
- Visualizzazione dell'elenco dei tirocini attivi e apertura della pratica di conclusione dell'esperienza formativa.
- Compilazione obbligatoria di un feedback formale sintetico e di una scheda di valutazione con punteggio da 1 a 4 su tutte le categorie previste (puntualità, affidabilità, competenze tecniche, autonomia, lavoro in team e comunicazione), impedendo la chiusura del tirocinio in caso di campi incompleti.
- Registrazione della valutazione finale, invio della notifica allo studente e sblocco dell'attestato finale di chiusura tirocinio al completamento della pratica.

## Attori
Azienda o ente locale autenticato (referente aziendale), studente (candidato e tirocinante), scuola o università di appartenenza dello studente, sistema S.T.E.P.

## Riferimenti
RF-11, RF-12, UC-10, UC-11, US-13, US-14, RNF7, RNF9.

## Vincoli
- Solo i referenti aziendali e gli enti locali autenticati possono visualizzare e gestire le candidature e i tirocini attivi relativi alle proprie offerte.
- I dettagli del profilo di uno studente possono essere consultati dall'azienda esclusivamente a seguito dell'invio volontario di una candidatura da parte dello studente stesso.
- La pre-accettazione aziendale non attiva direttamente il tirocinio, ma lo pone in stato "In attesa di approvazione scolastica" trasmettendo la richiesta alla scuola di appartenenza per la conferma formale finale.
- La chiusura di un tirocinio attivo è strettamente vincolata al completamento integrale sia del feedback testuale obbligatorio sia di tutte le voci della scheda di valutazione (scala da 1 a 4).
- Ogni passaggio di stato della candidatura e del tirocinio deve essere tracciato con data, ora e autore e conservato per la rendicontazione di PCTO e CFU.

## Domande aperte
- Qual è il canale e il contenuto delle notifiche inviate allo studente e alla scuola in caso di pre-accettazione, rifiuto della candidatura e rilascio della valutazione finale (notifica email, notifica in-app o entrambe)?
- In caso di rifiuto di una candidatura da parte dell'azienda, è previsto un campo testuale facoltativo per inserire una motivazione da comunicare allo studente?
- Quali parametri esatti definiscono il passaggio di un tirocinio nello stato "Attivo" (es. approvazione formale della scuola in US-16) e quali dati vengono inclusi nell'attestato finale di chiusura tirocinio sbloccato allo studente?