<template>
  <div class="w-full max-w-5xl p-6 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <!-- Header grigio chiaro con freccia indietro e icona Home -->
    <div class="flex justify-between items-center mb-6 bg-gray-100 p-4 rounded-xl">
      <div class="flex items-center space-x-3">
        <button 
          @click="$router.push('/student/dashboard')" 
          class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition"
          :title="t('Indietro', 'Back')"
        >
          <!-- SVG Freccia Indietro -->
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <span class="text-xl font-extrabold text-teal-800">{{ t('Ricerca Avanzata Tirocini', 'Advanced Internship Search') }}</span>
      </div>
      <button 
        @click="$router.push('/student/dashboard')" 
        class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition"
        :title="t('Home', 'Home')"
      >
        <!-- SVG Home -->
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </div>

    <!-- Layout a due colonne: Filtri a sinistra, Risultati a destra -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Colonna Filtri -->
      <div class="p-5 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col gap-4 self-start lg:col-span-1">
        <h2 class="text-base font-bold text-gray-900 border-b pb-2 flex items-center justify-between">
          <span>{{ t('Pannello Filtri', 'Filter Panel') }}</span>
          <button @click="resetFilters" class="text-xs text-teal-600 hover:text-teal-800 font-semibold">{{ t('Azzera', 'Reset') }}</button>
        </h2>
        
        <!-- Target Level -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Livello Target', 'Target Level') }}</label>
          <select v-model="filters.targetLevel" class="select select-bordered select-sm w-full bg-white">
            <option value="">{{ t('Tutti', 'All') }}</option>
            <option value="diploma">{{ t('Diploma / Superiore', 'Diploma / High School') }}</option>
            <option value="triennale">{{ t('Laurea Triennale', 'Bachelor\'s') }}</option>
            <option value="magistrale">{{ t('Laurea Magistrale', 'Master\'s') }}</option>
            <option value="ciclo_unico">{{ t('Ciclo Unico', 'Single Cycle') }}</option>
            <option value="altro">{{ t('Altro', 'Other') }}</option>
          </select>
        </div>

        <!-- Settore -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Settore', 'Sector') }}</label>
          <input 
            v-model="filters.sector" 
            type="text" 
            class="input input-bordered input-sm w-full bg-white" 
            :placeholder="t('es. Informatica', 'e.g. IT')" 
          />
        </div>

        <!-- Work Mode -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Modalità Lavoro', 'Work Mode') }}</label>
          <select v-model="filters.workMode" class="select select-bordered select-sm w-full bg-white">
            <option value="">{{ t('Tutte', 'All') }}</option>
            <option value="onsite">{{ t('In Sede (Onsite)', 'Onsite') }}</option>
            <option value="remote">{{ t('Da Remoto (Remote)', 'Remote') }}</option>
            <option value="hybrid">{{ t('Ibrido (Hybrid)', 'Hybrid') }}</option>
          </select>
        </div>

        <!-- Location -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Sede / Luogo', 'Location') }}</label>
          <input 
            v-model="filters.location" 
            type="text" 
            class="input input-bordered input-sm w-full bg-white" 
            :placeholder="t('es. Milano', 'e.g. Milan')" 
          />
        </div>

        <!-- Start Date -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Data Inizio Minima', 'Min Start Date') }}</label>
          <input 
            v-model="filters.startDate" 
            type="date" 
            class="input input-bordered input-sm w-full bg-white" 
          />
        </div>

        <!-- End Date -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-bold text-gray-700 uppercase">{{ t('Data Fine Massima', 'Max End Date') }}</label>
          <input 
            v-model="filters.endDate" 
            type="date" 
            class="input input-bordered input-sm w-full bg-white" 
          />
        </div>

        <!-- Only Available -->
        <div class="flex items-center gap-2 mt-2">
          <input 
            v-model="filters.onlyAvailable" 
            type="checkbox" 
            id="onlyAvailable" 
            class="checkbox checkbox-teal checkbox-sm" 
          />
          <label for="onlyAvailable" class="text-xs font-bold text-gray-700 select-none cursor-pointer uppercase">
            {{ t('Solo Disponibili (>0 posti)', 'Only Available (>0 spots)') }}
          </label>
        </div>

        <!-- Pulsante Applica Filtri -->
        <button @click="search" class="btn btn-teal btn-sm w-full mt-2 text-white font-bold">
          {{ t('Filtra Risultati', 'Apply Filters') }}
        </button>
      </div>

      <!-- Colonna Risultati -->
      <div class="flex flex-col gap-4 lg:col-span-2">
        <!-- Barra di Ricerca principale q -->
        <div class="relative w-full">
          <input 
            v-model="queryText" 
            @keyup.enter="search"
            type="text" 
            class="input input-bordered w-full pr-12 bg-white" 
            :placeholder="t('Ricerca con Keyword o descrizione in linguaggio naturale...', 'Search by keyword or natural language description...')" 
          />
          <button @click="search" class="absolute right-2 top-2 p-2 text-teal-600 hover:text-teal-800">
            <!-- SVG Lente -->
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </div>

        <!-- Intestazione Sezione Risultati -->
        <div class="flex items-center justify-between mt-2">
          <div class="flex items-center space-x-2">
            <span class="text-lg font-bold text-gray-900">
              {{ isAiRecommended ? t('Consigliati dall\'IA', 'AI Recommended') : t('Risultati della Ricerca', 'Search Results') }}
            </span>
            <span v-if="isAiRecommended" class="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-[10px] font-extrabold uppercase tracking-wide">AI</span>
          </div>
          <span class="text-xs font-medium text-gray-500">
            {{ internships.length }} {{ internships.length === 1 ? t('tirocinio trovato', 'internship found') : t('tirocini trovati', 'internships found') }}
          </span>
        </div>

        <!-- Stato Caricamento -->
        <div v-if="loading" class="flex justify-center items-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>

        <!-- Errore -->
        <div v-else-if="error" class="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-center">
          {{ error }}
        </div>

        <!-- Risultati Vuoti -->
        <div v-else-if="internships.length === 0" class="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
          <p class="text-gray-500 font-medium mb-1">{{ t('Nessun risultato corrisponde ai criteri cercati.', 'No results match your search criteria.') }}</p>
          <p class="text-xs text-gray-400">{{ t('Prova a rimuovere qualche filtro o a cambiare la frase di ricerca.', 'Try clearing some filters or changing your query.') }}</p>
        </div>

        <!-- Lista Offerte -->
        <div v-else class="flex flex-col gap-4">
          <div 
            v-for="internship in internships" 
            :key="internship.id"
            @click="$router.push(`/internships/${internship.id}`)"
            class="p-5 bg-white border border-teal-50 hover:border-teal-400 hover:shadow-lg rounded-2xl cursor-pointer transition flex flex-col justify-between"
          >
            <div>
              <div class="flex justify-between items-start mb-2">
                <h3 class="font-bold text-teal-900 text-lg leading-tight">{{ internship.title }}</h3>
              </div>
              <p class="text-sm font-semibold text-gray-700 mb-2">{{ internship.companyName }}</p>
              <p class="text-xs text-gray-500 mb-4 leading-relaxed line-clamp-2">{{ internship.description }}</p>
              
              <!-- Info Principali -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs text-gray-600 mb-4 border-t border-b border-gray-50 py-3">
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

            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
              <span class="text-xs font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full w-max">
                {{ internship.availableSpots }} / {{ internship.totalSpots }} {{ t('posti disponibili', 'spots available') }}
              </span>
              
              <!-- Tag / Keywords -->
              <div class="flex flex-wrap gap-1">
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

    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const queryText = ref('');
