<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore conforme a visual identity S.T.E.P. e MU-Fig.14 -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBackToOffer" class="text-gray-600 hover:text-gray-900 transition flex items-center" :title="tApply('backToOffer')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800 uppercase">
        {{ tApply('applyPageTitle') }}
      </h1>
      <button @click="goHome" class="text-gray-600 hover:text-gray-900 transition" :title="t('Vai alla Dashboard', 'Go to Dashboard')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale (MU-Fig.14, US-17) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-4xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <!-- Barra superiore con titolo e ritorno al dettaglio -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-2xl font-black text-gray-900 tracking-tight">
              {{ tApply('applyPageTitle') }}
            </h2>
            <p class="text-gray-500 text-xs mt-1">
              {{ tApply('applyPageSubtitle') }}
            </p>
          </div>
          <button
            @click="goBackToOffer"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
          >
            <span>&larr;</span>
            <span>{{ tApply('backToOffer') }}</span>
          </button>
        </div>

        <!-- Indicatore di caricamento dati offerta -->
        <div v-if="loading" class="text-center py-20">
          <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent mb-3"></div>
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento dettagli offerta...', 'Loading internship details...') }}</p>
        </div>

        <!-- Errore di caricamento iniziale -->
        <div v-else-if="error" class="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-center my-6">
          <p class="font-bold mb-1">{{ t('Errore durante il recupero dei dati', 'Error retrieving data') }}</p>
          <p class="text-sm">{{ error }}</p>
          <button @click="loadInternship" class="mt-4 px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition">
            {{ t('Riprova', 'Retry') }}
          </button>
        </div>

        <!-- Form e Contenuto Candidatura Rapida -->
        <div v-else-if="internship" class="space-y-6">
          <!-- Banner Livello di Concorrenza Trasparente (CH-S.T.E.P. 04, AC-US17-03, RNF9) -->
          <div class="p-5 bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200 rounded-3xl shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center space-x-3.5">
              <div class="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p class="text-[10px] uppercase font-bold tracking-wider text-teal-800">
                  {{ tApply('competitionLevelTitle') }}
                </p>
                <p class="text-sm font-extrabold text-teal-950 mt-0.5">
                  <span v-if="internship.applicationsCount === 0">{{ tApply('competitionZero') }}</span>
                  <span v-else-if="internship.applicationsCount === 1">{{ tApply('competitionOne') }}</span>
                  <span v-else>{{ internship.applicationsCount }} {{ tApply('competitionMany') }}</span>
                </p>
                <p class="text-[11px] text-gray-500 mt-0.5">
                  {{ tApply('competitionPrivacyNotice') }}
                </p>
              </div>
            </div>

            <!-- Badge conteggio numerico -->
            <div class="px-4 py-2 bg-white rounded-2xl border border-teal-200 text-teal-900 font-mono font-extrabold text-sm shrink-0 shadow-2xs">
              {{ internship.applicationsCount }} {{ t('candidati', 'applicants') }}
            </div>
          </div>

          <!-- Scheda Riepilogo Offerta e Candidato -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Box Offerta -->
            <div class="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-1.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                {{ tApply('offerRecapTitle') }}
              </span>
              <h4 class="text-sm font-bold text-gray-900 leading-snug">{{ internship.title }}</h4>
              <p class="text-gray-600"><strong>{{ tApply('hostCompany') }}</strong> {{ internship.companyName }}</p>
              <p v-if="internship.availableSpots !== undefined" class="text-gray-600">
                <strong>{{ tApply('availableSpots') }}</strong> {{ internship.availableSpots }}
              </p>
              <p v-if="internship.startDate && internship.endDate" class="text-gray-500 text-[11px]">
                <strong>{{ tApply('period') }}</strong> {{ formatDate(internship.startDate) }} &rarr; {{ formatDate(internship.endDate) }}
              </p>
            </div>

            <!-- Box Candidato -->
            <div class="p-4 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-1.5">
              <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                {{ tApply('candidateRecapTitle') }}
              </span>
              <h4 class="text-sm font-bold text-gray-900">
                {{ loggedUser.school?.name || loggedUser.user?.name || loggedUser.name || '' }} {{ loggedUser.school?.surname || loggedUser.user?.surname || loggedUser.surname || '' }}
              </h4>
              <p class="text-gray-600">{{ loggedUser.email || loggedUser.user?.email || '—' }}</p>
              <p v-if="loggedUser.degreeCourse" class="text-gray-600">
                {{ loggedUser.degreeCourse }} ({{ loggedUser.targetLevel || 'diploma' }})
              </p>
              <p class="text-[11px] text-teal-700 font-semibold">
                {{ t('Profilo istituzionale accreditato', 'Accredited institutional profile') }}
              </p>
            </div>
          </div>

          <!-- Banner di Blocco Preventivo (AC-US17-05, UC-07 Eccezione 1) -->
          <div v-if="internship.hasApplied" class="p-4 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl text-xs flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="font-medium leading-relaxed">{{ tApply('alreadyAppliedWarning') }}</span>
          </div>

          <div v-else-if="internship.status === 'archived'" class="p-4 bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl text-xs flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
            <span class="font-medium">{{ tApply('archivedWarning') }}</span>
          </div>

          <div v-else-if="internship.availableSpots === 0" class="p-4 bg-rose-50 border border-rose-300 text-rose-900 rounded-2xl text-xs flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span class="font-medium">{{ tApply('noSpotsWarning') }}</span>
          </div>

          <!-- Alert Successo Post-Invio (AC-US17-01, AC-US17-04) -->
          <div v-if="successMessage" class="p-5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs space-y-2 shadow-xs">
            <div class="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span>{{ tApply('applySuccessTitle') }}</span>
            </div>
            <p class="leading-relaxed">{{ tApply('applySuccessMsg') }}</p>
            <div class="pt-2 flex flex-wrap gap-3">
              <button
                @click="goBackToOffer"
                class="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-full transition text-xs"
              >
                {{ tApply('backToOffer') }}
              </button>
              <button
                @click="$router.push('/profile/applications')"
                class="px-4 py-1.5 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold rounded-full transition text-xs"
              >
                {{ tApply('viewAllApplications') }}
              </button>
            </div>
          </div>

          <!-- Alert Errore Operativo -->
          <div v-if="submitError" class="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs flex items-center justify-between shadow-xs">
            <div class="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span class="font-medium leading-relaxed">{{ submitError }}</span>
            </div>
            <button @click="submitError = null" class="text-rose-500 hover:text-rose-700 font-bold text-sm ml-2">&times;</button>
          </div>

          <!-- SEZIONE ALLEGATI E PULSANTI CONFORME A MU-FIG.14 -->
          <div class="space-y-4 pt-2">
            <!-- Nota informativa allegati facoltativi -->
            <p class="text-[11px] text-gray-500 italic text-center">
              {{ tApply('optionalDocsNote') }}
            </p>

            <!-- TASTO 1: Allega curriculum (MU-Fig.14) -->
            <div class="space-y-1.5">
              <button
                type="button"
                @click="triggerFileInput('cv')"
                :disabled="isFormBlocked"
                class="w-full py-3.5 px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-full transition text-center text-sm shadow-xs border border-gray-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>{{ tApply('attachCvBtn') }}</span>
              </button>
              <input
                type="file"
                ref="cvInputRef"
                @change="handleCvSelect"
                class="hidden"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              />

              <!-- Pill anteprima file CV selezionato -->
              <div v-if="selectedCv" class="p-2.5 bg-teal-50 border border-teal-200 rounded-2xl text-xs text-teal-900 flex items-center justify-between font-mono">
                <span class="truncate font-semibold">{{ selectedCv.name }} ({{ formatFileSize(selectedCv.size) }})</span>
                <button
                  type="button"
                  @click="selectedCv = null"
                  class="text-rose-600 hover:text-rose-800 font-bold text-sm ml-2"
                  :title="tApply('removeFile')"
                >
                  &times;
                </button>
              </div>
            </div>

            <!-- TASTO 2: Allega lettera di motivazione (MU-Fig.14) -->
            <div class="space-y-1.5">
              <button
                type="button"
                @click="triggerFileInput('coverLetter')"
                :disabled="isFormBlocked"
                class="w-full py-3.5 px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-full transition text-center text-sm shadow-xs border border-gray-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>{{ tApply('attachCoverLetterBtn') }}</span>
              </button>
              <input
                type="file"
                ref="coverLetterInputRef"
                @change="handleCoverLetterSelect"
                class="hidden"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              />

              <!-- Pill anteprima file lettera di motivazione -->
              <div v-if="selectedCoverLetter" class="p-2.5 bg-teal-50 border border-teal-200 rounded-2xl text-xs text-teal-900 flex items-center justify-between font-mono">
                <span class="truncate font-semibold">{{ selectedCoverLetter.name }} ({{ formatFileSize(selectedCoverLetter.size) }})</span>
                <button
                  type="button"
                  @click="selectedCoverLetter = null"
                  class="text-rose-600 hover:text-rose-800 font-bold text-sm ml-2"
                  :title="tApply('removeFile')"
                >
                  &times;
                </button>
              </div>
            </div>

            <!-- TASTO 3: Altri allegati (MU-Fig.14, max 3) -->
            <div class="space-y-1.5">
              <button
                type="button"
                @click="triggerFileInput('extra')"
                :disabled="isFormBlocked || extraFiles.length >= 3"
                class="w-full py-3.5 px-6 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-full transition text-center text-sm shadow-xs border border-gray-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                <span>{{ tApply('attachOtherDocsBtn') }} ({{ extraFiles.length }}/3)</span>
              </button>
              <input
                type="file"
                ref="extraInputRef"
                @change="handleExtraSelect"
                class="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
              />

              <!-- Elenco pill allegati extra aggiunti -->
              <div v-if="extraFiles.length > 0" class="space-y-1 pt-1">
                <div
                  v-for="(f, idx) in extraFiles"
                  :key="idx"
                  class="p-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs text-gray-800 flex items-center justify-between font-mono"
                >
                  <span class="truncate font-medium">#{{ idx + 1 }} {{ f.name }} ({{ formatFileSize(f.size) }})</span>
                  <button
                    type="button"
                    @click="removeExtraFile(idx)"
                    class="text-rose-600 hover:text-rose-800 font-bold text-sm ml-2"
                    :title="tApply('removeFile')"
                  >
                    &times;
                  </button>
                </div>
              </div>
            </div>

            <!-- TASTO 4: Invia candidatura primario teal (MU-Fig.14) -->
            <div class="pt-4">
              <button
                type="button"
                @click="submitApplication"
                :disabled="isFormBlocked || submitting"
                class="w-full py-4 px-8 rounded-full text-base font-extrabold shadow-md transition flex items-center justify-center space-x-2"
                :class="isFormBlocked || submitting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                  : 'bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-lg'"
              >
                <!-- Spinner di caricamento -->
                <svg v-if="submitting" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                <!-- Icona invio -->
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span>
                  {{ submitting
                    ? tApply('submittingApplication')
                    : (internship.hasApplied ? tApply('alreadyAppliedBtn') : tApply('submitApplicationBtn'))
                  }}
                </span>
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
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t, tApply } from '../states/language.js';

