<template>
  <div class="w-full max-w-xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 relative">
    <div class="absolute top-6 left-6 flex items-center space-x-2">
      <button @click="$router.push('/register/student')" class="text-gray-500 hover:text-gray-900 font-bold transition flex items-center" title="Torna indietro">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
      </button>
    </div>
    <div class="absolute top-6 right-6">
      <button @click="$router.push('/')" class="text-gray-500 hover:text-gray-900 font-bold transition flex items-center" title="Torna alla Home / Login">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>
      </button>
    </div>

    <div class="mb-6 text-center pt-2">
      <h2 class="text-xl font-black text-gray-900 tracking-tight">S.T.E.P</h2>
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight mt-1">Completa la Registrazione:</h1>
      <div v-if="schoolInfo" class="mt-3 inline-flex items-center px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold space-x-1.5">
        <svg class="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
        <span>Istituto: {{ schoolInfo.schoolName }}</span>
      </div>
    </div>

    <form @submit.prevent="handleCompleteRegistration" class="space-y-4 text-left">
      <!-- Immagine Profilo e Anteprima Avatar Circolare -->
      <div class="flex items-center space-x-4 p-4 bg-gray-50 rounded-2xl border border-gray-200">
        <div class="w-16 h-16 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold text-xl overflow-hidden shrink-0 shadow">
          <img v-if="form.profilePicture" :src="form.profilePicture" alt="Avatar" class="w-full h-full object-cover" @error="form.profilePicture = ''" />
          <span v-else>{{ initials }}</span>
        </div>
        <div class="flex-1">
          <label class="block text-xs font-semibold text-gray-700 mb-1">Immagine Profilo (URL Facoltativo)</label>
          <input 
            v-model="form.profilePicture" 
            type="url" 
            placeholder="https://example.com/avatar.jpg" 
            class="w-full px-4 py-2.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium text-sm transition"
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Email Istituzionale (Verificata)</label>
        <input 
          v-model="form.email" 
          type="email" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-300 text-gray-700 font-medium cursor-not-allowed"
          readonly
        />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">Nome *</label>
          <input 
            v-model="form.name" 
            type="text" 
            class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
            required
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">Cognome *</label>
          <input 
            v-model="form.surname" 
            type="text" 
            class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
            required
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Data di Nascita *</label>
        <input 
          v-model="form.birthDate" 
          type="date" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Corso di Studi *</label>
        <input 
          v-model="form.degreeCourse" 
          type="text" 
          placeholder="Es. Informatica e Telecomunicazioni" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Livello Target *</label>
        <select 
          v-model="form.targetLevel" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
          required
        >
          <option value="" disabled>Seleziona livello</option>
          <option value="diploma">Diploma</option>
          <option value="triennale">Triennale</option>
          <option value="magistrale">Magistrale</option>
          <option value="ciclo_unico">Ciclo Unico</option>
          <option value="altro">Altro</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Descrizione / Bio (Facoltativa)</label>
        <textarea 
          v-model="form.description" 
          placeholder="Raccontaci qualcosa su di te e sui tuoi interessi professionali..." 
          class="w-full px-6 py-3.5 rounded-2xl border border-gray-300 bg-gray-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition h-24 resize-none"
        ></textarea>
      </div>

      <div v-if="errorMessage" class="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center space-x-2">
        <svg class="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
        <span>{{ errorMessage }}</span>
      </div>

      <button 
        type="submit" 
        :disabled="loading" 
        class="w-full bg-[#459fa8] hover:bg-[#3b8a92] text-white font-semibold py-3.5 rounded-full shadow-md transition disabled:opacity-50 flex items-center justify-center space-x-2 mt-6"
      >
        <svg v-if="loading" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>{{ loading ? 'Completamento in corso...' : 'Conferma la registrazione' }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { setLoggedUser } from '../states/loggedUser.js';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');

const registrationToken = ref('');
const schoolInfo = ref(null);

const form = reactive({
  email: '',
  name: '',
  surname: '',
  birthDate: '',
  degreeCourse: '',
  targetLevel: '',
  profilePicture: '',
  description: '',
});

const initials = computed(() => {
  const n = form.name ? form.name[0] : '';
  const s = form.surname ? form.surname[0] : '';
  return (n + s).toUpperCase() || 'ST';
});

onMounted(() => {
  const stored = sessionStorage.getItem('step_student_registration');
  if (!stored) {
    router.push('/register/student');
    return;
  }

  try {
    const data = JSON.parse(stored);
    registrationToken.value = data.registrationToken;
    schoolInfo.value = data.schoolInfo;
    if (data.prefilledData) {
      form.email = data.prefilledData.email || '';
      form.name = data.prefilledData.name || '';
      form.surname = data.prefilledData.surname || '';
    }
  } catch (e) {
    sessionStorage.removeItem('step_student_registration');
    router.push('/register/student');
  }
});

const API_BASE_URL = '/api/v1';

const handleCompleteRegistration = async () => {
  errorMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/students/complete-registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        registrationToken: registrationToken.value,
        name: form.name,
        surname: form.surname,
        birthDate: form.birthDate,
        degreeCourse: form.degreeCourse,
        targetLevel: form.targetLevel,
        profilePicture: form.profilePicture || undefined,
        description: form.description || undefined,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Errore durante il completamento della registrazione');
    }

    // Salva utente loggato e pulisci sessione temporanea
    setLoggedUser({
      token: data.token,
      ...data.student,
    });
    sessionStorage.removeItem('step_student_registration');

    router.push('/student/dashboard');
  } catch (err) {
    errorMessage.value = err.message || 'Errore di connessione al server';
  } finally {
    loading.value = false;
  }
};
</script>
