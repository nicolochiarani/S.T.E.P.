/**
 * Normalizza e tokenizza una stringa rimuovendo punteggiatura e stopword comuni italiane ed inglesi.
 * @param {string} text - Testo da analizzare.
 * @returns {string[]} Array di token puliti.
 */
export function tokenizeQuery(text) {
  if (!text || typeof text !== "string") return [];
  
  // Normalizzazione: lowercase e rimozione punteggiatura
  const normalized = text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
    
  const words = normalized.split(" ");
  
  // Lista robusta di stopword ITA/ENG
  const stopwords = new Set([
    // Italian
    "di", "a", "da", "in", "con", "su", "per", "tra", "fra", "il", "lo", "la", "i", "gli", "le", 
    "un", "uno", "una", "e", "o", "al", "allo", "alla", "ai", "agli", "alle", "del", "dello", 
    "della", "dei", "degli", "delle", "nel", "nello", "nella", "nei", "negli", "nelle", "sul", 
    "sullo", "sulla", "sui", "sugli", "sulle", "col", "coi", "che", "chi", "cui", "non", "mi", 
    "ti", "si", "ci", "vi", "ne", "ho", "hai", "ha", "abbiamo", "avete", "hanno", "sono", 
    "ero", "eri", "era", "eravamo", "eravate", "erano", "feci", "facesti", "fece", "facemmo", 
    "faceste", "fecero", "stare", "sto", "stai", "sta", "stiamo", "state", "stanno", "perche", 
    "come", "dove", "quando", "ma", "anche", "questo", "questa", "questi", "queste", "quello", 
    "quella", "quelli", "quelle",
    // English
    "the", "a", "an", "and", "or", "but", "if", "then", "else", "of", "at", "by", "for", "with", 
    "about", "against", "between", "into", "through", "during", "before", "after", "above", 
    "below", "to", "from", "up", "down", "in", "out", "on", "off", "over", "under", "again", 
    "further", "once", "here", "there", "why", "how", "all", "any", "both", "each", "few", 
    "more", "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", 
    "than", "too", "very", "can", "will", "just", "should", "now", "i", "me", "my", "myself", 
    "we", "our", "ours", "ourselves", "you", "your", "yours", "yourself", "yourselves", "he", 
    "him", "his", "himself", "she", "her", "hers", "herself", "it", "its", "itself", "they", 
    "them", "their", "theirs", "themselves", "what", "which", "who", "whom", "this", "that", 
    "these", "those", "am", "is", "are", "was", "were", "be", "been", "being", "have", "has", 
    "had", "having", "do", "does", "did", "doing"
  ]);
  
  return words.filter(word => word.length > 1 && !stopwords.has(word));
}

/**
 * Calcola i punteggi locali deterministici per le offerte di tirocinio.
 */
function calculateLocalScores(student, internships, naturalQuery, hasExplicitSearch) {
  const queryTokens = hasExplicitSearch ? tokenizeQuery(naturalQuery) : [];
  
  // Tokenizziamo le informazioni dello studente
  const studentText = `${student.degreeCourse || ""} ${student.description || ""}`;
  const studentTokens = tokenizeQuery(studentText);
  const studentTarget = student.targetLevel; // diploma, triennale, magistrale, ciclo_unico, altro
  
  return internships.map(internship => {
    let textSimilarityScore = 0;
    let iaAffinityScore = 0;
    
    // 1. Calcolo del match su targetLevel (essenziale per affinità IA)
    const isHighSchoolStudent = studentTarget === "diploma";
    const isUniversityStudent = ["triennale", "magistrale", "ciclo_unico"].includes(studentTarget);
    
    const internshipTarget = internship.target; // high_school, university, both
    
    if (isHighSchoolStudent && ["high_school", "both"].includes(internshipTarget)) {
      iaAffinityScore += 50;
    } else if (isUniversityStudent && ["university", "both"].includes(internshipTarget)) {
      iaAffinityScore += 50;
    }
    
    // 2. Calcolo dei token dell'internship per match
    const titleTokens = tokenizeQuery(internship.title);
    const sectorTokens = tokenizeQuery(internship.sector);
    const keywordsTokens = (internship.keywords || []).flatMap(k => tokenizeQuery(k));
    const descTokens = tokenizeQuery(internship.description);
    const actTokens = tokenizeQuery(internship.activities);
    const reqTokens = tokenizeQuery(internship.requirements);
    
    // 3. Match con la query di ricerca q (se presente)
    if (hasExplicitSearch && queryTokens.length > 0) {
      queryTokens.forEach(qToken => {
        if (titleTokens.includes(qToken)) textSimilarityScore += 10;
        else if (titleTokens.some(t => t.includes(qToken))) textSimilarityScore += 5;
        
        if (sectorTokens.includes(qToken)) textSimilarityScore += 8;
        
        if (keywordsTokens.includes(qToken)) textSimilarityScore += 8;
        
        if (descTokens.includes(qToken)) textSimilarityScore += 3;
        else if (descTokens.some(t => t.includes(qToken))) textSimilarityScore += 1.5;
        
        if (actTokens.includes(qToken)) textSimilarityScore += 2;
        if (reqTokens.includes(qToken)) textSimilarityScore += 2;
      });
    }
    
    // 4. Match di affinità tra profilo studente e internship
    studentTokens.forEach(sToken => {
      if (titleTokens.includes(sToken)) iaAffinityScore += 5;
      if (sectorTokens.includes(sToken)) iaAffinityScore += 4;
      if (keywordsTokens.includes(sToken)) iaAffinityScore += 4;
      if (descTokens.includes(sToken)) iaAffinityScore += 1;
      if (actTokens.includes(sToken)) iaAffinityScore += 1;
      if (reqTokens.includes(sToken)) iaAffinityScore += 1;
    });
    
    return {
      internship,
      textSimilarityScore,
      iaAffinityScore
    };
  });
}

