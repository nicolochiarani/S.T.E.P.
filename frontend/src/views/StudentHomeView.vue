<template>
  <div class="w-full max-w-5xl p-6 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 mx-auto">
    <!-- Header -->
    <div class="flex justify-between items-center mb-8 border-b pb-5 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800 tracking-tight">
          {{ t('S.T.E.P. - Portale Studente', 'S.T.E.P. - Student Portal') }}
        </h1>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Scopri i tirocini consigliati dall\'IA su misura per il tuo percorso di studi.', 'Discover AI-recommended internships tailored to your study program.') }}
        </p>
      </div>
      
      <!-- Lente di ingrandimento per Ricerca Avanzata -->
      <button 
        @click="goToSearch" 
        class="p-3 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-full transition shadow-sm flex items-center justify-center"
        :title="t('Ricerca avanzata e filtri', 'Advanced search and filters')"
      >
        <!-- SVG Lente di ingrandimento -->
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </div>

    <!-- Profilo sintetico dello Studente -->
    <div v-if="studentData" class="p-5 bg-teal-50/50 rounded-2xl border border-teal-100/80 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
      <div class="flex items-center space-x-4">
        <div class="w-14 h-14 rounded-full bg-teal-700 text-white flex items-center justify-center font-extrabold text-xl overflow-hidden shrink-0 shadow-sm border border-teal-600">
          <img v-if="studentData.profilePicture" :src="studentData.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ initials }}</span>
        </div>
        <div>
          <h2 class="text-lg font-bold text-gray-900">{{ studentData.name }} {{ studentData.surname }}</h2>
          <p class="text-xs text-gray-500">{{ studentData.email }}</p>
          <div class="flex flex-wrap gap-2 mt-2">
            <span class="px-2.5 py-0.5 bg-white border border-teal-200 text-teal-800 rounded-md text-xs font-semibold">
              {{ studentData.degreeCourse }}
            </span>
            <span class="px-2.5 py-0.5 bg-white border border-teal-200 text-teal-800 rounded-md text-xs font-semibold uppercase">
              {{ studentData.targetLevel }}
            </span>
          </div>
        </div>
      </div>

      <div class="text-sm text-gray-600 max-w-md italic bg-white p-3.5 rounded-xl border border-teal-50 leading-relaxed shadow-sm shrink-0">
        {{ studentData.description || t('Completa il tuo profilo inserendo una biografia per ricevere raccomandazioni IA ancora più accurate!', 'Complete your profile by adding a bio to receive even more accurate AI recommendations!') }}
      </div>
    </div>

    <!-- Sezione Consigliati dall'IA -->
    <div class="mb-10">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-2xl font-bold text-teal-900 flex items-center gap-2">
          <!-- Icona Scintille (IA) -->
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-amber-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
          </svg>
          {{ t('Consigliati dall\'IA', 'Recommended by AI') }}
        </h2>
        <span class="text-xs text-gray-400 font-medium">
          {{ t('Aggiornato in tempo reale', 'Updated in real-time') }}
        </span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex flex-col items-center justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-4 border-teal-600 mb-4"></div>
        <p class="text-gray-500 text-sm font-medium">{{ t('Analisi del profilo ed elaborazione raccomandazioni...', 'Analyzing profile and generating recommendations...') }}</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm text-center">
        {{ error }}
      </div>

      <!-- Empty State -->
      <div v-else-if="internships.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p class="text-gray-500 font-medium">{{ t('Nessun tirocinio attivo trovato nel sistema.', 'No active internships found in the system.') }}</p>
      </div>

      <!-- Griglia Offerte -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div 
          v-for="item in internships" 
          :key="item.id"
          @click="openDetail(item)"
          class="bg-white hover:bg-teal-50/10 rounded-2xl border border-gray-200/80 hover:border-teal-400 p-5 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group transform hover:-translate-y-1"
        >
          <div>
            <div class="flex justify-between items-start gap-2 mb-3">
              <span class="px-2 py-1 bg-teal-50 text-teal-800 rounded-md text-[10px] font-bold uppercase tracking-wider">
                {{ item.sector }}
              </span>
              <span class="px-2 py-1 bg-gray-100 text-gray-700 rounded-md text-[10px] font-semibold">
                {{ item.workMode }}
              </span>
            </div>

            <h3 class="text-lg font-bold text-gray-950 group-hover:text-teal-800 transition-colors line-clamp-1 mb-1">
              {{ item.title }}
            </h3>
            <p class="text-sm font-semibold text-gray-700 mb-3">{{ item.companyName }}</p>
            <p class="text-xs text-gray-500 line-clamp-3 leading-relaxed mb-4">
              {{ item.description }}
            </p>
          </div>

          <div>
            <!-- Info di base -->
            <div class="space-y-1.5 text-xs text-gray-600 mb-4 border-t pt-3">
              <div class="flex items-center gap-1.5">
                <span class="font-medium text-gray-900">{{ t('Sede:', 'Location:') }}</span> {{ item.location }}
              </div>
              <div class="flex items-center justify-between">
                <span><span class="font-medium text-gray-900">{{ t('Posti:', 'Spots:') }}</span> {{ item.availableSpots }} / {{ item.totalSpots }}</span>
                <span class="text-gray-400">|</span>
                <span>{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</span>
              </div>
            </div>

            <!-- Keywords -->
            <div class="flex flex-wrap gap-1.5 mt-2">
              <span 
                v-for="kw in item.keywords.slice(0, 3)" 
                :key="kw" 
                class="px-2 py-0.5 bg-teal-50 border border-teal-100 text-teal-700 rounded-full text-[10px] font-medium"
              >
                #{{ kw }}
              </span>
              <span v-if="item.keywords.length > 3" class="text-[10px] text-gray-400 font-semibold self-center ml-1">
                +{{ item.keywords.length - 3 }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pulsanti di navigazione in basso -->
    <div class="flex justify-between items-center border-t pt-6 mt-8">
      <button 
        @click="$router.push('/profile')" 
        class="px-6 py-2.5 bg-teal-800 hover:bg-teal-900 text-white rounded-full text-sm font-bold shadow-sm transition"
      >
        {{ t('Area riservata', 'Reserved area') }}
      </button>
      <button 
        @click="handleLogout" 
        class="px-6 py-2.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full text-sm font-bold transition"
      >
        {{ t('Disconnettiti', 'Disconnect') }}
      </button>
    </div>

    <!-- Modale di Dettaglio Tirocinio (Scheda di Dettaglio MU-Fig.13) -->
    <div v-if="selectedInternship" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" @click.self="closeDetail">
      <div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-gray-100 max-h-[90vh] overflow-y-auto animate-fade-in">
        <div class="flex justify-between items-start gap-4 border-b pb-4 mb-4">
          <div>
            <span class="px-2.5 py-1 bg-teal-50 border border-teal-100 text-teal-800 rounded-md text-xs font-bold uppercase tracking-wider mb-2 inline-block">
              {{ selectedInternship.sector }}
            </span>
            <h2 class="text-2xl font-extrabold text-gray-950">{{ selectedInternship.title }}</h2>
            <p class="text-md font-bold text-teal-800 mt-1">{{ selectedInternship.companyName }}</p>
          </div>
          <button @click="closeDetail" class="text-gray-400 hover:text-gray-600 p-1 bg-gray-100 hover:bg-gray-200 rounded-full transition">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div class="space-y-5 text-gray-800 text-sm">
          <!-- Scheda dettagli principale -->
          <div class="grid grid-cols-2 gap-4 bg-teal-50/30 p-4 rounded-2xl border border-teal-100/50">
            <p><strong>{{ t('Luogo:', 'Location:') }}</strong> {{ selectedInternship.location }}</p>
            <p><strong>{{ t('Modalità di lavoro:', 'Work Mode:') }}</strong> {{ selectedInternship.workMode }}</p>
            <p><strong>{{ t('Livello Target:', 'Target Level:') }}</strong> {{ selectedInternship.targetLevel }}</p>
            <p><strong>{{ t('Posti Disponibili:', 'Available Spots:') }}</strong> <span class="font-bold text-teal-800">{{ selectedInternship.availableSpots }} / {{ selectedInternship.totalSpots }}</span></p>
            <p class="col-span-2"><strong>{{ t('Periodo:', 'Period:') }}</strong> {{ formatDate(selectedInternship.startDate) }} — {{ formatDate(selectedInternship.endDate) }}</p>
          </div>

          <div>
            <h4 class="font-bold text-teal-900 text-md mb-1">{{ t('Descrizione dell\'opportunità:', 'Opportunity Description:') }}</h4>
            <p class="leading-relaxed text-gray-700 whitespace-pre-line">{{ selectedInternship.description }}</p>
          </div>

          <!-- Sezioni placeholder per attività e requisiti non esposte dalla card ma presenti nel db -->
          <div class="border-t pt-4">
            <div class="flex flex-wrap gap-2">
              <span 
                v-for="kw in selectedInternship.keywords" 
                :key="kw" 
                class="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-semibold"
              >
                #{{ kw }}
              </span>
            </div>
          </div>
        </div>

        <!-- Azioni Dettaglio -->
        <div class="flex justify-end gap-3 border-t pt-5 mt-6">
          <button 
            @click="handleApplyPlaceholder" 
            class="px-6 py-2.5 bg-[#3b9aa2] hover:bg-[#32858d] text-white rounded-full font-bold shadow transition text-sm"
          >
            {{ t('Candidati Ora', 'Apply Now') }}
          </button>
          <button 
            @click="closeDetail" 
            class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full font-bold transition text-sm"
          >
            {{ t('Chiudi', 'Close') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const internships = ref([]);
const loading = ref(true);
const error = ref(null);
const selectedInternship = ref(null);

const studentData = computed(() => loggedUser.school || loggedUser);

const initials = computed(() => {
  const n = studentData.value?.name ? studentData.value.name[0] : '';
  const s = studentData.value?.surname ? studentData.value.surname[0] : '';
  return (n + s).toUpperCase() || 'ST';
});

const loadRecommendedInternships = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch('/api/v1/internships/search', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });
    
    if (res.status === 401 || res.status === 403) {
      // Token scaduto o non autorizzato, reindirizza
      clearLoggedUser();
      router.push('/');
      return;
    }

    if (!res.ok) {
      throw new Error(t('Impossibile caricare le raccomandazioni IA.', 'Unable to load AI recommendations.'));
    }

    const data = await res.json();
    internships.value = data.internships || [];
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const goToSearch = () => {
  router.push('/student/search');
};

const openDetail = (internship) => {
  selectedInternship.value = internship;
};

const closeDetail = () => {
  selectedInternship.value = null;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const handleApplyPlaceholder = () => {
  alert(t('La funzionalità di candidatura sarà resa disponibile nelle prossime User Story (US-13).', 'The application feature will be made available in upcoming User Stories (US-13).'));
};

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

onMounted(() => {
  if (!loggedUser.token) {
    router.push('/');
  } else {
    loadRecommendedInternships();
  }
});
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fade-in {
  animation: fadeIn 0.2s ease-out forwards;
}
</style>
