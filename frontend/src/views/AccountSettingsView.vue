<template>
  <div class="w-full max-w-xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 text-center">
    <div class="mb-6">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Impostazioni Account</h1>
      <p class="text-gray-500 text-sm mt-1">Gestione profilo e configurazione account S.T.E.P.</p>
    </div>

    <div class="p-6 bg-gray-50 rounded-2xl border border-gray-200 text-left space-y-3 mb-6">
      <p class="text-sm text-gray-700"><strong>Email:</strong> {{ loggedUser.email }}</p>
      <p class="text-sm text-gray-700"><strong>Ruolo:</strong> <span class="capitalize">{{ loggedUser.role }}</span></p>
      <p class="text-xs text-gray-500 mt-2">Le funzionalità avanzate di modifica impostazioni e credenziali saranno disponibili nelle prossime evoluzioni del sistema.</p>
    </div>

    <button 
      @click="goBack" 
      class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition"
    >
      Torna alla Home
    </button>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';

const router = useRouter();

const goBack = () => {
  if (loggedUser.role === 'student') {
    router.push('/student/dashboard');
  } else if (loggedUser.role === 'school') {
    router.push('/school/dashboard');
  } else if (loggedUser.role === 'company') {
    router.push('/company/dashboard');
  } else {
    router.push('/');
  }
};
</script>
