<template>
  <div class="w-full max-w-5xl p-6 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 relative">
    <!-- Header con titolo e icona lente -->
    <div class="flex justify-between items-center mb-6 border-b pb-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800">{{ t('HOME PAGE STUDENTE', 'STUDENT HOME PAGE') }}</h1>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Benvenuto su S.T.E.P. Qui trovi i tirocini ideali consigliati per te.', 'Welcome to S.T.E.P. Here you can find the ideal internships recommended for you.') }}
        </p>
      </div>
      <button 
        @click="$router.push('/student/search')" 
        class="p-3 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-full transition shadow-sm"
        :title="t('Ricerca Avanzata', 'Advanced Search')"
      >
        <!-- SVG Lente di Ingrandimento -->
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </div>

    <!-- Profilo Studente Riassunto -->
    <div v-if="studentData" class="mb-8 p-4 bg-teal-50/50 rounded-xl border border-teal-100/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div class="flex items-center space-x-3">
        <div class="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-lg overflow-hidden shrink-0 shadow">
          <img v-if="studentData.profilePicture" :src="studentData.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ initials }}</span>
        </div>
        <div>
          <h2 class="text-base font-bold text-gray-900">{{ studentData.name }} {{ studentData.surname }}</h2>
          <p class="text-xs text-gray-500">{{ studentData.email }} | {{ studentData.degreeCourse }}</p>
        </div>
      </div>
      <div class="flex items-center space-x-2 shrink-0">
        <span class="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-bold uppercase tracking-wider">
          {{ studentData.targetLevel }}
        </span>
      </div>
    </div>

    <!-- Sezione Consigliati dall'IA -->
    <div class="mb-8">
      <div class="flex items-center space-x-2 mb-4">
        <span class="text-lg font-bold text-gray-900">{{ t('Consigliati dall\'IA per te', 'AI Recommended for you') }}</span>
        <span class="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-extrabold uppercase tracking-wide">AI</span>
      </div>

      <!-- Stato Caricamento -->
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600"></div>
      </div>

      <!-- Errore -->
      <div v-else-if="error" class="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-center">
        {{ error }}
      </div>

      <!-- Nessun Tirocinio -->
      <div v-else-if="internships.length === 0" class="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
        <p class="text-gray-500 text-sm mb-3">{{ t('Nessun tirocinio consigliato disponibile al momento.', 'No recommended internships available at the moment.') }}</p>
        <button @click="fetchRecommendations" class="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-full text-xs font-semibold shadow transition">
          {{ t('Riprova', 'Retry') }}
        </button>
      </div>

      <!-- Griglia Offerte -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          v-for="internship in internships" 
          :key="internship.id"
          @click="$router.push(`/internships/${internship.id}`)"
          class="p-5 bg-white border border-teal-100 hover:border-teal-400 hover:shadow-lg rounded-2xl cursor-pointer transition flex flex-col justify-between"
        >
          <div>
            <div class="flex justify-between items-start mb-2">
              <h3 class="font-bold text-teal-900 text-lg leading-tight line-clamp-1">{{ internship.title }}</h3>
            </div>
            <p class="text-sm font-semibold text-gray-700 mb-2">{{ internship.companyName }}</p>
            <p class="text-xs text-gray-500 line-clamp-2 mb-4 leading-relaxed">{{ internship.description }}</p>
            
            <!-- Info Principali -->
            <div class="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-gray-600 mb-4 border-t border-b border-gray-50 py-3">
              <div>
                <strong>{{ t('Luogo:', 'Location:') }}</strong> {{ internship.location }}
              </div>
              <div class="capitalize">
                <strong>{{ t('Modalità:', 'Mode:') }}</strong> {{ internship.workMode }}
              </div>
              <div>
                <strong>{{ t('Settore:', 'Sector:') }}</strong> {{ internship.sector }}
              </div>
              <div>
                <strong>{{ t('Periodo:', 'Period:') }}</strong> {{ formatDate(internship.startDate) }} - {{ formatDate(internship.endDate) }}
              </div>
            </div>
          </div>

          <div>
            <!-- Posti e Keywords -->
            <div class="flex justify-between items-center mb-3">
              <span class="text-xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full">
                {{ internship.availableSpots }} / {{ internship.totalSpots }} {{ t('posti disponibili', 'spots available') }}
              </span>
            </div>
            
            <!-- Keyword tags -->
            <div class="flex flex-wrap gap-1.5 mt-2">
              <span 
                v-for="kw in internship.keywords" 
                :key="kw"
                class="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[10px] font-medium"
              >
                #{{ kw.toLowerCase() }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pulsanti in Basso -->
    <div class="flex justify-between items-center border-t pt-4 mt-6 gap-4">
      <button @click="$router.push('/profile')" class="px-6 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full text-xs font-bold transition">
        {{ t('Area riservata', 'Reserved area') }}
      </button>
      <button @click="handleLogout" class="px-6 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full text-xs font-bold transition">
        {{ t('Esci', 'Logout') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const studentData = computed(() => loggedUser.school || loggedUser);

const initials = computed(() => {
  const n = studentData.value?.name ? studentData.value.name[0] : '';
  const s = studentData.value?.surname ? studentData.value.surname[0] : '';
  return (n + s).toUpperCase() || 'ST';
});

const internships = ref([]);
const loading = ref(false);
const error = ref(null);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const fetchRecommendations = async () => {
  loading.value = true;
  error.value = null;
  try {
    const response = await fetch('https://s-t-e-p.onrender.com/api/v1/internships/search', {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });
    if (!response.ok) {
      throw new Error(t('Impossibile caricare le offerte raccomandate.', 'Failed to load recommended offers.'));
    }
    const data = await response.json();
    internships.value = data.internships || [];
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

onMounted(() => {
  if (loggedUser.token) {
    fetchRecommendations();
  }
});
</script>
