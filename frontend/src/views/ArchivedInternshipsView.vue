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
          {{ t('Storico Offerte Archiviate', 'Archived Offers History') }}
        </h2>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Visualizzazione in sola lettura delle offerte archiviate negli ultimi 5 anni.', 'Read-only view of archived offers from the last 5 years.') }}
        </p>
      </div>

      <!-- Alert Errori -->
      <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200">
        {{ errorMessage }}
      </div>

      <!-- Caricamento -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-800"></div>
      </div>

      <!-- Lista Offerte Archiviate -->
      <div v-else-if="internships.length > 0" class="space-y-6">
        <div
          v-for="item in internships"
          :key="item.id"
          class="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden"
        >
          <!-- Badge in sola lettura / dicitura "Archiviata" -->
          <div class="absolute top-0 right-0 bg-gray-200 text-gray-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-bl-xl border-l border-b">
            {{ t('Archiviata', 'Archived') }}
          </div>

          <div class="space-y-3">
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <span class="px-2.5 py-1 bg-gray-50 text-gray-600 text-xs font-bold rounded-full uppercase">
                {{ item.sector }}
              </span>
              <span class="px-2.5 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded-full uppercase">
                {{ item.workMode === 'onsite' ? t('Presenza', 'Onsite') : item.workMode === 'remote' ? t('Remoto', 'Remote') : t('Misto', 'Hybrid') }}
              </span>
              <span class="px-2.5 py-1 bg-gray-50 text-gray-500 text-xs font-bold rounded-full uppercase">
                {{ item.target === 'high_school' ? t('Scuola Superiore', 'High School') : item.target === 'university' ? t('Università', 'University') : t('Entrambi', 'Both') }}
              </span>
            </div>

            <h3 class="text-xl font-bold text-gray-800 leading-snug">{{ item.title }}</h3>
            
            <p class="text-sm text-gray-500 leading-relaxed">
              {{ item.description }}
            </p>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 text-xs text-gray-400 font-medium border-t border-gray-100 mt-2">
              <div>
                <span class="block text-gray-400 font-bold uppercase text-[9px]">{{ t('Periodo di validità', 'Validity Period') }}</span>
                <span class="text-gray-600 font-medium">{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-bold uppercase text-[9px]">{{ t('Posti originari', 'Original Spots') }}</span>
                <span class="text-gray-600 font-medium">{{ item.availableSpots }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-bold uppercase text-[9px]">{{ t('Data Archiviazione', 'Archived At') }}</span>
                <span class="text-red-500 font-bold">{{ formatDate(item.archivedAt) }}</span>
              </div>
              <div v-if="item.keywords && item.keywords.length > 0">
                <span class="block text-gray-400 font-bold uppercase text-[9px]">{{ t('Tag', 'Tags') }}</span>
                <span class="truncate block text-gray-600 font-medium">#{{ item.keywords.join(', #') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Nessuna offerta archiviata -->
      <div v-else class="text-center py-16 bg-white border rounded-3xl p-8 space-y-4 shadow-sm">
        <div class="text-gray-300 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          </svg>
        </div>
        <p class="text-gray-500 font-medium">
          {{ t('Non ci sono offerte archiviate nello storico.', 'There are no archived offers in the history.') }}
        </p>
        <button
          @click="$router.push('/company/dashboard')"
          class="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2.5 rounded-full font-bold text-sm shadow transition"
        >
          {{ t('Torna alla Dashboard', 'Back to Dashboard') }}
        </button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const internships = ref([]);
const loading = ref(true);
const errorMessage = ref('');

const fetchArchivedInternships = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch('https://s-t-e-p.onrender.com/api/v1/internships/company?status=archived', {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero dello storico.', 'Error retrieving history.'));
    }

    internships.value = await response.json();
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'company') {
    router.push('/');
    return;
  }
  fetchArchivedInternships();
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
};
</script>
