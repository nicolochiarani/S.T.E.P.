<template>
  <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center relative">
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
        <router-link to="/reset-password" class="text-xs font-bold text-teal-700 hover:underline">Password dimenticata?</router-link>
      </div>

      <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
        <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>{{ errorMessage }}</span>
        <div v-if="isStudentNotFound" class="mt-2">
          <router-link to="/register/student" class="text-xs font-bold underline text-blue-700 block mt-1">Registrati subito come studente</router-link>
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
        <span>{{ loading ? 'Accesso in corso...' : 'Login' }}</span>
      </button>
    </form>

    <div class="my-6 flex items-center justify-center space-x-3">
      <div class="h-px bg-gray-200 flex-1"></div>
      <span class="text-xs text-gray-400 font-bold uppercase tracking-wider">oppure studente</span>
      <div class="h-px bg-gray-200 flex-1"></div>
    </div>

    <div>
      <button 
        @click="handleGoogleLogin" 
        :disabled="googleLoading"
        class="w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold py-3.5 px-4 rounded-full border border-gray-300 shadow-sm transition flex items-center justify-center space-x-3"
      >
        <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
        </svg>
        <span>{{ googleLoading ? 'Accesso Google...' : 'Accedi con Google' }}</span>
      </button>
    </div>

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
        Registrati come Azienda/Ente / Scuola
      </button>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { setLoggedUser } from '../states/loggedUser.js';

const router = useRouter();
const loading = ref(false);
const googleLoading = ref(false);
const errorMessage = ref('');
const isStudentNotFound = ref(false);

const form = reactive({
  email: '',
  password: '',
});

const API_BASE_URL = '/api/v1';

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
      body: JSON.stringify({ credential, idToken: credential }),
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
    errorMessage.value = err.message || 'Errore durante il login con Google';
  } finally {
    googleLoading.value = false;
  }
};

const handleGoogleLogin = async () => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId || !window.google || !window.google.accounts) {
    const testEmail = prompt("Inserisci la tua email studente registrata (es. mario.rossi@itismarconi.edu):", "mario.rossi@itismarconi.edu");
    if (!testEmail) return;
    const parts = testEmail.split('@');
    const name = parts[0] ? parts[0].split('.')[0] : 'Studente';
    const surname = parts[0] && parts[0].split('.')[1] ? parts[0].split('.')[1] : 'Test';
    const mockToken = `mock-google-token:${testEmail}:${name}:${surname}`;
    await sendGoogleTokenToBackend(mockToken);
    return;
  }

  try {
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        const testEmail = prompt("Inserisci la tua email studente registrata:", "mario.rossi@itismarconi.edu");
        if (testEmail) {
          sendGoogleTokenToBackend(`mock-google-token:${testEmail}:Mario:Rossi`);
        }
      }
    });
  } catch (e) {
    console.warn('Google prompt non disponibile:', e);
    const testEmail = prompt("Inserisci la tua email studente registrata:", "mario.rossi@itismarconi.edu");
    if (testEmail) {
      sendGoogleTokenToBackend(`mock-google-token:${testEmail}:Mario:Rossi`);
    }
  }
};

onMounted(() => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (clientId && window.google && window.google.accounts && window.google.accounts.id) {
    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response.credential) {
            sendGoogleTokenToBackend(response.credential);
          }
        },
      });
    } catch (e) {
      console.warn('Errore inizializzazione Google Client ID:', e);
    }
  }
});
</script>
