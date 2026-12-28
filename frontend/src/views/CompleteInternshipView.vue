<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore grigio chiaro -->
    <header class="w-full bg-gray-100 border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="$router.push('/company/applications/active')" class="text-gray-600 hover:text-gray-900 transition flex items-center">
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
      <div class="mb-6">
        <h2 class="text-2xl font-black text-gray-900 uppercase">
          {{ t('Concludi Esperienza Tirocinio', 'Conclude Internship Experience') }}
        </h2>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Compila la scheda di valutazione finale e redigi il feedback per completare la chiusura formale della pratica.', 'Fill in the final evaluation sheet and draft feedback to complete the formal closing of the internship.') }}
        </p>
      </div>

      <!-- Caricamento Dettagli Tirocinio -->
      <div v-if="loadingDetails" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-800"></div>
      </div>

      <div v-else>
        <!-- Info Strip Studente e Offerta -->
        <div v-if="appDetail" class="mb-6 p-4 bg-teal-50 border border-teal-100 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <span class="text-[10px] uppercase font-bold text-teal-600 block">{{ t('Tirocinio', 'Internship') }}</span>
            <h3 class="text-lg font-black text-teal-900 leading-snug">{{ appDetail.internshipTitle }}</h3>
          </div>
          <div>
            <span class="text-[10px] uppercase font-bold text-teal-600 block sm:text-right">{{ t('Studente', 'Student') }}</span>
            <p class="text-sm font-bold text-teal-950 sm:text-right">{{ appDetail.studentName }} {{ appDetail.studentSurname }}</p>
          </div>
        </div>

        <!-- Alert Errori -->
        <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200 shadow-sm">
          {{ errorMessage }}
        </div>

        <!-- Griglia Form -->
        <form @submit.prevent="submitCompletion" class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <!-- Card Sinistra: Scheda di Valutazione (Teal / Verde Acqua) -->
          <div class="p-6 bg-teal-900 text-white rounded-3xl border border-teal-800 shadow-lg space-y-6">
            <div>
              <h3 class="text-xl font-black uppercase tracking-wider text-teal-200">
                {{ t('1. Scheda di Valutazione', '1. Evaluation Sheet') }}
              </h3>
              <p class="text-xs text-teal-100 mt-1 leading-relaxed">
                {{ t('Assegna obbligatoriamente un punteggio da 1 (insufficiente) a 4 (ottimo) per ciascuna delle 6 categorie.', 'You must assign a rating from 1 (insufficient) to 4 (excellent) for each of the 6 categories.') }}
              </p>
            </div>

            <div class="space-y-4">
              <!-- Categorie di valutazione -->
              <div v-for="cat in evaluationCategories" :key="cat.id" class="p-3 bg-teal-950 bg-opacity-40 rounded-2xl border border-teal-800 flex flex-col gap-2">
                <div class="flex justify-between items-center">
                  <label class="text-xs uppercase font-bold tracking-wider text-teal-100">
                    {{ t(cat.labelIt, cat.labelEn) }}
                  </label>
                  <span v-if="validationErrors[cat.id]" class="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full font-black animate-pulse uppercase">
                    {{ t('Richiesto', 'Required') }}
                  </span>
                </div>
                <!-- Gruppo Radio Punteggi 1-4 -->
                <div class="flex justify-between items-center bg-teal-950 bg-opacity-70 p-1.5 rounded-xl gap-1">
                  <button
                    type="button"
                    v-for="score in [1, 2, 3, 4]"
                    :key="score"
                    @click="evaluationForm[cat.id] = score"
                    :class="[
                      'flex-1 py-1.5 text-xs font-black rounded-lg transition-all duration-150 uppercase text-center',
                      evaluationForm[cat.id] === score
                        ? 'bg-[#3b9aa2] text-white shadow-md transform scale-105'
                        : 'text-teal-300 hover:bg-teal-900 hover:text-white'
                    ]"
                  >
                    {{ score }} <span class="hidden xl:inline text-[9px] font-normal">({{ getScoreLabel(score) }})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Card Destra: Feedback Formale (Grigio Chiaro) -->
          <div class="p-6 bg-gray-100 rounded-3xl border border-gray-200 shadow-lg flex flex-col justify-between space-y-6">
            <div class="space-y-4">
              <div>
                <h3 class="text-xl font-black uppercase tracking-wider text-teal-800">
                  {{ t('2. Scrivi Feedback', '2. Write Feedback') }}
                </h3>
                <p class="text-xs text-gray-500 mt-1 leading-relaxed">
                  {{ t('Inserisci un feedback sintetico formale che certifichi le competenze e l\'esperienza dello studente (max 1500 caratteri).', 'Provide formal synthetic feedback certifying the student\'s skills and experience (max 1500 characters).') }}
                </p>
              </div>

              <div class="relative">
                <textarea
                  v-model="feedbackText"
                  rows="10"
                  maxlength="1500"
                  :placeholder="t('Digita qui il feedback ufficiale per lo studente...', 'Type the official student feedback here...')"
                  :class="[
                    'w-full p-4 rounded-2xl bg-white border text-sm font-medium focus:ring-2 focus:ring-[#3b9aa2] focus:border-[#3b9aa2] outline-none transition resize-none',
                    validationErrors.feedback ? 'border-red-500 ring-2 ring-red-100' : 'border-gray-300'
                  ]"
                ></textarea>
                <div class="absolute bottom-3 right-3 text-xs text-gray-400 font-bold">
                  {{ feedbackText.length }}/1500
                </div>
              </div>
              <p v-if="validationErrors.feedback" class="text-xs text-red-600 font-bold uppercase mt-1">
                {{ t('Il feedback è obbligatorio e non può essere vuoto.', 'Feedback is required and cannot be empty.') }}
              </p>
            </div>

            <!-- Pulsante Primario Concludi Tirocinio (Teal/Verde Acqua) -->
            <div class="pt-4 border-t border-gray-200 flex flex-col gap-2">
              <button
                type="submit"
                :disabled="submitting"
                class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-black uppercase tracking-widest py-3 px-6 rounded-full transition shadow-lg flex items-center justify-center gap-2"
              >
                <span v-if="submitting" class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                <span>{{ t('Concludi Tirocinio', 'Conclude Internship') }}</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </div>
          </div>
          
        </form>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();
