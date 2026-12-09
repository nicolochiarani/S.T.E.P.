<template>
  <div class="w-full max-w-4xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800">{{ t('HOME PAGE AZIENDA', 'COMPANY HOME PAGE') }}</h1>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Area riservata azienda / ente e pubblicazione offerte di tirocinio.', 'Company / entity reserved area and internship offers publication.') }}
        </p>
      </div>
      <div class="flex items-center space-x-3">
        <span v-if="loggedUser.role" class="px-4 py-1.5 bg-teal-100 text-teal-800 rounded-full text-xs font-bold uppercase tracking-wider">
          {{ t('Ruolo:', 'Role:') }} {{ loggedUser.role }}
        </span>
        <button @click="$router.push('/profile')" class="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full text-xs font-bold transition">
          {{ t('Area riservata', 'Reserved area') }}
        </button>
        <button @click="handleLogout" class="px-4 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full text-xs font-bold transition">
          {{ t('Esci', 'Logout') }}
        </button>
      </div>
    </div>

    <div v-if="companyData" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200">
        <h2 class="text-lg font-bold text-gray-900 mb-4">{{ t('Informazioni Azienda / Ente', 'Company / Entity Information') }}</h2>
        <ul class="space-y-3 text-sm text-gray-700">
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Nome / Ragione Sociale:', 'Name / Company Name:') }}</strong> <span class="text-gray-900 font-medium">{{ companyData.name }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="text-gray-900 font-medium">{{ companyData.vatNumber }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Email:', 'Email:') }}</strong> <span class="text-gray-900 font-medium">{{ companyData.email }}</span></li>
          <li v-if="companyData.description" class="flex flex-col border-b pb-2"><strong>{{ t('Descrizione:', 'Description:') }}</strong> <span class="text-gray-700 font-medium mt-1">{{ companyData.description }}</span></li>
        </ul>
      </div>

      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col justify-between">
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-2">{{ t('Offerte di Tirocinio', 'Internship Offers') }}</h2>
          <p class="text-sm text-gray-600 leading-relaxed">
            {{ t('Da qui puoi aggiungere, gestire e pubblicare le offerte di tirocinio per gli studenti delle scuole convenzionate con S.T.E.P.', 'From here you can add, manage and publish internship offers for students from partner schools of S.T.E.P.') }}
          </p>
        </div>
        <div class="mt-6 space-y-3">
          <button @click="handleCreateInternship" class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-semibold py-2.5 px-4 rounded-full shadow transition">
            {{ t('Crea offerta di tirocinio', 'Create internship offer') }}
          </button>
          <button @click="handleViewInternships" class="w-full bg-teal-100 hover:bg-teal-200 text-teal-800 text-sm font-semibold py-2.5 px-4 rounded-full shadow transition">
            {{ t('Vedi le tue offerte di tirocinio', 'View your internship offers') }}
          </button>
          <button @click="handleViewArchived" class="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm font-semibold py-2.5 px-4 rounded-full shadow transition">
            {{ t('Vedi offerte di tirocinio archiviate', 'View archived internship offers') }}
          </button>
          <button @click="handleViewAwaitingSchool" class="w-full bg-orange-100 hover:bg-orange-200 text-orange-800 text-sm font-semibold py-2.5 px-4 rounded-full shadow transition">
            {{ t('Vedi offerte di tirocinio in stato di approvazione scolastica', 'View internships awaiting school approval') }}
          </button>
          <button @click="handleViewActive" class="w-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-sm font-semibold py-2.5 px-4 rounded-full shadow transition">
            {{ t('Esperienze di tirocinio attive', 'Active internship experiences') }}
          </button>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-600 mb-4">{{ t('Nessuna sessione azienda attiva.', 'No active company session.') }}</p>
      <button @click="$router.push('/')" class="bg-[#3b9aa2] text-white px-6 py-2.5 rounded-full font-medium">{{ t('Vai al Login', 'Go to Login') }}</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const companyData = computed(() => loggedUser.school || loggedUser);

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

const handleCreateInternship = () => {
  router.push('/company/internships/create');
};

const handleViewInternships = () => {
  router.push('/company/internships');
};

const handleViewArchived = () => {
  router.push('/company/internships/archived');
};

const handleViewAwaitingSchool = () => {
  router.push('/company/applications/awaiting-school');
};

const handleViewActive = () => {
  router.push('/company/applications/active');
};
</script>
