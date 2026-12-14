import { reactive } from 'vue';

const savedLang = localStorage.getItem('step_lang') || 'it';

export const languageState = reactive({
  lang: savedLang === 'en' ? 'en' : 'it',
});

export function setLanguage(newLang) {
  if (newLang === 'en' || newLang === 'it') {
    languageState.lang = newLang;
    localStorage.setItem('step_lang', newLang);
  }
}

export function toggleLanguage() {
  const next = languageState.lang === 'it' ? 'en' : 'it';
  setLanguage(next);
}

export function t(itText, enText) {
  return languageState.lang === 'en' ? (enText || itText) : itText;
}

// Dizionario stati candidature (AC-US06-02, US-13, US-14)
export const applicationStatusTranslations = {
  pending: {
    it: 'In attesa',
    en: 'Pending',
  },
  accepted: {
    it: 'Accettata',
    en: 'Accepted',
  },
  awaiting_school: {
    it: 'In attesa di approvazione scolastica',
    en: 'Awaiting school approval',
  },
  active: {
    it: 'Attivo / In corso',
    en: 'Active / In progress',
  },
  rejected: {
    it: 'Non selezionato',
    en: 'Not selected',
  },
  cancelled: {
    it: 'Annullata',
    en: 'Cancelled',
  },
  completed: {
    it: 'Concluso',
    en: 'Completed',
  },
};

// Dizionario categorie di valutazione tirocinio (AC-US06-02, US-14)
export const evaluationCategoryTranslations = {
  punctuality: {
    it: 'Puntualità',
    en: 'Punctuality',
  },
  reliability: {
    it: 'Affidabilità',
    en: 'Reliability',
  },
  technicalSkills: {
    it: 'Competenze tecniche',
    en: 'Technical skills',
  },
  autonomy: {
    it: 'Autonomia',
    en: 'Autonomy',
  },
  teamwork: {
    it: 'Lavoro di squadra',
    en: 'Teamwork',
  },
  communication: {
    it: 'Comunicazione',
    en: 'Communication',
  },
};

// Dizionario livelli punteggio valutazione (1-4)
export const evaluationScoreTranslations = {
  1: { it: 'Insufficiente (1/4)', en: 'Poor (1/4)' },
  2: { it: 'Sufficiente (2/4)', en: 'Fair (2/4)' },
  3: { it: 'Buono (3/4)', en: 'Good (3/4)' },
  4: { it: 'Ottimo (4/4)', en: 'Excellent (4/4)' },
};

