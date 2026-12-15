# US-08 – Ricerca Avanzata, per Keyword e Intelligente (IA) dei Tirocini


## User story
Come studente autenticato, voglio poter cercare e filtrare le offerte di tirocinio combinando l'Intelligenza Artificiale (tramite i dati pubblici del mio profilo e descrizioni in linguaggio naturale), ricerche per parole chiave e un pannello di filtri avanzati, in modo da individuare rapidamente le opportunità più compatibili con il mio percorso formativo e le mie aspirazioni.




## Criteri di accettazione
- AC-US08-01: Given uno studente autenticato nella Home Page (`MU-Fig.11`) o nella schermata di ricerca (`MU-Fig.12`) senza keyword o filtri attivi, When carica l'elenco delle offerte, Then il sistema attiva il motore di Intelligenza Artificiale analizzando i dati pubblici del profilo dello studente (inclusi percorso di studi, livello target e descrizione personale) ed eventuali preferenze in linguaggio naturale, restituendo e ordinando i tirocini attivi per compatibilità nella sezione `"Consigliati dall'IA"` (senza mostrare percentuali numeriche sulle card).
- AC-US08-02: Given uno studente che inserisce una o più parole chiave o frasi nella barra di ricerca (`q`), When avvia la ricerca, Then il sistema individua corrispondenze dirette e parziali nei titoli, settori, descrizioni, attività, requisiti e keyword delle offerte attive, ordinando i risultati prima per rilevanza rispetto alle parole chiave/filtri e, a parità di punteggio, per affinità calcolata dal motore IA.
- AC-US08-03: Given uno studente nella schermata di ricerca (`MU-Fig.12`), When imposta uno o più parametri dal pannello filtri (`targetLevel`, `sector`, `workMode`, `location`, `startDate`/`endDate`, `onlyAvailable`), Then il sistema affina i risultati combinando in AND tutti i filtri selezionati insieme all'eventuale ricerca per keyword e all'ordinamento IA.
- AC-US08-04: Given un elenco di tirocini restituito dalla ricerca o dai consigli IA, When viene renderizzato a schermo (`MU-Fig.11` e `MU-Fig.12`), Then ogni scheda evidenzia le informazioni principali dell'offerta (titolo, azienda/ente ospitante, luogo, settore, modalità di lavoro, periodo, posti disponibili e keyword) e consente di aprire la scheda di dettaglio (`MU-Fig.13`).
- AC-US08-05: Given un utente non autenticato oppure con ruolo diverso da `Student`, When invoca gli endpoint di ricerca tirocini riservati agli studenti, Then il sistema blocca l'operazione rispondendo rispettivamente `401` o `403`.




## Architettura (impatto sul diagramma dei componenti)
- Estensione del modulo di gestione tirocini (`src/routes/internshipRoutes.js`, `src/controllers/internshipController.js`) protetto dal middleware `auth` (`Student`) con l'aggiunta dell'endpoint di ricerca intelligente e filtrata (`GET /api/v1/internships/search`).
- Introduzione del servizio dedicato `AISearchService` (`src/utils/aiMatcher.js`) che calcola il ranking di compatibilità tra il profilo pubblico dello studente (`Students`: `degreeCourse`, `targetLevel`, `description`) più l'eventuale prompt in linguaggio naturale e le offerte di tirocinio attive (`Internships`), integrando opzionalmente una chiamata HTTP a un provider LLM gratuito (es. Google Gemini API se `GEMINI_API_KEY` è configurata) con fallback deterministico locale basato su analisi lessicale/semantica (tokenizzazione, peso campi e similarità) così da garantire funzionamento gratuito, deterministico e offline in ogni ambiente.
- Il frontend implementa la Home Page Studente (`MU-Fig.11`) e la schermata di Ricerca Avanzata e IA (`MU-Fig.12`), collegate alla scheda di dettaglio dell'offerta (`MU-Fig.13`).




## Classi (impatto sul diagramma delle classi)
- Internship: companyId, title, description, activities, requirements, targetLevel, sector, workMode, location, startDate, endDate, totalSpots, availableSpots, keywords, status (modello definito in US-11/US-12, interrogato sulle sole offerte con `status: "active"`).
- Student: email, name, surname, schoolId, targetLevel, degreeCourse, description (modello definito in US-01/US-05, letto per estrarre i dati pubblici e la descrizione del profilo dello studente autenticato).
- Company: companyName, location (modello definito in US-03, popolato per mostrare il nome dell'azienda/ente ospitante nei risultati).
- InternshipRouter / InternshipController: searchInternships(req, res).
- AISearchService (`src/utils/aiMatcher.js`): rankInternshipsForStudent(student, internships, naturalQuery, hasExplicitSearch).




## API endpoint
- GET /api/v1/internships/search: `200` con la lista dei tirocini attivi (`status: "active"`) filtrati e ordinati (restituendo il flag booleano `isAiRecommended` e l'array di offerte con `id`, `title`, `companyName`, `description`, `targetLevel`, `sector`, `workMode`, `location`, `startDate`, `endDate`, `availableSpots`, `totalSpots`, `keywords`), accettando i query parameter opzionali `q` (keyword o testo in linguaggio naturale), `targetLevel`, `sector`, `workMode`, `location`, `startDate`, `endDate` e `onlyAvailable`; `400` parametri di filtro non validi (es. date malformate); `401` token JWT mancante o non valido; `403` ruolo diverso da `Student`.




## Schema DB
- Non vengono create nuove collezioni: la funzionalità interroga in sola lettura le collezioni persistite su MongoDB in regione UE (`RNF8`) `Internships` (filtrando esclusivamente i documenti con `status: "active"`), `Students` (recupero di `degreeCourse`, `targetLevel` e `description` del profilo pubblico dello studente autenticato nel rispetto di `RNF9`) e `Companies` (recupero della denominazione aziendale).
- Differenza rispetto alle classi: `InternshipRouter`, `InternshipController` e `AISearchService` non sono persistiti.
