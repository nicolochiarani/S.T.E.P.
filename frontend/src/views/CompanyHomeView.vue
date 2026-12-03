<template>
  <div class="w-full max-w-4xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800">HOME PAGE AZIENDA</h1>
        <p class="text-gray-500 text-sm mt-1">Area riservata azienda / ente e pubblicazione offerte di tirocinio.</p>
      </div>
      <div class="flex items-center space-x-3">
        <span v-if="loggedUser.role" class="px-4 py-1.5 bg-teal-100 text-teal-800 rounded-full text-xs font-bold uppercase tracking-wider">Ruolo: {{ loggedUser.role }}</span>
        <button @click="$router.push('/account/settings')" class="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full text-xs font-bold transition">Impostazioni account</button>
        <button @click="handleLogout" class="px-4 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full text-xs font-bold transition">Esci</button>
      </div>
    </div>

    <div v-if="companyData" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Informazioni Azienda / Ente</h2>
        <ul class="space-y-3 text-sm text-gray-700">
          <li class="flex justify-between border-b pb-2"><strong>Nome / Ragione Sociale:</strong> <span class="text-gray-900 font-medium">{{ companyData.name }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>Partita IVA:</strong> <span class="text-gray-900 font-medium">{{ companyData.vatNumber }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>Email:</strong> <span class="text-gray-900 font-medium">{{ companyData.email }}</span></li>
          <li v-if="companyData.description" class="flex flex-col border-b pb-2"><strong>Descrizione:</strong> <span class="text-gray-700 font-medium mt-1">{{ companyData.description }}</span></li>
        </ul>
      </div>

      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col justify-between">
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-2">Offerte di Tirocinio</h2>
          <p class="text-sm text-gray-600 leading-relaxed">Da qui puoi aggiungere, gestire e pubblicare le offerte di tirocinio per gli studenti delle scuole convenzionate con S.T.E.P.</p>
        </div>
        <div class="mt-6">
          <button @click="handleManageInternships" class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-semibold py-3 px-4 rounded-full shadow transition">
            Gestisci Offerte Tirocinio
          </button>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-600 mb-4">Nessuna sessione azienda attiva.</p>
      <button @click="$router.push('/')" class="bg-[#3b9aa2] text-white px-6 py-2.5 rounded-full font-medium">Vai al Login</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';

const router = useRouter();

const companyData = computed(() => loggedUser.school || loggedUser);

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

const handleManageInternships = () => {
  alert('Sezione di gestione offerte di tirocinio per l’azienda ' + (companyData.value?.name || ''));
};
</script>