/**
 * Interroga Google Gemini per calcolare punteggi di affinità semantica.
 */
async function fetchGeminiScores(student, internships, naturalQuery) {
  if (!process.env.GEMINI_API_KEY) return null;
  
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
  
  const studentProfile = {
    degreeCourse: student.degreeCourse,
    targetLevel: student.targetLevel,
    description: student.description || ""
  };
  
  const internshipList = internships.map(i => ({
    id: i._id ? i._id.toString() : i.id,
    title: i.title,
    sector: i.sector,
    description: i.description,
    requirements: i.requirements,
    activities: i.activities,
    keywords: i.keywords || [],
    target: i.target,
    workMode: i.workMode
  }));
  
  const prompt = `Sei un esperto di orientamento professionale. Valuta la compatibilità tra lo studente descritto e ciascuna offerta di tirocinio attiva.
  
Profilo Studente:
- Corso di studi: ${studentProfile.degreeCourse}
- Livello: ${studentProfile.targetLevel}
- Bio/Interessi: ${studentProfile.description}

Query aggiuntiva dello studente (se presente): ${naturalQuery || ""}

Offerte di tirocinio:
${JSON.stringify(internshipList, null, 2)}

Fornisci un punteggio di affinità da 0 a 100 per ciascuna offerta basandoti sulla coerenza del percorso, degli interessi, delle competenze e del livello scolastico/universitario.
Rispondi esclusivamente con un array JSON contenente gli id e i relativi punteggi 'score' (da 0 a 100). Non aggiungere formattazione markdown.
Formato output atteso:
[
  { "id": "id_offerta", "score": 85 }
]`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 1500); // RNF4: timeout stretto
  
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!res.ok) {
      throw new Error(`Gemini API error: ${res.status}`);
    }
    
    const data = await res.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!textResponse) return null;
    
    const scores = JSON.parse(textResponse.trim());
    if (Array.isArray(scores)) {
      const scoresMap = {};
      scores.forEach(item => {
        if (item.id && typeof item.score === "number") {
          scoresMap[item.id] = item.score;
        }
      });
      return scoresMap;
    }
  } catch (err) {
    clearTimeout(timeoutId);
    console.error("Gemini ranking fallito o andato in timeout, utilizzo fallback locale:", err.message);
  }
  return null;
}

/**
 * Calcola il ranking di compatibilità tra lo studente e le offerte di tirocinio attive.
 * @param {object} student - Oggetto studente.
 * @param {object[]} internships - Array di offerte di tirocinio attive.
 * @param {string} [naturalQuery=""] - Frase o keyword di ricerca esplicita.
 * @param {boolean} [hasExplicitSearch=false] - Indica se la ricerca è esplicita o se mostrare i consigli automatici.
 * @returns {Promise<object[]>} Elenco ordinato delle offerte di tirocinio.
 */
export async function rankInternshipsForStudent(student, internships, naturalQuery = "", hasExplicitSearch = false) {
  // 1. Eseguiamo il calcolo locale di base (che funge anche da fallback definitivo)
  const scoredItems = calculateLocalScores(student, internships, naturalQuery, hasExplicitSearch);
  
  // 2. Se GEMINI_API_KEY è configurato, proviamo ad arricchire l'affinità IA usando Gemini
  if (process.env.GEMINI_API_KEY) {
    const geminiScores = await fetchGeminiScores(student, internships, naturalQuery);
    if (geminiScores) {
      scoredItems.forEach(item => {
        const idStr = item.internship._id ? item.internship._id.toString() : item.internship.id;
        if (geminiScores[idStr] !== undefined) {
          item.iaAffinityScore = geminiScores[idStr];
        }
      });
    }
  }
  
  // 3. Eseguiamo l'ordinamento in base ai criteri specificati
  scoredItems.sort((a, b) => {
    if (hasExplicitSearch) {
      // Ordina prima per pertinenza rispetto ai termini cercati (textSimilarityScore)
      if (b.textSimilarityScore !== a.textSimilarityScore) {
        return b.textSimilarityScore - a.textSimilarityScore;
      }
      // A parità di pertinenza, usa l'affinità IA come tie-breaker
      return b.iaAffinityScore - a.iaAffinityScore;
    } else {
      // Ordina esclusivamente per affinità IA
      return b.iaAffinityScore - a.iaAffinityScore;
    }
  });
  
  return scoredItems.map(item => item.internship);
}
