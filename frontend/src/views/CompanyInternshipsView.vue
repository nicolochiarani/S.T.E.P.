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
      <div class="flex justify-between items-center mb-6">
        <div>
          <h2 class="text-2xl font-black text-gray-900 uppercase">
            {{ t('Le tue Offerte Attive', 'Your Active Offers') }}
          </h2>
          <p class="text-gray-500 text-sm mt-1">
            {{ t('Gestisci le offerte di tirocinio pubblicate e attive.', 'Manage your published and active internship offers.') }}
          </p>
        </div>
        <button
          @click="$router.push('/company/internships/create')"
          class="bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-semibold py-2.5 px-5 rounded-full shadow transition"
        >
          {{ t('+ Nuova Offerta', '+ New Offer') }}
        </button>
      </div>

      <!-- Alert Errori / Successi -->
      <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200">
        {{ errorMessage }}
      </div>
      <div v-if="successMessage" class="mb-6 p-4 bg-teal-100 text-teal-800 rounded-2xl text-sm font-medium border border-teal-200 animate-pulse">
        {{ successMessage }}
      </div>

      <!-- Caricamento -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-800"></div>
      </div>

      <!-- Lista Offerte -->
      <div v-else-if="internships.length > 0" class="space-y-6">
        <div
          v-for="item in internships"
          :key="item.id"
          class="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between gap-6"
        >
          <div class="flex-grow space-y-3">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-2.5 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full uppercase">
                {{ item.sector }}
              </span>
              <span class="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-full uppercase">
                {{ item.workMode === 'onsite' ? t('Presenza', 'Onsite') : item.workMode === 'remote' ? t('Remoto', 'Remote') : t('Misto', 'Hybrid') }}
              </span>
              <span class="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full uppercase">
                {{ item.target === 'high_school' ? t('Scuola Superiore', 'High School') : item.target === 'university' ? t('Università', 'University') : t('Entrambi', 'Both') }}
              </span>
            </div>

            <h3 class="text-xl font-bold text-gray-900">{{ item.title }}</h3>
            
            <p class="text-sm text-gray-600 line-clamp-2 leading-relaxed">
              {{ item.description }}
            </p>

            <div class="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 text-xs text-gray-500 font-medium border-t border-gray-100 mt-2">
              <div>
                <span class="block text-gray-400 font-bold uppercase text-[10px]">{{ t('Periodo', 'Period') }}</span>
                <span>{{ formatDate(item.startDate) }} - {{ formatDate(item.endDate) }}</span>
              </div>
              <div>
                <span class="block text-gray-400 font-bold uppercase text-[10px]">{{ t('Posti Disponibili', 'Available Spots') }}</span>
                <span class="text-teal-700 font-bold text-sm">{{ item.availableSpots }}</span>
              </div>
              <div v-if="item.keywords && item.keywords.length > 0" class="col-span-2 sm:col-span-1">
                <span class="block text-gray-400 font-bold uppercase text-[10px]">{{ t('Tag', 'Tags') }}</span>
                <span class="truncate block">#{{ item.keywords.join(', #') }}</span>
              </div>
            </div>
          </div>

          <!-- Pulsanti Azione -->
          <div class="flex md:flex-col justify-end items-end gap-3 min-w-[150px]">
            <button
              @click="handleViewApplications(item.id)"
              class="w-full sm:w-auto md:w-full py-2 px-4 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition text-center shadow-sm"
            >
              {{ t('Lista Candidati', 'Candidates List') }}
            </button>
            <button
              @click="handleEdit(item.id)"
              class="w-full sm:w-auto md:w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition text-center"
            >
              {{ t('Modifica', 'Edit') }}
            </button>
            <button
              @click="openArchiveModal(item)"
              class="w-full sm:w-auto md:w-full py-2 px-4 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-xl transition text-center border border-red-200"
            >
              {{ t('Archivia', 'Archive') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Nessuna offerta -->
      <div v-else class="text-center py-16 bg-white border rounded-3xl p-8 space-y-4 shadow-sm">
        <div class="text-gray-300 flex justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <p class="text-gray-500 font-medium">
          {{ t('Non hai ancora pubblicato nessuna offerta attiva.', 'You have not published any active offers yet.') }}
        </p>
        <button
          @click="$router.push('/company/internships/create')"
          class="bg-[#3b9aa2] hover:bg-[#32858d] text-white px-6 py-2.5 rounded-full font-bold text-sm shadow transition"
        >
          {{ t('Crea la tua prima offerta', 'Create your first offer') }}
        </button>
      </div>
    </main>

    <!-- Modal Conferma Archiviazione (AC-US12-03) -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 animate-fade-in space-y-4">
        <h3 class="text-lg font-black text-gray-900 uppercase">
          {{ t('Conferma Archiviazione', 'Confirm Archive') }}
        </h3>
        <p class="text-sm text-gray-600 leading-relaxed">
          {{ t('Sei sicuro di voler archiviare definitivamente l\'offerta di tirocinio', 'Are you sure you want to permanently archive the internship offer') }}
          <strong class="text-teal-800">"{{ selectedInternship?.title }}"</strong>?
        </p>
        <p class="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-150">
          {{ t('Questa operazione è IRREVERSIBILE. L\'offerta verrà rimossa dalle ricerche pubbliche degli studenti e tutte le candidature collegate verranno annullate automaticamente.', 'This operation is IRREVERSIBLE. The offer will be removed from student searches and all related candidacies will be automatically cancelled.') }}
        </p>
        <div class="flex justify-end gap-3 pt-2">
          <button
            @click="closeModal"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition"
          >
            {{ t('Annulla', 'Cancel') }}
          </button>
          <button
            @click="confirmArchive"
            :disabled="archiveLoading"
            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-50"
          >
            {{ archiveLoading ? t('Archiviazione...', 'Archiving...') : t('Archivia Definitivamente', 'Archive Permanently') }}
          </button>
        </div>
      </div>
    </div>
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
const successMessage = ref('');

const showModal = ref(false);
const selectedInternship = ref(null);
const archiveLoading = ref(false);

const fetchInternships = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    const response = await fetch('https://s-t-e-p.onrender.com/api/v1/internships/company?status=active', {
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || t('Errore nel recupero delle offerte.', 'Error retrieving offers.'));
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
  fetchInternships();
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
};

const handleEdit = (id) => {
  router.push(`/company/internships/edit/${id}`);
};

const handleViewApplications = (id) => {
  router.push(`/company/internships/${id}/applications`);
};

const openArchiveModal = (item) => {
  selectedInternship.value = item;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  selectedInternship.value = null;
};

const confirmArchive = async () => {
  if (!selectedInternship.value) return;
  archiveLoading.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    const response = await fetch(`https://s-t-e-p.onrender.com/api/v1/internships/${selectedInternship.value.id}/archive`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${loggedUser.token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || t('Errore durante l\'archiviazione.', 'Error archiving.'));
    }

    successMessage.value = t('Offerta archiviata con successo!', 'Offer archived successfully!');
    
    // Rimuoviamo l'offerta dall'elenco attivo locale
    internships.value = internships.value.filter(i => i.id !== selectedInternship.value.id);
    
    setTimeout(() => {
      successMessage.value = '';
    }, 3000);
  } catch (err) {
    errorMessage.value = err.message;
  } finally {
    archiveLoading.value = false;
    showModal.value = false;
    selectedInternship.value = null;
  }
};
</script>
