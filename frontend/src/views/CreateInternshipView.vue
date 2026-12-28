<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="$router.push('/company/dashboard')" class="text-gray-600 hover:text-gray-900 transition flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800">S.T.E.P</h1>
      <button @click="goHome" class="text-gray-600 hover:text-gray-900 transition">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
        <h2 class="text-2xl font-black text-gray-900 mb-6 uppercase">
          {{ isEditMode ? t('MODIFICA OFFERTA DI TIROCINIO', 'EDIT INTERNSHIP OFFER') : t('CREA OFFERTA DI TIROCINIO', 'CREATE INTERNSHIP OFFER') }}
        </h2>

        <!-- Alert Errori / Successi -->
        <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="mb-6 p-4 bg-teal-100 text-teal-800 rounded-2xl text-sm font-medium border border-teal-200">
          {{ successMessage }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Colonna Sinistra: Card in verde acqua/teal con i campi obbligatori -->
          <div class="bg-[#3b9aa2] text-white p-8 rounded-3xl shadow-lg space-y-4">
            <h3 class="text-lg font-bold border-b border-teal-400 pb-2 uppercase">
               {{ t('Dettagli Offerta', 'Offer Details') }}
            </h3>

            <!-- Titolo -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Titolo dell\'annuncio *', 'Ad Title *') }}</label>
              <input
                type="text"
                v-model="form.title"
                placeholder="es. Sviluppatore Frontend Junior"
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm placeholder-gray-400"
                :class="errors.title ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
              />
            </div>

            <!-- Settore -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Settore *', 'Sector *') }}</label>
              <input
                type="text"
                v-model="form.sector"
                placeholder="es. Informatica"
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm placeholder-gray-400"
                :class="errors.sector ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
              />
            </div>

            <!-- Sede / Luogo -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Sede / Luogo', 'Location') }}</label>
              <input
                type="text"
                v-model="form.location"
                placeholder="es. Trento (TN)"
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm placeholder-gray-400 border-gray-200"
              />
            </div>

            <!-- Descrizione -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Descrizione *', 'Description *') }}</label>
              <textarea
                v-model="form.description"
                rows="3"
                placeholder="..."
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm resize-none placeholder-gray-400"
                :class="errors.description ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
              ></textarea>
            </div>

            <!-- Attività -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Attività previste *', 'Expected Activities *') }}</label>
              <textarea
                v-model="form.activities"
                rows="3"
                placeholder="..."
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm resize-none placeholder-gray-400"
                :class="errors.activities ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
              ></textarea>
            </div>

            <!-- Requisiti -->
            <div>
              <label class="block text-xs font-bold uppercase mb-1">{{ t('Requisiti richiesti *', 'Requirements *') }}</label>
              <textarea
                v-model="form.requirements"
                rows="3"
                placeholder="..."
                class="w-full px-4 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm resize-none placeholder-gray-400"
                :class="errors.requirements ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
              ></textarea>
            </div>

            <!-- Griglia Date e Posti -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase mb-1">{{ t('Inizio *', 'Start *') }}</label>
                <input
                  type="date"
                  v-model="form.startDate"
                  class="w-full px-3 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm"
                  :class="errors.startDate ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
                />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase mb-1">{{ t('Fine *', 'End *') }}</label>
                <input
                  type="date"
                  v-model="form.endDate"
                  class="w-full px-3 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm"
                  :class="errors.endDate ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
                />
              </div>
              <div>
                <label class="block text-xs font-bold uppercase mb-1">{{ t('Posti *', 'Spots *') }}</label>
                <input
                  type="number"
                  v-model="form.availableSpots"
                  min="1"
                  class="w-full px-3 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm"
                  :class="errors.availableSpots ? 'border-red-400 ring-2 ring-red-400' : 'border-gray-200'"
                />
              </div>
            </div>

            <!-- Target e WorkMode -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-bold uppercase mb-1">{{ t('Target formativo *', 'Target *') }}</label>
                <select
                  v-model="form.target"
                  class="w-full px-3 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm"
                >
                  <option value="high_school">{{ t('Scuola Superiore', 'High School') }}</option>
                  <option value="university">{{ t('Università', 'University') }}</option>
                  <option value="both">{{ t('Entrambi', 'Both') }}</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold uppercase mb-1">{{ t('Modalità di lavoro *', 'Work Mode *') }}</label>
                <select
                  v-model="form.workMode"
                  class="w-full px-3 py-2 bg-white text-gray-900 border rounded-xl focus:ring-2 focus:outline-none text-sm"
                >
                  <option value="onsite">{{ t('Presenza', 'Onsite') }}</option>
                  <option value="remote">{{ t('Remoto', 'Remote') }}</option>
                  <option value="hybrid">{{ t('Misto', 'Hybrid') }}</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Colonna Destra: Inserimento tag/keyword e allegati -->
          <div class="space-y-6">
            <!-- Card Keyword -->
            <div class="p-6 bg-gray-50 border border-gray-200 rounded-3xl space-y-4">
              <h3 class="text-base font-bold text-gray-900 uppercase">
                {{ t('Tag e Keyword', 'Tags & Keywords') }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ t('Aggiungi keyword per facilitare la ricerca dell\'offerta.', 'Add keywords to help candidates find this offer.') }}
              </p>

              <div class="flex gap-2">
                <input
                  type="text"
                  v-model="keywordInput"
                  @keydown.enter.prevent="addKeyword"
                  placeholder="es. vue"
                  class="flex-grow px-4 py-2 bg-white border border-gray-300 rounded-xl focus:ring-2 focus:outline-none text-sm"
                />
                <button
                  type="button"
                  @click="addKeyword"
                  class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold rounded-xl text-sm transition"
                >
                  {{ t('Aggiungi', 'Add') }}
                </button>
              </div>

              <!-- Lista Keyword inserite -->
              <div class="flex flex-wrap gap-2 pt-2">
                <span
                  v-for="(keyword, index) in keywords"
                  :key="index"
                  class="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-bold"
                >
                  #{{ keyword }}
                  <button
                    type="button"
                    @click="removeKeyword(index)"
                    class="hover:text-red-500 font-black text-xs"
                  >
                    ×
                  </button>
                </span>
                <span v-if="keywords.length === 0" class="text-xs text-gray-400 italic">
                  {{ t('Nessun tag inserito', 'No tags added yet') }}
                </span>
              </div>
            </div>

            <!-- Card Allegati -->
            <div class="p-6 bg-gray-50 border border-gray-200 rounded-3xl space-y-4">
              <h3 class="text-base font-bold text-gray-900 uppercase">
                {{ t('Immagine & Allegati', 'Image & Attachments') }}
              </h3>

              <!-- Immagine di copertina -->
              <div class="space-y-2 border-b pb-4">
                <label class="block text-xs font-bold text-gray-700 uppercase">
                  {{ t('Immagine di copertina (Opzionale - Max 2MB, JPG/PNG/WEBP)', 'Cover Image (Optional - Max 2MB, JPG/PNG/WEBP)') }}
                </label>
                
                <div v-if="coverImagePreview || existingCover" class="relative w-full h-32 bg-gray-100 border rounded-2xl overflow-hidden flex items-center justify-center">
                  <div class="absolute top-1 left-2 bg-black bg-opacity-55 text-white text-[9px] px-2 py-0.5 rounded-md uppercase font-bold" v-if="existingCover && !coverImagePreview">
                    {{ t('Immagine Corrente', 'Current Image') }}
                  </div>
                  <img :src="coverImagePreview || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=300'" class="object-cover w-full h-full" />
                  <button
                    type="button"
                    @click="removeCover"
                    class="absolute top-2 right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <input
                  v-else
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  @change="onCoverChange"
                  class="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300"
                />
              </div>

              <!-- Allegati -->
              <div class="space-y-2">
                <label class="block text-xs font-bold text-gray-700 uppercase">
                  {{ t('Allegati (Opzionale - Max 3 file PDF/DOC/DOCX, Max 3MB cad.)', 'Attachments (Optional - Max 3 files PDF/DOC/DOCX, Max 3MB each)') }}
                </label>
                
                <!-- Input file se non si è raggiunto il limite di 3 -->
                <input
                  v-if="(existingAttachments.length + attachmentFiles.length) < 3"
                  type="file"
                  multiple
                  accept="application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  @change="onAttachmentsChange"
                  class="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300"
                />

                <!-- Lista allegati esistenti -->
                <ul class="space-y-2 pt-2" v-if="existingAttachments.length > 0">
                  <li
                    v-for="(file, index) in existingAttachments"
                    :key="'existing-' + index"
                    class="flex items-center justify-between p-2 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-700"
                  >
                    <span class="truncate max-w-[200px] text-teal-800 font-semibold">{{ file.filename }}</span>
                    <button
                      type="button"
                      @click="removeExistingAttachment(index)"
                      class="text-red-600 hover:text-red-800 transition"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </li>
                </ul>

                <!-- Lista allegati nuovi pronti -->
                <ul class="space-y-2" v-if="attachmentFiles.length > 0">
                  <li
                    v-for="(file, index) in attachmentFiles"
                    :key="index"
                    class="flex items-center justify-between p-2 bg-white border border-gray-200 rounded-xl text-xs font-medium text-gray-700"
                  >
                    <span class="truncate max-w-[200px]">{{ file.name }}</span>
                    <button
                      type="button"
                      @click="removeAttachment(index)"
                      class="text-red-600 hover:text-red-800 transition"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </li>
                </ul>

                <p v-if="existingAttachments.length === 0 && attachmentFiles.length === 0" class="text-xs text-gray-400 italic">
                  {{ t('Nessun allegato inserito', 'No attachments added yet') }}
                </p>
              </div>
            </div>

            <!-- Pulsante Primario: Pubblica/Salva Annuncio -->
            <button
              type="button"
              @click="handleSubmit"
              :disabled="loading"
              class="w-full py-4 px-6 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full shadow-md transition text-center text-sm disabled:opacity-50"
            >
              <span v-if="loading">{{ isEditMode ? t('Salvataggio in corso...', 'Saving...') : t('Pubblicazione in corso...', 'Publishing...') }}</span>
              <span v-else>{{ isEditMode ? t('Salva modifiche', 'Save changes') : t('Pubblica annuncio', 'Publish Ad') }}</span>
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
import { t } from '../states/language.js';

