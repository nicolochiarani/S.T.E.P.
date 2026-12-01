# AGENTS.md — Contesto OpenCode S.T.E.P.

## 1. Stack
- **Backend**: Node.js + Express 5 (ES Modules `import`/`export`, mai `require`)
- **Database & ODM**: MongoDB + Mongoose
- **Frontend**: Vue 3 + Vite
- **Test**: Jest + Supertest

## 2. Convenzioni
- **Commit**: Conventional Commits (`feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`).
- **Tracciabilità**: Cita sempre gli ID (`RF-xx`, `RNFx`, `UC-xx`, `US-xx`, `AC-USxx-xx`) in spec, piani, codice, commit e nomi dei test.

## 3. Vincoli
- Non aggiungere dipendenze npm senza indicarlo esplicitamente.
- Non risolvere silenziosamente ambiguità di dominio: segnalarle.
- RF, RNF, UC e backlog sono in `docs/requirements.md` — non inventarne di nuovi e non inventare dettagli architetturali.
- Non eseguire mai nessuna operazione git

## 4. Dove trovare le cose
- Requisiti, Use Case e backlog: docs/requirements.md
- Intent per epic: intent/<epic>/intent.md
- Spec e piano per User Story: intent/<epic>/<us-id>-<nome>/
- Architettura (quando disponibile): docs/architecture.md
- API reference (quando disponibile): oas3.yaml

## 5. Obblighi
- Se durante lo sviluppo hai un dubbio su come procedere fermati sempre, esegui una richiesta di chiarimento e solo dpo una nostra risposta procedi