# Intent – Epica: Ricerca Tirocini (`ricerca-tirocini`)

## Obiettivo
Fornire allo studente un sistema completo, rapido e personalizzato per scoprire, filtrare e monitorare le offerte di tirocinio disponibili sulla piattaforma S.T.E.P. L'epica combina ricerca tradizionale (per parole chiave e filtri strutturati), raccomandazione intelligente basata su Intelligenza Artificiale (incrociando profilo dello studente e descrizioni in linguaggio naturale) e gestione dei preferiti con contatore di interesse e notifiche automatiche sugli aggiornamenti delle offerte salvate.

## Ambito e Requisiti Collegati
- **Requisiti Funzionali:** `RF-07` (Ricerca avanzata, per keyword e intelligente dei tirocini), `RF-08` (Aggiunta ai preferiti e monitoraggio dell'interesse).
- **Casi d'Uso:** `UC-06` (Ricerca tirocini), `UC-07` (Gestione tirocini preferiti).
- **Requisiti Non Funzionali:** `RNF7` (Tracciabilità dei dati e notifiche), `RNF8` (Persistenza su database MongoDB in regione UE), `RNF9` (Tutela della riservatezza e visibilità controllata dei dati).
- **Attore principale:** Studente autenticato (`student`).

## User Story Incluse

### 1. US-08 – Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini
- **Riferimenti:** `RF-07`, `UC-06` | **Story Points:** `5` | **Valore:** `5`
- **Cartella di specifica:** `specs/ricerca-tirocini/us-08-ricerca-tirocini/`
- **Sintesi:** Permette allo studente di individuare le offerte di tirocinio attive combinando:
  - un motore di **Intelligenza Artificiale** che analizza i dati del profilo dello studente e le preferenze/descrizioni inserite in linguaggio naturale, ordinando i tirocini per grado di compatibilità;
  - una **ricerca per parole chiave** su titoli, descrizioni e keyword delle offerte;
  - un **pannello di filtri avanzati** combinabili tra loro (es. area/settore, livello di studi target, luogo/modalità, periodo/durata, posti disponibili);
  - una vista dei risultati che evidenzia le informazioni principali di ciascuna offerta e consente l'accesso alla scheda di dettaglio.

### 2. US-09 – Aggiunta di tirocini ai preferiti e monitoraggio dell'interesse
- **Riferimenti:** `RF-08`, `UC-07` | **Story Points:** `3` | **Valore:** `5`
- **Cartella di specifica:** `specs/ricerca-tirocini/us-09-preferiti-monitoraggio/`
- **Sintesi:** Permette allo studente di salvare o rimuovere le offerte di tirocinio dalla propria lista dei preferiti direttamente dalla scheda/elenco dell'offerta:
  - aggiorna in tempo reale il **contatore degli utenti interessati** visibile sull'annuncio (`favoritesCount`);
  - abilita automaticamente le **notifiche sugli aggiornamenti di stato** del tirocinio salvato (modifiche ai dettagli, esaurimento posti, scadenze o chiusura/archiviazione dell'offerta).

## Dipendenze Architetturali
- **Modelli dati esistenti:** `Student` (`src/models/student.js`, definito in US-01/US-05 per profilo, percorso di studi, livello e preferenze), `Internship` (`src/models/internship.js`, definito in US-11/US-12 con stato `active`, `keywords`, `targetLevel`, `availableSpots`, `startDate`, `endDate`), `Company` (`src/models/company.js`, US-03) e `MailerUtils` (`src/utils/mailer.js`, già esteso in US-12 per notificare gli studenti interessati alle modifiche/chiusure delle offerte).
- **Integrazione con US-12:** La gestione dei preferiti in US-09 alimenta direttamente l'elenco degli studenti interessati a un'offerta (`interestedStudents` / `favorites`), permettendo a US-12 di inviare le notifiche automatiche in caso di modifica o archiviazione dell'annuncio.