const router = useRouter();
const route = useRoute();

const isEditMode = computed(() => !!route.params.id);

// Stato del form
const form = ref({
  title: '',
  description: '',
  sector: '',
  location: '',
  workMode: 'onsite',
  startDate: '',
  endDate: '',
  activities: '',
  requirements: '',
  availableSpots: 1,
  target: 'university',
});

// Keyword dinamiche
const keywordInput = ref('');
const keywords = ref([]);

const addKeyword = () => {
  const kw = keywordInput.value.trim().toLowerCase();
  if (kw && !keywords.value.includes(kw)) {
    keywords.value.push(kw);
  }
  keywordInput.value = '';
};

const removeKeyword = (index) => {
  keywords.value.splice(index, 1);
};

// Allegati ed immagine di copertina
const coverImageFile = ref(null);
const coverImagePreview = ref(null);
const attachmentFiles = ref([]);

const removeCoverImage = ref(false);
const existingCover = ref(null);
const existingAttachments = ref([]);

const onCoverChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    coverImageFile.value = file;
    coverImagePreview.value = URL.createObjectURL(file);
    removeCoverImage.value = false;
  }
};

const removeCover = () => {
  coverImageFile.value = null;
  coverImagePreview.value = null;
  if (isEditMode.value) {
    removeCoverImage.value = true;
    existingCover.value = null;
  }
};

