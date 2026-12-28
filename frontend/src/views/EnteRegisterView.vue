<template>
  <div class="w-full max-w-xl p-8 bg-white rounded-2xl shadow-xl border border-gray-100 my-6 relative">
    <button @click="$router.push('/verify-vat')" class="absolute top-6 left-6 text-gray-500 hover:text-gray-900 font-bold transition flex items-center space-x-1" title="Torna alla verifica P.IVA">
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7"/></svg>
    </button>

    <div class="mb-6 text-center pt-2">
      <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ t('Completamento Registrazione', 'Complete Registration') }}</h1>
      <p class="text-gray-500 text-sm mt-2">
        {{ t('Registra il tuo account come', 'Register your account as') }} <span class="font-bold text-teal-700 uppercase">{{ userRole }}</span>.
      </p>
    </div>

    <form @submit.prevent="handleRegister" class="space-y-4 text-left">
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Partita IVA (Verificata)', 'VAT Number (Verified)') }}</label>
        <input 
          v-model="form.vatNumber" 
          type="text" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-gray-200 text-gray-600 font-medium cursor-not-allowed"
          readonly
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Nome Organizzazione / Istituto *', 'Organization / School Name *') }}</label>
        <input 
          v-model="form.name" 
          type="text" 
          placeholder="Es. Azienda Srl o Istituto Marconi" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Tipo di Account *', 'Account Type *') }}</label>
        <select 
          v-model="form.roleType" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
          required
        >
          <option value="school">{{ t('Scuola / Istituto', 'School / Institute') }}</option>
          <option value="company">{{ t('Azienda / Ente', 'Company / Entity') }}</option>
        </select>
      </div>

      <div v-if="form.roleType === 'school'">
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Tipologia di Scuola *', 'School Type *') }}</label>
        <select 
          v-model="form.schoolType" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 font-medium transition"
        >
          <option value="superiore">{{ t('Superiore', 'High School') }}</option>
          <option value="università">{{ t('Università', 'University') }}</option>
        </select>
      </div>

      <div v-if="form.roleType === 'school'">
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Dominio Email Istituzionale (Obbligatorio per Scuole) *', 'Institutional Email Domain (Required for Schools) *') }}</label>
        <input 
          v-model="form.domain" 
          type="text" 
          placeholder="Es. itismarconi.edu" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          :required="form.roleType === 'school'"
        />
        <span class="text-xs text-gray-500 mt-1 block ml-4">{{ t("Consente l'accesso e la registrazione degli studenti della scuola.", "Allows student access and registration for the school.") }}</span>
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Email Amministrativa *', 'Administrative Email *') }}</label>
        <input 
          v-model="form.email" 
          type="email" 
          placeholder="Es. info@azienda.it o presidenza@scuola.edu" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Password *', 'Password *') }}</label>
        <input 
          v-model="form.password" 
          type="password" 
          placeholder="********" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
          required
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Immagine Profilo (Facoltativa)', 'Profile Picture (Optional)') }}</label>
        <input 
          v-model="form.profilePicture" 
          type="url" 
          placeholder="https://example.com/logo.png" 
          class="w-full px-6 py-3.5 rounded-full border border-gray-300 bg-[#cfd6dc] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#459fa8] text-gray-900 placeholder-gray-600 font-medium transition"
        />
      </div>

      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-1">{{ t('Descrizione (Facoltativa)', 'Description (Optional)') }}</label>
        <textarea 
          v-model="form.description" 
          placeholder="Breve descrizione..." 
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
        <span>{{ loading ? t('Registrazione in corso...', 'Registering...') : t('Conferma la registrazione', 'Confirm registration') }}</span>
      </button>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, setLoggedUser } from '../states/loggedUser.js';
import { t } from '../states/language.js';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');

const form = reactive({
  vatNumber: '',
  name: '',
  roleType: 'school',
  schoolType: 'superiore',
  domain: '',
  email: '',
  password: '',
  profilePicture: '',
  description: '',
});

const userRole = computed(() => {
  if (form.roleType === 'school') return t('Scuola', 'School');
  return t('Azienda / Ente', 'Company / Entity');
});

onMounted(() => {
  if (loggedUser.tempVatData) {
    form.vatNumber = loggedUser.tempVatData.vatNumber || '';
    form.name = loggedUser.tempVatData.name || '';
    form.schoolType = loggedUser.tempVatData.schoolType || 'superiore';
  } else {
    router.push('/verify-vat');
  }
});

const API_BASE_URL = 'https://s-t-e-p.onrender.com/api/v1';

const handleRegister = async () => {
  errorMessage.value = '';

  if (!form.password || form.password.length < 6) {
    errorMessage.value = t('La password deve contenere almeno 6 caratteri', 'Password must be at least 6 characters');
    return;
  }

  loading.value = true;

  const endpoint = form.roleType === 'school' ? `${API_BASE_URL}/schools/register` : `${API_BASE_URL}/companies/register`;

  const payload = {
    vatNumber: form.vatNumber,
    name: form.name,
    email: form.email,
    password: form.password,
    profilePicture: form.profilePicture,
    description: form.description,
  };

  if (form.roleType === 'school') {
    payload.schoolType = form.schoolType;
    payload.domain = form.domain;
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Errore durante la registrazione');
    }

    setLoggedUser(data);
    const role = data.user?.role || data.role || form.roleType;
    if (role === 'school') {
      router.push('/school/dashboard');
    } else {
      router.push('/company/dashboard');
    }
  } catch (err) {
    errorMessage.value = err.message || 'Errore durante la registrazione';
  } finally {
    loading.value = false;
  }
};
</script>
