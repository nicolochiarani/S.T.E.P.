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
          {{ t('Candidature in Stato di Approvazione Scolastica', 'Applications Awaiting School Approval') }}
        </h2>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Monitora le pratiche inviate agli istituti per la conferma formale di attivazione.', 'Monitor practices sent to institutes for formal activation confirmation.') }}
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
      <div v-else-if="applications.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="app in applications"
          :key="app.id"
          @click="goToDetail(app.id)"
          class="bg-white border border-orange-200 hover:border-orange-400 rounded-2xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4"
        >
          <div>
            <div class="flex justify-between items-start gap-2">
              <div>
                <span class="px-2.5 py-0.5 bg-orange-50 text-orange-700 border border-orange-100 text-[10px] font-black uppercase rounded-full tracking-wider block mb-1">
                  {{ t('In attesa di approvazione scolastica', 'Awaiting school approval') }}
                </span>
                <h3 class="text-lg font-black text-teal-950 leading-snug">{{ app.internshipTitle }}</h3>
              </div>
            </div>

            <div class="mt-4 space-y-2 text-xs text-gray-500 font-medium border-t border-orange-50 pt-3">
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Studente Candidato', 'Applied Student') }}</span>
                <span class="text-teal-950 font-bold text-sm">{{ app.studentName }} {{ app.studentSurname }}</span>
              </div>
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Scuola / Università', 'School / University') }}</span>
                <span class="text-gray-700">{{ app.schoolName }}</span>
              </div>
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Ultimo Aggiornamento', 'Last Updated') }}</span>
                <span class="text-gray-700">{{ formatDate(app.updatedAt) }}</span>
              </div>
            </div>
          </div>

          <div class="flex justify-end pt-2 border-t border-orange-50">
            <span class="text-orange-600 hover:text-orange-800 text-xs font-bold flex items-center gap-1">
              {{ t('Vedi Dettaglio Pratica', 'View Practice Details') }}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <!-- Nessuna candidatura in approvazione -->
      <div v-else class="text-center py-16 bg-white border rounded-3xl p-8 space-y-4 shadow-sm">
        <div class="text-gray-300 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-gray-500 font-medium">
          {{ t('Nessuna offerta di tirocinio è attualmente in stato di approvazione scolastica.', 'No internship offers are currently awaiting school approval.') }}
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

const applications = ref([]);
const loading = ref(true);
const errorMessage = ref('');

const fetchAwaitingSchool = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch('https://s-t-e-p.onrender.com/api/v1/applications/awaiting-school', {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero delle pratiche.', 'Error retrieving practices.'));
    }

    applications.value = await response.json();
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
  fetchAwaitingSchool();
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
};

const goToDetail = (id) => {
  router.push(`/company/applications/${id}`);
};
</script>
