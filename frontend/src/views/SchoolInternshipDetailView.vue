<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore conforme a visual identity S.T.E.P. -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center" :title="t('Torna alle richieste', 'Back to requests')">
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

    <!-- Contenuto Principale (MU-Fig.29) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <!-- Intestazione pagina -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tSchoolReq('detailPageTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ tSchoolReq('detailPageSubtitle') }}
            </p>
          </div>
          <button
            @click="goBack"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
          >
            <span>&larr;</span>
            <span>{{ tSchoolReq('backToRequests') }}</span>
          </button>
        </div>

        <!-- Alert Notifiche Successo ed Errore -->
        <div v-if="successMessage" class="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-center justify-between text-sm shadow-sm">
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{{ successMessage }}</span>
          </div>
          <button @click="successMessage = null" class="text-emerald-500 hover:text-emerald-700 text-xs font-bold">&times;</button>
        </div>

        <div v-if="errorMessage" class="mb-6 bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-2xl flex items-center justify-between text-sm shadow-sm">
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ errorMessage }}</span>
          </div>
          <button @click="errorMessage = null" class="text-rose-500 hover:text-rose-700 text-xs font-bold">&times;</button>
        </div>

        <!-- Indicatore di caricamento -->
        <div v-if="loading" class="text-center py-20">
          <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent mb-3"></div>
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento dettagli pratica...', 'Loading application details...') }}</p>
        </div>

        <!-- Dettaglio pratica caricato -->
        <div v-else-if="requestData" class="space-y-8">
          <!-- Schede Informative Sintetiche -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Card Candidato -->
            <div class="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
              <p class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                {{ tSchoolReq('studentInfoSection') }}
              </p>
              <h4 class="text-sm font-bold text-gray-900">{{ requestData.studentName }} {{ requestData.studentSurname }}</h4>
              <p class="text-gray-600">{{ requestData.studentEmail }}</p>
              <p v-if="requestData.degreeCourse"><strong>{{ t('Corso:', 'Course:') }}</strong> {{ requestData.degreeCourse }}</p>
              <p v-if="requestData.targetLevel"><strong>{{ t('Livello:', 'Level:') }}</strong> <span class="capitalize">{{ requestData.targetLevel }}</span></p>
            </div>

            <!-- Card Azienda Ospitante -->
            <div class="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
              <p class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                {{ tSchoolReq('companyInfoSection') }}
              </p>
              <h4 class="text-sm font-bold text-gray-900">{{ requestData.companyName }}</h4>
              <p class="text-gray-600">{{ requestData.companyEmail }}</p>
              <p v-if="requestData.sector"><strong>{{ t('Settore:', 'Sector:') }}</strong> {{ requestData.sector }}</p>
            </div>

            <!-- Card Offerta di Tirocinio -->
            <div class="p-5 bg-gray-50 rounded-2xl border border-gray-200 text-xs space-y-2">
              <p class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-full inline-block">
                {{ tSchoolReq('internshipInfoSection') }}
              </p>
              <h4 class="text-sm font-bold text-gray-900 truncate">{{ requestData.internshipTitle }}</h4>
              <p v-if="requestData.startDate && requestData.endDate" class="text-gray-600">
                {{ formatDate(requestData.startDate) }} &rarr; {{ formatDate(requestData.endDate) }}
              </p>
              <p v-if="requestData.workMode"><strong>{{ t('Modalità:', 'Mode:') }}</strong> <span class="capitalize">{{ requestData.workMode }}</span></p>
              <p><strong>{{ t('Stato pratica:', 'Status:') }}</strong> <span class="font-bold text-blue-700 uppercase">{{ requestData.status }}</span></p>
            </div>
          </div>

          <!-- Griglia a Due Colonne Conforme a MU-Fig.29 -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start pt-2">
            <!-- Box Sinistro: Documentazione Tirocinio (MU-Fig.29) -->
            <div class="bg-gray-50 border border-gray-200 rounded-3xl p-6 flex flex-col justify-between min-h-[360px] shadow-sm">
              <div>
                <h3 class="text-base font-bold text-gray-900 mb-4 pb-3 border-b border-gray-200 flex items-center justify-between">
                  <span>{{ tSchoolReq('documentationTitle') }} Tirocinio{{ requestData.id.slice(-6).toUpperCase() }}</span>
                  <span class="text-xs font-bold text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                    {{ availableDocs.length }}
                  </span>
                </h3>

                <!-- Se non ci sono documenti allegati -->
                <div v-if="availableDocs.length === 0" class="text-center py-10 text-gray-500 text-xs italic">
                  {{ tSchoolReq('noDocumentsAttached') }}
                </div>

                <!-- Elenco Documenti con quadratino di selezione verde pieno conforme a MU-Fig.29 -->
                <div v-else class="space-y-2.5">
                  <div
                    v-for="doc in availableDocs"
                    :key="doc.key"
                    @click="selectedDoc = doc"
                    :class="[
                      selectedDoc?.key === doc.key
                        ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-1 ring-teal-500'
                        : 'border-gray-200 bg-white hover:bg-gray-100/70'
                    ]"
                    class="p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between text-xs"
                  >
                    <div class="flex items-center space-x-3 truncate pr-2">
                      <!-- Quadratino di selezione verde pieno conforme a MU-Fig.29 -->
                      <div
                        :class="selectedDoc?.key === doc.key ? 'bg-teal-600 border-teal-600' : 'bg-white border-gray-300'"
                        class="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition"
                      >
                        <svg v-if="selectedDoc?.key === doc.key" class="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                        </svg>
                      </div>

                      <div class="truncate">
                        <p class="font-bold text-gray-900 truncate">{{ doc.label }}</p>
                        <p class="text-[11px] text-gray-500 font-mono truncate">
                          {{ doc.filename }} &bull; {{ formatFileSize(doc.size) }}
                        </p>
                      </div>
                    </div>

                    <span class="text-[10px] uppercase font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full shrink-0">
                      {{ doc.extension }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Indicazione di selezione in basso a sinistra -->
              <div class="mt-4 pt-3 border-t border-gray-200 text-[11px] text-gray-500 italic">
                {{ selectedDoc ? selectedDoc.filename : tSchoolReq('selectDocPrompt') }}
              </div>
            </div>

            <!-- Box Destro: Azioni Pratica e Documento (MU-Fig.29) -->
            <div class="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm min-h-[360px] flex flex-col justify-between space-y-6">
              <div>
                <h3 class="text-base font-bold text-gray-900 mb-2 pb-2 border-b border-gray-100">
                  {{ tSchoolReq('actionsPanelTitle') }}
                </h3>
                <p class="text-xs text-gray-500 leading-relaxed mb-4">
                  {{ t('Verifica gli allegati della pratica formativa prima di confermare l’attivazione ufficiale del tirocinio o procedere al rifiuto motivato.', 'Verify the application attachments before formally approving the internship or proceeding with rejection.') }}
                </p>

                <!-- 1. Scarica Documento Selezionato (MU-Fig.29) -->
                <div class="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 mb-6">
                  <p class="text-xs font-bold text-gray-800">
                    {{ selectedDoc ? selectedDoc.label : t('Nessun documento selezionato', 'No document selected') }}
                  </p>
                  <p class="text-[11px] text-gray-500 truncate font-mono">
                    {{ selectedDoc ? selectedDoc.filename : tSchoolReq('selectDocPrompt') }}
                  </p>
                  <button
                    type="button"
                    @click="handleDownloadDoc"
                    :disabled="!selectedDoc || downloadingDoc"
                    class="w-full py-3 px-5 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2"
                    :class="selectedDoc && !downloadingDoc
                      ? 'bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-60 border border-gray-300'"
                  >
                    <svg v-if="downloadingDoc" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <span>{{ downloadingDoc ? tSchoolReq('downloadingDoc') : tSchoolReq('downloadDocBtn') }}</span>
                  </button>
                </div>
              </div>

              <!-- 2. Pulsanti Approva / Rifiuta Tirocinio (MU-Fig.29) -->
              <div v-if="requestData.status === 'awaiting_school'" class="space-y-3 pt-2 border-t border-gray-100">
                <!-- Approva tirocinio -->
                <button
                  type="button"
                  @click="showApproveModal = true"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>{{ tSchoolReq('approveBtn') }}</span>
                </button>

                <!-- Rifiuta tirocinio -->
                <button
                  type="button"
                  @click="openRejectModal"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-rose-500 hover:bg-rose-600 text-white cursor-pointer hover:shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span>{{ tSchoolReq('rejectBtn') }}</span>
                </button>
              </div>

              <!-- Stato se già approvato o rifiutato -->
              <div v-else class="p-3 bg-gray-50 rounded-xl text-center text-xs font-bold text-gray-500 border">
                {{ t('Questa pratica è già stata gestita con stato:', 'This application has already been processed with status:') }}
                <span class="uppercase text-teal-800 ml-1">{{ requestData.status }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Modale di Conferma Approvazione Tirocinio -->
        <div v-if="showApproveModal" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 text-center">
            <div class="w-12 h-12 rounded-full bg-teal-100 text-teal-700 mx-auto flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 class="text-base font-bold text-gray-900">{{ tSchoolReq('approveModalTitle') }}</h3>
            <p class="text-xs text-gray-600 leading-relaxed">{{ tSchoolReq('approveModalMsg') }}</p>
            <div class="p-3 bg-gray-50 rounded-xl border text-xs text-gray-800 text-left space-y-1">
              <p><strong>{{ t('Candidato:', 'Candidate:') }}</strong> {{ requestData?.studentName }} {{ requestData?.studentSurname }}</p>
              <p><strong>{{ t('Azienda:', 'Company:') }}</strong> {{ requestData?.companyName }}</p>
              <p><strong>{{ t('Tirocinio:', 'Internship:') }}</strong> {{ requestData?.internshipTitle }}</p>
            </div>

            <div class="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                @click="showApproveModal = false"
                class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition"
              >
                {{ tSchoolReq('cancelBtn') }}
              </button>
              <button
                type="button"
                @click="handleApprove"
                :disabled="actionLoading"
                class="px-5 py-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white rounded-full text-xs font-bold transition shadow-xs flex items-center space-x-1.5"
              >
                <svg v-if="actionLoading" class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                <span>{{ actionLoading ? tSchoolReq('approvingBtn') : tSchoolReq('confirmApproveBtn') }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Modale di Rifiuto con Motivazione Obbligatoria -->
        <div v-if="showRejectModal" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-4">
            <div class="flex items-center justify-between border-b pb-3">
              <h3 class="text-base font-bold text-gray-900 flex items-center space-x-2 text-rose-600">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>{{ tSchoolReq('rejectModalTitle') }}</span>
              </h3>
              <button @click="showRejectModal = false" class="text-gray-400 hover:text-gray-600 font-bold">&times;</button>
            </div>

            <p class="text-xs text-gray-600 leading-relaxed">{{ tSchoolReq('rejectModalMsg') }}</p>

            <form @submit.prevent="handleReject" class="space-y-3">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">
                  {{ tSchoolReq('rejectionReasonLabel') }}
                </label>
                <textarea
                  v-model="rejectionReasonText"
                  required
                  rows="3"
                  :placeholder="tSchoolReq('rejectionReasonPlaceholder')"
                  class="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-500 text-xs text-gray-900 resize-none"
                ></textarea>
              </div>

              <div class="flex items-center justify-end space-x-3 pt-2 border-t">
                <button
                  type="button"
                  @click="showRejectModal = false"
                  class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition"
                >
                  {{ tSchoolReq('cancelBtn') }}
                </button>
                <button
                  type="submit"
                  :disabled="actionLoading || !rejectionReasonText.trim()"
                  class="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition shadow-xs flex items-center space-x-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg v-if="actionLoading" class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{{ actionLoading ? tSchoolReq('rejectingBtn') : tSchoolReq('confirmRejectBtn') }}</span>
                </button>
              </div>
            </form>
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
import { languageState, setLanguage, t, tSchoolReq } from '../states/language.js';

const router = useRouter();
const route = useRoute();

const requestData = ref(null);
const loading = ref(true);
const selectedDoc = ref(null);

const downloadingDoc = ref(false);
const actionLoading = ref(false);
const successMessage = ref(null);
const errorMessage = ref(null);

const showApproveModal = ref(false);
const showRejectModal = ref(false);
const rejectionReasonText = ref('');

// Estrazione della lista dei documenti disponibili allegati dal candidato
const availableDocs = computed(() => {
  if (!requestData.value) return [];
  const list = [];

  if (requestData.value.cv && requestData.value.cv.filename) {
    list.push({
      key: 'cv',
      docType: 'cv',
      label: tSchoolReq('cvLabel'),
      filename: requestData.value.cv.filename,
      size: requestData.value.cv.size,
      extension: requestData.value.cv.filename.split('.').pop() || 'PDF',
    });
  }

  if (requestData.value.coverLetter && requestData.value.coverLetter.filename) {
    list.push({
      key: 'coverLetter',
      docType: 'coverLetter',
      label: tSchoolReq('coverLetterLabel'),
      filename: requestData.value.coverLetter.filename,
      size: requestData.value.coverLetter.size,
      extension: requestData.value.coverLetter.filename.split('.').pop() || 'PDF',
    });
  }

  if (Array.isArray(requestData.value.extraAttachments)) {
    requestData.value.extraAttachments.forEach((att, idx) => {
      list.push({
        key: `extra_${idx}`,
        docType: 'extraAttachments',
        index: att.index !== undefined ? att.index : idx,
        label: `${tSchoolReq('extraAttachmentLabel')} #${idx + 1}`,
        filename: att.filename,
        size: att.size,
        extension: att.filename.split('.').pop() || 'FILE',
      });
    });
  }

  return list;
});

const fetchDetail = async () => {
  loading.value = true;
  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${route.params.id}`, {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      requestData.value = await res.json();
      // Preseleziona il primo documento se disponibile
      if (availableDocs.value.length > 0 && !selectedDoc.value) {
        selectedDoc.value = availableDocs.value[0];
      }
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolReq('errorLoading');
    }
  } catch (e) {
    console.error('Errore recupero dettaglio pratica:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

// 1. Download Documento Selezionato
const handleDownloadDoc = async () => {
  if (!selectedDoc.value || downloadingDoc.value) return;

  downloadingDoc.value = true;
  errorMessage.value = null;

  try {
    let url = `https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${route.params.id}/documents/${selectedDoc.value.docType}`;
    if (selectedDoc.value.docType === 'extraAttachments' && selectedDoc.value.index !== undefined) {
      url += `?index=${selectedDoc.value.index}`;
    }

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      let filename = selectedDoc.value.filename || 'allegato.pdf';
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
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || t('Errore durante il download dell’allegato.', 'Error downloading attachment.');
    }
  } catch (e) {
    console.error('Errore download allegato:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    downloadingDoc.value = false;
  }
};

// 2. Approva Tirocinio
const handleApprove = async () => {
  if (actionLoading.value) return;

  actionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${route.params.id}/approve`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      successMessage.value = tSchoolReq('approveSuccess');
      showApproveModal.value = false;
      await fetchDetail();
      setTimeout(() => {
        router.push('/school/internship-requests');
      }, 1500);
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolReq('errorAction');
    }
  } catch (e) {
    console.error('Errore approvazione tirocinio:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    actionLoading.value = false;
  }
};

// 3. Rifiuta Tirocinio
const openRejectModal = () => {
  rejectionReasonText.value = '';
  showRejectModal.value = true;
};

const handleReject = async () => {
  if (!rejectionReasonText.value.trim() || actionLoading.value) return;

  actionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${route.params.id}/reject`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loggedUser.token}`,
      },
      body: JSON.stringify({
        rejectionReason: rejectionReasonText.value.trim(),
      }),
    });

    if (res.ok) {
      successMessage.value = tSchoolReq('rejectSuccess');
      showRejectModal.value = false;
      rejectionReasonText.value = '';
      await fetchDetail();
      setTimeout(() => {
        router.push('/school/internship-requests');
      }, 1500);
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolReq('errorAction');
    }
  } catch (e) {
    console.error('Errore rifiuto tirocinio:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    actionLoading.value = false;
  }
};

const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(languageState.lang === 'en' ? 'en-US' : 'it-IT');
};

const goBack = () => {
  router.push('/school/internship-requests');
};

const goHome = () => {
  router.push('/school/dashboard');
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'school') {
    router.push('/');
    return;
  }
  fetchDetail();
});
</script>