// Dizionario chiavi bilingue dedicate all'area studente (US-06)
export const studentAreaTranslations = {
  // Area riservata (MU-Fig.7)
  viewApplications: {
    it: 'Visualizza candidature',
    en: 'View applications',
  },
  viewFavorites: {
    it: 'Visualizza offerte di tirocinio preferite',
    en: 'View favorite internships',
  },
  pastExperiences: {
    it: 'Esperienze passate',
    en: 'Past experiences',
  },
  downloadDocuments: {
    it: 'Scarica modulistica',
    en: 'Download documents',
  },
  schoolLabel: {
    it: 'Scuola di appartenenza:',
    en: 'Associated School:',
  },

  // Candidature (MU-Fig.8, AC-US06-02)
  applicationsTitle: {
    it: 'Candidature',
    en: 'Applications',
  },
  applicationsEmpty: {
    it: 'Non risultano candidature inviate per il tuo profilo.',
    en: 'No submitted applications found for your profile.',
  },
  outcomeLabel: {
    it: 'Esito:',
    en: 'Outcome:',
  },
  rejectionReasonLabel: {
    it: 'Motivazione del rifiuto:',
    en: 'Rejection reason:',
  },
  submittedOn: {
    it: 'Inviata il:',
    en: 'Submitted on:',
  },

  // Preferiti (MU-Fig.9, AC-US06-01)
  favoritesTitle: {
    it: 'Tirocini Preferiti',
    en: 'Favorite Internships',
  },
  favoritesEmpty: {
    it: 'Non hai ancora salvato nessun tirocinio tra i preferiti.',
    en: 'You have not saved any internships to your favorites yet.',
  },
  removeFavorite: {
    it: 'Rimuovi dai preferiti',
    en: 'Remove from favorites',
  },
  confirmRemoveFavorite: {
    it: 'Sei sicuro di voler rimuovere questa offerta dai tuoi preferiti?',
    en: 'Are you sure you want to remove this offer from your favorites?',
  },
  spotsAvailable: {
    it: 'Posti disponibili:',
    en: 'Available spots:',
  },

  // Esperienze passate (AC-US06-02)
  experiencesTitle: {
    it: 'Esperienze Passate',
    en: 'Past Experiences',
  },
  experiencesEmpty: {
    it: 'Non risultano esperienze di tirocinio concluse nel tuo storico.',
    en: 'No completed internship experiences found in your history.',
  },
  evaluationTitle: {
    it: 'Scheda di valutazione aziendale',
    en: 'Company evaluation sheet',
  },
  companyFeedback: {
    it: 'Feedback aziendale:',
    en: 'Company feedback:',
  },
  completedAt: {
    it: 'Concluso il:',
    en: 'Completed on:',
  },
  certificateUnlocked: {
    it: 'Attestato sbloccato',
    en: 'Certificate unlocked',
  },

  // Attestati di tirocinio (US-07, AC-US07-01, AC-US07-02)
  downloadCertificate: {
    it: 'Scarica attestato cumulativo',
    en: 'Download cumulative certificate',
  },
  downloadingCertificate: {
    it: 'Generazione PDF in corso...',
    en: 'Generating PDF...',
  },
  noCompletedExperiencesTooltip: {
    it: "L'attestato cumulativo sarà scaricabile al completamento del tuo primo tirocinio.",
    en: 'The cumulative certificate will be available for download upon completion of your first internship.',
  },
  certificateDownloadSuccess: {
    it: 'Attestato scaricato con successo.',
    en: 'Certificate downloaded successfully.',
  },
  certificateDownloadError: {
    it: "Errore durante il download dell'attestato.",
    en: 'Error downloading the certificate.',
  },

  // Modulistica scolastica (MU-Fig.15, AC-US06-03)
  documentsTitle: {
    it: 'Modulistica Scolastica',
    en: 'School Documents',
  },
  documentsEmpty: {
    it: 'La tua scuola non ha ancora caricato documenti.',
    en: 'Your school has not uploaded any documents yet.',
  },
  documentsNotice: {
    it: 'I documenti e moduli burocratici attivi messi a disposizione dal tuo istituto scolastico.',
    en: 'Active bureaucratic documents and forms made available by your school.',
  },
  fileSize: {
    it: 'Dimensione:',
    en: 'File size:',
  },
  downloadUnavailable: {
    it: 'Download abilitato con US-10',
    en: 'Download available with US-10',
  },
};

// Helper per tradurre lo stato di una candidatura
export function tStatus(status) {
  const item = applicationStatusTranslations[status];
  if (!item) return status || '';
  return languageState.lang === 'en' ? item.en : item.it;
}

// Helper per tradurre le categorie di valutazione
export function tEvaluation(categoryKey) {
  const item = evaluationCategoryTranslations[categoryKey];
  if (!item) return categoryKey || '';
  return languageState.lang === 'en' ? item.en : item.it;
}

// Helper per tradurre i punteggi (1-4)
export function tEvaluationScore(score) {
  const item = evaluationScoreTranslations[score];
  if (!item) return score != null ? `${score}/4` : '';
  return languageState.lang === 'en' ? item.en : item.it;
}

// Helper per ottenere una traduzione dell'area studente per chiave
export function tStudent(key) {
  const item = studentAreaTranslations[key];
  if (!item) return key;
  return languageState.lang === 'en' ? item.en : item.it;
}
