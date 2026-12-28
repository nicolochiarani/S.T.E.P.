<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="$router.push('/company/internships')" class="text-gray-600 hover:text-gray-900 transition flex items-center">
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
          {{ t('Candidature Ricevute', 'Applications Received') }}
        </h2>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Consulta i profili degli studenti che si sono candidati a questa offerta.', 'Check the profiles of students who applied for this offer.') }}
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

      <!-- Lista Candidature -->
      <div v-else-if="applications.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="app in applications"
          :key="app.id"
          @click="goToDetail(app.id)"
          class="bg-white border-2 border-teal-100 hover:border-teal-400 rounded-2xl p-6 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between space-y-4"
        >
          <div>
            <div class="flex justify-between items-start">
              <div>
                <h3 class="text-lg font-bold text-teal-950">{{ app.studentName }} {{ app.studentSurname }}</h3>
                <p class="text-sm text-teal-700 font-medium">{{ app.degreeCourse }}</p>
              </div>
              <span
                :class="{
                  'bg-yellow-100 text-yellow-800 border-yellow-200': app.status === 'pending',
                  'bg-blue-100 text-blue-800 border-blue-200': app.status === 'awaiting_school',
                  'bg-green-100 text-green-800 border-green-200': app.status === 'active',
                  'bg-red-100 text-red-800 border-red-200': app.status === 'rejected',
                  'bg-gray-100 text-gray-800 border-gray-200': app.status === 'cancelled' || app.status === 'completed',
                }"
                class="px-2.5 py-1 text-xs font-bold rounded-full uppercase border"
              >
                {{ formatStatus(app.status) }}
              </span>
            </div>

            <div class="mt-4 space-y-2 text-xs text-gray-500 font-medium border-t border-teal-50 pt-3">
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Scuola / Università', 'School / University') }}</span>
                <span class="text-gray-700">{{ app.schoolName }}</span>
              </div>
              <div>
                <span class="text-gray-400 block uppercase font-bold text-[9px]">{{ t('Data Candidatura', 'Applied On') }}</span>
                <span class="text-gray-700">{{ formatDate(app.createdAt) }}</span>
              </div>
            </div>
          </div>

          <div class="flex justify-end pt-2 border-t border-teal-50">
            <span class="text-teal-600 hover:text-teal-800 text-xs font-bold flex items-center gap-1">
              {{ t('Vedi Profilo e Documenti', 'View Profile & Documents') }}
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      <!-- Nessuna candidatura -->
      <div v-else class="text-center py-16 bg-white border rounded-3xl p-8 space-y-4 shadow-sm">
        <div class="text-gray-300 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        </div>
        <p class="text-gray-500 font-medium">
          {{ t('Nessuna candidatura ricevuta per questa offerta.', 'No applications received for this offer yet.') }}
        </p>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const route = useRoute();
const router = useRouter();

const applications = ref([]);
const loading = ref(true);
const errorMessage = ref('');

const fetchApplications = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/${route.params.internshipId}/applications`, {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero delle candidature.', 'Error retrieving applications.'));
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
  fetchApplications();
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
};

const formatStatus = (status) => {
  const map = {
    pending: t('In Valutazione', 'Pending'),
    awaiting_school: t('Approvazione Scuola', 'Awaiting School'),
    active: t('Attivo', 'Active'),
    rejected: t('Non Selezionato', 'Rejected'),
    cancelled: t('Annullato', 'Cancelled'),
    completed: t('Completato', 'Completed'),
  };
  return map[status] || status;
};

const goToDetail = (id) => {
  router.push(`/company/applications/${id}`);
};
</script>
