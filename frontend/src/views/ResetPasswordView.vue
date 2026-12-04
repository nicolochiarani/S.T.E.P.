<template>
  <div class="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden my-6">
    <!-- Header grigio chiaro con freccia indietro -->
    <div class="bg-gray-100 px-6 py-4 border-b border-gray-200 flex items-center space-x-3">
      <router-link to="/" class="text-gray-600 hover:text-gray-900 font-bold transition flex items-center" title="Torna al Login">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
      </router-link>
      <h1 class="text-lg font-bold text-gray-800 tracking-tight">Recupero e Reimpostazione Password</h1>
    </div>

    <div class="p-8 text-center">
      <!-- Caso 1: Nessun token nella query URL -> Richiesta link via email -->
      <div v-if="!token">
        <p class="text-sm text-gray-600 mb-6 text-left">
          Inserisci l'indirizzo email associato al tuo account. Ti invieremo un link sicuro per reimpostare la password.
        </p>

        <form @submit.prevent="handleForgotPassword" class="space-y-4 text-left">
          <div>
            <input 
              v-model="email" 
              type="email" 
              placeholder="La tua email" 
              class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3b9aa2] text-gray-900 placeholder-gray-500 font-medium text-center transition"
              required
            />
          </div>

          <div v-if="message" class="p-3.5 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center space-x-2">
            <svg class="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            <span>{{ message }}</span>
          </div>

          <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
            <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <span>{{ errorMessage }}</span>
          </div>

          <button 
            type="submit" 
            :disabled="loading" 
            class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white font-semibold py-3.5 rounded-full shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? 'Invio in corso...' : 'Invia link di recupero' }}</span>
          </button>
        </form>
      </div>

      <!-- Caso 2: Token presente nella query URL -> Imposta nuova password -->
      <div v-else>
        <p class="text-sm text-gray-600 mb-6 text-left">
          Crea una nuova password per il tuo account. La password deve essere di almeno 8 caratteri.
        </p>

        <form @submit.prevent="handleResetPassword" class="space-y-4 text-left">
          <div>
            <input 
              v-model="newPassword" 
              type="password" 
              placeholder="Imposta Password" 
              class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3b9aa2] text-gray-900 placeholder-gray-500 font-medium text-center transition"
              required
            />
          </div>

          <div>
            <input 
              v-model="confirmPassword" 
              type="password" 
              placeholder="Reinserisci la nuova password" 
              class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#3b9aa2] text-gray-900 placeholder-gray-500 font-medium text-center transition"
              required
            />
          </div>

          <div v-if="message" class="p-3.5 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center space-x-2">
            <svg class="w-5 h-5 text-green-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
            <span>{{ message }}</span>
          </div>

          <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
            <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            <span>{{ errorMessage }}</span>
          </div>

          <button 
            type="submit" 
            :disabled="loading" 
            class="w-full bg-[#3b9aa2] hover:bg-[#32858d] text-white font-semibold py-3.5 rounded-full shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-2"
          >
            <svg v-if="loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{{ loading ? 'Aggiornamento...' : 'Imposta password' }}</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const token = computed(() => route.query.token || '');
const email = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const message = ref('');
const errorMessage = ref('');

const API_BASE_URL = '/api/v1';

const handleForgotPassword = async () => {
  message.value = '';
  errorMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Errore durante la richiesta di recupero');
    }

    message.value = data.message || 'Se l\'indirizzo email è registrato, riceverai un link per il reset della password.';
  } catch (err) {
    errorMessage.value = err.message || 'Errore di connessione al server';
  } finally {
    loading.value = false;
  }
};

const handleResetPassword = async () => {
  message.value = '';
  errorMessage.value = '';

  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Le password inserite non coincidono.';
    return;
  }

  if (newPassword.value.length < 8) {
    errorMessage.value = 'La nuova password deve essere di almeno 8 caratteri.';
    return;
  }

  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: token.value,
        newPassword: newPassword.value,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Token non valido o scaduto');
    }

    message.value = data.message || 'Password aggiornata con successo! Reindirizzamento al login...';
    setTimeout(() => {
      router.push('/');
    }, 2000);
  } catch (err) {
    errorMessage.value = err.message || 'Token non valido o scaduto';
  } finally {
    loading.value = false;
  }
};
</script>
