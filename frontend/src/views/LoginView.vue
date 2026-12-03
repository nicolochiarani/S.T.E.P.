<template>
  <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center">
    <div class="mb-6">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Accedi con le tue credenziali</h1>
    </div>

    <form @submit.prevent="handleLogin" class="space-y-4 text-left">
      <div>
        <input 
          v-model="form.email" 
          type="email" 
          placeholder="Username / Email" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium text-center transition"
          required
        />
      </div>

      <div>
        <input 
          v-model="form.password" 
          type="password" 
          placeholder="Password" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium text-center transition"
          required
        />
      </div>

      <div class="text-right">
        <a href="#" @click.prevent="handleForgotPassword" class="text-xs font-bold text-teal-700 hover:underline">Password dimenticata?</a>
      </div>

      <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
        <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>{{ errorMessage }}</span>
      </div>

      <button 
        type="submit" 
        :disabled="loading" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
      >
        <svg v-if="loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>{{ loading ? 'Accesso in corso...' : 'Login' }}</span>
      </button>
    </form>

    <div class="mt-8 pt-6 border-t border-gray-200 space-y-3">
      <button 
        @click="$router.push('/register/student')" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition"
      >
        Registrati come studente
      </button>
      <button 
        @click="$router.push('/verify-vat')" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition"
      >
        Registrati come Azienda/Ente /Scuola
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { setLoggedUser } from '../states/loggedUser.js';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');

const form = reactive({
  email: '',
  password: '',
});

const API_BASE_URL = '/api/v1';

const handleLogin = async () => {
  errorMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Credenziali non valide');
    }

    setLoggedUser(data);
    if (data.role === 'school' || data.school) {
      router.push('/school/dashboard');
    } else if (data.role === 'company' || data.company?.role === 'company') {
      router.push('/company/dashboard');
    } else {
      router.push('/');
    }
  } catch (err) {
    errorMessage.value = err.message || 'Errore durante il login';
  } finally {
    loading.value = false;
  }
};

const handleForgotPassword = () => {
  alert('Funzionalità di recupero password (US-02) non ancora implementata in questa vista.');
};
</script>
