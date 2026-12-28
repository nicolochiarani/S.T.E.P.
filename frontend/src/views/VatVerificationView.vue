<template>
  <div class="w-full max-w-lg p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 relative">
    <button @click="$router.push('/')" class="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-bold transition flex items-center space-x-1" title="Torna al Login">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>

    <div class="mb-6 text-center pt-2">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ t('Verifica Partita IVA', 'VAT Number Verification') }}</h1>
      <p class="text-gray-500 text-sm mt-2">
        {{ t("Inserisci la Partita IVA della scuola per avviare la verifica dell'identità.", "Enter the school's VAT number to start identity verification.") }}
      </p>
    </div>

    <form @submit.prevent="handleVerify" class="space-y-5 text-left">
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1.5">{{ t('Partita IVA (11 cifre)', 'VAT Number (11 digits)') }}</label>
        <input 
          v-model="vatNumber" 
          type="text" 
          placeholder="Es. 02438750586" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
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
        <span>{{ loading ? t('Verifica in corso...', 'Verifying...') : t('Verifica', 'Verify') }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { setTempVatData } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();
const vatNumber = ref('');
const loading = ref(false);
const errorMessage = ref('');

const API_BASE_URL = 'https://s-t-e-p.onrender.com/api/v1';

const handleVerify = async () => {
  errorMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/schools/verify-vat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vatNumber: vatNumber.value.trim() }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Partita IVA non valida o non trovata');
    }

    setTempVatData({
      vatNumber: vatNumber.value.trim(),
      name: data.name || '',
      schoolType: data.schoolType || 'superiore',
    });

    router.push('/register-school');
  } catch (err) {
    errorMessage.value = err.message || 'Errore durante la verifica della Partita IVA';
  } finally {
    loading.value = false;
  }
};
</script>
