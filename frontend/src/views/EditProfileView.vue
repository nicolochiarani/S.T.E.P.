<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="$router.push('/profile')" class="text-gray-600 hover:text-gray-900 transition flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800">S.T.E.P</h1>
      <button @click="goHome" class="text-gray-600 hover:text-gray-900 transition">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <h2 class="text-2xl font-black text-gray-900 mb-6">{{ t('MODIFICA PROFILO', 'EDIT PROFILE') }}</h2>

        <!-- Alert Errori / Successi -->
        <div v-if="errorMessage" class="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-sm font-medium border border-red-200">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="mb-6 p-4 bg-teal-100 text-teal-800 rounded-2xl text-sm font-medium border border-teal-200">
          {{ successMessage }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Colonna Sinistra: Form di Modifica -->
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Campi modificabili per tutti -->
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">{{ t('URL Immagine Profilo', 'Profile Picture URL') }}</label>
              <input
                type="url"
                v-model="form.profilePicture"
                placeholder="https://example.com/avatar.jpg"
                class="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-600 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">{{ t('Descrizione / Bio', 'Description / Bio') }}</label>
              <textarea
                v-model="form.description"
                rows="3"
                placeholder="..."
                class="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-600 focus:outline-none text-sm resize-none"
              ></textarea>
            </div>

            <!-- Campi modificabili aggiuntivi solo per Company e School -->
            <template v-if="currentUser.role !== 'student'">
              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">{{ t('Nuova Email', 'New Email') }}</label>
                <input
                  type="email"
                  v-model="form.email"
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-600 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label class="block text-xs font-bold text-gray-700 uppercase mb-1">{{ t('Nuova Password (lascia vuota per non variare)', 'New Password (leave empty to keep current)') }}</label>
                <input
                  type="password"
                  v-model="form.password"
                  placeholder="••••••••"
                  class="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-xl focus:ring-2 focus:ring-teal-600 focus:outline-none text-sm"
                />
              </div>
            </template>

            <!-- Campi non modificabili (Sola lettura / disabilitati) -->
            <div class="pt-4 border-t border-gray-200 space-y-3">
              <p class="text-xs font-bold text-gray-400 uppercase tracking-wider">{{ t('Campi non modificabili (Protetti)', 'Immutable Fields (Protected)') }}</p>

              <template v-if="currentUser.role === 'student'">
                <div>
                  <label class="block text-[11px] font-bold text-gray-500 uppercase">{{ t('Email Istituzionale Google', 'Google Institutional Email') }}</label>
                  <input type="text" :value="currentUser.email" disabled class="w-full px-4 py-2 bg-gray-100 text-gray-500 rounded-xl text-xs cursor-not-allowed" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-gray-500 uppercase">{{ t('Nome e Cognome', 'Name and Surname') }}</label>
                  <input type="text" :value="`${currentUser.name || ''} ${currentUser.surname || ''}`" disabled class="w-full px-4 py-2 bg-gray-100 text-gray-500 rounded-xl text-xs cursor-not-allowed" />
                </div>
              </template>

              <template v-if="currentUser.role === 'company' || currentUser.role === 'school'">
                <div>
                  <label class="block text-[11px] font-bold text-gray-500 uppercase">{{ t('Partita IVA', 'VAT Number') }}</label>
                  <input type="text" :value="currentUser.vatNumber" disabled class="w-full px-4 py-2 bg-gray-100 text-gray-500 rounded-xl text-xs cursor-not-allowed" />
                </div>
              </template>

              <template v-if="currentUser.role === 'school'">
                <div>
                  <label class="block text-[11px] font-bold text-gray-500 uppercase">{{ t('Dominio Istituzionale', 'Institutional Domain') }}</label>
                  <input type="text" :value="currentUser.domain" disabled class="w-full px-4 py-2 bg-gray-100 text-gray-500 rounded-xl text-xs cursor-not-allowed" />
                </div>
              </template>
            </div>

            <!-- Pulsante Salva -->
            <div class="pt-4">
              <button
                type="submit"
                :disabled="loading"
                class="w-full py-3.5 px-6 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full shadow-md transition text-center text-sm disabled:opacity-50"
              >
                {{ loading ? t('Salvataggio in corso...', 'Saving...') : t('Salva Profilo', 'Save Profile') }}
              </button>
            </div>
          </form>

          <!-- Colonna Destra: Card Teal con Dati Utente Aggiornati -->
          <div class="bg-[#3b9aa2] text-white p-8 rounded-3xl shadow-lg relative flex flex-col justify-between min-h-[320px]">
            <!-- Avatar in alto a destra -->
            <div class="absolute top-6 right-6 w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 overflow-hidden flex items-center justify-center shadow">
              <img v-if="form.profilePicture" :src="form.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
              <img v-else-if="currentUser.profilePicture" :src="currentUser.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            <div>
              <p class="text-xs uppercase font-semibold tracking-wider text-teal-100 mb-1">{{ t('Anteprima Profilo', 'Profile Preview') }}</p>
              <h3 class="text-2xl font-black mb-4 pr-20">{{ displayName }}</h3>

              <div class="space-y-2 text-sm text-teal-50">
                <p><strong>{{ t('STATO:', 'STATUS:') }}</strong> <span class="capitalize font-medium">{{ roleLabel }}</span></p>
                <p><strong>{{ t('Email:', 'Email:') }}</strong> <span class="font-medium">{{ form.email || currentUser.email }}</span></p>

                <template v-if="currentUser.role === 'student'">
                  <p><strong>{{ t('Corso di Studi:', 'Degree Course:') }}</strong> <span class="font-medium">{{ currentUser.degreeCourse }}</span></p>
                  <p><strong>{{ t('Livello Target:', 'Target Level:') }}</strong> <span class="font-medium capitalize">{{ currentUser.targetLevel }}</span></p>
                </template>

                <template v-if="currentUser.role === 'company'">
                  <p><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="font-medium">{{ currentUser.vatNumber }}</span></p>
                </template>

                <template v-if="currentUser.role === 'school'">
                  <p><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="font-medium">{{ currentUser.vatNumber }}</span></p>
                  <p><strong>{{ t('Tipo Scuola:', 'School Type:') }}</strong> <span class="font-medium capitalize">{{ currentUser.schoolType }}</span></p>
                  <p><strong>{{ t('Dominio Studenti:', 'Student Domain:') }}</strong> <span class="font-medium">@{{ currentUser.domain }}</span></p>
                </template>

                <p v-if="form.description !== undefined" class="pt-2 border-t border-teal-600/50">
                  <strong>{{ t('Descrizione:', 'Description:') }}</strong> <span class="block mt-1 text-xs leading-relaxed">{{ form.description }}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Selettore Lingua ITA/ENG in basso a destra allineato alla card teal -->
        <div class="mt-8 flex justify-end">
          <div class="inline-flex items-center space-x-2 bg-slate-200 hover:bg-slate-300 px-4 py-2 rounded-full shadow-sm border border-slate-300 transition cursor-pointer">
            <button
              type="button"
              @click="setLanguage('it')"
              :class="languageState.lang === 'it' ? 'text-red-600 font-bold' : 'text-gray-600 hover:text-gray-900'"
              class="text-xs transition px-1"
            >
              ITA
            </button>
            <span class="text-gray-400 font-bold">/</span>
            <button
              type="button"
              @click="setLanguage('en')"
              :class="languageState.lang === 'en' ? 'text-red-600 font-bold' : 'text-gray-600 hover:text-gray-900'"
              class="text-xs transition px-1"
            >
              ENG
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, updateLoggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t } from '../states/language.js';

