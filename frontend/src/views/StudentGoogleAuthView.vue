<template>
  <div class="w-full max-w-lg p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 text-center relative">
    <button @click="$router.push('/')" class="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-bold transition flex items-center space-x-1" title="Torna al Login">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>

    <div class="mb-6 pt-2">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ t('Registrazione Studente (Google SSO)', 'Student Registration (Google SSO)') }}</h1>
      <p class="text-gray-500 text-sm mt-2">
        {{ t('Accedi con il tuo account Google istituzionale (dominio scolastico verificato) per registrati a S.T.E.P.', 'Sign in with your institutional Google account (verified school domain) to register for S.T.E.P.') }}
      </p>
    </div>

    <div v-if="errorMessage" class="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2 text-left">
      <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
      <span>{{ errorMessage }}</span>
    </div>

    <div class="my-8 flex flex-col items-center">
      <!-- Container ufficiale Google Sign-In -->
      <div id="google-register-btn-container" class="flex justify-center w-full"></div>

      <!-- Fallback di test in locale se Google GIS non è caricato -->
      <button 
        v-if="!googleInitialized"
        @click="handleGoogleRegisterFallback" 
        :disabled="loading"
        class="mt-4 w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3.5 px-6 rounded-full border border-gray-300 shadow-sm transition flex items-center justify-center space-x-3 text-base"
      >
        <span>{{ loading ? t('Verifica Google in corso...', 'Verifying Google account...') : t('Registrati con Google (Test Mock)', 'Register with Google (Test Mock)') }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { languageState, t } from '../states/language.js';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const googleInitialized = ref(false);

const API_BASE_URL = 'https://s-t-e-p.onrender.com/api/v1';

const verifyGoogleTokenOnBackend = async (credential) => {
  loading.value = true;
  errorMessage.value = '';

  try {
    const response = await fetch(`${API_BASE_URL}/students/verify-google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Verifica Google fallita');
    }

    sessionStorage.setItem('step_student_registration', JSON.stringify(data));
    router.push('/register/student/complete');
  } catch (err) {
    errorMessage.value = err.message || 'Errore durante la verifica Google';
  } finally {
    loading.value = false;
  }
};

const initGoogleButton = () => {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.handleGoogleRegisterCredentialResponse = (response) => {
        if (response.credential) {
          verifyGoogleTokenOnBackend(response.credential);
        }
      };

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '229741374988-5rlips37hplts3fbg5idogvd8924060n.apps.googleusercontent.com',
        callback: window.handleGoogleRegisterCredentialResponse,
      });

      const container = document.getElementById('google-register-btn-container');
      if (container) {
        container.innerHTML = '';
        window.google.accounts.id.renderButton(container, {
          theme: 'outline',
          size: 'large',
          width: '100%',
          locale: languageState.lang === 'en' ? 'en' : 'it',
        });
        googleInitialized.value = true;
      }
    } catch (e) {
      console.error('Google Sign-In render error:', e);
    }
  }
};

onMounted(() => {
  initGoogleButton();
  setTimeout(initGoogleButton, 500);
});

watch(() => languageState.lang, () => {
  initGoogleButton();
});

const handleGoogleRegisterFallback = () => {
  const mockEmail = prompt('Inserisci email istituzionale Google (mock SSO):', 'mario.rossi@itismarconi.edu');
  if (mockEmail) {
    verifyGoogleTokenOnBackend(`mock-google-token:${mockEmail}:Mario:Rossi`);
  }
};
</script>
