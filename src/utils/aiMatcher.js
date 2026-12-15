// Servizio di ranking intelligente e testuale per l'incrocio tra profilo studente ed offerte di tirocinio.
export class AISearchService {
  /**
   * Calcola il punteggio di affinità locale deterministico tra studente, offerta ed eventuale query.
   */
  static _calculateLocalScore(student, internship, naturalQuery = "") {
    let score = 0;

    // Funzione di normalizzazione e tokenizzazione delle stringhe
    const normalize = (text) => {
      if (!text) return [];
      return text
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, " ")
        .split(/\s+/)
        .filter(t => t.length > 2); // escludi congiunzioni o preposizioni corte
    };

    const studentTokens = [
      ...normalize(student.degreeCourse),
      ...normalize(student.description)
    ];

    const queryTokens = normalize(naturalQuery);

    const titleTokens = normalize(internship.title);
    const sectorTokens = normalize(internship.sector);
    const descriptionTokens = normalize(internship.description);
    const activitiesTokens = normalize(internship.activities);
    const requirementsTokens = normalize(internship.requirements);
    const keywordTokens = (internship.keywords || []).map(k => k.toLowerCase());

    // Match tra profilo dello studente (percorso di studi e bio pubblica) e campi dell'offerta
    studentTokens.forEach(token => {
      if (titleTokens.includes(token)) score += 10;
      if (sectorTokens.includes(token)) score += 8;
      if (keywordTokens.includes(token)) score += 8;
      if (descriptionTokens.includes(token)) score += 4;
      if (activitiesTokens.includes(token)) score += 3;
      if (requirementsTokens.includes(token)) score += 3;
    });

    // Match tra query in linguaggio naturale e campi dell'offerta
    queryTokens.forEach(token => {
      if (titleTokens.includes(token)) score += 15;
      if (sectorTokens.includes(token)) score += 12;
      if (keywordTokens.includes(token)) score += 12;
      if (descriptionTokens.includes(token)) score += 6;
      if (activitiesTokens.includes(token)) score += 5;
      if (requirementsTokens.includes(token)) score += 5;
    });

    // Bonus/Penalizzazione compatibilità di target formativo (targetLevel studente vs target offerta)
    const sLevel = student.targetLevel; // diploma, triennale, magistrale, ciclo_unico, altro
    const iTarget = internship.target; // high_school, university, both

    if (sLevel === "diploma") {
      if (iTarget === "high_school" || iTarget === "both") score += 15;
    } else if (["triennale", "magistrale", "ciclo_unico"].includes(sLevel)) {
      if (iTarget === "university" || iTarget === "both") score += 15;
    } else {
      score += 5;
    }