const onAttachmentsChange = (e) => {
  const files = Array.from(e.target.files);
  const currentTotal = existingAttachments.value.length + attachmentFiles.value.length;
  if (currentTotal + files.length > 3) {
    alert(t('Puoi caricare un massimo di 3 allegati.', 'You can upload a maximum of 3 attachments.'));
    return;
  }
  attachmentFiles.value = [...attachmentFiles.value, ...files];
};

const removeAttachment = (index) => {
  attachmentFiles.value.splice(index, 1);
};

const removeExistingAttachment = (index) => {
  existingAttachments.value.splice(index, 1);
};

// Stato di caricamento e messaggi d'errore/successo
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

// Evidenziazione visiva dei campi non validi (AC-US11-03)
const errors = ref({});

const goHome = () => {
  router.push('/company/dashboard');
};

onMounted(async () => {
  if (!loggedUser.token || loggedUser.role !== 'company') {
    router.push('/');
    return;
  }

  if (isEditMode.value) {
    loading.value = true;
    errorMessage.value = '';
    try {
      const response = await fetch('https://s-t-e-p.onrender.com/api/v1/internships/company', {
        headers: {
          'Authorization': `Bearer ${loggedUser.token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || t('Errore nel caricamento dei dettagli dell\'offerta.', 'Error loading offer details.'));
      }

      const list = await response.json();
      const item = list.find((i) => i.id === route.params.id);

      if (!item) {
        throw new Error(t('Offerta di tirocinio non trovata.', 'Internship offer not found.'));
      }

      // Popola i campi del form
      form.value.title = item.title;
      form.value.description = item.description;
      form.value.sector = item.sector;
      form.value.location = item.location || '';
      form.value.workMode = item.workMode;
      form.value.startDate = item.startDate;
      form.value.endDate = item.endDate;
      form.value.activities = item.activities;
      form.value.requirements = item.requirements;
      form.value.availableSpots = item.availableSpots;
      form.value.target = item.target;

      // Popola keyword
      keywords.value = item.keywords || [];

      // Popola file preesistenti
      if (item.coverImage) {
        existingCover.value = item.coverImage;
      }
      if (item.attachments) {
        existingAttachments.value = item.attachments;
      }
    } catch (err) {
      errorMessage.value = err.message;
    } finally {
      loading.value = false;
    }
  }
});

const handleSubmit = async () => {
  loading.value = false;
  errorMessage.value = '';
  successMessage.value = '';
  errors.value = {};

  let hasErrors = false;
  
  if (!form.value.title.trim()) { errors.value.title = true; hasErrors = true; }
  if (!form.value.description.trim()) { errors.value.description = true; hasErrors = true; }
  if (!form.value.sector.trim()) { errors.value.sector = true; hasErrors = true; }
  if (!form.value.activities.trim()) { errors.value.activities = true; hasErrors = true; }
  if (!form.value.requirements.trim()) { errors.value.requirements = true; hasErrors = true; }
  if (!form.value.startDate) { errors.value.startDate = true; hasErrors = true; }
  if (!form.value.endDate) { errors.value.endDate = true; hasErrors = true; }
  if (!form.value.availableSpots || form.value.availableSpots < 1) { errors.value.availableSpots = true; hasErrors = true; }

  if (form.value.startDate && form.value.endDate) {
    const start = new Date(form.value.startDate);
    const end = new Date(form.value.endDate);
    if (end < start) {
      errors.value.endDate = true;
      errorMessage.value = t('La data di fine non può essere antecedente alla data di inizio.', 'The end date cannot be earlier than the start date.');
      hasErrors = true;
    }
  }

  if (hasErrors) {
    if (!errorMessage.value) {
      errorMessage.value = t('Per favore, compila tutti i campi obbligatori evidenziati.', 'Please fill in all the highlighted required fields.');
    }
    return;
  }

  loading.value = true;

  try {
    const formData = new FormData();
    formData.append('title', form.value.title.trim());
    formData.append('description', form.value.description.trim());
    formData.append('sector', form.value.sector.trim());
    formData.append('location', form.value.location ? form.value.location.trim() : '');
    formData.append('workMode', form.value.workMode);
    formData.append('startDate', form.value.startDate);
    formData.append('endDate', form.value.endDate);
    formData.append('activities', form.value.activities.trim());
    formData.append('requirements', form.value.requirements.trim());
    formData.append('availableSpots', form.value.availableSpots);
    formData.append('target', form.value.target);

    // Inviamo le keyword normalizzate
    formData.append('keywords', JSON.stringify(keywords.value));

    if (isEditMode.value) {
      formData.append('removeCoverImage', removeCoverImage.value ? 'true' : 'false');
      formData.append('keepAttachments', JSON.stringify(existingAttachments.value.map((a) => a.filename)));
    }

    if (coverImageFile.value) {
      formData.append('coverImage', coverImageFile.value);
    }

    attachmentFiles.value.forEach((file) => {
      formData.append('attachments', file);
    });

    const url = isEditMode.value ? `https://s-t-e-p.onrender.com/api/v1/internships/${route.params.id}` : 'https://s-t-e-p.onrender.com/api/v1/internships';
    const method = isEditMode.value ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method: method,
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      },
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || (isEditMode.value ? t('Errore durante il salvataggio dell\'offerta.', 'Error saving the offer.') : t('Errore durante la pubblicazione dell\'offerta.', 'Error publishing the offer.')));
    }

    successMessage.value = isEditMode.value ? t('Offerta aggiornata con successo!', 'Offer updated successfully!') : t('Offerta creata e pubblicata con successo!', 'Offer created and published successfully!');
    setTimeout(() => {
      router.push('/company/dashboard');
    }, 2000);
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loading.value = false;
  }
};
</script>