const router = useRouter();
const fetchedUser = ref(null);
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

const currentUser = computed(() => fetchedUser.value || loggedUser.school || loggedUser);

const form = reactive({
  profilePicture: '',
  description: '',
  email: '',
  password: '',
});

onMounted(async () => {
  if (!loggedUser.token) {
    router.push('/');
    return;
  }
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/users/me', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        fetchedUser.value = data.user;
        updateLoggedUser(data.user);
        form.profilePicture = data.user.profilePicture || '';
        form.description = data.user.description || '';
        form.email = data.user.email || '';
      }
    }
  } catch (e) {
    console.error('Errore recupero profilo:', e);
  }
});

const displayName = computed(() => {
  const u = currentUser.value;
  if (!u) return '';
  if (u.role === 'student') return `${u.name || ''} ${u.surname || ''}`.trim();
  return u.name || '';
});

const roleLabel = computed(() => {
  const r = currentUser.value?.role;
  const isEn = languageState.lang === 'en';
  if (r === 'student') return isEn ? 'Student' : 'Studente';
  if (r === 'company') return isEn ? 'Company / Entity' : 'Azienda / Ente';
  if (r === 'school') return isEn ? 'School' : 'Istituto Scolastico';
  return r || '';
});

const goHome = () => {
  const r = loggedUser.role;
  if (r === 'student') router.push('/student/dashboard');
  else if (r === 'company') router.push('/company/dashboard');
  else if (r === 'school') router.push('/school/dashboard');
  else router.push('/');
};

const handleSubmit = async () => {
  errorMessage.value = '';
  successMessage.value = '';
  loading.value = true;

  const payload = {};
  if (form.profilePicture.trim() !== '') payload.profilePicture = form.profilePicture.trim();
  if (form.description.trim() !== '') payload.description = form.description.trim();
  if (currentUser.value.role !== 'student') {
    if (form.email.trim() !== '') payload.email = form.email.trim();
    if (form.password.trim() !== '') payload.password = form.password.trim();
  }

  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/users/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${loggedUser.token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (res.ok) {
      if (data.user) {
        fetchedUser.value = data.user;
        updateLoggedUser(data.user);
      }
      successMessage.value = languageState.lang === 'en'
        ? 'Profile updated successfully!'
        : 'Profilo aggiornato con successo!';
      setTimeout(() => {
        router.push('/profile');
      }, 1500);
    } else {
      if (res.status === 409) {
        errorMessage.value = languageState.lang === 'en'
          ? 'Email address is already associated with another account.'
          : 'L’indirizzo email è già associato a un altro account.';
      } else {
        errorMessage.value = data.error || (languageState.lang === 'en' ? 'Error updating profile.' : 'Errore durante l’aggiornamento.');
      }
    }
  } catch (e) {
    console.error('Errore update:', e);
    errorMessage.value = languageState.lang === 'en' ? 'Server connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};
</script>
