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

    <!-- Contenuto Principale (MU-Fig.26) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <!-- Intestazione pagina -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tSchoolDoc('uploadPageTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ tSchoolDoc('uploadPageSubtitle') }}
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

        <!-- Griglia Responsiva a Due Colonne (MU-Fig.26) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Box Sinistro: Documenti Presenti nell'Istituto -->
          <div class="bg-gray-50 border border-gray-200 rounded-3xl p-6 flex flex-col justify-between min-h-[460px] shadow-sm">
            <div>
              <div class="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                <h3 class="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{{ tSchoolDoc('existingDocsTitle') }}</span>
                </h3>
                <span class="text-xs font-bold text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                  {{ existingDocs.length }}
                </span>
              </div>

              <!-- Indicatore di caricamento lista -->
              <div v-if="loadingDocs" class="text-center py-12">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-3 border-teal-600 border-t-transparent mb-2"></div>
                <p class="text-xs text-gray-500">{{ t('Caricamento documenti...', 'Loading documents...') }}</p>
              </div>

              <!-- Stato vuoto se nessun documento -->
              <div v-else-if="existingDocs.length === 0" class="text-center py-12 text-gray-500 text-sm">
                <p class="italic">{{ tSchoolDoc('noExistingDocs') }}</p>
              </div>

              <!-- Elenco scorrevole documenti presenti -->
              <div v-else class="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                <div
                  v-for="doc in existingDocs"
                  :key="doc.id"
                  class="p-3 bg-white rounded-xl border border-gray-200 text-xs flex items-center justify-between shadow-2xs"
                >
                  <div class="truncate pr-2">
                    <p class="font-bold text-gray-800 truncate">{{ doc.title }}</p>
                    <p class="text-[11px] text-gray-500 font-mono truncate">{{ doc.fileName }} &bull; {{ formatFileSize(doc.fileSize) }}</p>
                  </div>
                  <span
                    :class="doc.active ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-100 text-gray-600 border-gray-300'"
                    class="px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0"
                  >
                    {{ doc.active ? tSchoolDoc('statusBadgeActive') : tSchoolDoc('statusBadgeInactive') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Note e vincoli informativi in basso a sinistra (MU-Fig.26) -->
            <div class="mt-6 pt-4 border-t border-gray-200/80 text-xs text-gray-500 space-y-1 bg-white/60 p-3.5 rounded-2xl border border-gray-200">
              <p class="flex items-center space-x-1.5 font-medium text-gray-700">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ tSchoolDoc('maxSizeNote') }}</span>
              </p>
              <p class="text-[11px] text-gray-500 pl-5">
                {{ tSchoolDoc('allowedFormatsNote') }}
              </p>
            </div>
          </div>

          <!-- Box Destro: Form di Caricamento Documento -->
          <div class="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
            <h3 class="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
              {{ tSchoolDoc('uploadFormTitle') }}
            </h3>

            <form @submit.prevent="handleUploadSubmit" class="space-y-4">
              <!-- Area Drag & Drop / Selezione File -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1.5">
                  {{ t('File Documento *', 'Document File *') }}
                </label>
                <div
                  @dragover.prevent="isDragging = true"
                  @dragleave.prevent="isDragging = false"
                  @drop.prevent="handleFileDrop"
                  @click="triggerFileInput"
                  :class="[
                    isDragging ? 'border-teal-600 bg-teal-50' : 'border-teal-300 hover:border-teal-500 bg-teal-50/30 hover:bg-teal-50/60',
                    selectedFile ? 'border-solid border-emerald-400 bg-emerald-50/30' : 'border-dashed'
                  ]"
                  class="border-2 rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-2"
                >
                  <input
                    type="file"
                    ref="fileInputRef"
                    @change="handleFileSelect"
                    class="hidden"
                    accept=".pdf,.doc,.docx,.odt,.jpeg,.jpg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,image/jpeg,image/png"
                  />

                  <!-- Icona -->
                  <div class="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>

                  <p class="text-xs font-semibold text-gray-700">
                    {{ tSchoolDoc('dragDropTitle') }}
                  </p>

                  <button
                    type="button"
                    class="px-4 py-1.5 bg-[#3b9aa2] hover:bg-[#32858d] text-white rounded-full text-xs font-bold transition shadow-xs"
                  >
                    {{ tSchoolDoc('selectFileBtn') }}
                  </button>

                  <!-- Dettaglio file selezionato -->
                  <div v-if="selectedFile" class="mt-2 p-2 bg-white rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between w-full">
                    <span class="truncate font-mono font-medium">{{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})</span>
                    <button
                      type="button"
                      @click.stop="selectedFile = null"
                      class="text-rose-600 hover:text-rose-800 font-bold ml-2 text-sm"
                      title="Rimuovi"
                    >
                      &times;
                    </button>
                  </div>
                </div>
              </div>

              <!-- Campo Titolo -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">
                  {{ tSchoolDoc('fieldTitle') }}
                </label>
                <input
                  v-model="form.title"
                  type="text"
                  required
                  :placeholder="tSchoolDoc('fieldTitlePlaceholder')"
                  class="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm text-gray-900"
                />
              </div>

              <!-- Campo Descrizione -->
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">
                  {{ tSchoolDoc('fieldDescription') }}
                </label>
                <textarea
                  v-model="form.description"
                  rows="3"
                  :placeholder="tSchoolDoc('fieldDescriptionPlaceholder')"
                  class="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm text-gray-900 resize-none"
                ></textarea>
              </div>

              <!-- Toggle Stato Attivo Iniziale -->
              <div class="p-3.5 bg-gray-50 rounded-2xl border border-gray-200 flex items-center justify-between">
                <div>
                  <p class="text-xs font-bold text-gray-800">{{ tSchoolDoc('fieldActive') }}</p>
                  <p class="text-[11px] text-gray-500 mt-0.5">{{ tSchoolDoc('fieldActiveDesc') }}</p>
                </div>
                <input
                  type="checkbox"
                  v-model="form.active"
                  class="toggle toggle-teal border-gray-300"
                />
              </div>

              <!-- Pulsante di Invio -->
              <div class="pt-2">
                <button
                  type="submit"
                  :disabled="uploading || !selectedFile || !form.title.trim()"
                  class="w-full py-3.5 px-6 rounded-full text-sm font-bold shadow transition flex items-center justify-center space-x-2"
                  :class="uploading || !selectedFile || !form.title.trim()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md'"
                >
                  <svg v-if="uploading" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{{ uploading ? tSchoolDoc('uploadingBtn') : tSchoolDoc('submitUploadBtn') }}</span>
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
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t, tSchoolDoc } from '../states/language.js';

