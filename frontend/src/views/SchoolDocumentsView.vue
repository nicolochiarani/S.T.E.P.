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

    <!-- Contenuto Principale (MU-Fig.15, AC-US06-03) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <div v-if="school" class="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-2">
              <span>{{ school.name }}</span>
              <span class="text-teal-400">&bull;</span>
              <span class="capitalize">{{ school.schoolType }}</span>
            </div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tStudent('documentsTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ tStudent('documentsNotice') }}
            </p>
          </div>
          <button
            @click="goBack"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
          >
            <span>&larr;</span>
            <span>{{ t('Area Riservata', 'Reserved Area') }}</span>
          </button>
        </div>

        <!-- Indicatore di caricamento -->
        <div v-if="loading" class="text-center py-16">
          <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent mb-3"></div>
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento modulistica in corso...', 'Loading documents...') }}</p>
        </div>

        <!-- Errore di caricamento -->
        <div v-else-if="error" class="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-center my-6">
          <p class="font-bold mb-1">{{ t('Errore durante il recupero dei documenti', 'Error retrieving documents') }}</p>
          <p class="text-sm">{{ error }}</p>
          <button @click="fetchDocuments" class="mt-4 px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition">
            {{ t('Riprova', 'Retry') }}
          </button>
        </div>

        <!-- Stato vuoto con messaggio informativo -->
        <div v-else-if="documents.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 p-8 my-4">
          <div class="w-16 h-16 mx-auto mb-4 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 mb-1">
            {{ serverMessage || tStudent('documentsEmpty') }}
          </h3>
          <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">
            {{ t('Non appena la tua scuola caricherà convenzioni o modelli burocratici per i tirocini, potrai consultarli e scaricarli da questa pagina.', 'As soon as your school uploads agreements or bureaucratic forms for internships, you can review and download them from this page.') }}
          </p>
          <button
            @click="goBack"
            class="px-6 py-3 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full text-sm shadow transition"
          >
            {{ t('Torna all’Area Riservata', 'Back to Reserved Area') }}
          </button>
        </div>

        <!-- Elenco Documenti Attivi (MU-Fig.15) -->
        <div v-else class="space-y-4">
          <div
            v-for="doc in documents"
            :key="doc.id"
            class="p-6 bg-gray-50 hover:bg-gray-100/80 rounded-2xl border border-gray-200 transition flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div class="flex items-start space-x-4">
              <div class="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>

              <div>
                <h3 class="text-base font-bold text-gray-900 leading-snug">
                  {{ doc.title }}
                </h3>
                <p v-if="doc.description" class="text-xs text-gray-600 mt-1 leading-relaxed">
                  {{ doc.description }}
                </p>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-2 font-mono">
                  <span>{{ doc.fileName }}</span>
                  <span class="text-gray-300">&bull;</span>
                  <span>{{ formatFileSize(doc.fileSize) }}</span>
                  <span v-if="doc.createdAt" class="text-gray-300">&bull;</span>
                  <span v-if="doc.createdAt">{{ formatDate(doc.createdAt) }}</span>
                </div>
              </div>
            </div>

            <!-- Pulsante di Download (Visibile ma disabilitato in US-06 in attesa di US-10) -->
            <div class="flex items-center md:self-center shrink-0">
              <button
                type="button"
                disabled
                class="w-full md:w-auto py-2.5 px-5 bg-gray-200 text-gray-500 font-bold rounded-full text-xs shadow-none cursor-not-allowed flex items-center justify-center space-x-2 border border-gray-300"
                :title="tStudent('downloadUnavailable')"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>{{ t('Scarica modulo', 'Download form') }}</span>
                <span class="text-[10px] uppercase font-bold bg-gray-300 text-gray-700 px-1.5 py-0.5 rounded ml-1">US-10</span>
              </button>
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
import { languageState, setLanguage, t, tStudent } from '../states/language.js';

const router = useRouter();
const school = ref(null);
const documents = ref([]);
const serverMessage = ref('');
const loading = ref(true);
const error = ref(null);

const fetchDocuments = async () => {
  loading.value = true;
  error.value = null;
  serverMessage.value = '';
  try {
    const res = await fetch('http://localhost:3000/api/v1/students/me/school-documents', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      school.value = data.school || null;
      documents.value = Array.isArray(data.documents) ? data.documents : [];
      serverMessage.value = data.message || '';
    } else {
      const errData = await res.json().catch(() => ({}));
      error.value = errData.error || (languageState.lang === 'en' ? 'Error loading documents.' : 'Errore nel caricamento della modulistica.');
    }
  } catch (e) {
    console.error('Errore recupero modulistica:', e);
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
  fetchDocuments();
});

const goBack = () => {
  router.push('/profile');
};

const goHome = () => {
  router.push('/student/dashboard');
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(languageState.lang === 'en' ? 'en-US' : 'it-IT');
};

const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
</script>