    return score;
  }

  /**
   * Calcola solo la pertinenza testuale locale (text score) per l'ordinamento primario in caso di ricerca esplicita q.
   */
  static _calculateTextPertinence(internship, naturalQuery = "") {
    if (!naturalQuery) return 0;
    
    const normalize = (text) => {
      if (!text) return [];
      return text
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, " ")
        .split(/\s+/)
        .filter(t => t.length > 2);
    };

    const queryTokens = normalize(naturalQuery);
    const titleTokens = normalize(internship.title);
    const sectorTokens = normalize(internship.sector);
    const keywordTokens = (internship.keywords || []).map(k => k.toLowerCase());
    const descriptionTokens = normalize(internship.description);
    const activitiesTokens = normalize(internship.activities);
    const requirementsTokens = normalize(internship.requirements);

    let score = 0;
    queryTokens.forEach(token => {
      if (titleTokens.includes(token)) score += 10;
      if (sectorTokens.includes(token)) score += 6;
      if (keywordTokens.includes(token)) score += 6;
      if (descriptionTokens.includes(token)) score += 3;
      if (activitiesTokens.includes(token)) score += 2;
      if (requirementsTokens.includes(token)) score += 2;
    });

    return score;
  }

  /**
   * Ranka e ordina le offerte per lo studente, integrando Google Gemini API con fallback locale deterministico.
   */
  static async rankInternshipsForStudent(student, internships, naturalQuery = "", hasExplicitSearch = false) {
    if (!internships || internships.length === 0) {
      return [];
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    let geminiScores = null;

    if (geminiKey) {
      try {
        // Prepara i dati sintetici dei tirocini per non superare limiti di token di Gemini
        const syntheticInternships = internships.map(i => ({
          id: i._id.toString(),
          title: i.title,
          sector: i.sector,
          description: i.description,
          activities: i.activities,
          requirements: i.requirements,
          keywords: i.keywords,
          target: i.target
        }));

        const prompt = `Sei un assistente IA esperto in orientamento di carriera e HR.
Il tuo compito è analizzare la compatibilità tra il profilo dello studente ed una serie di offerte di tirocinio.

Profilo dello studente:
- Corso di studi: "${student.degreeCourse}"
- Livello formativo target: "${student.targetLevel}"
- Biografia/Descrizione dello studente: "${student.description || "Nessuna biografia inserita."}"

Eventuale ricerca in linguaggio naturale espressa dallo studente (query di ricerca q): "${naturalQuery || "Nessuna query specificata"}"

Lista delle offerte di tirocinio disponibili:
${JSON.stringify(syntheticInternships, null, 2)}

Valuta l'affinità di ciascun tirocinio fornito con il profilo dello studente e con l'eventuale query di ricerca.
Assegna a ciascun tirocinio un punteggio numerico di affinità da 0 a 100 (dove 100 è massima compatibilità e 0 è nessuna compatibilità).

Rispondi ESCLUSIVAMENTE con un oggetto JSON valido, senza blocchi di codice markdown (nessun \`\`\`json), senza testo esplicativo o spiegazioni prima o dopo. L'oggetto JSON deve avere la struttura:
{
  "ID_DEL_TIROCINIO_1": PUNTEGGIO_NUMERICO_1,
  "ID_DEL_TIROCINIO_2": PUNTEGGIO_NUMERICO_2
}`;

        // Chiamata API con Timeout rigido di 1.5 secondi per rispettare RNF4 (< 2s)
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            }),
            signal: controller.signal
          }
        );

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (responseText) {
            // Pulisce l'eventuale blocco markdown se Gemini ha ignorato la direttiva di non includerlo
            const cleanedText = responseText
              .replace(/```json/g, "")
              .replace(/```/g, "")
              .trim();
            geminiScores = JSON.parse(cleanedText);
          }
        }
      } catch (error) {
        // Fallback automatico in caso di errore, timeout o rate limiting
        console.warn("Chiamata a Google Gemini API fallita o andata in timeout. Attivazione fallback locale.", error.message);
      }
    }

    // Calcoliamo i punteggi e ordiniamo l'elenco
    const rankedInternships = internships.map(internship => {
      const idStr = internship._id.toString();
      
      // Assegna il punteggio IA (da Gemini se presente, altrimenti locale)
      let aiScore = 0;
      if (geminiScores && typeof geminiScores[idStr] === "number") {
        aiScore = geminiScores[idStr];
      } else {
        aiScore = this._calculateLocalScore(student, internship, naturalQuery);
      }

      // Calcola la pertinenza testuale q
      const textScore = this._calculateTextPertinence(internship, naturalQuery);

      // Ritorniamo l'oggetto arricchito con i punteggi
      // Usiamo Object.create o creiamo un nuovo oggetto copiando le proprietà necessarie per non sporcare Mongoose
      const mapped = internship.toObject ? internship.toObject() : { ...internship };
      
      return {
        ...mapped,
        aiScore,
        textScore
      };
    });

    // Ordinamento in base al criterio richiesto
    rankedInternships.sort((a, b) => {
      if (hasExplicitSearch) {
        // Se c'è una ricerca esplicita (keyword q o filtri), ordina per pertinenza testuale
        if (b.textScore !== a.textScore) {
          return b.textScore - a.textScore;
        }
      }
      // Altrimenti (o a parità di pertinenza testuale), ordina per score d'affinità IA
      return b.aiScore - a.aiScore;
    });

    return rankedInternships;
  }
}
