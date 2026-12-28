<template>
  <div class="w-full max-w-6xl mx-auto p-4 md:p-8 my-6">
    <!-- Header Grigio Chiaro -->
    <div class="flex items-center justify-between p-4 bg-gray-100 rounded-2xl border border-gray-200 mb-6 shadow-sm">
      <div class="flex items-center space-x-3">
        <button 
          @click="$router.back()" 
          class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition"
          :title="t('Indietro', 'Back')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <button 
          @click="$router.push('/student/dashboard')" 
          class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition"
          :title="t('Home', 'Home')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>
        <span class="text-xl font-extrabold text-teal-800 hidden sm:inline">{{ t('Dettaglio Offerta Tirocinio', 'Internship Offer Detail') }}</span>
      </div>
      <div>
        <span class="text-xs font-bold text-gray-500 uppercase tracking-widest">{{ t('Area Studente', 'Student Area') }}</span>
      </div>
    </div>

    <!-- Spinner Caricamento -->
    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
    </div>

    <!-- Visualizzazione Errore -->
    <div v-else-if="error" class="p-6 text-center bg-red-50 text-red-700 rounded-2xl border border-red-200 shadow-md">
      <p class="font-bold">{{ error }}</p>
      <button @click="$router.back()" class="btn btn-sm btn-outline btn-error mt-4">{{ t('Torna indietro', 'Go back') }}</button>
    </div>

    <!-- Contenuto Principale (Bicolonna) -->
    <div v-else-if="internship" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- COLONNA SINISTRA: Card principale teal (Dettagli offerta) -->
      <div class="lg:col-span-2 space-y-6">
        <div class="p-6 bg-teal-50 border border-teal-100 rounded-3xl shadow-sm relative overflow-hidden">
          
          <!-- Badge Offerta Archiviata -->
          <div v-if="internship.status === 'archived'" class="mb-4 inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            <span class="flex h-2 w-2 relative mr-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            {{ t('Offerta Archiviata', 'Archived Offer') }}
          </div>

          <div class="border-b border-teal-200/60 pb-4 mb-4">
            <h1 class="text-3xl font-extrabold text-teal-950 leading-tight mb-2">{{ internship.title }}</h1>
            <p class="text-lg font-bold text-teal-800 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1.5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              {{ internship.companyName }}
            </p>
          </div>

          <!-- Griglia Informazioni Strutturate -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-teal-950">
            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </span>
              <span><strong>{{ t('Sede/Luogo:', 'Location:') }}</strong> {{ internship.location }}</span>
            </div>

            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <span class="capitalize"><strong>{{ t('Modalità:', 'Mode:') }}</strong> {{ translateWorkMode(internship.workMode) }}</span>
            </div>

            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </span>
              <span class="capitalize"><strong>{{ t('Target formativo:', 'Target level:') }}</strong> {{ internship.targetLevel }}</span>
            </div>

            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </span>
              <span><strong>{{ t('Settore:', 'Sector:') }}</strong> {{ internship.sector }}</span>
            </div>

            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </span>
              <span><strong>{{ t('Disponibilità:', 'Spots:') }}</strong> {{ internship.availableSpots }} / {{ internship.totalSpots }} {{ t('posti', 'spots') }}</span>
            </div>

            <div class="flex items-center space-x-2.5">
              <span class="p-2 bg-white rounded-xl text-teal-600 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </span>
              <span><strong>{{ t('Periodo:', 'Period:') }}</strong> {{ formatDate(internship.startDate) }} – {{ formatDate(internship.endDate) }}</span>
            </div>
          </div>
        </div>

        <!-- Sezione Attività Previste -->
        <div class="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-3">
          <h2 class="text-xl font-bold text-teal-900 flex items-center">
            <span class="w-1.5 h-6 bg-teal-500 rounded-full mr-2"></span>
            {{ t('Attività Previste', 'Planned Activities') }}
          </h2>
          <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {{ internship.activities }}
          </p>
        </div>

        <!-- Sezione Requisiti Richiesti -->
        <div class="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-3">
          <h2 class="text-xl font-bold text-teal-900 flex items-center">
            <span class="w-1.5 h-6 bg-teal-500 rounded-full mr-2"></span>
            {{ t('Requisiti Richiesti', 'Requirements') }}
          </h2>
          <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {{ internship.requirements }}
          </p>
        </div>

        <!-- Sezione Descrizione Completa -->
        <div class="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-3">
          <h2 class="text-xl font-bold text-teal-900 flex items-center">
            <span class="w-1.5 h-6 bg-teal-500 rounded-full mr-2"></span>
            {{ t('Descrizione dell\'Offerta', 'Description') }}
          </h2>
          <p class="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {{ internship.description }}
          </p>
        </div>

        <!-- Tag e Keywords -->
        <div v-if="internship.keywords && internship.keywords.length > 0" class="flex flex-wrap gap-2 pt-2">
          <span 
            v-for="kw in internship.keywords" 
            :key="kw" 
            class="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold"
          >
            #{{ kw }}
          </span>
        </div>
      </div>

      <!-- COLONNA DESTRA: Contatori e Azioni -->
      <div class="space-y-6">
        
        <!-- Toast / Notifica Interna di Successo / Notifiche attivate -->
        <div 
          v-if="toastMsg" 
          class="p-4 bg-teal-600 text-white rounded-2xl shadow-lg border border-teal-700 flex items-center space-x-3 transition animate-bounce"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
          </svg>
          <span class="text-xs font-bold leading-tight">{{ toastMsg }}</span>
        </div>

        <!-- Card Contatori -->
        <div class="p-6 bg-gray-50 border border-gray-100 rounded-3xl shadow-sm space-y-4">
          <h2 class="text-lg font-extrabold text-teal-950 border-b pb-2.5 mb-2">{{ t('Monitoraggio Interesse', 'Interest Monitoring') }}</h2>
          
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <span class="p-1.5 bg-white rounded-lg text-teal-600 shadow-sm border border-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </span>
              <span class="text-xs font-semibold text-gray-600">{{ t('Utenti interessati:', 'Interested users:') }}</span>
            </div>
            <span class="text-base font-extrabold text-teal-900 bg-white border border-gray-100 rounded-full px-3 py-1 shadow-sm">{{ internship.interestedCount }}</span>
          </div>

          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-2">
              <span class="p-1.5 bg-white rounded-lg text-teal-600 shadow-sm border border-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </span>
              <span class="text-xs font-semibold text-gray-600">{{ t('Candidature inviate:', 'Submitted applications:') }}</span>
            </div>
            <span class="text-base font-extrabold text-teal-900 bg-white border border-gray-100 rounded-full px-3 py-1 shadow-sm">{{ internship.applicationsCount }}</span>
          </div>
        </div>

        <!-- Card Azioni -->
        <div class="p-6 bg-white border border-gray-100 rounded-3xl shadow-md space-y-4">
          <h2 class="text-lg font-extrabold text-teal-950 border-b pb-2.5 mb-2">{{ t('Operazioni', 'Actions') }}</h2>

          <!-- Tasto Salva / Rimuovi Preferito -->
          <button 
            @click="toggleFavorite" 
            :disabled="favoriteBtnLoading"
            class="w-full flex items-center justify-center space-x-2 py-3 px-5 border rounded-2xl font-bold transition shadow-sm"
            :class="internship.isFavorite 
              ? 'border-red-200 text-red-600 bg-red-50 hover:bg-red-100' 
              : 'border-teal-600 text-teal-600 hover:bg-teal-50'"
          >
            <span v-if="favoriteBtnLoading" class="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></span>
            <template v-else>
              <!-- Icona Cuore pieno/vuoto -->
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                class="h-5 w-5" 
                :fill="internship.isFavorite ? 'currentColor' : 'none'" 
                viewBox="0 0 24 24" 
                stroke="currentColor" 
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>
                {{ internship.isFavorite ? t('Rimuovi dai Preferiti', 'Remove from Favorites') : t('Salva nei Preferiti', 'Save to Favorites') }}
              </span>
            </template>
          </button>

          <!-- Tasto Invia Candidatura (collegato al router verso US-17 /apply) -->
          <button 
            @click="handleApply" 
            :disabled="isApplyDisabled"
            class="w-full py-3 px-5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-200 text-white disabled:text-gray-400 font-bold rounded-2xl transition shadow-md disabled:shadow-none flex items-center justify-center space-x-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
            <span>
              {{ translateApplyButtonText() }}
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const route = useRoute();
const router = useRouter();