const router = useRouter();
const route = useRoute();

const internship = ref(null);
const loading = ref(true);
const error = ref(null);

const submitting = ref(false);
const submitError = ref(null);
const successMessage = ref(null);

// Riferimenti agli input file nascosti
const cvInputRef = ref(null);
const coverLetterInputRef = ref(null);
const extraInputRef = ref(null);

// File selezionati
const selectedCv = ref(null);
const selectedCoverLetter = ref(null);
const extraFiles = ref([]);

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const isFormBlocked = computed(() => {
  if (!internship.value) return true;
  return (
    internship.value.hasApplied ||
    internship.value.status === 'archived' ||
    internship.value.availableSpots === 0
  );
});

// Carica dettagli offerta per ricavare contatore concorrenza e stato
const loadInternship = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/${route.params.id}`, {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      internship.value = await res.json();
    } else {
      const err = await res.json().catch(() => ({}));
      error.value = err.error || tApply('errorLoadingOffer');
    }
  } catch (e) {
    console.error('Errore recupero offerta per candidatura:', e);
    error.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

const triggerFileInput = (type) => {
  if (isFormBlocked.value) return;
  if (type === 'cv' && cvInputRef.value) cvInputRef.value.click();
  if (type === 'coverLetter' && coverLetterInputRef.value) coverLetterInputRef.value.click();
  if (type === 'extra' && extraInputRef.value) extraInputRef.value.click();
};

const validateFile = (file, allowedExts) => {
  if (!file) return false;
  submitError.value = null;

  if (file.size > MAX_SIZE_BYTES) {
    submitError.value = `${file.name}: ${tApply('validationFileTooBig')}`;
    return false;
  }

  const ext = '.' + file.name.split('.').pop().toLowerCase();
  if (!allowedExts.includes(ext)) {
    submitError.value = `${file.name}: ${tApply('validationInvalidType')} ${allowedExts.join(', ')}`;
    return false;
  }

  return true;
};

const handleCvSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    if (validateFile(files[0], ['.pdf', '.doc', '.docx'])) {
      selectedCv.value = files[0];
    }
  }
};

const handleCoverLetterSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    if (validateFile(files[0], ['.pdf', '.doc', '.docx'])) {
      selectedCoverLetter.value = files[0];
    }
  }
};

const handleExtraSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    if (extraFiles.value.length >= 3) {
      submitError.value = tApply('validationMaxExtra');
      return;
    }
    const file = files[0];
    if (validateFile(file, ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'])) {
      extraFiles.value.push(file);
    }
    if (extraInputRef.value) extraInputRef.value.value = '';
  }
};

const removeExtraFile = (idx) => {
  extraFiles.value.splice(idx, 1);
};

// Invio Candidatura Rapida (AC-US17-01, AC-US17-04)
const submitApplication = async () => {
  if (isFormBlocked.value || submitting.value) return;

  submitting.value = true;
  submitError.value = null;
  successMessage.value = null;

  try {
    const formData = new FormData();

    if (selectedCv.value) {
      formData.append('cv', selectedCv.value);
    }

    if (selectedCoverLetter.value) {
      formData.append('coverLetter', selectedCoverLetter.value);
    }

    if (extraFiles.value && extraFiles.value.length > 0) {
      extraFiles.value.forEach((f) => {
        formData.append('extraAttachments', f);
      });
    }

    // Nota: non impostiamo manualmente Content-Type per lasciare che fetch configuri il boundary
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/${route.params.id}/apply`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
      body: formData,
    });

    if (res.status === 201) {
      const data = await res.json();
      // Aggiornamento immediato dello stato e del contatore concorrenza in tempo reale (AC-US17-04)
      if (internship.value) {
        internship.value.hasApplied = true;
        if (data.applicationsCount !== undefined) {
          internship.value.applicationsCount = data.applicationsCount;
        }
      }
      successMessage.value = tApply('applySuccessTitle');
      // Reset dei file selezionati
      selectedCv.value = null;
      selectedCoverLetter.value = null;
      extraFiles.value = [];
    } else if (res.status === 409) {
      // Candidatura già inviata in precedenza
      if (internship.value) {
        internship.value.hasApplied = true;
      }
      const err = await res.json().catch(() => ({}));
      submitError.value = err.error || tApply('alreadyAppliedWarning');
    } else {
      const err = await res.json().catch(() => ({}));
      submitError.value = err.error || tApply('errorSubmitting');
    }
  } catch (e) {
    console.error('Errore invio candidatura:', e);
    submitError.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    submitting.value = false;
  }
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

const goBackToOffer = () => {
  router.push(`/internships/${route.params.id}`);
};

const goHome = () => {
  router.push('/student/dashboard');
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'student') {
    router.push('/');
    return;
  }
  loadInternship();
});
</script>
