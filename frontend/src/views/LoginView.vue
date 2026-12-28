<template>
  <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center relative">
    <div class="mb-6">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">
        {{ t('Accedi con le tue credenziali', 'Sign in with your credentials') }}
      </h1>
    </div>

    <form @submit.prevent="handleLogin" class="space-y-4 text-left">
      <div>
        <input 
          v-model="form.email" 
          type="email" 
          :placeholder="t('Username / Email', 'Username / Email')" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium text-center transition"
          required
        />
      </div>

      <div>
        <input 
          v-model="form.password" 
          type="password" 
          :placeholder="t('Password', 'Password')" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium text-center transition"
          required
        />
      </div>

      <div class="text-right">
        <router-link to="/reset-password" class="text-xs font-bold text-teal-700 hover:underline">
          {{ t('Password dimenticata?', 'Forgot password?') }}
        </router-link>
      </div>

      <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
        <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>{{ errorMessage }}</span>
        <div v-if="isStudentNotFound" class="mt-2">
          <router-link to="/register/student" class="text-xs font-bold underline text-blue-700 block mt-1">
            {{ t('Registrati subito come studente', 'Register immediately as a student') }}
          </router-link>
        </div>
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
        <span>{{ loading ? t('Accesso in corso...', 'Signing in...') : t('Login', 'Login') }}</span>
      </button>
    </form>

    <div class="my-6 flex items-center justify-center space-x-3">
      <div class="h-px bg-gray-200 flex-1"></div>
      <span class="text-xs text-gray-400 font-bold uppercase tracking-wider">{{ t('oppure studente', 'or student') }}</span>
      <div class="h-px bg-gray-200 flex-1"></div>
    </div>

    <!-- Container ufficiale Google Sign-In per Login -->
    <div class="my-2 flex flex-col items-center">
      <div id="google-login-btn-container" class="flex justify-center w-full"></div>
      <button 
        v-if="!googleInitialized"
        @click="handleGoogleLoginFallback" 
        :disabled="googleLoading"
        class="w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3 px-4 rounded-full border border-gray-300 shadow-sm transition flex items-center justify-center space-x-3 text-sm"
      >
        <span>{{ googleLoading ? t('Accesso Google...', 'Google sign-in...') : t('Accedi con Google (Test Mock)', 'Sign in with Google (Test Mock)') }}</span>
      </button>
    </div>

    <div class="mt-8 pt-6 border-t border-gray-200 space-y-3">
      <button 
        @click="$router.push('/register/student')" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition"
      >
        {{ t('Registrati come studente', 'Register as a student') }}
      </button>
      <button 
        @click="$router.push('/verify-vat')" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition"
      >
        {{ t('Registrati come Azienda/Ente / Scuola', 'Register as Company / School') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { setLoggedUser } from '../states/loggedUser.js';
import { languageState, t } from '../states/language.js';

const router = useRouter();
const loading = ref(false);
const googleLoading = ref(false);
const errorMessage = ref('');
const isStudentNotFound = ref(false);
const googleInitialized = ref(false);

const form = reactive({
  email: '',
  password: '',
});

const API_BASE_URL = 'https://s-t-e-p.onrender.com/api/v1';

const handleLogin = async () => {
  errorMessage.value = '';
  isStudentNotFound.value = false;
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
    const role = data.user?.role || data.role;
    if (role === 'school') {
      router.push('/school/dashboard');
    } else if (role === 'company') {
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

const sendGoogleTokenToBackend = async (credential) => {
  googleLoading.value = true;
  errorMessage.value = '';
  isStudentNotFound.value = false;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/google-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 404) {
        isStudentNotFound.value = true;
      }
      throw new Error(data.error || 'Autenticazione Google fallita');
    }

    setLoggedUser(data);
    router.push('/student/dashboard');
  } catch (err) {
    errorMessage.value = err.message || 'Errore autenticazione Google';
  } finally {
    googleLoading.value = false;
  }
};

const initGoogleButton = () => {
  if (window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.handleGoogleLoginCredentialResponse = (response) => {
        if (response.credential) {
          sendGoogleTokenToBackend(response.credential);
        }
      };

      window.google.accounts.id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID || '229741374988-5rlips37hplts3fbg5idogvd8924060n.apps.googleusercontent.com',
        callback: window.handleGoogleLoginCredentialResponse,
      });

      const container = document.getElementById('google-login-btn-container');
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

const handleGoogleLoginFallback = () => {
  const mockEmail = prompt('Inserisci email Google (mock SSO):', 'mario.rossi@itismarconi.edu');
  if (mockEmail) {
    sendGoogleTokenToBackend(`mock-google-token:${mockEmail}:Mario:Rossi`);
  }
};
</script>
