<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore conforme a ProfileAreaView -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center" :title="t('Torna all’area riservata', 'Back to reserved area')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800">S.T.E.P</h1>
      <button @click="goHome" class="text-gray-600 hover:text-gray-900 transition" :title="t('Vai alla Dashboard', 'Go to Dashboard')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale (AC-US06-02) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tStudent('experiencesTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ t('Consulta lo storico dei tirocini conclusi con successo, le schede di valutazione delle competenze e i feedback rilasciati dalle aziende.', 'Review the history of successfully completed internships, skill evaluations, and feedback issued by companies.') }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <!-- Pulsante Download Attestato Cumulativo (US-07, AC-US07-01, AC-US07-02) -->
            <button
              type="button"
              @click="downloadCertificate"
              :disabled="experiences.length === 0 || downloading"
              :title="experiences.length === 0 ? tStudent('noCompletedExperiencesTooltip') : tStudent('downloadCertificate')"
              class="px-5 py-2.5 rounded-full text-xs font-bold transition flex items-center space-x-2 shadow-sm"
              :class="experiences.length > 0 && !downloading
                ? 'bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-60 border border-gray-300'"
            >
              <!-- Icona spinner durante il download -->
              <svg v-if="downloading" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
              </svg>
              <!-- Icona download -->
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>{{ downloading ? tStudent('downloadingCertificate') : tStudent('downloadCertificate') }}</span>
            </button>

            <!-- Pulsante Torna ad Area Riservata -->
            <button
              @click="goBack"
              class="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
            >
              <span>&larr;</span>
              <span>{{ t('Area Riservata', 'Reserved Area') }}</span>
            </button>
          </div>
        </div>

        <!-- Alert per notifica download attestato -->
        <div v-if="downloadError" class="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center justify-between text-sm">
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ downloadError }}</span>
          </div>
          <button @click="downloadError = null" class="text-rose-500 hover:text-rose-700 text-xs font-bold">&times;</button>
        </div>

        <div v-if="downloadSuccess" class="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center justify-between text-sm">
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{{ downloadSuccess }}</span>
          </div>
          <button @click="downloadSuccess = null" class="text-emerald-500 hover:text-emerald-700 text-xs font-bold">&times;</button>
        </div>

        <!-- Indicatore di caricamento -->
        <div v-if="loading" class="text-center py-16">
          <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent mb-3"></div>
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento esperienze passate in corso...', 'Loading past experiences...') }}</p>
        </div>

        <!-- Errore di caricamento -->
        <div v-else-if="error" class="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-center my-6">
          <p class="font-bold mb-1">{{ t('Errore durante il recupero dei dati', 'Error retrieving data') }}</p>
          <p class="text-sm">{{ error }}</p>
          <button @click="fetchExperiences" class="mt-4 px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition">
            {{ t('Riprova', 'Retry') }}
          </button>
        </div>

        <!-- Stato vuoto -->
        <div v-else-if="experiences.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 p-8 my-4">
          <div class="w-16 h-16 mx-auto mb-4 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 mb-1">{{ tStudent('experiencesEmpty') }}</h3>
          <p class="text-gray-500 text-sm mb-4 max-w-md mx-auto">
            {{ t('I tirocini completati con la relativa valutazione aziendale e l’attestato finale appariranno in questa sezione.', 'Completed internships with their company evaluation and final certificate will appear in this section.') }}
          </p>
          <div class="mb-6 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs font-medium max-w-md mx-auto flex items-center space-x-2 text-left">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ tStudent('noCompletedExperiencesTooltip') }}</span>
          </div>
          <button
            @click="goHome"
            class="px-6 py-3 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full text-sm shadow transition"
          >
            {{ t('Torna alla Dashboard', 'Back to Dashboard') }}
          </button>
        </div>

        <!-- Elenco Esperienze Passate -->
        <div v-else class="space-y-8">
          <div
            v-for="exp in experiences"
            :key="exp.id"
            class="bg-white border-2 border-teal-100 rounded-3xl p-6 sm:p-8 shadow-md relative hover:shadow-lg transition"
          >
            <!-- Header Card Esperienza -->
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-4 mb-6">
              <div>
                <span class="text-xs uppercase font-extrabold tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full">
                  {{ exp.companyName || t('Azienda ospitante', 'Host company') }}
                </span>
                <h3 class="text-2xl font-black text-gray-900 mt-2">
                  {{ exp.internshipTitle }}
                </h3>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500 mt-1">
                  <span v-if="exp.sector"><strong>{{ t('Settore:', 'Sector:') }}</strong> {{ exp.sector }}</span>
                  <span v-if="exp.startDate && exp.endDate"><strong>{{ t('Periodo:', 'Period:') }}</strong> {{ exp.startDate }} &rarr; {{ exp.endDate }}</span>
                  <span v-if="exp.completedAt"><strong>{{ tStudent('completedAt') }}</strong> {{ formatDate(exp.completedAt) }}</span>
                </div>
              </div>

              <!-- Badge Attestato -->
              <div v-if="exp.certificateUnlocked" class="flex items-center space-x-1.5 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-300 shadow-sm shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ tStudent('certificateUnlocked') }}</span>
              </div>
            </div>

            <!-- Griglia Scheda di Valutazione (6 Categorie 1-4) -->
            <div v-if="exp.evaluation" class="mb-6 bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <h4 class="text-xs font-bold uppercase tracking-wider text-gray-700 mb-4 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>{{ tStudent('evaluationTitle') }}</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div
                  v-for="cat in evaluationCategories"
                  :key="cat"
                  class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-sm flex flex-col justify-between"
                >
                  <span class="text-xs text-gray-600 font-semibold mb-1">{{ tEvaluation(cat) }}</span>
                  <div class="flex items-center justify-between mt-2">
                    <!-- Indicatori grafici 1-4 -->
                    <div class="flex space-x-1">
                      <span
                        v-for="star in 4"
                        :key="star"
                        :class="star <= (exp.evaluation[cat] || 0) ? 'bg-teal-600' : 'bg-gray-200'"
                        class="w-3.5 h-3.5 rounded-full inline-block"
                      ></span>
                    </div>
                    <span class="text-xs font-bold text-gray-800">
                      {{ tEvaluationScore(exp.evaluation[cat]) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Feedback Aziendale Formale -->
            <div v-if="exp.feedback" class="bg-teal-50/60 border border-teal-200 rounded-2xl p-5">
              <h4 class="text-xs font-bold uppercase tracking-wider text-teal-900 mb-2 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
                <span>{{ tStudent('companyFeedback') }}</span>
              </h4>
              <p class="text-sm text-gray-800 leading-relaxed italic">
                &ldquo;{{ exp.feedback }}&rdquo;
              </p>
            </div>
          </div>
        </div>

        <!-- Selettore Lingua ITA/ENG in basso a destra -->
        <div class="mt-8 flex justify-end">
          <div class="inline-flex items-center space-x-2 bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-full shadow-sm border border-slate-300 transition cursor-pointer">
            <button
              type="button"
              @click="setLanguage('it')"
              :class="languageState.lang === 'it' ? 'text-red-600 font-bold' : 'text-gray-600 hover:text-gray-900'"
              class="text-xs transition px-1"
            >
              ITA
            </button>
            <span class="text-gray-400 font-bold">/</span>
            <button
              type="button"
              @click="setLanguage('en')"
              :class="languageState.lang === 'en' ? 'text-red-600 font-bold' : 'text-gray-600 hover:text-gray-900'"
              class="text-xs transition px-1"
            >
              ENG
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import {
  languageState,
  setLanguage,
  t,
  tStudent,
  tEvaluation,
  tEvaluationScore,
} from '../states/language.js';

const router = useRouter();
const experiences = ref([]);
const loading = ref(true);
const error = ref(null);
const downloading = ref(false);
const downloadError = ref(null);
const downloadSuccess = ref(null);

const evaluationCategories = [
  'punctuality',
  'reliability',
  'technicalSkills',
  'autonomy',
  'teamwork',
  'communication',
];

const fetchExperiences = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/students/me/experiences', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      experiences.value = Array.isArray(data) ? data : [];
    } else {
      const errData = await res.json().catch(() => ({}));
      error.value = errData.error || (languageState.lang === 'en' ? 'Error loading past experiences.' : 'Errore nel caricamento delle esperienze passate.');
    }
  } catch (e) {
    console.error('Errore recupero esperienze:', e);
    error.value = languageState.lang === 'en' ? 'Server connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (!loggedUser.token) {
    router.push('/');
    return;
  }
  fetchExperiences();
});