const internship = ref(null);
const loading = ref(true);
const error = ref(null);

const favoriteBtnLoading = ref(false);
const toastMsg = ref('');
let toastTimeout = null;

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const translateWorkMode = (mode) => {
  if (mode === 'onsite') return t('In presenza', 'On site');
  if (mode === 'remote') return t('Da remoto', 'Remote');
  if (mode === 'hybrid') return t('Ibrido', 'Hybrid');
  return mode;
};

// Disabilitazione pulsante candidatura
const isApplyDisabled = computed(() => {
  if (!internship.value) return true;
  return (
    internship.value.hasApplied || 
    internship.value.availableSpots === 0 || 
    internship.value.status === 'archived'
  );
});

// Testo pulsante candidatura
const translateApplyButtonText = () => {
  if (!internship.value) return t('Invia Candidatura', 'Apply');
  if (internship.value.hasApplied) {
    return t('Già candidato', 'Already applied');
  }
  if (internship.value.status === 'archived') {
    return t('Chiuso / Offerta archiviata', 'Closed / Offer archived');
  }
  if (internship.value.availableSpots === 0) {
    return t('Posti esauriti', 'Spots filled');
  }
  return t('Invia Candidatura', 'Apply');
};

const showToast = (message) => {
  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }
  toastMsg.value = message;
  toastTimeout = setTimeout(() => {
    toastMsg.value = '';
  }, 4000);
};

