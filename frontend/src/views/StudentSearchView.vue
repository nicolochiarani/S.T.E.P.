<template>
  <div class="w-full max-w-6xl p-6 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 mx-auto">
    <!-- Header Grigio Chiaro -->
    <div class="flex items-center justify-between bg-gray-50 border border-gray-200/85 rounded-2xl p-4 mb-6 gap-4">
      <div class="flex items-center space-x-3">
        <!-- Freccia Indietro -->
        <button 
          @click="$router.push('/student/dashboard')" 
          class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition flex items-center justify-center"
          :title="t('Torna alla dashboard', 'Back to dashboard')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <span class="text-lg font-bold text-gray-800">{{ t('Ricerca Avanzata Tirocini', 'Advanced Internship Search') }}</span>
      </div>

      <!-- Icona Home -->
      <button 
        @click="$router.push('/student/dashboard')" 
        class="p-2 hover:bg-gray-200 text-gray-700 rounded-full transition flex items-center justify-center"
        :title="t('Home', 'Home')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </div>

    <!-- Layout Principale: Barra Superiore + Filtri & Risultati -->
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      <!-- Sezione Ricerca & Risultati (Sinistra / 3 Colonne) -->
      <div class="lg:col-span-3 space-y-6">
        <!-- Barra di Ricerca Superiore -->
        <div class="relative w-full">
          <!-- Icona Lente -->
          <span class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input 
            v-model="filters.q"
            @input="debounceSearch"
            type="text" 
            :placeholder="t('Ricerca con Keyword o linguaggio naturale...', 'Search with keyword or natural language...')" 
            class="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 hover:border-teal-400 focus:border-teal-500 focus:bg-white rounded-2xl outline-none transition text-sm text-gray-800 shadow-sm"
          />
        </div>

        <!-- Sezione Risultati -->
        <div>
          <!-- Intestazione Risultati -->
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-xl font-bold text-gray-900 flex items-center gap-2">
              <!-- Se è raccomandato dall'IA mostra l'icona IA, altrimenti l'icona elenco -->
              <svg v-if="isAiRecommended" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>
                {{ isAiRecommended ? t('Consigliati dall\'IA', 'Recommended by AI') : t('Risultati della Ricerca', 'Search Results') }}
              </span>
            </h2>
            <span class="text-xs text-gray-400 font-semibold bg-gray-100 border rounded-lg px-2.5 py-1">
              {{ resultsCountText }}
            </span>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="flex flex-col items-center justify-center py-20">
            <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-600 mb-3"></div>
            <p class="text-gray-500 text-xs">{{ t('Elaborazione ricerca e ranking...', 'Processing search and ranking...') }}</p>
          </div>

          <!-- Error State -->
          <div v-else-if="error" class="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs text-center">
            {{ error }}
          </div>

          <!-- Empty State -->
          <div v-else-if="internships.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="text-gray-500 text-sm font-medium">{{ t('Nessun tirocinio corrisponde ai filtri selezionati.', 'No internships match the selected filters.') }}</p>
          </div>

          <!-- Griglia Risultati -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div 
              v-for="item in internships" 
              :key="item.id"
              @click="openDetail(item)"
              class="bg-white hover:bg-teal-50/5 rounded-2xl border border-gray-200 hover:border-teal-400 p-5 cursor-pointer shadow-sm hover:shadow transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div class="flex justify-between items-start gap-2 mb-3">
                  <span class="px-2 py-0.5 bg-teal-50 text-teal-800 rounded text-[10px] font-bold uppercase">
                    {{ item.sector }}
                  </span>
                  <span class="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-[10px] font-semibold capitalize">
                    {{ item.workMode }}
                  </span>
                </div>

                <h3 class="text-md font-bold text-gray-950 group-hover:text-teal-800 transition-colors line-clamp-1 mb-1">
                  {{ item.title }}
                </h3>
                <p class="text-xs font-semibold text-gray-700 mb-2">{{ item.companyName }}</p>
                <p class="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-4">
                  {{ item.description }}
                </p>
              </div>

              <div class="border-t pt-3 space-y-1 text-[11px] text-gray-600">
                <p><strong>{{ t('Sede:', 'Location:') }}</strong> {{ item.location }}</p>
                <div class="flex items-center justify-between">
                  <span><strong>{{ t('Posti:', 'Spots:') }}</strong> {{ item.availableSpots }} / {{ item.totalSpots }}</span>
                  <span class="text-gray-300">|</span>
                  <span>{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Pannello Filtri Avanzati (Destra / 1 Colonna) -->
      <div class="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-5 h-fit">
        <div class="flex items-center justify-between border-b pb-3 mb-2">
          <h3 class="text-md font-extrabold text-gray-800 flex items-center gap-1.5">
            <!-- Icona Filtri -->
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5 text-teal-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            {{ t('Filtri Avanzati', 'Advanced Filters') }}
          </h3>
          <button @click="resetFilters" class="text-xs text-teal-700 hover:text-teal-900 font-semibold underline">
            {{ t('Azzera', 'Reset') }}
          </button>
        </div>

        <!-- Filtro Livello Formatvo -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Livello Target', 'Target Level') }}</label>
          <select v-model="filters.targetLevel" @change="search" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500">
            <option value="">{{ t('Tutti i livelli', 'All levels') }}</option>
            <option value="Scuola Superiore">{{ t('Scuola Superiore (Diploma)', 'High School (Diploma)') }}</option>
            <option value="Università">{{ t('Università', 'University') }}</option>
            <option value="ITS">{{ t('ITS (Istruzione Tecnica Superiore)', 'ITS (Higher Technical Education)') }}</option>
          </select>
        </div>

        <!-- Filtro Settore -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Settore', 'Sector') }}</label>
          <input v-model="filters.sector" @input="debounceSearch" type="text" :placeholder="t('Es. Informatica, Marketing', 'E.g. IT, Marketing')" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500" />
        </div>

        <!-- Filtro Modalità di Lavoro -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Modalità di Lavoro', 'Work Mode') }}</label>
          <select v-model="filters.workMode" @change="search" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500">
            <option value="">{{ t('Tutte le modalità', 'All modes') }}</option>
            <option value="in presenza">{{ t('In presenza', 'Onsite') }}</option>
            <option value="remoto">{{ t('Remoto', 'Remote') }}</option>
            <option value="misto">{{ t('Misto', 'Hybrid') }}</option>
          </select>
        </div>

        <!-- Filtro Luogo/Sede -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Luogo / Sede', 'Location') }}</label>
          <input v-model="filters.location" @input="debounceSearch" type="text" :placeholder="t('Es. Milano, Roma', 'E.g. Milan, Rome')" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500" />
        </div>

        <!-- Filtro Date Inizio / Fine -->
        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Inizio (da)', 'Start (from)') }}</label>
          <input v-model="filters.startDate" @change="search" type="date" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold text-gray-700 block">{{ t('Fine (fino a)', 'End (up to)') }}</label>
          <input v-model="filters.endDate" @change="search" type="date" class="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs text-gray-700 outline-none focus:border-teal-500" />
        </div>

        <!-- Checkbox Posti Disponibili -->
        <div class="flex items-center space-x-2 pt-2 border-t">
          <input v-model="filters.onlyAvailable" @change="search" type="checkbox" id="onlyAvailable" class="h-4 w-4 rounded text-teal-600 border-gray-300 focus:ring-teal-500" />
          <label for="onlyAvailable" class="text-xs font-bold text-gray-700 cursor-pointer">{{ t('Solo con posti disponibili', 'Only with available spots') }}</label>
        </div>
      </div>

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

          <!-- Keywords -->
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
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const internships = ref([]);
const loading = ref(false);
const error = ref(null);
const isAiRecommended = ref(true);
const selectedInternship = ref(null);

const filters = reactive({
  q: '',
  targetLevel: '',
  sector: '',
  workMode: '',
  location: '',
  startDate: '',
  endDate: '',
  onlyAvailable: false,
});

let debounceTimeout = null;

const search = async () => {
  loading.value = true;
  error.value = null;

  try {
    // Costruzione dinamica dei parametri URL
    const queryParams = new URLSearchParams();
    if (filters.q) queryParams.append('q', filters.q);
    if (filters.targetLevel) queryParams.append('targetLevel', filters.targetLevel);
    if (filters.sector) queryParams.append('sector', filters.sector);
    if (filters.workMode) queryParams.append('workMode', filters.workMode);
    if (filters.location) queryParams.append('location', filters.location);
    if (filters.startDate) queryParams.append('startDate', filters.startDate);
    if (filters.endDate) queryParams.append('endDate', filters.endDate);
    if (filters.onlyAvailable) queryParams.append('onlyAvailable', 'true');

    const res = await fetch(`/api/v1/internships/search?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      }
    });

    if (res.status === 401 || res.status === 403) {
      clearLoggedUser();
      router.push('/');
      return;
    }

    if (!res.ok) {
      throw new Error(t('Impossibile eseguire la ricerca.', 'Unable to perform search.'));
    }

    const data = await res.json();
    internships.value = data.internships || [];
    isAiRecommended.value = data.isAiRecommended;
  } catch (err) {
    console.error(err);
    error.value = err.message;
  } finally {
    loading.value = false;
  }
};

const debounceSearch = () => {
  if (debounceTimeout) clearTimeout(debounceTimeout);
  debounceTimeout = setTimeout(() => {
    search();
  }, 400); // 400ms debounce per non sovraccaricare il server in scrittura
};

const resetFilters = () => {
  filters.q = '';
  filters.targetLevel = '';
  filters.sector = '';
  filters.workMode = '';
  filters.location = '';
  filters.startDate = '';
  filters.endDate = '';
  filters.onlyAvailable = false;
  search();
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

const resultsCountText = computed(() => {
  const count = internships.value.length;
  if (count === 1) return t('1 offerta trovata', '1 offer found');
  return t(`${count} offerte trovate`, `${count} offers found`);
});

onMounted(() => {
  if (!loggedUser.token) {
    router.push('/');
  } else {
    search(); // Carica i risultati iniziali (IA consigliati)
  }
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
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
