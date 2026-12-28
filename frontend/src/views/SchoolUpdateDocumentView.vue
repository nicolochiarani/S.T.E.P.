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

    <!-- Contenuto Principale (MU-Fig.27) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <!-- Intestazione pagina -->
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tSchoolDoc('managePageTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ tSchoolDoc('managePageSubtitle') }}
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

        <!-- Griglia a Due Colonne (MU-Fig.27) -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Box Sinistro: Elenco Documenti con Selezione (MU-Fig.27) -->
          <div class="bg-gray-50 border border-gray-200 rounded-3xl p-6 flex flex-col justify-between min-h-[460px] shadow-sm">
            <div>
              <div class="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                <h3 class="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>{{ tSchoolDoc('schoolDocsListTitle') }}</span>
                </h3>
                <span class="text-xs font-bold text-gray-500 bg-white px-2.5 py-1 rounded-full border border-gray-200">
                  {{ documents.length }}
                </span>
              </div>

              <!-- Indicatore di caricamento -->
              <div v-if="loading" class="text-center py-12">
                <div class="inline-block animate-spin rounded-full h-8 w-8 border-3 border-teal-600 border-t-transparent mb-2"></div>
                <p class="text-xs text-gray-500">{{ t('Caricamento documenti...', 'Loading documents...') }}</p>
              </div>

              <!-- Stato vuoto -->
              <div v-else-if="documents.length === 0" class="text-center py-12 text-gray-500 text-sm">
                <p class="italic mb-3">{{ tSchoolDoc('noExistingDocs') }}</p>
                <button
                  @click="$router.push('/school/documents/upload')"
                  class="px-4 py-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white rounded-full text-xs font-bold transition shadow-xs"
                >
                  {{ tSchoolDoc('uploadDocumentsBtn') }}
                </button>
              </div>

              <!-- Elenco con selezione interattiva (MU-Fig.27) -->
              <div v-else class="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                <div
                  v-for="doc in documents"
                  :key="doc.id"
                  @click="selectDocument(doc)"
                  :class="[
                    selectedDoc?.id === doc.id
                      ? 'border-teal-600 bg-teal-50/70 shadow-sm ring-1 ring-teal-500'
                      : 'border-gray-200 bg-white hover:bg-gray-100/70'
                  ]"
                  class="p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between text-xs"
                >
                  <div class="flex items-center space-x-3 truncate pr-2">
                    <!-- Indicatore di selezione (conforme a MU-Fig.27: quadratino verde se selezionato) -->
                    <div
                      :class="selectedDoc?.id === doc.id ? 'bg-teal-600 border-teal-600' : 'bg-white border-gray-300'"
                      class="w-4 h-4 rounded border flex items-center justify-center shrink-0 transition"
                    >
                      <svg v-if="selectedDoc?.id === doc.id" class="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>

                    <div class="truncate">
                      <p class="font-bold text-gray-900 truncate">{{ doc.title }}</p>
                      <p class="text-[11px] text-gray-500 font-mono truncate">
                        {{ doc.fileName }} &bull; {{ formatFileSize(doc.fileSize) }}
                      </p>
                    </div>
                  </div>

                  <!-- Badge Stato -->
                  <span
                    :class="doc.active ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-200 text-gray-600 border-gray-300'"
                    class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0"
                  >
                    {{ doc.active ? tSchoolDoc('statusBadgeActive') : tSchoolDoc('statusBadgeInactive') }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Conteggio totale in basso -->
            <div class="mt-4 pt-3 border-t border-gray-200 text-[11px] text-gray-500 flex justify-between items-center">
              <span>{{ tSchoolDoc('totalDocumentsCount') }}</span>
              <span class="font-bold text-gray-700">{{ documents.length }}</span>
            </div>
          </div>

          <!-- Box Destro: Azioni sul Documento Selezionato (MU-Fig.27) -->
          <div class="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm min-h-[460px] flex flex-col justify-between">
            <!-- Se nessun documento è selezionato -->
            <div v-if="!selectedDoc" class="text-center py-20 text-gray-400 my-auto">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
              <p class="text-xs max-w-xs mx-auto leading-relaxed">
                {{ tSchoolDoc('selectDocPrompt') }}
              </p>
            </div>

            <!-- Se un documento è selezionato: Dettagli e Pulsanti Azione -->
            <div v-else class="space-y-6">
              <div>
                <div class="flex items-start justify-between gap-3 border-b border-gray-100 pb-3 mb-4">
                  <div>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full">
                      ID: {{ selectedDoc.id.slice(-6) }}
                    </span>
                    <h3 class="text-lg font-black text-gray-900 mt-1 leading-snug">
                      {{ selectedDoc.title }}
                    </h3>
                    <p v-if="selectedDoc.description" class="text-xs text-gray-600 mt-1 leading-relaxed">
                      {{ selectedDoc.description }}
                    </p>
                  </div>
                  <span
                    :class="selectedDoc.active ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-gray-200 text-gray-600 border-gray-300'"
                    class="px-2.5 py-1 rounded-full text-xs font-bold border shrink-0"
                  >
                    {{ selectedDoc.active ? tSchoolDoc('statusBadgeActive') : tSchoolDoc('statusBadgeInactive') }}
                  </span>
                </div>

                <div class="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs text-gray-600 space-y-1 font-mono">
                  <p><strong>File:</strong> {{ selectedDoc.fileName }}</p>
                  <p><strong>{{ t('Dimensione:', 'Size:') }}</strong> {{ formatFileSize(selectedDoc.fileSize) }} ({{ selectedDoc.mimeType }})</p>
                  <p v-if="selectedDoc.updatedAt"><strong>{{ t('Aggiornato:', 'Updated:') }}</strong> {{ formatDate(selectedDoc.updatedAt) }}</p>
                </div>

                <!-- Spiegazione stato attivo/disattivato -->
                <p class="text-[11px] text-gray-500 mt-2 italic">
                  {{ selectedDoc.active ? tSchoolDoc('statusNoticeActive') : tSchoolDoc('statusNoticeInactive') }}
                </p>
              </div>

              <!-- Tre Pulsanti Azione Conformi a MU-Fig.27 -->
              <div class="space-y-3 pt-2">
                <!-- 1. Scarica 1 documento selezionato -->
                <button
                  type="button"
                  @click="handleDownloadSelected"
                  :disabled="downloading"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md"
                >
                  <svg v-if="downloading" class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>{{ downloading ? tSchoolDoc('downloadingFile') : tSchoolDoc('downloadSelectedBtn') }}</span>
                </button>

                <!-- 2. Sostituisci / Modifica documento selezionato -->
                <button
                  type="button"
                  @click="openEditModal"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white cursor-pointer hover:shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span>{{ tSchoolDoc('editSelectedBtn') }}</span>
                </button>

                <!-- 3. Elimina 1 documento selezionato (Rosso conforme a MU-Fig.27) -->
                <button
                  type="button"
                  @click="showDeleteConfirm = true"
                  class="w-full py-3.5 px-6 rounded-full text-xs font-bold shadow-sm transition flex items-center justify-center space-x-2 bg-rose-500 hover:bg-rose-600 text-white cursor-pointer hover:shadow-md"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>{{ tSchoolDoc('deleteSelectedBtn') }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Modale di Modifica / Sostituzione Documento -->
        <div v-if="showEditModal" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 space-y-4">
            <div class="flex items-center justify-between border-b pb-3">
              <h3 class="text-base font-bold text-gray-900">{{ tSchoolDoc('editModalTitle') }}</h3>
              <button @click="closeEditModal" class="text-gray-400 hover:text-gray-600 font-bold">&times;</button>
            </div>

            <form @submit.prevent="handleUpdateSubmit" class="space-y-4 text-xs">
              <!-- Titolo -->
              <div>
                <label class="block font-bold text-gray-700 uppercase mb-1">{{ tSchoolDoc('fieldTitle') }}</label>
                <input
                  v-model="editForm.title"
                  type="text"
                  required
                  class="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs text-gray-900"
                />
              </div>

              <!-- Descrizione -->
              <div>
                <label class="block font-bold text-gray-700 uppercase mb-1">{{ tSchoolDoc('fieldDescription') }}</label>
                <textarea
                  v-model="editForm.description"
                  rows="2"
                  class="w-full px-3.5 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs text-gray-900 resize-none"
                ></textarea>
              </div>

              <!-- Switch Attivo / Disattivato -->
              <div class="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                <div>
                  <p class="font-bold text-gray-800">{{ tSchoolDoc('fieldActive') }}</p>
                  <p class="text-[10px] text-gray-500">{{ tSchoolDoc('fieldActiveDesc') }}</p>
                </div>
                <input
                  type="checkbox"
                  v-model="editForm.active"
                  class="toggle toggle-teal border-gray-300"
                />
              </div>

              <!-- Sostituzione File (Opzionale) -->
              <div>
                <label class="block font-bold text-gray-700 uppercase mb-1">{{ tSchoolDoc('replaceFileOptional') }}</label>
                <input
                  type="file"
                  @change="handleReplacementFileSelect"
                  class="w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer"
                  accept=".pdf,.doc,.docx,.odt,.jpeg,.jpg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.oasis.opendocument.text,image/jpeg,image/png"
                />
                <p class="text-[10px] text-gray-400 mt-1">{{ tSchoolDoc('keepCurrentFile') }}</p>
              </div>

              <!-- Bottoni Modale -->
              <div class="flex items-center justify-end space-x-3 pt-3 border-t">
                <button
                  type="button"
                  @click="closeEditModal"
                  class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full font-bold transition"
                >
                  {{ tSchoolDoc('cancelBtn') }}
                </button>
                <button
                  type="submit"
                  :disabled="updating"
                  class="px-5 py-2 bg-[#3b9aa2] hover:bg-[#32858d] text-white rounded-full font-bold transition shadow-xs flex items-center space-x-1.5"
                >
                  <svg v-if="updating" class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  <span>{{ updating ? tSchoolDoc('savingBtn') : tSchoolDoc('saveChangesBtn') }}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- Modale di Conferma Eliminazione -->
        <div v-if="showDeleteConfirm" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4 text-center">
            <div class="w-12 h-12 rounded-full bg-rose-100 text-rose-600 mx-auto flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 class="text-base font-bold text-gray-900">{{ tSchoolDoc('confirmDeleteTitle') }}</h3>
            <p class="text-xs text-gray-600 leading-relaxed">{{ tSchoolDoc('confirmDeleteMsg') }}</p>
            <div class="p-2.5 bg-gray-50 rounded-xl border text-xs font-mono font-medium text-gray-800">
              {{ selectedDoc?.title }}
            </div>

            <div class="flex items-center justify-center space-x-3 pt-2">
              <button
                type="button"
                @click="showDeleteConfirm = false"
                class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition"
              >
                {{ tSchoolDoc('cancelBtn') }}
              </button>
              <button
                type="button"
                @click="handleDeleteSelected"
                :disabled="deleting"
                class="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full text-xs font-bold transition shadow-xs flex items-center space-x-1.5"
              >
                <svg v-if="deleting" class="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                </svg>
                <span>{{ tSchoolDoc('confirmDeleteBtn') }}</span>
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
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t, tSchoolDoc } from '../states/language.js';

const router = useRouter();

const documents = ref([]);
const loading = ref(true);
const selectedDoc = ref(null);

const downloading = ref(false);
const updating = ref(false);
const deleting = ref(false);

const successMessage = ref(null);
const errorMessage = ref(null);

const showEditModal = ref(false);
const showDeleteConfirm = ref(false);
const replacementFile = ref(null);

const editForm = reactive({
  title: '',
  description: '',
  active: true,
});

const fetchDocuments = async () => {
  loading.value = true;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/schools/me/documents', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      documents.value = Array.isArray(data) ? data : [];
      // Se il documento selezionato non esiste più nella lista, deseleziona
      if (selectedDoc.value && !documents.value.find((d) => d.id === selectedDoc.value.id)) {
        selectedDoc.value = null;
      }
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || t('Errore nel recupero dei documenti.', 'Error loading documents.');
    }
  } catch (e) {
    console.error('Errore recupero documenti:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

const selectDocument = (doc) => {
  selectedDoc.value = doc;
  errorMessage.value = null;
  successMessage.value = null;
};

// 1. Download documento selezionato
const handleDownloadSelected = async () => {
  if (!selectedDoc.value || downloading.value) return;

  downloading.value = true;
  errorMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/documents/${selectedDoc.value.id}/download`, {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      let filename = selectedDoc.value.fileName || 'documento.pdf';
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
      errorMessage.value = err.error || t('Errore durante il download del documento.', 'Error downloading document.');
    }
  } catch (e) {
    console.error('Errore download documento:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    downloading.value = false;
  }
};

// 2. Modifica / Sostituzione documento
const openEditModal = () => {
  if (!selectedDoc.value) return;
  editForm.title = selectedDoc.value.title;
  editForm.description = selectedDoc.value.description || '';
  editForm.active = selectedDoc.value.active;
  replacementFile.value = null;
  showEditModal.value = true;
};

const closeEditModal = () => {
  showEditModal.value = false;
  replacementFile.value = null;
};

const handleReplacementFileSelect = (event) => {
  const files = event.target.files;
  if (files && files.length > 0) {
    replacementFile.value = files[0];
  } else {
    replacementFile.value = null;
  }
};

const handleUpdateSubmit = async () => {
  if (!selectedDoc.value || !editForm.title.trim() || updating.value) return;

  updating.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    let res;

    // Se c'è un nuovo file usiamo FormData, altrimenti JSON
    if (replacementFile.value) {
      const formData = new FormData();
      formData.append('title', editForm.title.trim());
      formData.append('description', editForm.description.trim());
      formData.append('active', String(editForm.active));
      formData.append('file', replacementFile.value);

      res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/documents/${selectedDoc.value.id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${loggedUser.token}`,
        },
        body: formData,
      });
    } else {
      res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/documents/${selectedDoc.value.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${loggedUser.token}`,
        },
        body: JSON.stringify({
          title: editForm.title.trim(),
          description: editForm.description.trim(),
          active: editForm.active,
        }),
      });
    }

    if (res.ok) {
      const updated = await res.json();
      selectedDoc.value = updated;
      successMessage.value = tSchoolDoc('updateSuccess');
      closeEditModal();
      await fetchDocuments();
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolDoc('updateError');
    }
  } catch (e) {
    console.error('Errore aggiornamento documento:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    updating.value = false;
  }
};

// 3. Eliminazione documento selezionato
const handleDeleteSelected = async () => {
  if (!selectedDoc.value || deleting.value) return;

  deleting.value = true;
  errorMessage.value = null;
  successMessage.value = null;

  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/schools/me/documents/${selectedDoc.value.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      successMessage.value = tSchoolDoc('deleteSuccess');
      selectedDoc.value = null;
      showDeleteConfirm.value = false;
      await fetchDocuments();
    } else {
      const err = await res.json().catch(() => ({}));
      errorMessage.value = err.error || tSchoolDoc('deleteError');
    }
  } catch (e) {
    console.error('Errore eliminazione documento:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Connection error.' : 'Errore di connessione al server.';
  } finally {
    deleting.value = false;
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
  fetchDocuments();
});
</script>
