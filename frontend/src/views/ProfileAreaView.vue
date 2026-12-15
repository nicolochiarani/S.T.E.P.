<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center">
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
      <div class="w-full max-w-4xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <h2 class="text-2xl font-black text-gray-900 mb-8">{{ t('AREA RISERVATA', 'RESERVED AREA') }}</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <!-- Colonna Sinistra: Bottoni Azione -->
          <div class="space-y-4">
            <!-- Pulsanti dedicati esclusivi per lo studente (MU-Fig.7, US-06) -->
            <template v-if="currentUser.role === 'student'">
              <button
                @click="$router.push('/profile/applications')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Visualizza candidature', 'View applications') }}
              </button>
              <button
                @click="$router.push('/profile/favorites')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Visualizza offerte di tirocinio preferite', 'View favorite internships') }}
              </button>
              <button
                @click="$router.push('/profile/experiences')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Esperienze passate', 'Past experiences') }}
              </button>
              <button
                @click="$router.push('/profile/documents')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Scarica modulistica', 'Download documents') }}
              </button>
            </template>

            <!-- Pulsanti dedicati esclusivi per la scuola (US-15) -->
            <template v-if="currentUser.role === 'school'">
              <button
                @click="$router.push('/school/documents/upload')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Carica documenti', 'Upload documents') }}
              </button>
              <button
                @click="$router.push('/school/documents/manage')"
                class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
              >
                {{ t('Aggiorna documenti', 'Update documents') }}
              </button>
            </template>

            <!-- Azioni comuni a tutti i ruoli (US-05) -->
            <button
              @click="$router.push('/profile/edit')"
              class="w-full py-4 px-6 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-full shadow-sm transition text-center text-base"
            >
              {{ t('Modifica profilo', 'Edit profile') }}
            </button>
            <button
              @click="confirmDelete"
              class="w-full py-4 px-6 bg-rose-200 hover:bg-rose-300 text-rose-800 font-bold rounded-full shadow-sm transition text-center text-base"
            >
              {{ t('Elimina profilo', 'Delete profile') }}
            </button>
          </div>

          <!-- Colonna Destra: Card Teal con Dati Utente -->
          <div class="bg-[#3b9aa2] text-white p-8 rounded-3xl shadow-lg relative flex flex-col justify-between min-h-[320px]">
            <!-- Avatar in alto a destra -->
            <div class="absolute top-6 right-6 w-16 h-16 rounded-full bg-white/20 border-2 border-white/40 overflow-hidden flex items-center justify-center shadow">
              <img v-if="currentUser.profilePicture" :src="currentUser.profilePicture" alt="Avatar" class="w-full h-full object-cover" />
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            <div>
              <p class="text-xs uppercase font-semibold tracking-wider text-teal-100 mb-1">{{ t('Dati Profilo', 'Profile Data') }}</p>
              <h3 class="text-2xl font-black mb-4 pr-20">{{ displayName }}</h3>

              <div class="space-y-2 text-sm text-teal-50">
                <p><strong>{{ t('STATO:', 'STATUS:') }}</strong> <span class="capitalize font-medium">{{ roleLabel }}</span></p>
                <p><strong>{{ t('Email:', 'Email:') }}</strong> <span class="font-medium">{{ currentUser.email }}</span></p>

                <template v-if="currentUser.role === 'student'">
                  <p><strong>{{ t('Corso di Studi:', 'Degree Course:') }}</strong> <span class="font-medium">{{ currentUser.degreeCourse }}</span></p>
                  <p><strong>{{ t('Livello Target:', 'Target Level:') }}</strong> <span class="font-medium capitalize">{{ currentUser.targetLevel }}</span></p>
                  <p v-if="associatedSchool">
                    <strong>{{ t('Scuola di appartenenza:', 'Associated School:') }}</strong>
                    <span class="font-medium"> {{ associatedSchool.name }}</span>
                  </p>
                </template>

                <template v-if="currentUser.role === 'company'">
                  <p><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="font-medium">{{ currentUser.vatNumber }}</span></p>
                </template>

                <template v-if="currentUser.role === 'school'">
                  <p><strong>{{ t('Partita IVA:', 'VAT Number:') }}</strong> <span class="font-medium">{{ currentUser.vatNumber }}</span></p>
                  <p><strong>{{ t('Tipo Scuola:', 'School Type:') }}</strong> <span class="font-medium capitalize">{{ currentUser.schoolType }}</span></p>
                  <p><strong>{{ t('Dominio Studenti:', 'Student Domain:') }}</strong> <span class="font-medium">@{{ currentUser.domain }}</span></p>
                </template>

                <p v-if="currentUser.description" class="pt-2 border-t border-teal-600/50">
                  <strong>{{ t('Descrizione:', 'Description:') }}</strong> <span class="block mt-1 text-xs leading-relaxed">{{ currentUser.description }}</span>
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
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser, updateLoggedUser, clearLoggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t } from '../states/language.js';

const router = useRouter();
const fetchedUser = ref(null);
const associatedSchool = ref(null);

const currentUser = computed(() => fetchedUser.value || loggedUser.school || loggedUser);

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

onMounted(async () => {
  if (!loggedUser.token) {
    router.push('/');
    return;
  }
  try {
    // Per lo studente interroghiamo l'endpoint dedicato che include anche i dati della scuola (US-06, MU-Fig.7)
    if (loggedUser.role === 'student') {
      const resStudent = await fetch('http://localhost:3000/api/v1/students/me', {
        headers: {
          Authorization: `Bearer ${loggedUser.token}`,
        },
      });
      if (resStudent.ok) {
        const dataStudent = await resStudent.json();
        if (dataStudent.student) {
          fetchedUser.value = dataStudent.student;
          associatedSchool.value = dataStudent.school || null;
          updateLoggedUser(dataStudent.student);
          return;
        }
      }
    }

    // Chiamata standard US-05 per utenti Company e School o fallback
    const res = await fetch('http://localhost:3000/api/v1/users/me', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.user) {
        fetchedUser.value = data.user;
        updateLoggedUser(data.user);
      }
    }
  } catch (e) {
    console.error('Errore recupero profilo:', e);
  }
});

const goBack = () => {
  const r = loggedUser.role;
  if (r === 'student') router.push('/student/dashboard');
  else if (r === 'company') router.push('/company/dashboard');
  else if (r === 'school') router.push('/school/dashboard');
  else router.push('/');
};

const goHome = () => {
  goBack();
};

const confirmDelete = async () => {
  const msg = languageState.lang === 'en'
    ? 'Are you sure you want to permanently delete your account?'
    : 'Sei sicuro di voler eliminare definitivamente il tuo account?';
  if (window.confirm(msg)) {
    try {
      const res = await fetch('http://localhost:3000/api/v1/users/me', {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${loggedUser.token}`,
        },
      });
      if (res.ok) {
        clearLoggedUser();
        router.push('/');
      } else {
        const errData = await res.json();
        alert(errData.error || (languageState.lang === 'en' ? 'Error deleting account.' : 'Errore durante l’eliminazione dell’account.'));
      }
    } catch (e) {
      console.error('Errore eliminazione:', e);
      alert(languageState.lang === 'en' ? 'Server connection error.' : 'Errore di connessione al server.');
    }
  }
};
</script>