const goBack = () => {
  router.push('/profile');
};

const goHome = () => {
  router.push('/student/dashboard');
};

const downloadCertificate = async () => {
  if (experiences.value.length === 0 || downloading.value) return;

  downloading.value = true;
  downloadError.value = null;
  downloadSuccess.value = null;

  try {
    const lang = languageState.lang === 'en' ? 'en' : 'it';
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/students/me/certificate?lang=${lang}`, {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      let filename = 'attestato-tirocini.pdf';
      const disposition = res.headers.get('Content-Disposition') || res.headers.get('content-disposition');
      if (disposition && disposition.includes('filename=')) {
        const matches = disposition.match(/filename=["']?([^"';]+)["']?/);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }

      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      downloadSuccess.value = tStudent('certificateDownloadSuccess');
      setTimeout(() => {
        downloadSuccess.value = null;
      }, 5000);
    } else {
      const errData = await res.json().catch(() => ({}));
      downloadError.value = errData.error || tStudent('certificateDownloadError');
    }
  } catch (err) {
    console.error('Errore download attestato:', err);
    downloadError.value = languageState.lang === 'en'
      ? 'Connection error during certificate download.'
      : 'Errore di connessione durante il download dell’attestato.';
  } finally {
    downloading.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(languageState.lang === 'en' ? 'en-US' : 'it-IT');
};
</script>
