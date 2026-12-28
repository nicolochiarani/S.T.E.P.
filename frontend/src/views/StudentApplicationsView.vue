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

    <!-- Contenuto Principale (MU-Fig.8) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tStudent('applicationsTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ t('Consulta lo stato di avanzamento delle tue candidature inviate alle aziende.', 'Monitor the status of your applications sent to companies.') }}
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
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento candidature in corso...', 'Loading applications...') }}</p>
        </div>

        <!-- Errore di caricamento -->
        <div v-else-if="error" class="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-center my-6">
          <p class="font-bold mb-1">{{ t('Errore durante il recupero dei dati', 'Error retrieving data') }}</p>
          <p class="text-sm">{{ error }}</p>
          <button @click="fetchApplications" class="mt-4 px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition">
            {{ t('Riprova', 'Retry') }}
          </button>
        </div>

        <!-- Stato vuoto -->
        <div v-else-if="applications.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 p-8 my-4">
          <div class="w-16 h-16 mx-auto mb-4 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 mb-1">{{ tStudent('applicationsEmpty') }}</h3>
          <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">
            {{ t('Esplora le offerte pubblicate dalle aziende e invia la tua candidatura direttamente dalla piattaforma.', 'Explore offers published by companies and send your application directly from the platform.') }}
          </p>
          <button
            @click="goHome"
            class="px-6 py-3 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full text-sm shadow transition"
          >
            {{ t('Esplora le Offerte', 'Explore Offers') }}
          </button>
        </div>

        <!-- Griglia Card Teal Conforme a MU-Fig.8 -->
        <div v-else class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            <div
              v-for="app in applications"
              :key="app.id"
              class="bg-[#3b9aa2] text-white p-6 rounded-3xl shadow-lg relative flex flex-col justify-between min-h-[260px] border border-teal-700/20"
            >
              <!-- Icona Utente / Candidato in alto a destra come in MU-Fig.8 -->
              <div class="absolute top-5 right-5 w-12 h-12 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shadow">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>

              <div>
                <p class="text-xs uppercase font-bold tracking-wider text-teal-100 mb-1">
                  {{ app.companyName || t('Azienda ospitante', 'Host company') }}
                </p>
                <h3 class="text-xl font-black mb-3 pr-14 leading-tight">
                  {{ app.internshipTitle }}
                </h3>

                <div class="space-y-1.5 text-xs text-teal-50 mb-4">
                  <p v-if="app.sector">
                    <strong>{{ t('Settore:', 'Sector:') }}</strong> <span class="font-medium">{{ app.sector }}</span>
                  </p>
                  <p v-if="app.workMode">
                    <strong>{{ t('Modalità:', 'Mode:') }}</strong> <span class="font-medium capitalize">{{ app.workMode }}</span>
                  </p>
                  <p v-if="app.startDate && app.endDate">
                    <strong>{{ t('Periodo:', 'Period:') }}</strong> <span class="font-medium">{{ app.startDate }} &rarr; {{ app.endDate }}</span>
                  </p>
                  <p v-if="app.createdAt">
                    <strong>{{ tStudent('submittedOn') }}</strong> <span class="font-medium">{{ formatDate(app.createdAt) }}</span>
                  </p>
                </div>
              </div>

              <!-- Sezione Esito / Stato con badge colorato -->
              <div class="pt-3 border-t border-teal-600/50">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold uppercase tracking-wider text-teal-100">{{ tStudent('outcomeLabel') }}</span>
                  <span
                    :class="getStatusBadgeClass(app.status)"
                    class="px-3 py-1 rounded-full text-xs font-bold shadow-sm"
                  >
                    {{ tStatus(app.status) }}
                  </span>
                </div>

                <!-- Motivazione rifiuto se presente -->
                <div v-if="app.status === 'rejected' && app.rejectionReason" class="mt-3 bg-white/10 backdrop-blur-sm border border-rose-300/40 text-rose-100 p-3 rounded-xl text-xs">
                  <p class="font-bold text-rose-200 mb-0.5">{{ tStudent('rejectionReasonLabel') }}</p>
                  <p class="leading-relaxed">{{ app.rejectionReason }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Legenda degli stati conforme a US-13/US-14 -->
          <div class="mt-8 bg-gray-50 border border-gray-200 rounded-2xl p-6">
            <h4 class="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              {{ t('Legenda degli stati di candidatura', 'Application statuses legend') }}
            </h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-yellow-400 shrink-0"></span>
                <span><strong>{{ tStatus('pending') }}:</strong> {{ t('In esame dall’azienda', 'Under review by company') }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-blue-500 shrink-0"></span>
                <span><strong>{{ tStatus('awaiting_school') }}:</strong> {{ t('Pre-accettata, attesa scuola', 'Pre-accepted, awaiting school') }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-green-500 shrink-0"></span>
                <span><strong>{{ tStatus('active') }}:</strong> {{ t('Tirocinio formalizzato e attivo', 'Formalized and active internship') }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-purple-500 shrink-0"></span>
                <span><strong>{{ tStatus('completed') }}:</strong> {{ t('Concluso con valutazione', 'Completed with evaluation') }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-rose-500 shrink-0"></span>
                <span><strong>{{ tStatus('rejected') }}:</strong> {{ t('Non selezionato', 'Not selected') }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <span class="w-3 h-3 rounded-full bg-gray-400 shrink-0"></span>
                <span><strong>{{ tStatus('cancelled') }}:</strong> {{ t('Annullata', 'Cancelled') }}</span>
              </div>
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
import { languageState, setLanguage, t, tStatus, tStudent } from '../states/language.js';

const router = useRouter();
const applications = ref([]);
const loading = ref(true);
const error = ref(null);

const fetchApplications = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/students/me/applications', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      applications.value = Array.isArray(data) ? data : [];
    } else {
      const errData = await res.json().catch(() => ({}));
      error.value = errData.error || (languageState.lang === 'en' ? 'Error loading applications.' : 'Errore nel caricamento delle candidature.');
    }
  } catch (e) {
    console.error('Errore recupero candidature:', e);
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
  fetchApplications();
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

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'pending':
      return 'bg-amber-100 text-amber-900 border border-amber-300';
    case 'accepted':
      return 'bg-emerald-100 text-emerald-900 border border-emerald-300';
    case 'awaiting_school':
      return 'bg-sky-100 text-sky-900 border border-sky-300';
    case 'active':
      return 'bg-teal-100 text-teal-900 border border-teal-300';
    case 'rejected':
      return 'bg-rose-100 text-rose-900 border border-rose-300';
    case 'cancelled':
      return 'bg-gray-200 text-gray-800 border border-gray-300';
    case 'completed':
      return 'bg-purple-100 text-purple-900 border border-purple-300';
    default:
      return 'bg-gray-100 text-gray-800 border border-gray-300';
  }
};
</script>
