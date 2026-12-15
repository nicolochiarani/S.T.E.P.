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

// Dizionario bilingue per la gestione della modulistica lato scuola (US-15, MU-Fig.25, MU-Fig.26, MU-Fig.27)
export const schoolDocumentsManageTranslations = {
  // Pulsanti home page scuola (MU-Fig.25)
  uploadDocumentsBtn: {
    it: 'Carica documenti',
    en: 'Upload documents',
  },
  manageDocumentsBtn: {
    it: 'Aggiorna documenti',
    en: 'Update documents',
  },
  viewInternshipRequestsBtn: {
    it: 'Visualizza richieste di tirocinio',
    en: 'View internship requests',
  },

  // Caricamento documenti (MU-Fig.26)
  uploadPageTitle: {
    it: 'Caricamento documento',
    en: 'Document Upload',
  },
  uploadPageSubtitle: {
    it: 'Carica nuovi modelli, convenzioni o informative ufficiali per i tuoi studenti.',
    en: 'Upload new official forms, agreements, or safety policies for your students.',
  },
  existingDocsTitle: {
    it: 'Documenti presenti',
    en: 'Existing documents',
  },
  noExistingDocs: {
    it: 'Nessun documento ancora caricato nel sistema.',
    en: 'No documents uploaded to the system yet.',
  },
  maxSizeNote: {
    it: 'Dimensione massima: 10 MB',
    en: 'Maximum size: 10 MB',
  },
  allowedFormatsNote: {
    it: 'Formati consentiti: PDF, DOC, DOCX, ODT, JPEG, PNG',
    en: 'Allowed formats: PDF, DOC, DOCX, ODT, JPEG, PNG',
  },
  uploadFormTitle: {
    it: 'Dati e file del documento',
    en: 'Document details and file',
  },
  fieldTitle: {
    it: 'Titolo del documento *',
    en: 'Document title *',
  },
  fieldTitlePlaceholder: {
    it: 'Es. Convenzione quadro PCTO 2026',
    en: 'E.g. Framework Agreement 2026',
  },
  fieldDescription: {
    it: 'Descrizione (facoltativa)',
    en: 'Description (optional)',
  },
  fieldDescriptionPlaceholder: {
    it: "Es. Schema standard da compilare prima dell'avvio del tirocinio",
    en: 'E.g. Standard form to be filled in before internship starts',
  },
  fieldActive: {
    it: 'Attivo subito (visibile per gli studenti)',
    en: 'Active immediately (visible to students)',
  },
  fieldActiveDesc: {
    it: 'Se disattivato, il documento resta visibile solo alla scuola come bozza/archivio.',
    en: 'If disabled, the document remains visible only to the school as a draft.',
  },
  dragDropTitle: {
    it: 'Trascina qui il file oppure clicca per selezionarlo',
    en: 'Drag and drop the file here or click to browse',
  },
  selectFileBtn: {
    it: 'Carica da memoria',
    en: 'Choose from device',
  },
  selectedFileLabel: {
    it: 'File selezionato:',
    en: 'Selected file:',
  },
  submitUploadBtn: {
    it: 'Carica documento',
    en: 'Upload document',
  },
  uploadingBtn: {
    it: 'Caricamento in corso...',
    en: 'Uploading...',
  },
  uploadSuccess: {
    it: 'Documento caricato con successo!',
    en: 'Document uploaded successfully!',
  },
  uploadError: {
    it: 'Errore durante il caricamento del documento.',
    en: 'Error uploading document.',
  },

  // Aggiornamento e gestione documenti (MU-Fig.27)
  managePageTitle: {
    it: 'Aggiornamento documento',
    en: 'Document Update',
  },
  managePageSubtitle: {
    it: 'Modifica metadati, attiva o disattiva la visibilità, sostituisci il file o elimina i documenti.',
    en: 'Edit metadata, toggle student visibility, replace files, or delete documents.',
  },
  schoolDocsListTitle: {
    it: 'Documenti presenti',
    en: 'Existing documents',
  },
  selectDocPrompt: {
    it: "Seleziona un documento dall'elenco a sinistra per visualizzare e gestire le azioni.",
    en: 'Select a document from the left list to view and manage actions.',
  },
  actionsPanelTitle: {
    it: 'Azioni documento selezionato',
    en: 'Actions on selected document',
  },
  downloadSelectedBtn: {
    it: 'Scarica 1 documento selezionato',
    en: 'Download selected document',
  },
  downloadingFile: {
    it: 'Download in corso...',
    en: 'Downloading...',
  },
  editSelectedBtn: {
    it: 'Sostituisci / Modifica documento',
    en: 'Replace / Edit document',
  },
  deleteSelectedBtn: {
    it: 'Elimina 1 documento selezionato',
    en: 'Delete selected document',
  },
  statusBadgeActive: {
    it: 'Attivo',
    en: 'Active',
  },
  statusBadgeInactive: {
    it: 'Disattivato',
    en: 'Disabled',
  },
  statusNoticeActive: {
    it: 'Visibile agli studenti per consultazione e download.',
    en: 'Visible to students for review and download.',
  },
  statusNoticeInactive: {
    it: 'Nascosto agli studenti (visibile solo alla scuola).',
    en: 'Hidden from students (visible only to school).',
  },
  editModalTitle: {
    it: 'Modifica metadati e file',
    en: 'Edit metadata and file',
  },
  replaceFileOptional: {
    it: 'Sostituisci file (opzionale):',
    en: 'Replace file (optional):',
  },
  keepCurrentFile: {
    it: 'Lascia vuoto per conservare il file attualmente caricato.',
    en: 'Leave empty to keep the currently uploaded file.',
  },
  saveChangesBtn: {
    it: 'Salva modifiche',
    en: 'Save changes',
  },
  savingBtn: {
    it: 'Salvataggio in corso...',
    en: 'Saving...',
  },
  cancelBtn: {
    it: 'Annulla',
    en: 'Cancel',
  },
  updateSuccess: {
    it: 'Documento aggiornato con successo!',
    en: 'Document updated successfully!',
  },
  updateError: {
    it: "Errore durante l'aggiornamento del documento.",
    en: 'Error updating document.',
  },
  confirmDeleteTitle: {
    it: 'Conferma eliminazione definitiva',
    en: 'Confirm permanent deletion',
  },
  confirmDeleteMsg: {
    it: 'Sei sicuro di voler eliminare definitivamente questo documento? L’operazione è irreversibile e il file non sarà più accessibile.',
    en: 'Are you sure you want to permanently delete this document? This operation is irreversible and the file will no longer be accessible.',
  },
  confirmDeleteBtn: {
    it: 'Sì, elimina definitivamente',
    en: 'Yes, delete permanently',
  },
  deleteSuccess: {
    it: 'Documento eliminato con successo.',
    en: 'Document deleted successfully.',
  },
  deleteError: {
    it: "Errore durante l'eliminazione del documento.",
    en: 'Error deleting document.',
  },
  totalDocumentsCount: {
    it: 'Documenti totali:',
    en: 'Total documents:',
  },
};

// Helper per ottenere una traduzione della gestione modulistica scuola
export function tSchoolDoc(key) {
  const item = schoolDocumentsManageTranslations[key];
  if (!item) return key;
  return languageState.lang === 'en' ? item.en : item.it;
}
