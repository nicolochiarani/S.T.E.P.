# Intent: Creazione, modifica e archiviazione delle offerte di tirocinio
Autore: azienda/ente locale.

## Problema
Le aziende e gli enti locali verificati del territorio necessitano di un canale diretto e strutturato per pubblicare le proprie offerte di tirocinio curriculare, specificando il target formativo (scuole superiori, università o entrambi) e arricchendo gli annunci con descrizioni, keyword e allegati per farsi trovare facilmente dagli studenti idonei. Inoltre, gli enti ospitanti devono poter aggiornare in qualsiasi momento i dettagli delle offerte già pubblicate oppure archiviarle definitivamente quando non più disponibili, informando tempestivamente gli studenti interessati o candidati ed evitando nuove candidature.

## Risultato atteso
- Compilazione e pubblicazione immediata di un'offerta di tirocinio da parte di un'azienda o ente autenticato, inserendo tutti i campi obbligatori (titolo, attività, requisiti, data di inizio e fine, posti disponibili, target, modalità di lavoro, settore, descrizione) e, facoltativamente, keyword personalizzate, un'immagine e allegati.
- Blocco del salvataggio ed evidenziazione visiva dei campi mancanti o non validi qualora l'utente tenti di pubblicare o modificare un'offerta incompleta.
- Conferma visiva di avvenuta pubblicazione e immediata disponibilità dell'offerta nei risultati di ricerca per gli studenti.
- Possibilità per l'azienda di modificare qualsiasi campo di un'offerta attiva già pubblicata, aggiornando i dati in tempo reale.
- Possibilità per l'azienda di archiviare in modo definitivo un'offerta non più disponibile, rimuovendola dalle ricerche, annullando le eventuali candidature collegate e rendendola consultabile in una sezione dedicata alle offerte archiviate.
- Invio automatico di una notifica email agli studenti candidati e a quelli che hanno salvato l'offerta tra i preferiti ogniqualvolta l'annuncio viene modificato o archiviato.

## Attori
Azienda o ente locale autenticato (e verificato), studente (candidato o interessato), sistema S.T.E.P.

## Riferimenti
RF-10, UC-09, US-11, US-12, RNF4, RNF7, RNF8.

## Vincoli
- Solo le aziende e gli enti locali autenticati e verificati possono creare, modificare e archiviare offerte di tirocinio, agendo esclusivamente sui propri annunci.
- Il periodo del tirocinio deve essere espresso tramite data di inizio e data di fine valide (`dataFine >= dataInizio`) e il target formativo può essere impostato su scuole superiori, università o entrambi.
- Non è prevista la gestione di bozze: ogni offerta valida viene pubblicata direttamente con stato attivo.
- I file caricati (massimo 1 immagine di copertina e 3 allegati per annuncio) devono essere salvati su MongoDB nel rispetto della localizzazione dei dati nell'Unione Europea.
- La modifica di un'offerta attiva non prevede campi bloccati, mentre un'offerta già archiviata non è più modificabile né riattivabile.
- L'archiviazione di un'offerta è definitiva, comporta l'annullamento automatico delle relative candidature e mantiene l'annuncio in archivio per 5 anni prima della sua eliminazione definitiva.
- Ogni modifica o archiviazione di un'offerta deve attivare l'invio di una notifica email agli studenti candidati e/o che l'hanno inserita tra i preferiti.

## Domande aperte
- Qual è il template e il contenuto testuale esatto delle email di notifica inviate agli studenti in caso di modifica rispetto al caso di archiviazione (e contestuale annullamento della candidatura)?
- Quali sono le dimensioni massime esatte (in MB) e i formati MIME accettati a livello di validazione per l'immagine di copertina e per ciascun allegato?
- In caso di modifica di un'offerta, in che modo l'interfaccia utente consente di rimuovere singoli allegati o l'immagine precedentemente caricati senza doverli ricaricare tutti da zero?