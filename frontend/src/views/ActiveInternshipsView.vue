<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore grigio chiaro -->
    <header class="w-full bg-gray-100 border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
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
          {{ t('Esperienze di Tirocinio Attive', 'Active Internship Experiences') }}
        </h2>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Visualizza i tirocini in corso e procedi alla conclusione con valutazione finale al termine del percorso.', 'View ongoing internships and complete them with final evaluation at the end of the period.') }}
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

      <!-- Lista Pratiche -->
      <div v-else-if="activeInternships.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="app in activeInternships"
          :key="app.id"
          class="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-4"
        >
          <div>
            <div class="flex justify-between items-start gap-2">
              <div>
                <span class="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase rounded-full tracking-wider block mb-1">
                  {{ t('In corso (Attivo)', 'Ongoing (Active)') }}
                </span>
                <h3 class="text-lg font-black text-teal-950 leading-snug">{{ app.internshipTitle }}</h3>
              </div>
            </div>

            <div class="mt-4 space-y-2 text-xs text-gray-500 font-medium border-t border-gray-100 pt-3">
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Tirocinante', 'Intern') }}</span>
                <span class="text-teal-950 font-bold text-sm">{{ app.studentName }} {{ app.studentSurname }}</span>
              </div>
              <div class="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Data Inizio', 'Start Date') }}</span>
                  <span class="text-gray-700 font-semibold">{{ app.startDate }}</span>
                </div>
                <div>
                  <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Data Fine', 'End Date') }}</span>
                  <span class="text-gray-700 font-semibold">{{ app.endDate }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-gray-100 flex flex-col gap-2">
            <!-- Pulsante Concludi Tirocinio abilitato solo se canComplete è true -->
            <button
              v-if="app.canComplete"
              @click="goToComplete(app.id)"
              class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-xs font-bold py-2 px-4 rounded-full transition shadow flex items-center justify-center gap-1"
            >
              {{ t('Concludi Tirocinio', 'Conclude Internship') }}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <div v-else class="text-center">
              <button
                disabled
                class="w-full bg-gray-200 text-gray-400 text-xs font-bold py-2 px-4 rounded-full cursor-not-allowed"
              >
                {{ t('Concludi Tirocinio (Bloccato)', 'Conclude Internship (Locked)') }}
              </button>
              <p class="text-[11px] text-orange-600 font-medium mt-1">
                {{ t('Sbloccato al termine del tirocinio: ' + app.endDate, 'Unlocked at the end of the internship: ' + app.endDate) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Nessun tirocinio attivo -->
      <div v-else class="text-center py-16 bg-white border rounded-3xl p-8 space-y-4 shadow-sm">
        <div class="text-gray-300 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-gray-500 font-medium">
          {{ t('Nessun tirocinio attivo è attualmente in corso.', 'No active internship is currently ongoing.') }}
        </p>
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

const activeInternships = ref([]);
const loading = ref(true);
const errorMessage = ref('');

const fetchActiveInternships = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch('https://s-t-e-p.onrender.com/api/v1/applications/active', {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero dei tirocini attivi.', 'Error retrieving active internships.'));
    }

    activeInternships.value = await response.json();
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    loading.value = false;
  }
};

const goToComplete = (id) => {
  router.push(`/company/applications/${id}/complete`);
};

onMounted(() => {
  if (!loggedUser.token || loggedUser.role !== 'company') {
    router.push('/');
    return;
  }
  fetchActiveInternships();
});
</script>
