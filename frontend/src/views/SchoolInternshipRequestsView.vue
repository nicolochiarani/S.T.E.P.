<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore conforme a visual identity S.T.E.P. -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center" :title="t('Torna alla dashboard scuola', 'Back to school dashboard')">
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

    <!-- Contenuto Principale (MU-Fig.28) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <!-- Intestazione pagina -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tSchoolReq('requestsPageTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ tSchoolReq('requestsPageSubtitle') }}
            </p>
          </div>
          <button
            @click="goBack"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
          >
            <span>&larr;</span>
            <span>{{ t('Dashboard Scuola', 'School Dashboard') }}</span>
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

        <!-- Griglia a Due Colonne (MU-Fig.28) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Box Sinistro: Richieste di tirocinio in sospeso (MU-Fig.28) -->
          <div class="bg-gray-50 border border-gray-200 rounded-3xl p-6 flex flex-col justify-between min-h-[460px] shadow-sm">
            <div>
              <div class="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                <h3 class="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <span>{{ tSchoolReq('pendingRequestsTitle') }}</span>
                </h3>
                <span class="text-xs font-bold text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                  {{ requests.length }}
                </span>
              </div>

              <!-- Indicatore di caricamento -->
              <div v-if="loading" class="text-center py-12">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-3 border-teal-600 border-t-transparent mb-2"></div>
                <p class="text-xs text-gray-500">{{ t('Caricamento richieste...', 'Loading requests...') }}</p>
              </div>

              <!-- Stato vuoto se nessuna richiesta in sospeso (UC-13 eccezione 1) -->
              <div v-else-if="requests.length === 0" class="text-center py-12 text-gray-500 text-sm">
                <div class="w-14 h-14 mx-auto mb-3 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p class="font-bold text-gray-800 mb-1">{{ tSchoolReq('noPendingRequests') }}</p>
                <p class="text-xs text-gray-500 max-w-xs mx-auto">
                  {{ t('Quando un’azienda pre-accetterà la candidatura di un tuo studente, la pratica apparirà qui per la conferma formale.', 'When a company pre-accepts a student application, the request will appear here for formal confirmation.') }}
                </p>
              </div>

              <!-- Elenco con selezione interattiva (MU-Fig.28) -->
              <div v-else class="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                <div
                  v-for="req in requests"
                  :key="req.id"
                  @click="selectRequest(req)"
                  :class="[
                    selectedRequest?.id === req.id
                      ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-1 ring-teal-500'
                      : 'border-gray-200 bg-white hover:bg-gray-100/70'
                  ]"
                  class="p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between text-xs"
                >
                  <div class="flex items-center space-x-3 truncate pr-2">
                    <!-- Quadratino di selezione verde pieno conforme al mockup MU-Fig.28 -->
                    <div
                      :class="selectedRequest?.id === req.id ? 'bg-teal-600 border-teal-600' : 'bg-white border-gray-300'"
                      class="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition"
                    >
                      <svg v-if="selectedRequest?.id === req.id" class="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>

                    <div class="truncate">
                      <!-- Nome e identificativo conforme a MU-Fig.28 es. Tirocinio032433 -->
                      <p class="font-bold text-gray-900 truncate">
                        Tirocinio{{ req.id.slice(-6).toUpperCase() }}
                      </p>
                      <p class="text-[11px] text-teal-800 font-semibold truncate">
                        {{ req.studentName }} {{ req.studentSurname }} &bull; {{ req.internshipTitle }}
                      </p>
                      <p class="text-[10px] text-gray-500 truncate">
                        {{ req.companyName }} &bull; {{ formatDate(req.updatedAt || req.createdAt) }}
                      </p>
                    </div>
                  </div>

                  <!-- Badge Stato -->
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-blue-200 bg-blue-50 text-blue-700 shrink-0">
                    {{ tSchoolReq('statusAwaitingSchool') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Conteggio totale in basso -->
            <div class="mt-4 pt-3 border-t border-gray-200 text-[11px] text-gray-500 flex justify-between items-center">
              <span>{{ tSchoolReq('totalRequestsCount') }}</span>
              <span class="font-bold text-gray-700">{{ requests.length }}</span>
            </div>
          </div>

          <!-- Box Destro: Azioni sulla Richiesta Selezionata (MU-Fig.28) -->
          <div class="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm min-h-[460px] flex flex-col justify-between">
            <!-- Se nessuna richiesta è selezionata -->
            <div v-if="!selectedRequest" class="text-center py-20 text-gray-400 my-auto">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
              <p class="text-xs max-w-xs mx-auto leading-relaxed">
                {{ tSchoolReq('selectRequestPrompt') }}
              </p>
            </div>

            <!-- Se una richiesta è selezionata: Dettagli sintetici e Pulsanti Azione -->
            <div v-else class="space-y-6">
              <div>
                <div class="flex items-start justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
                  <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                      Tirocinio{{ selectedRequest.id.slice(-6).toUpperCase() }}
                    </span>
                    <h3 class="text-lg font-black text-gray-900 mt-1 leading-snug">
                      {{ selectedRequest.internshipTitle }}
                    </h3>
                    <p class="text-xs text-teal-700 font-semibold mt-0.5">
                      {{ selectedRequest.studentName }} {{ selectedRequest.studentSurname }} ({{ selectedRequest.studentEmail }})
                    </p>
                  </div>
                  <span class="px-2.5 py-1 rounded-full text-xs font-bold border border-blue-200 bg-blue-50 text-blue-700 shrink-0">
                    {{ tSchoolReq('statusAwaitingSchool') }}
                  </span>
                </div>

                <div class="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 text-xs text-gray-600 space-y-1.5 font-sans">
                  <p><strong>{{ t('Azienda ospitante:', 'Host company:') }}</strong> {{ selectedRequest.companyName }} ({{ selectedRequest.companyEmail }})</p>
                  <p v-if="selectedRequest.degreeCourse"><strong>{{ t('Corso di studi:', 'Degree course:') }}</strong> {{ selectedRequest.degreeCourse }}</p>
                  <p v-if="selectedRequest.sector"><strong>{{ t('Settore:', 'Sector:') }}</strong> {{ selectedRequest.sector }}</p>
                  <p v-if="selectedRequest.startDate && selectedRequest.endDate">
                    <strong>{{ t('Periodo previsto:', 'Expected period:') }}</strong>
                    {{ formatDate(selectedRequest.startDate) }} &rarr; {{ formatDate(selectedRequest.endDate) }}
                  </p>
                </div>
              </div>

              <!-- Tre Pulsanti Azione Conformi a MU-Fig.28 -->
              <div class="space-y-3 pt-2">
                <!-- 1. Visualizza dettagli (naviga a MU-Fig.29) -->
                <button
                  type="button"
                  @click="goToDetail"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>{{ tSchoolReq('viewDetailsBtn') }}</span>
                </button>

                <!-- 2. Approva tirocinio -->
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

                <!-- 3. Rifiuta tirocinio (Rosso conforme a MU-Fig.28) -->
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
            <div class="p-3 bg-gray-50 rounded-xl border text-xs text-gray-800">
              <p class="font-bold">{{ selectedRequest?.studentName }} {{ selectedRequest?.studentSurname }}</p>
              <p class="text-gray-500 font-mono">{{ selectedRequest?.internshipTitle }} &bull; {{ selectedRequest?.companyName }}</p>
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
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t, tSchoolReq } from '../states/language.js';

const router = useRouter();

const requests = ref([]);
const loading = ref(true);
const selectedRequest = ref(null);

const actionLoading = ref(false);
const successMessage = ref(null);
const errorMessage = ref(null);

const showApproveModal = ref(false);
const showRejectModal = ref(false);
const rejectionReasonText = ref('');

const fetchRequests = async () => {
  loading.value = true;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      requests.value = Array.isArray(data) ? data : [];
      if (selectedRequest.value && !requests.value.find((r) => r.id === selectedRequest.value.id)) {
        selectedRequest.value = null;
      }
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolReq('errorLoading');
    }
  } catch (e) {
    console.error('Errore recupero richieste di tirocinio:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

const selectRequest = (req) => {
  selectedRequest.value = req;
  errorMessage.value = null;
  successMessage.value = null;
};

const goToDetail = () => {
  if (selectedRequest.value) {
    router.push(`/school/internship-requests/${selectedRequest.value.id}`);
  }
};

// 1. Approvazione tirocinio
const handleApprove = async () => {
  if (!selectedRequest.value || actionLoading.value) return;

  actionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${selectedRequest.value.id}/approve`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      successMessage.value = tSchoolReq('approveSuccess');
      showApproveModal.value = false;
      selectedRequest.value = null;
      await fetchRequests();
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

// 2. Rifiuto tirocinio
const openRejectModal = () => {
  rejectionReasonText.value = '';
  showRejectModal.value = true;
};

const handleReject = async () => {
  if (!selectedRequest.value || !rejectionReasonText.value.trim() || actionLoading.value) return;

  actionLoading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/internship-requests/${selectedRequest.value.id}/reject`, {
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
      selectedRequest.value = null;
      rejectionReasonText.value = '';
      await fetchRequests();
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

const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString(languageState.lang === 'en' ? 'en-US' : 'it-IT');
};

const goBack = () => {
  router.push('/school/dashboard');
};

const goHome = () => {
  router.push('/school/dashboard');
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'school') {
    router.push('/');
    return;
  }
  fetchRequests();
});
</script>
