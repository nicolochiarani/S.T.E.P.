<template>
  <div class="w-full max-w-4xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800">{{ t('HOME PAGE', 'HOME PAGE') }}</h1>
        <p class="text-gray-500 text-sm mt-1">
          {{ t('Area riservata istituto scolastico e gestione dominio email studenti.', 'School institute reserved area and student email domain management.') }}
        </p>
      </div>
      <div v-if="loggedUser.school" class="flex items-center space-x-3">
        <span class="px-4 py-1.5 bg-teal-100 text-teal-800 rounded-full text-xs font-bold uppercase tracking-wider">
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

    <div v-if="loggedUser.school" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200">
        <h2 class="text-lg font-bold text-gray-900 mb-4">{{ t('Informazioni Istituto', 'School Information') }}</h2>
        <ul class="space-y-3 text-sm text-gray-700">
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Nome:', 'Name:') }}</strong> <span class="text-gray-900 font-medium">{{ loggedUser.school.name }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="text-gray-900 font-medium">{{ loggedUser.school.vatNumber }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Tipo Scuola:', 'School Type:') }}</strong> <span class="text-gray-900 font-medium capitalize">{{ loggedUser.school.schoolType }}</span></li>
          <li class="flex justify-between border-b pb-2"><strong>{{ t('Email Amministrativa:', 'Administrative Email:') }}</strong> <span class="text-gray-900 font-medium">{{ loggedUser.school.email }}</span></li>
          <li class="flex justify-between"><strong>{{ t('Dominio Studenti:', 'Student Domain:') }}</strong> <span class="text-teal-700 font-bold">@{{ loggedUser.school.domain }}</span></li>
        </ul>
      </div>

      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col justify-between">
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-2">{{ t('Modulistica e Attività Tirocini', 'Forms & Internship Activities') }}</h2>
          <p class="text-sm text-gray-600 leading-relaxed">
            {{ t('Da qui puoi caricare la modulistica e approvare le richieste di tirocinio dei tuoi studenti registrati con il dominio', 'From here you can upload forms and approve internship requests for your students registered with the domain') }} <strong>@{{ loggedUser.school.domain }}</strong>.
          </p>
        </div>
        <div class="mt-6 flex flex-col gap-3">
          <button
            @click="$router.push('/school/documents/upload')"
            class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-semibold py-3 px-4 rounded-full shadow transition text-center"
          >
            {{ t('Carica documenti', 'Upload documents') }}
          </button>
          <button
            @click="$router.push('/school/documents/manage')"
            class="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold py-3 px-4 rounded-full shadow-sm transition text-center border border-gray-200"
          >
            {{ t('Aggiorna documenti', 'Update documents') }}
          </button>
          <button
            @click="handleRequestsClick"
            class="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold py-3 px-4 rounded-full shadow-sm transition text-center border border-gray-200"
          >
            {{ t('Visualizza richieste di tirocinio', 'View internship requests') }}
          </button>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-600 mb-4">{{ t('Nessuna sessione scuola attiva.', 'No active school session.') }}</p>
      <button @click="$router.push('/')" class="bg-[#3b9aa2] text-white px-6 py-2.5 rounded-full font-medium">{{ t('Vai alla Home', 'Go to Home') }}</button>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

const handleRequestsClick = () => {
  alert(t('La funzionalità di gestione delle richieste di tirocinio sarà attiva con US-16.', 'The internship requests approval feature will be available with US-16.'));
};
</script>
