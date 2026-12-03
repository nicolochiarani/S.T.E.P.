<template>
  <div class="w-full max-w-4xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4 gap-4">
      <div>
        <h1 class="text-3xl font-extrabold text-teal-800">HOME PAGE STUDENTE</h1>
        <p class="text-gray-500 text-sm mt-1">Area riservata studente S.T.E.P. per la ricerca e la candidatura ai tirocini.</p>
      </div>
      <div class="flex items-center space-x-3">
        <span class="px-4 py-1.5 bg-teal-100 text-teal-800 rounded-full text-xs font-bold uppercase tracking-wider">Ruolo: student</span>
        <button @click="$router.push('/account/settings')" class="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-full text-xs font-bold transition">Impostazioni account</button>
        <button @click="handleLogout" class="px-4 py-1.5 bg-red-100 hover:bg-red-200 text-red-700 rounded-full text-xs font-bold transition">Esci</button>
      </div>
    </div>

    <div v-if="studentData" class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 flex items-start space-x-4">
        <div class="w-16 h-16 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-xl overflow-hidden shrink-0 shadow">
          <img v-if="studentData.profilePicture" :src="studentData.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
          <span v-else>{{ initials }}</span>
        </div>
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-1">{{ studentData.name }} {{ studentData.surname }}</h2>
          <p class="text-xs text-gray-600 mb-3">{{ studentData.email }}</p>
          <div class="space-y-1 text-sm text-gray-700">
            <p><strong>Corso di Studi:</strong> <span class="text-gray-900 font-medium">{{ studentData.degreeCourse }}</span></p>
            <p><strong>Livello Target:</strong> <span class="text-gray-900 font-medium capitalize">{{ studentData.targetLevel }}</span></p>
          </div>
        </div>
      </div>

      <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col justify-between">
        <div>
          <h2 class="text-lg font-bold text-gray-900 mb-2">Ricerca Tirocini (S.T.E.P.)</h2>
          <p class="text-sm text-gray-600 leading-relaxed">Da qui potrai esplorare le offerte di tirocinio pubblicate dalle aziende e inviare le tue candidature. Questa funzionalità sarà disponibile nelle prossime user story.</p>
        </div>
        <div class="mt-6">
          <button @click="handleExplore" class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white text-sm font-semibold py-3 px-4 rounded-full shadow transition">
            Esplora Tirocini Disponibili
          </button>
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-600 mb-4">Nessuna sessione studente attiva.</p>
      <button @click="$router.push('/')" class="bg-[#3b9aa2] text-white px-6 py-2.5 rounded-full font-medium">Vai al Login</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from '../states/loggedUser.js';

const router = useRouter();

const studentData = computed(() => loggedUser.school || loggedUser);

const initials = computed(() => {
  const n = studentData.value?.name ? studentData.value.name[0] : '';
  const s = studentData.value?.surname ? studentData.value.surname[0] : '';
  return (n + s).toUpperCase() || 'ST';
});

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};

const handleExplore = () => {
  alert('Sezione di ricerca e candidatura tirocini in arrivo nelle prossime user story.');
};
</script>