// Carica dettagli dal server (GET /api/v1/internships/:id)
const loadInternshipDetails = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/${route.params.id}`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(t('Offerta di tirocinio non trovata.', 'Internship offer not found.'));
      }
      if (response.status === 400) {
        throw new Error(t('Identificativo offerta non valido.', 'Invalid offer ID.'));
      }
      throw new Error(t('Impossibile caricare i dettagli del tirocinio.', 'Failed to load internship details.'));
    }
    internship.value = await response.json();
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

// Gestione click preferito (Aggiungi/Rimuovi)
const toggleFavorite = async () => {
  if (!internship.value || favoriteBtnLoading.value) return;

  favoriteBtnLoading.value = true;
  const isCurrentlyFavorite = internship.value.isFavorite;
  const url = `https://s-t-e-p.onrender.com/api/v1/students/me/favorites/${internship.value.id}`;
  const method = isCurrentlyFavorite ? 'DELETE' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });

    if (!response.ok) {
      throw new Error(t('Errore durante l\'aggiornamento dei preferiti.', 'Error updating favorites.'));
    }

    const data = await response.json();
    
    // Aggiorniamo all'istante lo stato dell'interfaccia
    internship.value.isFavorite = data.isFavorite;
    internship.value.interestedCount = data.interestedCount;

    if (data.isFavorite) {
      showToast(t('Offerta salvata nei preferiti! Notifiche email attivate.', 'Offer saved to favorites! Email notifications activated.'));
    } else {
      showToast(t('Offerta rimossa dai preferiti.', 'Offer removed from favorites.'));
    }
  } catch (err) {
    console.error(err);
    alert(err.message);
  } finally {
    favoriteBtnLoading.value = false;
  }
};

// Navigazione verso US-17 Candidatura Rapida
const handleApply = () => {
  if (isApplyDisabled.value) return;
  router.push(`/internships/${internship.value.id}/apply`);
};

onMounted(() => {
  if (loggedUser.token) {
    loadInternshipDetails();
  }
});
</script>