const route = useRoute();
const appId = route.params.id;

const appDetail = ref(null);
const loadingDetails = ref(true);
const submitting = ref(false);
const errorMessage = ref('');

const evaluationCategories = [
  { id: 'punctuality', labelIt: 'Puntualità', labelEn: 'Punctuality' },
  { id: 'reliability', labelIt: 'Affidabilità', labelEn: 'Reliability' },
  { id: 'technicalSkills', labelIt: 'Competenze Tecniche', labelEn: 'Technical Skills' },
  { id: 'autonomy', labelIt: 'Autonomia', labelEn: 'Autonomy' },
  { id: 'teamwork', labelIt: 'Lavoro di gruppo (Teamwork)', labelEn: 'Teamwork' },
  { id: 'communication', labelIt: 'Capacità Comunicative', labelEn: 'Communication' },
];

const evaluationForm = reactive({
  punctuality: null,
  reliability: null,
  technicalSkills: null,
  autonomy: null,
  teamwork: null,
  communication: null,
});

const feedbackText = ref('');

// Gestione evidenziazione errori visuali
const validationErrors = reactive({
  punctuality: false,
  reliability: false,
  technicalSkills: false,
  autonomy: false,
  teamwork: false,
  communication: false,
  feedback: false,
});

const getScoreLabel = (score) => {
  switch (score) {
    case 1: return t('Insuff.', 'Poor');
    case 2: return t('Suff.', 'Fair');
    case 3: return t('Buono', 'Good');
    case 4: return t('Ottimo', 'Excel.');
    default: return '';
  }
};

const fetchAppDetails = async () => {
  loadingDetails.value = true;
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/applications/${appId}`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Impossibile caricare i dettagli del tirocinio.', 'Unable to load internship details.'));
    }

    appDetail.value = await response.json();
    
    // Controllo di sicurezza: se lo stato non è active, non possiamo concludere
    if (appDetail.value.status !== 'active') {
      router.push('/company/applications/active');
    }
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loadingDetails.value = false;
  }
};

const validateForm = () => {
  let isValid = true;
  
  // Resetta errori precedenti
  for (const key in validationErrors) {
    validationErrors[key] = false;
  }

  // Controlla le 6 categorie
  evaluationCategories.forEach(cat => {
    if (evaluationForm[cat.id] === null || evaluationForm[cat.id] === undefined) {
      validationErrors[cat.id] = true;
      isValid = false;
    }
  });

  // Controlla feedback
  if (!feedbackText.value || feedbackText.value.trim() === '') {
    validationErrors.feedback = true;
    isValid = false;
  }

  return isValid;
};

const submitCompletion = async () => {
  errorMessage.value = '';
  
  if (!validateForm()) {
    errorMessage.value = t(
      'Si prega di completare tutti i campi evidenziati in rosso.',
      'Please complete all highlighted fields in red.'
    );
    return;
  }

  submitting.value = true;

  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/applications/${appId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${loggedUser.token}`,
      },
      body: JSON.stringify({
        evaluation: {
          punctuality: evaluationForm.punctuality,
          reliability: evaluationForm.reliability,
          technicalSkills: evaluationForm.technicalSkills,
          autonomy: evaluationForm.autonomy,
          teamwork: evaluationForm.teamwork,
          communication: evaluationForm.communication,
        },
        feedback: feedbackText.value,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore durante la chiusura del tirocinio.', 'Error completing the internship.'));
    }

    // Successo: redirect all'elenco tirocini attivi
    router.push('/company/applications/active');
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'company') {
    router.push('/');
    return;
  }
  fetchAppDetails();
});
</script>