const isAiRecommended = ref(true);
const internships = ref([]);
const loading = ref(false);
const error = ref(null);

const filters = reactive({
  targetLevel: '',
  sector: '',
  workMode: '',
  location: '',
  startDate: '',
  endDate: '',
  onlyAvailable: false,
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
};

const search = async () => {
  loading.value = true;
  error.value = null;
  try {
    const params = new URLSearchParams();
    
    if (queryText.value.trim()) {
      params.append('q', queryText.value.trim());
    }
    if (filters.targetLevel) {
      params.append('targetLevel', filters.targetLevel);
    }
    if (filters.sector.trim()) {
      params.append('sector', filters.sector.trim());
    }
    if (filters.workMode) {
      params.append('workMode', filters.workMode);
    }
    if (filters.location.trim()) {
      params.append('location', filters.location.trim());
    }
    if (filters.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters.endDate) {
      params.append('endDate', filters.endDate);
    }
    if (filters.onlyAvailable) {
      params.append('onlyAvailable', 'true');
    }

    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/search?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`
      }
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || t('Errore durante il caricamento dei tirocini.', 'Error loading internships.'));
    }

    const data = await response.json();
    internships.value = data.internships || [];
    isAiRecommended.value = data.isAiRecommended;
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.targetLevel = '';
  filters.sector = '';
  filters.workMode = '';
  filters.location = '';
  filters.startDate = '';
  filters.endDate = '';
  filters.onlyAvailable = false;
  queryText.value = '';
  search();
};

let debounceTimeout;
watch(
  () => ({ ...filters }),
  () => {
    clearTimeout(debounceTimeout);
    debounceTimeout = setTimeout(() => {
      search();
    }, 400);
  }
);

onMounted(() => {
  if (loggedUser.token) {
    search();
  }
});
</script>
