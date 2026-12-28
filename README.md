# S.T.E.P. — Sistema Tirocini ed Esperienze Professionali

[![Node.js CI](https://github.com/nicolochiarani/S.T.E.P./actions/workflows/node.js.yml/badge.svg)](https://github.com/nicolochiarani/S.T.E.P./actions/workflows/node.js.yml)
[![Backend Status](https://img.shields.io/badge/Backend-Express%205-green.svg)](https://s-t-e-p.onrender.com)
[![Frontend Status](https://img.shields.io/badge/Frontend-Vue%203%20%2B%20Vite-blue.svg)](https://s-t-e-p-front-end.onrender.com)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas-brightgreen.svg)](https://mongodb.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Un ponte digitale tra accademia e settore aziendale che seleziona opportunità di tirocinio qualificate e coerenti con il percorso formativo degli studenti, digitalizzando l'intero iter burocratico, di candidatura e di certificazione.

---

## Indice
1. [Introduzione e Obiettivi del Progetto](#1-introduzione-e-obiettivi-del-progetto)
2. [Modello di Dominio](#2-modello-di-dominio)
3. [Architettura e Scelte Sistemistiche](#3-architettura-e-scelte-sistemistiche)
4. [Requisiti e User Stories (Backlog)](#4-requisiti-e-user-stories-backlog)
5. [Diario delle Iterazioni (Sprint Log)](#5-diario-delle-iterazioni-sprint-log)
6. [Testing e Qualità del Software](#6-testing-e-qualità-del-software)
7. [Guida all'Installazione e Configurazione](#7-guida-allinstallazione-e-configurazione)
8. [Contributi e Ruoli del Team](#8-contributi-e-ruoli-del-team)

---

## 1. Introduzione e Obiettivi del Progetto

Il progetto **S.T.E.P.** (Sistema Tirocini ed Esperienze Professionali) nasce per rispondere alle criticità nel contatto tra mondo scolastico/universitario e tessuto aziendale. La piattaforma gestisce tre macro-tipologie di utenti con ruoli e permessi dedicati (RBAC):
- **Studente**: ricerca tirocini, gestisce i preferiti, invia candidature rapide con allegati (CV, lettera di motivazione), scarica la modulistica scolastica (singolarmente o in archivio `.zip`), monitora lo stato delle pratiche e scarica l'attestato ufficiale cumulativo delle esperienze.
- **Azienda / Ente**: pubblica e gestisce offerte di tirocinio profilate per target (`high_school`, `university`, `both`), esamina le candidature ricevute, pre-accetta i candidati e compila le valutazioni e i feedback obbligatori di fine percorso.
- **Scuola / Ateneo**: valida la propria Partita IVA, registra e gestisce il dominio email istituzionale per abilitare la registrazione degli studenti, carica e aggiorna la modulistica burocratica e approva formalmente l'attivazione dei tirocini.

Gli obiettivi principali comprendono la tracciabilità quinquennale dei cambi di stato (`RNF7`), la sicurezza dei dati e delle comunicazioni (`RNF10`, GDPR), la responsività multi-device (`RNF2`) e il supporto bilingue Italiano/Inglese (`RNF3`).

---

## 2. Modello di Dominio

Il dominio applicativo modella il ciclo di vita dei tirocini formativi e professionali, legando gli studenti ai rispettivi istituti scolastici, le aziende alle offerte pubblicate, e le candidature agli stati approvativi e valutativi.

### Diagramma Entità-Relazione (Panoramica)
```mermaid
erDiagram
    SCHOOL ||--o{ STUDENT : "raggruppa / convalida dominio"
    SCHOOL ||--o{ SCHOOL_DOCUMENT : "carica e gestisce"
    COMPANY ||--o{ INTERNSHIP : "pubblica"
    STUDENT ||--o{ APPLICATION : "invia"
    INTERNSHIP ||--o{ APPLICATION : "riceve"
    STUDENT }o--o{ INTERNSHIP : "salva nei preferiti"
```

### Diagramma delle Classi (Panoramica)
```mermaid
classDiagram
    class Student {
        +String email (unique)
        +String name
        +String surname
        +Date birthDate
        +String degreeCourse
        +String targetLevel
        +ObjectId schoolId (Ref: School)
        +ObjectId[] favoriteInternships (Ref: Internship)
        +String role ("student")
        +String profilePicture
        +String description
        +Timestamps createdAt/updatedAt
    }
    class Company {
        +String vatNumber (unique)
        +String name
        +String email (unique)
        +String passwordHash
        +String role ("company")
        +String profilePicture
        +String description
        +String location
        +Timestamps createdAt/updatedAt
    }
    class School {
        +String vatNumber (unique)
        +String name
        +String schoolType ("superiore" | "università")
        +String domain (unique)
        +String email (unique)
        +String passwordHash
        +String role ("school")
        +String profilePicture
        +String description
        +Timestamps createdAt/updatedAt
    }
    class Internship {
        +ObjectId companyId (Ref: Company)
        +String title
        +String description
        +String activities
        +String requirements
        +Date startDate
        +Date endDate
        +Number availableSpots
        +String target ("high_school" | "university" | "both")
        +String workMode ("onsite" | "remote" | "hybrid")
        +String sector
        +String location
        +Number totalSpots
        +String[] keywords
        +Object coverImage (FileSchema)
        +Object[] attachments (FileSchema max 3)
        +String status ("active" | "archived")
        +Date archivedAt
        +Timestamps createdAt/updatedAt
    }
    class Application {
        +ObjectId studentId (Ref: Student)
        +ObjectId internshipId (Ref: Internship)
        +ObjectId schoolId (Ref: School)
        +Object cv (FileSchema)
        +Object coverLetter (FileSchema)
        +Object[] extraAttachments (FileSchema)
        +String status ("pending" | "accepted" | "awaiting_school" | "active" | "rejected" | "cancelled" | "completed")
        +String rejectionReason
        +Object[] statusHistory
        +Object evaluation (punctuality, reliability, technicalSkills, autonomy, teamwork, communication)
        +String feedback
        +Boolean certificateUnlocked
        +Date completedAt
        +Timestamps createdAt/updatedAt
    }
    class SchoolDocument {
        +ObjectId schoolId (Ref: School)
        +String title
        +String description
        +String fileName
        +String mimeType
        +Number fileSize
        +Buffer fileData
        +Boolean active
        +Timestamps createdAt/updatedAt
    }

    Student --> School : schoolId
    Internship --> Company : companyId
    Application --> Student : studentId
    Application --> Internship : internshipId
    Application --> School : schoolId
    SchoolDocument --> School : schoolId
```

---

## 3. Architettura e Scelte Sistemistiche

L'architettura del sistema adotta un modello **Client-Server disaccoppiato** basato su API RESTful e Single Page Application (SPA).

- **Backend (Node.js & Express 5)**:
  - Scritto in ES Modules (`import`/`export`).
  - Connessione a MongoDB Atlas tramite ODM Mongoose (con indici ottimizzati per query sub-2 secondi, RNF4).
  - Autenticazione basata su JWT (`jsonwebtoken`) e hashing sicuro delle password con `node:crypto` (`scrypt`/`pbkdf2` o hash dedicati).
  - Gestione file binari in memoria tramite `multer` (immagini, CV, lettere, modulistica) salvati direttamente in buffer nei documenti Mongoose.
  - Servizi di utilità integrati: generazione PDF in-memory con `pdfkit` (attestati), generazione archivi compresso `.zip` con `jszip`, e invio notifiche email con `nodemailer`.
  - Documentazione delle API conforme a OpenAPI 3.0 (`docs/openapi3.yaml`).

- **Frontend (Vue 3 & Vite)**:
  - Sviluppato con Vue 3 Composition App e Vue Router.
  - Interfaccia grafica responsive basata su Tailwind CSS e DaisyUI.
  - Internazionalizzazione nativa bilingue (Italiano ed Inglese, RNF3).
  - Gestione reattiva dello stato utente e persistenza in `localStorage`.

- **Sicurezza e Conformità**:
  - Controllo degli accessi basato sui ruoli (`authenticateToken` e `requireRole`).
  - Isolamento multi-tenant per la modulistica scolastica e le richieste di tirocinio.
  - Conservazione dei log di stato per la tracciabilità quinquennale (`RNF7`).

---

## 4. Requisiti e User Stories (Backlog)

Il progetto è guidato da una specifica rigorosa dei requisiti (disponibile in `docs/requirements.md` e `docs/backlog.md`).

### Riepilogo Requisiti e Use Case
- **Requisiti Funzionali**: RF-01 (Registrazione studenti), RF-02 (Accesso e Login), RF-03 (Registrazione aziende), RF-04 (Registrazione scuole), RF-05 (Gestione account e GDPR), RF-06 (Profilo studente), RF-07 (Ricerca avanzata e IA), RF-08 (Preferiti e candidatura rapida), RF-09 (Download modulistica), RF-10 (Pubblicazione offerte), RF-11 (Gestione candidature), RF-12 (Valutazione obbligatoria), RF-13 (Gestione modulistica scuola), RF-14 (Conferma e attivazione tirocinio).
- **Requisiti Non Funzionali**: RNF1 (Usabilità), RNF2 (Compatibilità), RNF3 (Lingua IT/EN), RNF4 (Performance <2s), RNF5 (Affidabilità), RNF6 (Backup), RNF7 (Tracciabilità 5 anni), RNF8 (Server UE), RNF9 (Privacy GDPR), RNF10 (Sicurezza HTTPS/JWT/Hash).
- **Use Case**: UC-01 .. UC-13.

### Backlog delle User Stories
| ID | User Story / Titolo | UC | Story Points | Valore | Stato |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **US-01** | Registrazione e verifica utente (studente) tramite e-mail istituzionale | UC-01 | 5 | 4 | Completata |
| **US-02** | Login di un utente qualsiasi sulla piattaforma | UC-02 | 3 | 3 | Completata |
| **US-03** | Registrazione e verifica di un utente azienda/ente nel sistema | UC-03 | 3 | 4 | Completata |
| **US-04** | Registrazione e verifica di un utente scuola nel sistema | UC-03 | 4 | 4 | Completata |
| **US-05** | Area personale di un utente e gestione del profilo (modifica / eliminazione) | UC-04 | 4 | 4 | Completata |
| **US-06** | Area personale di un utente studente | UC-05 | 3 | 4 | Completata |
| **US-07** | Download attestati di tirocinio | UC-05 | 3 | 3 | Completata |
| **US-08** | Ricerca avanzata, per Keyword e Intelligente (IA) dei tirocini | UC-06 | 5 | 5 | Completata |
| **US-09** | Aggiunta di tirocini ai preferiti e monitoraggio dell'interesse. | UC-07 | 3 | 5 | Completata |
| **US-10** | Download della modulistica burocratica scolastica | UC-08 | 2 | 4 | Completata |
| **US-11** | Creazione e pubblicazione delle offerte di tirocinio | UC-09 | 4 | 5 | Completata |
| **US-12** | Modifica e archiviazione dei tirocini | UC-09 | 3 | 4 | Completata |
| **US-13** | Gestione e approvazione digitale delle candidature | UC-10 | 3 | 5 | Completata |
| **US-14** | Valutazione finale obbligatoria e rilascio feedback | UC-11 | 3 | 4 | Completata |
| **US-15** | Gestione e caricamento modulistica scolastica | UC-12 | 3 | 4 | Completata |
| **US-16** | Conferma e attivazione ufficiale del tirocinio (Scuola) | UC-13 | 3 | 5 | Completata |
| **US-17** | Candidatura rapida e trasparenze sulla concorrenza | UC-07 | 4 | 5 | Completata |

---

## 5. Diario delle Iterazioni (Sprint Log)

Lo sviluppo è stato organizzato in iterazioni incrementali focalizzate sulle User Stories.

### Diagrammi di Flusso (Sequence Diagrams)

#### 1. Flusso di Autenticazione e Login
```mermaid
sequenceDiagram
    autonumber
    actor User as Utente (Studente/Azienda/Scuola)
    participant FE as Frontend (Vue 3)
    participant BE as Backend (Express 5)
    participant DB as MongoDB

    User->>FE: Inserisce credenziali / Google SSO
    FE->>BE: POST /api/v1/auth/login (o /google-login)
    BE->>DB: Verifica credenziali / Token Google & Dominio
    DB-->>BE: Restituisce dati utente
    BE-->>FE: Restituisce Token JWT & dati utente
    FE->>FE: Salva sessione in localStorage & stato reattivo
    FE-->>User: Redirect alla Home specifica per ruolo
```

#### 2. Flusso di Candidatura, Approvazione e Rilascio Attestato
```mermaid
sequenceDiagram
    autonumber
    actor Student as Studente
    actor Company as Azienda
    actor School as Scuola
    participant FE as Frontend
    participant BE as Backend (Express 5)
    participant DB as MongoDB

    Student->>FE: Invia candidatura rapida con CV e lettera
    FE->>BE: POST /api/v1/internships/{id}/apply (Multer)
    BE->>DB: Crea Application (status: pending)
    BE-->>FE: Conferma candidatura (201)
    
    Company->>BE: GET /api/v1/internships/{id}/applications
    BE-->>Company: Elenco candidature
    Company->>BE: PATCH /api/v1/applications/{id}/pre-accept
    BE->>DB: Aggiorna stato (awaiting_school), decrementa posti
    BE-->>Company: Conferma pre-accettazione (200) + Notifica email
    
    School->>BE: PATCH /api/v1/school-internship-requests/{id}/approve
    BE->>DB: Attiva tirocinio (status: active)
    BE-->>School: Conferma attivazione (200)
    
    Note over Student,Company: A fine tirocinio l'azienda compila la valutazione (US-14).
    Student->>BE: GET /api/v1/students/me/certificate
    BE->>DB: Recupera storico completato
    BE->>BE: Genera PDF attestato in-memory (PdfKit)
    BE-->>Student: Restituisce PDF attestato (200)
```

### Git Graph (Ramo Principale e Sviluppo Feature)
```mermaid
gitGraph
    commit id: "init" tag: "v1.0"
    branch us-01-registrazione
    checkout us-01-registrazione
    commit id: "feat(us-01): student google auth"
    checkout main
    merge us-01-registrazione
    branch us-02-login
    checkout us-02-login
    commit id: "feat(us-02): login and jwt"
    checkout main
    merge us-02-login
    branch us-03-reg-azienda
    checkout us-03-reg-azienda
    commit id: "feat(us-03): company vat reg"
    checkout main
    merge us-03-reg-azienda
    branch us-10-modulistica
    checkout us-10-modulistica
    commit id: "feat(us-10): school docs zip"
    checkout main
    merge us-10-modulistica
    branch us-17-candidatura-rapida
    checkout us-17-candidatura-rapida
    commit id: "feat(us-17): quick application"
    checkout main
    merge us-17-candidatura-rapida
    branch fix-render-deploy
    checkout fix-render-deploy
    commit id: "fix: update render api endpoints"
    commit id: "fix: frontend backend url routing"
    checkout main
    merge fix-render-deploy tag: "v1.0.0-deploy"
```

### Nota Finale sul Deploy e Gestione dei Fix
Nella fase finale del progetto, il team ha completato il deploy ufficiale dell'architettura su **Render** (collegando frontend e backend ai servizi cloud dedicati). Per garantire la massima rapidità e coerenza nella risoluzione dei piccoli problemi di routing e configurazione degli URL delle API riscontrati durante il collaudo live, il team ha concordato di **autorizzare il team manager a effettuare alcuni commit diretti sul branch principale (`main`)** senza aprire nuovi branch dedicati per ciascun fix minore.

---

## 6. Testing e Qualità del Software

Il progetto adotta un approccio rigoroso al testing automatizzato tramite **Jest** e **Supertest**, integrato con `mongodb-memory-server` per eseguire test di integrazione end-to-end isolati su database in-memory.

- **Suite di Test Implementate**:
  - `test/autenticazione/`: Test su login, crypto, token JWT e reset password.
  - `test/registrazione-enti/`: Test su validazione Partita IVA, registrazione aziende e scuole.
  - `test/gestione-profilo/`: Test su area personale, preferiti, area studente e generazione attestati PDF.
  - `test/gestione-offerte/`: Test su pubblicazione, modifica e archiviazione offerte.
  - `test/candidatura-tirocini/`: Test su candidatura rapida e download modulistica (singola e `.zip`).
  - `test/iter-tirocini/`: Test su gestione candidature, pre-accettazione e chiusura/valutazione tirocini.
- **CI/CD**:
  - Workflow GitHub Actions configurato in `.github/workflows/node.js.yml` per l'esecuzione automatica di tutti i test backend ad ogni push e pull request su `main`.

---

## 7. Guida all'Installazione e Configurazione

### Link Live del Deploy su Render
- **Frontend Live**: [https://s-t-e-p-front-end.onrender.com](https://s-t-e-p-front-end.onrender.com)
- **Backend API Live**: [https://s-t-e-p.onrender.com](https://s-t-e-p.onrender.com)

### Configurazione in Locale

1. **Clonare il repository**:
   ```bash
   git clone https://github.com/nicolochiarani/S.T.E.P..git
   cd S.T.E.P.
   ```

2. **Configurare le variabili d'ambiente**:
   Copiare il file `.env.example` in `.env` e impostare i parametri di connessione:
   ```bash
   cp .env.example .env
   ```
   Esempio di `.env`:
   ```env
   DB_URL=mongodb+srv://<username>:<password>@cluster0.casrmzo.mongodb.net/step_db?retryWrites=true&w=majority&appName=Cluster0
   PORT=3000
   JWT_SECRET=tuo_segreto_jwt
   GOOGLE_CLIENT_ID=tuo_google_client_id
   ```

3. **Installare le dipendenze del Backend**:
   ```bash
   npm install
   ```

4. **Installare le dipendenze del Frontend**:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

5. **Avviare l'applicazione in modalità sviluppo**:
   - Backend:
     ```bash
     npm run dev
     ```
   - Frontend (in un altro terminale):
     ```bash
     cd frontend
     npm run dev
     ```

6. **Eseguire la suite di test**:
   ```bash
   npm test
   ```

---

## 8. Contributi e Ruoli del Team

### Membri del Team e Ruoli
- **Group Leader/Reviewer/Programmer/Developer**: Nicolò Chiarani
- **Reviewer/Programmer/Developer**: Leonardo Peron
- **Reviewer/Programmer/Developer**: Robert Zahariea

### Strumenti e Prompt AI Utilizzati
Durante lo sviluppo e la stesura della documentazione tecnica, il team ha fatto ricorso ad assistenti IA per:
- Supporto alla scrittura e revisione dei test di integrazione Jest + Supertest.
- Ottimizzazione delle query Mongoose e degli indici di performance.
- Prompt specifici utilizzati: I Prompt seguivano tutti lo stesso scheletro implementativo, comprendevano i task per svolgere ogni user story compreso il front-end, sono disponibili sotto ognuna di esse di docs/Deriverable.

### Retrospettiva
Il progetto ha permesso di applicare con successo i principi dell'Ingegneria del Software nell'era dell'intelligenza artificiale, il progetto è stato svolto in modo che tutti i membri provassero ognuna delle attività che il corso prevedeva.