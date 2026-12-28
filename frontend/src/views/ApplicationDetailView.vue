<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800">S.T.E.P</h1>
      <button @click="$router.push('/company/dashboard')" class="text-gray-600 hover:text-gray-900 transition">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale -->
    <main class="flex-grow p-6 max-w-5xl w-full mx-auto pb-16">
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-800"></div>
      </div>

      <div v-else-if="application">
        <!-- Alert Errori / Successi -->
        <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="mb-6 p-4 bg-green-100 text-green-800 rounded-2xl text-sm font-medium border border-green-200">
          {{ successMessage }}
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Sezione Sinistra (Profilo Studente - Teal Card) -->
          <div class="lg:col-span-2 bg-teal-50 border border-teal-150 rounded-3xl p-6 shadow-sm space-y-6">
            <div class="flex items-start gap-4">
              <img
                :src="application.profilePicture || 'https://via.placeholder.com/150'"
                alt="Profile Picture"
                class="w-16 h-16 rounded-full object-cover border-2 border-teal-600 shadow"
              />
              <div class="space-y-1">
                <span
                  :class="{
                    'bg-yellow-100 text-yellow-800 border-yellow-200': application.status === 'pending',
                    'bg-blue-100 text-blue-800 border-blue-200': application.status === 'awaiting_school',
                    'bg-green-100 text-green-800 border-green-200': application.status === 'active',
                    'bg-red-100 text-red-800 border-red-200': application.status === 'rejected',
                    'bg-gray-100 text-gray-800 border-gray-200': application.status === 'cancelled' || application.status === 'completed',
                  }"
                  class="inline-block px-2.5 py-0.5 text-[10px] font-extrabold rounded-full uppercase border tracking-wider"
                >
                  {{ formatStatus(application.status) }}
                </span>
                <h2 class="text-2xl font-black text-teal-950">{{ application.studentName }} {{ application.studentSurname }}</h2>
                <p class="text-sm text-teal-800 font-bold">{{ application.degreeCourse }} ({{ formatTargetLevel(application.targetLevel) }})</p>
                <p class="text-xs text-teal-600 font-medium">{{ application.schoolName }}</p>
              </div>
            </div>

            <!-- Descrizione Studente -->
            <div class="border-t border-teal-100 pt-4 space-y-2">
              <h3 class="text-sm font-black uppercase text-teal-900 tracking-wider">{{ t('Descrizione Profilo', 'Profile Description') }}</h3>
              <p class="text-sm text-gray-700 leading-relaxed bg-white/50 p-4 rounded-2xl border border-teal-100">
                {{ application.description || t('Nessuna descrizione inserita dallo studente.', 'No description provided by the student.') }}
              </p>
            </div>

            <!-- Storico Tirocini completati -->
            <div class="border-t border-teal-100 pt-4 space-y-4">
              <h3 class="text-sm font-black uppercase text-teal-900 tracking-wider">{{ t('Storico Tirocini e Feedback', 'Internships History & Feedback') }}</h3>
              <div v-if="application.completedInternships && application.completedInternships.length > 0" class="space-y-3">
                <div
                  v-for="(comp, i) in application.completedInternships"
                  :key="i"
                  class="bg-white/80 p-4 rounded-2xl border border-teal-100 space-y-1"
                >
                  <h4 class="text-sm font-bold text-teal-950">{{ comp.internshipTitle }}</h4>
                  <p class="text-xs text-teal-800 font-medium">{{ comp.companyName }}</p>
                  <p class="text-xs text-gray-600 italic bg-gray-50 p-2.5 rounded-xl mt-2 border">
                    "{{ comp.feedback }}"
                  </p>
                </div>
              </div>
              <p v-else class="text-xs text-gray-500 italic">
                {{ t('Nessun tirocinio completato in precedenza.', 'No previously completed internships.') }}
              </p>
            </div>

            <!-- Sezione rejectionReason (se presente) -->
            <div v-if="application.status === 'rejected' && application.rejectionReason" class="border-t border-red-100 pt-4 space-y-2">
              <h3 class="text-sm font-black uppercase text-red-800 tracking-wider">{{ t('Motivazione del Rifiuto', 'Rejection Reason') }}</h3>
              <p class="text-sm text-red-700 leading-relaxed bg-red-50 p-4 rounded-2xl border border-red-100 italic">
                "{{ application.rejectionReason }}"
              </p>
            </div>
          </div>

          <!-- Sezione Destra (Documenti e Azioni - Grigio Card) -->
          <div class="space-y-6">
            <!-- Documenti allegati -->
            <div class="bg-gray-100 border border-gray-200 rounded-3xl p-6 shadow-sm space-y-4">
              <h3 class="text-sm font-black uppercase text-gray-800 tracking-wider mb-2">{{ t('Documenti Allegati', 'Attached Documents') }}</h3>

              <div class="space-y-3">
                <!-- CV Button -->
                <button
                  v-if="application.cv"
                  @click="viewDocument('cv')"
                  class="w-full flex items-center justify-between p-3 bg-white hover:bg-gray-50 border rounded-2xl shadow-sm text-left transition font-semibold text-xs text-gray-800"
                >
                  <span class="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Curriculum Vitae
                  </span>
                  <span class="text-[10px] text-gray-400 uppercase font-bold">{{ t('Vedi PDF', 'View PDF') }}</span>
                </button>

                <!-- Letter Button -->
                <button
                  v-if="application.coverLetter"
                  @click="viewDocument('coverLetter')"
                  class="w-full flex items-center justify-between p-3 bg-white hover:bg-gray-50 border rounded-2xl shadow-sm text-left transition font-semibold text-xs text-gray-800"
                >
                  <span class="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Lettera di Motivazione
                  </span>
                  <span class="text-[10px] text-gray-400 uppercase font-bold">{{ t('Vedi PDF', 'View PDF') }}</span>
                </button>

                <!-- Allegati Extra -->
                <div v-if="application.extraAttachments && application.extraAttachments.length > 0" class="space-y-2 pt-2 border-t">
                  <span class="text-[10px] uppercase font-black text-gray-400 tracking-wider block">{{ t('Allegati Extra', 'Extra Attachments') }}</span>
                  <button
                    v-for="(extra, idx) in application.extraAttachments"
                    :key="idx"
                    @click="downloadExtraAttachment(idx)"
                    class="w-full flex items-center justify-between p-3 bg-white hover:bg-gray-50 border rounded-2xl shadow-sm text-left transition font-semibold text-xs text-gray-800"
                  >
                    <span class="flex items-center gap-2 truncate max-w-[80%]">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      {{ extra.filename }}
                    </span>
                    <span class="text-[10px] text-gray-400 uppercase font-bold">{{ formatSize(extra.size) }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Pulsanti Azione -->
            <div v-if="application.status === 'pending'" class="space-y-3">
              <button
                @click="openAcceptModal"
                class="w-full py-3 px-6 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-2xl shadow transition text-center text-sm"
              >
                {{ t('Accetta Candidato', 'Accept Candidate') }}
              </button>
              <button
                @click="openRejectModal"
                class="w-full py-3 px-6 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold rounded-2xl shadow-sm transition text-center text-sm"
              >
                {{ t('Rifiuta Candidato', 'Reject Candidate') }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-12">
        <p class="text-gray-500 font-medium">{{ t('Impossibile caricare i dettagli della candidatura.', 'Unable to load application details.') }}</p>
      </div>
    </main>

    <!-- Modal Conferma Accettazione -->
    <div v-if="showAcceptModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-fade-in space-y-4">
        <h3 class="text-lg font-black text-gray-900 uppercase">
          {{ t('Conferma Pre-Accettazione', 'Confirm Pre-Acceptance') }}
        </h3>
        <p class="text-sm text-gray-600 leading-relaxed">
          {{ t('Sei sicuro di voler pre-accettare la candidatura di', 'Are you sure you want to pre-accept the application of') }}
          <strong class="text-teal-800">{{ application?.studentName }} {{ application?.studentSurname }}</strong>?
        </p>
        <p class="text-xs text-teal-700 bg-teal-50 p-3 rounded-xl border border-teal-150">
          {{ t('La pre-accettazione ridurrà di 1 i posti disponibili per l\'offerta di tirocinio ed avvierà automaticamente la notifica digitale tramite email verso lo studente e la scuola per la firma formale.', 'Pre-acceptance will reduce available spots of the offer by 1 and automatically start the digital email notifications to both the student and the school for formal signature.') }}
        </p>
        <div class="flex justify-end gap-3 pt-2">
          <button
            @click="closeAcceptModal"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition"
          >
            {{ t('Annulla', 'Cancel') }}
          </button>
          <button
            @click="confirmAccept"
            :disabled="actionLoading"
            class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-50"
          >
            {{ actionLoading ? t('Pre-accettazione...', 'Pre-accepting...') : t('Pre-Accetta Candidato', 'Pre-Accept Candidate') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Rifiuto Candidato -->
    <div v-if="showRejectModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-fade-in space-y-4">
        <h3 class="text-lg font-black text-gray-900 uppercase">
          {{ t('Rifiuta Candidatura', 'Reject Application') }}
        </h3>
        <p class="text-sm text-gray-600 leading-relaxed">
          {{ t('Stai rifiutando la candidatura di', 'You are rejecting the application of') }}
          <strong class="text-teal-800">{{ application?.studentName }} {{ application?.studentSurname }}</strong>.
        </p>
        
        <div class="space-y-1">
          <label class="block text-xs font-bold uppercase text-gray-500">{{ t('Motivazione del rifiuto (opzionale)', 'Rejection reason (optional)') }}</label>
          <textarea
            v-model="rejectionReasonInput"
            rows="3"
            class="w-full p-3 border rounded-2xl text-xs focus:ring-2 focus:ring-teal-600 focus:outline-none"
            :placeholder="t('Inserisci qui la motivazione che verrà notificata allo studente...', 'Enter here the motivation that will be notified to the student...')"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <button
            @click="closeRejectModal"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition"
          >
            {{ t('Annulla', 'Cancel') }}
          </button>
          <button
            @click="confirmReject"
            :disabled="actionLoading"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-50"
          >
            {{ actionLoading ? t('Rifiuto in corso...', 'Rejecting...') : t('Rifiuta Candidato', 'Reject Candidate') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const route = useRoute();
const router = useRouter();

const application = ref(null);
const loading = ref(true);
const actionLoading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const showAcceptModal = ref(false);
const showRejectModal = ref(false);
const rejectionReasonInput = ref('');

const fetchApplicationDetail = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/applications/${route.params.id}`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero della candidatura.', 'Error retrieving application.'));
    }

    application.value = await response.json();
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'company') {
    router.push('/');
    return;
  }
  fetchApplicationDetail();
});

const goBack = () => {
  if (application.value && application.value.internshipId) {
    router.push(`/company/internships/${application.value.internshipId}/applications`);
  } else {
    router.push('/company/internships');
  }
};

const formatSize = (bytes) => {
  if (!bytes) return '';
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
};

const formatStatus = (status) => {
  const map = {
    pending: t('In Valutazione', 'Pending'),
    awaiting_school: t('Approvazione Scuola', 'Awaiting School'),
    active: t('Attivo', 'Active'),
    rejected: t('Non Selezionato', 'Rejected'),
    cancelled: t('Annullato', 'Cancelled'),
    completed: t('Completato', 'Completed'),
  };
  return map[status] || status;
};

const formatTargetLevel = (lvl) => {
  const map = {
    diploma: t('Diploma Superiore', 'High School Diploma'),
    triennale: t('Laurea Triennale', 'Bachelor Degree'),
    magistrale: t('Laurea Magistrale', 'Master Degree'),
    ciclo_unico: t('Laurea a Ciclo Unico', 'Single Cycle Degree'),
    altro: t('Altro', 'Other'),
  };
  return map[lvl] || lvl;
};

const viewDocument = (docType) => {
  const url = `https://s-t-e-p.onrender.com/api/v1/applications/${route.params.id}/documents/${docType}`;
  // For safety with Authorization headers, we can fetch the document as blob and open object URL,
  // or use an iframe or standard download since we need bearer authentication.
  // Standard window.open won't pass Bearer headers! So we fetch and create ObjectURL.
  fetchDocumentAndOpen(url);
};

const downloadExtraAttachment = (index) => {
  const url = `https://s-t-e-p.onrender.com/api/v1/applications/${route.params.id}/documents/extraAttachments?index=${index}`;
  fetchDocumentAndOpen(url, true);
};

const fetchDocumentAndOpen = async (url, isDownload = false) => {
  try {
    errorMessage.value = '';
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      throw new Error(t('Impossibile caricare il documento.', 'Unable to load document.'));
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    
    if (isDownload) {
      const contentDisposition = response.headers.get('Content-Disposition');
      let filename = 'document';
      if (contentDisposition) {
        const matches = /filename="([^"]+)"/.exec(contentDisposition);
        if (matches && matches[1]) {
          filename = matches[1];
        }
      }
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.open(blobUrl, '_blank');
    }
  } catch (err) {
    errorMessage.value = err.message;
  }
};

// Accettazione candidate
const openAcceptModal = () => {
  showAcceptModal.value = true;
};
const closeAcceptModal = () => {
  showAcceptModal.value = false;
};
const confirmAccept = async () => {
  actionLoading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/applications/${route.params.id}/pre-accept`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || t('Errore durante la pre-accettazione.', 'Error during pre-acceptance.'));
    }

    successMessage.value = t('Candidatura pre-accettata con successo!', 'Application pre-accepted successfully!');
    application.value = data.application;
    closeAcceptModal();
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    actionLoading.value = false;
  }
};

// Rifiuto candidate
const openRejectModal = () => {
  showRejectModal.value = true;
};
const closeRejectModal = () => {
  showRejectModal.value = false;
  rejectionReasonInput.value = '';
};
const confirmReject = async () => {
  actionLoading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/applications/${route.params.id}/reject`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rejectionReason: rejectionReasonInput.value.trim() || undefined,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || t('Errore durante il rifiuto del candidato.', 'Error during candidate rejection.'));
    }

    successMessage.value = t('Candidatura rifiutata con successo.', 'Application rejected successfully.');
    application.value = data.application;
    closeRejectModal();
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    actionLoading.value = false;
  }
};
</script>
