<template>
  <div class="w-full max-w-xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 relative">
    <button @click="$router.push('/register/student')" class="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-bold transition flex items-center space-x-1" title="Torna indietro">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>

    <div class="mb-6 text-center pt-2">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ t('Completamento Registrazione Studente', 'Complete Student Registration') }}</h1>
      <p class="text-gray-500 text-sm mt-2">
        {{ t('Completa i dati del tuo profilo studente per accedere a S.T.E.P.', 'Complete your student profile details to access S.T.E.P.') }}
      </p>
    </div>

    <form @submit.prevent="handleCompleteRegistration" class="space-y-4 text-left">
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">Email Istituzionale (Google)</label>
        <input 
          v-model="form.email" 
          type="email" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 text-gray-600 font-medium cursor-not-allowed"
          readonly
        />
      </div>

      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Nome *', 'First Name *') }}</label>
          <input 
            v-model="form.name" 
            type="text" 
            class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
            required
          />
        </div>
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Cognome *', 'Last Name *') }}</label>
          <input 
            v-model="form.surname" 
            type="text" 
            class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
            required
          />
        </div>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Data di Nascita *', 'Birth Date *') }}</label>
        <input 
          v-model="form.birthDate" 
          type="date" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Corso di Studi *', 'Degree Course *') }}</label>
        <input 
          v-model="form.degreeCourse" 
          type="text" 
          placeholder="Es. Informatica e Telecomunicazioni" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Livello Target di Studio *', 'Target Study Level *') }}</label>
        <select 
          v-model="form.targetLevel" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
          required
        >
          <option value="diploma">{{ t('Diploma', 'Diploma') }}</option>
          <option value="triennale">{{ t('Laurea Triennale', 'Bachelor Degree') }}</option>
          <option value="magistrale">{{ t('Laurea Magistrale', 'Master Degree') }}</option>
          <option value="ciclo_unico">{{ t('Ciclo Unico', 'Single Cycle') }}</option>
          <option value="altro">{{ t('Altro', 'Other') }}</option>
        </select>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Immagine Profilo (Facoltativa)', 'Profile Picture (Optional)') }}</label>
        <input 
          v-model="form.profilePicture" 
          type="url" 
          placeholder="https://example.com/avatar.jpg" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Descrizione / Bio (Facoltativa)', 'Description / Bio (Optional)') }}</label>
        <textarea 
          v-model="form.description" 
          placeholder="Breve bio personale..." 
          class="w-full px-6 py-3.5 rounded-2xl border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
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
        <span>{{ loading ? t('Completamento in corso...', 'Completing...') : t('Completa Registrazione', 'Complete Registration') }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { setLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');

const form = reactive({
  registrationToken: '',
  email: '',
  name: '',
  surname: '',
  birthDate: '',
  degreeCourse: '',
  targetLevel: 'diploma',
  profilePicture: '',
  description: '',
});

onMounted(() => {
  const storedReg = sessionStorage.getItem('step_student_registration');
  if (storedReg) {
    try {
      const parsed = JSON.parse(storedReg);
      form.registrationToken = parsed.registrationToken || '';
      form.email = parsed.prefilledData?.email || '';
      form.name = parsed.prefilledData?.name || '';
      form.surname = parsed.prefilledData?.surname || '';
    } catch (e) {
      router.push('/register/student');
    }
  } else {
    router.push('/register/student');
  }
});

const API_BASE_URL = 'https://s-t-e-p.onrender.com/api/v1';

const handleCompleteRegistration = async () => {
  errorMessage.value = '';
  loading.value = true;

  try {
    const response = await fetch(`${API_BASE_URL}/students/complete-registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Errore durante il completamento della registrazione');
    }

    sessionStorage.removeItem('step_student_registration');
    setLoggedUser({
      token: data.token,
      student: data.student,
      role: 'student',
    });
    router.push('/student/dashboard');
  } catch (err) {
    errorMessage.value = err.message || 'Errore durante la registrazione';
  } finally {
    loading.value = false;
  }
};
</script>
