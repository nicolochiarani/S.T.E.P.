<template>
  <div class="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center relative">
    <button @click="$router.push('/')" class="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-bold transition flex items-center space-x-1" title="Torna al Login">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>

    <div class="mb-6 pt-2">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">Autenticazione</h1>
      <p class="text-gray-500 text-sm mt-2">
        Accedi con il tuo account Google d'istituto per verificare la tua identità e la scuola di appartenenza.
      </p>
    </div>

    <div class="space-y-4 my-6">
      <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2 text-left">
        <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>{{ errorMessage }}</span>
      </div>

      <div class="flex flex-col items-center justify-center p-6 bg-gray-50 rounded-2xl border border-gray-200">
        <div id="googleButtonContainer" class="w-full flex justify-center my-2"></div>
        <button 
          v-if="!googleInitialized || mockMode" 
          @click="handleGoogleAuth" 
          :disabled="loading"
          class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition flex items-center justify-center space-x-3 mt-3"
        >
          <svg class="w-5 h-5 bg-white rounded-full p-0.5 text-blue-600 shrink-0" viewBox="0 0 24 24">
            <path fill="currentColor" d="M12.24 10.28v3.44h5.56c-.24 1.28-1.5 3.76-5.56 3.76-3.35 0-6.08-2.77-6.08-6.18s2.73-6.18 6.08-6.18c1.91 0 3.19.81 3.92 1.51l2.67-2.57C17.18 2.59 14.93 1.7 12.24 1.7 6.96 1.7 2.68 5.98 2.68 11.26s4.28 9.56 9.56 9.56c5.52 0 9.18-3.88 9.18-9.35 0-.64-.07-1.12-.18-1.61H12.24z"/>
          </svg>
          <span>{{ loading ? 'Verifica in corso...' : 'Autenticati con Google G' }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const googleInitialized = ref(false);
const mockMode = ref(false);

const API_BASE_URL = '/api/v1';

const sendTokenToBackend = async (credential) => {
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
      throw new Error(data.error || 'Errore durante la verifica Google');
    }

    sessionStorage.setItem('step_student_registration', JSON.stringify({
      registrationToken: data.registrationToken,
      prefilledData: data.prefilledData,
      schoolInfo: data.schoolInfo,
    }));

    router.push('/register/student/complete');
  } catch (err) {
    console.error('Errore backend verify-google:', err);
    errorMessage.value = err.message || 'Errore durante la verifica delle credenziali Google';
  } finally {
    loading.value = false;
  }
};

const handleGoogleAuth = async () => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId || !window.google || !window.google.accounts) {
    const testEmail = prompt("Inserisci la tua email istituzionale Google (es. mario.rossi@itismarconi.edu):", "mario.rossi@itismarconi.edu");
    if (!testEmail) return;
    const parts = testEmail.split('@');
    const name = parts[0] ? parts[0].split('.')[0] : 'Studente';
    const surname = parts[0] && parts[0].split('.')[1] ? parts[0].split('.')[1] : 'Test';
    const mockToken = `mock-google-token:${testEmail}:${name}:${surname}`;
    await sendTokenToBackend(mockToken);
    return;
  }

  try {
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        mockMode.value = true;
      }
    });
  } catch (e) {
    console.warn('Google prompt non disponibile:', e);
    mockMode.value = true;
  }
};

onMounted(() => {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  
  const initGoogle = () => {
    if (clientId && window.google && window.google.accounts && window.google.accounts.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => {
            if (response.credential) {
              sendTokenToBackend(response.credential);
            }
          },
        });

        const container = document.getElementById('googleButtonContainer');
        if (container) {
          window.google.accounts.id.renderButton(
            container,
            { theme: 'outline', size: 'large', width: '100%', text: 'continue_with' }
          );
          googleInitialized.value = true;
        } else {
          mockMode.value = true;
        }
      } catch (e) {
        console.error('Errore inizializzazione Google Identity:', e);
        googleInitialized.value = false;
        mockMode.value = true;
      }
    } else {
      mockMode.value = true;
    }
  };

  if (window.google && window.google.accounts) {
    initGoogle();
  } else {
    // Polling leggero o attesa caricamento script GSI
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (window.google && window.google.accounts) {
        clearInterval(interval);
        initGoogle();
      } else if (attempts > 20) {
        clearInterval(interval);
        mockMode.value = true;
      }
    }, 150);
  }
});
</script>
