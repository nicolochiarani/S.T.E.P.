# Intent: Area personale utente, gestione profilo, area studente e attestati di tirocinio
Autore: studente.

## Problema
Gli utenti registrati nel sistema (Studente, Azienda/Ente, Scuola) necessitano di un'area personale per visualizzare, aggiornare o eliminare il proprio profilo in modo semplice e veloce, mantenendo l'integrità dei dati non modificabili. Inoltre, lo studente ha bisogno di una sezione personale dedicata per monitorare in un unico posto le offerte di tirocinio salvate nei preferiti, le candidature inviate, le esperienze passate e scaricare sia la modulistica della propria scuola sia un documento attestante lo storico dei tirocini svolti da presentare alle aziende in futuri colloqui.

## Risultato atteso
- Accesso all'area personale da parte dell'utente per visualizzare, modificare o eliminare il proprio profilo.
- Aggiornamento dei soli dati personali facoltativi dell'utente con salvataggio delle modifiche nel database in tempo reale (`AC-US05-01`).
- Segnalazione di un errore nel caso in cui l'utente tenti di modificare dati non modificabili (`AC-US05-02`).
- Eliminazione del proprio account su richiesta dell'utente con rimozione dei relativi dati dal database (`AC-US05-03`).
- Nella sezione personale dello studente: tracciamento e visualizzazione delle offerte di tirocinio messe tra i preferiti (`AC-US06-01`), visualizzazione delle candidature (`AC-US06-02`) e delle esperienze passate.
- Possibilità per lo studente di scaricare la modulistica della propria scuola (`AC-US06-03`).
- Possibilità per lo studente di scaricare un documento contenente lo storico di tutti i tirocini svolti come attestato certificativo (`AC-US07-01`).
- Blocco del download dello storico dei tirocini nel caso in cui lo studente non abbia svolto alcun tirocinio (`AC-US07-02`).

## Attori
Utente registrato (Studente, Azienda/Ente, Scuola), Studente, Scuola (indirettamente per la modulistica), sistema.

## Riferimenti
RF05, RF06, UC-04, UC-05, US-05, US-06, US-07.

## Vincoli
- È consentito aggiornare esclusivamente i dati personali facoltativi; qualsiasi tentativo di alterare dati non modificabili deve generare un errore.
- L'eliminazione dell'account deve comportare la rimozione dei dati dell'utente dal database.
- Il download del documento storico/attestato dei tirocini è consentito solo se lo studente ha svolto almeno un tirocinio; in caso contrario non deve essere permesso.
- Nessun vincolo o dettaglio architetturale aggiuntivo non esplicitamente presente nei testi di riferimento o nei requisiti.

## Domande aperte
- Quali sono esattamente i campi facoltativi modificabili e quali quelli non modificabili per ciascuna tipologia di utente (Studente, Azienda/Ente, Scuola)?
- Cosa comporta esattamente la rimozione dal database in fase di eliminazione account in presenza di entità collegate (es. eliminazione a cascata o anonimizzazione di candidature, preferiti, offerte o studenti associati a una scuola)?
- In che formato e con quali informazioni deve essere generato il documento dello storico dei tirocini svolti (`US-07`, es. PDF generato dinamicamente con dati studente, aziende, periodi e stato del tirocinio) e come viene mostrato l'avviso/blocco quando lo studente non ha tirocini svolti?
- Come sono strutturate e archiviate nel sistema la modulistica della scuola (`AC-US06-03`), le offerte preferite (`AC-US06-01`), le candidature (`AC-US06-02`) e le esperienze passate/tirocini svolti (`US-06`, `US-07`)?
- La sezione area personale dell'utente (`US-05`) e l'area personale dello studente (`US-06`, `US-07`) condividono la stessa vista/pagina o sono organizzate in schede/sezioni distinte?