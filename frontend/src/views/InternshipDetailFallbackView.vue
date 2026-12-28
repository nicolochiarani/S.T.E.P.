<template>
  <div class="w-full max-w-3xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <div class="flex items-center space-x-3 mb-6">
      <button @click="$router.back()" class="p-2 hover:bg-gray-100 text-gray-700 rounded-full transition">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>
      <span class="text-xl font-extrabold text-teal-800">{{ t('Dettaglio Offerta Tirocinio', 'Internship Offer Detail') }}</span>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
    </div>

    <div v-else-if="error" class="p-6 text-center bg-red-50 text-red-700 rounded-xl border border-red-200">
      <p class="font-bold">{{ error }}</p>
      <button @click="$router.back()" class="btn btn-sm btn-outline btn-error mt-4">{{ t('Torna indietro', 'Go back') }}</button>
    </div>

    <div v-else-if="internship" class="space-y-6">
      <!-- Dettaglio vero e proprio -->
      <div class="border-b pb-4">
        <h1 class="text-2xl font-bold text-teal-900 mb-1">{{ internship.title }}</h1>
        <p class="text-gray-600 font-semibold">{{ internship.companyName }}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl text-sm">
        <p><strong>{{ t('Luogo:', 'Location:') }}</strong> {{ internship.location }}</p>
        <p class="capitalize"><strong>{{ t('Modalità:', 'Mode:') }}</strong> {{ internship.workMode }}</p>
        <p><strong>{{ t('Settore:', 'Sector:') }}</strong> {{ internship.sector }}</p>
        <p><strong>{{ t('Periodo:', 'Period:') }}</strong> {{ formatDate(internship.startDate) }} - {{ formatDate(internship.endDate) }}</p>
        <p><strong>{{ t('Posti disponibili:', 'Available spots:') }}</strong> {{ internship.availableSpots }} / {{ internship.totalSpots }}</p>
        <p class="capitalize"><strong>{{ t('Target formativo:', 'Target:') }}</strong> {{ internship.targetLevel }}</p>
      </div>

      <div>
        <h2 class="text-lg font-bold text-teal-800 mb-2">{{ t('Descrizione dell\'offerta', 'Description') }}</h2>
        <p class="text-sm text-gray-700 leading-relaxed bg-white border border-gray-100 p-4 rounded-xl shadow-sm whitespace-pre-wrap">
          {{ internship.description }}
        </p>
      </div>

      <div class="flex gap-4 border-t pt-4">
        <button 
          @click="handleApply" 
          class="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-6 rounded-full transition shadow-md"
        >
          {{ t('Invia Candidatura (Prossimamente)', 'Apply (Coming Soon)') }}
        </button>
        <button 
          @click="handleFavorite" 
          class="px-6 py-3 border border-teal-600 text-teal-600 hover:bg-teal-50 font-semibold rounded-full transition"
        >
          {{ t('Salva nei Preferiti', 'Save to Favorites') }}
        </button>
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

const internship = ref(null);
const loading = ref(true);
const error = ref(null);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const handleApply = () => {
  alert(t('La funzionalità di invio candidatura sarà implementata nelle prossime user story.', 'The application submission feature will be implemented in upcoming user stories.'));
};

const handleFavorite = () => {
  alert(t('La funzionalità di aggiunta ai preferiti sarà implementata nelle prossime user story.', 'The save to favorites feature will be implemented in upcoming user stories.'));
};

const loadInternshipDetails = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/search`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });
    if (!response.ok) {
      throw new Error(t('Impossibile caricare i dettagli del tirocinio.', 'Failed to load internship details.'));
    }
    const data = await response.json();
    const found = (data.internships || []).find(i => i.id === route.params.id);
    if (found) {
      internship.value = found;
    } else {
      throw new Error(t('Offerta di tirocinio non trovata.', 'Internship offer not found.'));
    }
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (loggedUser.token) {
    loadInternshipDetails();
  }
});
</script>