const router = useRouter();

const existingDocs = ref([]);
const loadingDocs = ref(true);
const uploading = ref(false);
const successMessage = ref(null);
const errorMessage = ref(null);

const fileInputRef = ref(null);
const selectedFile = ref(null);
const isDragging = ref(false);

const form = reactive({
  title: '',
  description: '',
  active: true,
});

const fetchExistingDocs = async () => {
  loadingDocs.value = true;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/schools/me/documents', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      existingDocs.value = Array.isArray(data) ? data : [];
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || t('Errore nel recupero dei documenti.', 'Error loading documents.');
    }
  } catch (e) {
    console.error('Errore recupero documenti scuola:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    loadingDocs.value = false;
  }
};

const triggerFileInput = () => {
  if (fileInputRef.value) {
    fileInputRef.value.click();
  }
};

const handleFileSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    selectedFile.value = files[0];
  }
};

const handleFileDrop = (event) => {
  isDragging.value = false;
  const files = event.dataTransfer.files;
  if (files && files.length > 0) {
    selectedFile.value = files[0];
  }
};

const handleUploadSubmit = async () => {
  if (!selectedFile.value || !form.title.trim()) return;

  uploading.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const formData = new FormData();
    formData.append('title', form.title.trim());
    if (form.description.trim()) {
      formData.append('description', form.description.trim());
    }
    formData.append('active', String(form.active));
    formData.append('file', selectedFile.value);

    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/schools/me/documents', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
      body: formData,
    });

    if (res.status === 201) {
      successMessage.value = tSchoolDoc('uploadSuccess');
      form.title = '';
      form.description = '';
      form.active = true;
      selectedFile.value = null;
      if (fileInputRef.value) {
        fileInputRef.value.value = '';
      }
      // Ricarica la lista documenti presenti
      await fetchExistingDocs();
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolDoc('uploadError');
    }
  } catch (e) {
    console.error('Errore caricamento documento:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    uploading.value = false;
  }
};

const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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
  fetchExistingDocs();
});
</script>
