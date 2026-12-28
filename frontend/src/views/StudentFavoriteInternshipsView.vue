<template>
  <div class="min-h-screen bg-gray-50 flex flex-col justify-between">
    <!-- Header superiore conforme a ProfileAreaView -->
    <header class="w-full bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <button @click="goBack" class="text-gray-600 hover:text-gray-900 transition flex items-center" :title="t('Torna all’area riservata', 'Back to reserved area')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <h1 class="text-xl font-black tracking-widest text-teal-800">S.T.E.P</h1>
      <button @click="goHome" class="text-gray-600 hover:text-gray-900 transition" :title="t('Vai alla Dashboard', 'Go to Dashboard')">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      </button>
    </header>

    <!-- Contenuto Principale (MU-Fig.9) -->
    <main class="flex-grow flex items-center justify-center p-6 pb-16">
      <div class="w-full max-w-5xl bg-white rounded-3xl shadow-xl p-8 border border-gray-100 relative">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-gray-100 pb-4 gap-4">
          <div>
            <h2 class="text-3xl font-black text-gray-900 tracking-tight">
              {{ tStudent('favoritesTitle') }}
            </h2>
            <p class="text-gray-500 text-sm mt-1">
              {{ t('Gestisci le offerte di tirocinio salvate nei tuoi preferiti e rimuovile quando non più di tuo interesse.', 'Manage the internship offers saved in your favorites and remove them when no longer needed.') }}
            </p>
          </div>
          <button
            @click="goBack"
            class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full text-xs font-bold transition flex items-center space-x-1 shrink-0"
          >
            <span>&larr;</span>
            <span>{{ t('Area Riservata', 'Reserved Area') }}</span>
          </button>
        </div>

        <!-- Messaggio di notifica operazione avvenuta -->
        <div v-if="successNotice" class="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-2xl mb-6 text-sm font-medium flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <span>{{ successNotice }}</span>
          </div>
          <button @click="successNotice = ''" class="text-emerald-700 hover:text-emerald-900 font-bold text-xs ml-4">&times;</button>
        </div>

        <!-- Indicatore di caricamento -->
        <div v-if="loading" class="text-center py-16">
          <div class="inline-block animate-spin rounded-full h-10 w-10 border-4 border-teal-600 border-t-transparent mb-3"></div>
          <p class="text-gray-500 text-sm font-medium">{{ t('Caricamento tirocini preferiti in corso...', 'Loading favorite internships...') }}</p>
        </div>

        <!-- Errore di caricamento -->
        <div v-else-if="error" class="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-center my-6">
          <p class="font-bold mb-1">{{ t('Errore durante l’operazione', 'Operation error') }}</p>
          <p class="text-sm">{{ error }}</p>
          <button @click="fetchFavorites" class="mt-4 px-5 py-2 bg-rose-600 text-white rounded-full text-xs font-bold hover:bg-rose-700 transition">
            {{ t('Ricarica', 'Reload') }}
          </button>
        </div>

        <!-- Stato vuoto -->
        <div v-else-if="favorites.length === 0" class="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 p-8 my-4">
          <div class="w-16 h-16 mx-auto mb-4 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-800 mb-1">{{ tStudent('favoritesEmpty') }}</h3>
          <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">
            {{ t('Esplora i tirocini disponibili e aggiungi quelli di tuo interesse con un clic per monitorarli qui.', 'Explore available internships and add those of interest with one click to monitor them here.') }}
          </p>
          <button
            @click="goHome"
            class="px-6 py-3 bg-[#3b9aa2] hover:bg-[#32858d] text-white font-bold rounded-full text-sm shadow transition"
          >
            {{ t('Esplora Tirocini', 'Explore Internships') }}
          </button>
        </div>

        <!-- Griglia Card Teal Conforme a MU-Fig.9 -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          <div
            v-for="item in favorites"
            :key="item.id"
            class="bg-[#3b9aa2] text-white p-6 rounded-3xl shadow-lg relative flex flex-col justify-between min-h-[280px] border border-teal-700/20"
          >
            <!-- Icona Utente / Preferito in alto a destra come in MU-Fig.9 -->
            <div class="absolute top-5 right-5 w-12 h-12 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shadow">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            <div>
              <p class="text-xs uppercase font-bold tracking-wider text-teal-100 mb-1">
                {{ item.companyName || t('Azienda ospitante', 'Host company') }}
              </p>
              <h3 class="text-xl font-black mb-2 pr-14 leading-tight">
                {{ item.title }}
              </h3>

              <p class="text-xs text-teal-100/90 line-clamp-3 mb-4 leading-relaxed">
                {{ item.description }}
              </p>

              <div class="space-y-1 text-xs text-teal-50">
                <p v-if="item.sector">
                  <strong>{{ t('Settore:', 'Sector:') }}</strong> <span class="font-medium">{{ item.sector }}</span>
                </p>
                <p v-if="item.workMode">
                  <strong>{{ t('Modalità:', 'Mode:') }}</strong> <span class="font-medium capitalize">{{ item.workMode }}</span>
                </p>
                <p v-if="item.startDate && item.endDate">
                  <strong>{{ t('Periodo:', 'Period:') }}</strong> <span class="font-medium">{{ item.startDate }} &rarr; {{ item.endDate }}</span>
                </p>
                <p v-if="item.availableSpots != null">
                  <strong>{{ tStudent('spotsAvailable') }}</strong> <span class="font-medium">{{ item.availableSpots }}</span>
                </p>
                <p v-if="item.status">
                  <strong>{{ t('Stato:', 'Status:') }}</strong>
                  <span
                    :class="item.status === 'active' ? 'bg-emerald-400/20 text-emerald-100' : 'bg-amber-400/20 text-amber-100'"
                    class="ml-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                  >
                    {{ item.status === 'active' ? t('Attiva', 'Active') : t('Archiviata', 'Archived') }}
                  </span>
                </p>
              </div>
            </div>

            <!-- Pulsante di Rimozione in Stile Rose (AC-US06-01) -->
            <div class="mt-6 pt-4 border-t border-teal-600/50 flex justify-end">
              <button
                @click="handleRemoveFavorite(item.id, item.title)"
                :disabled="removingId === item.id"
                class="w-full sm:w-auto py-2.5 px-5 bg-rose-200 hover:bg-rose-300 text-rose-900 font-bold rounded-full text-xs shadow-sm transition flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>{{ removingId === item.id ? t('Rimozione...', 'Removing...') : tStudent('removeFavorite') }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Selettore Lingua ITA/ENG in basso a destra -->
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
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { loggedUser } from '../states/loggedUser.js';
import { languageState, setLanguage, t, tStudent } from '../states/language.js';

const router = useRouter();
const favorites = ref([]);
const loading = ref(true);
const error = ref(null);
const removingId = ref(null);
const successNotice = ref('');

const fetchFavorites = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await fetch('https://s-t-e-p.onrender.com/api/v1/students/me/favorites', {
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      favorites.value = Array.isArray(data) ? data : [];
    } else {
      const errData = await res.json().catch(() => ({}));
      error.value = errData.error || (languageState.lang === 'en' ? 'Error loading favorite internships.' : 'Errore nel caricamento dei preferiti.');
    }
  } catch (e) {
    console.error('Errore recupero preferiti:', e);
    error.value = languageState.lang === 'en' ? 'Server connection error.' : 'Errore di connessione al server.';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  if (!loggedUser.token) {
    router.push('/');
    return;
  }
  fetchFavorites();
});

const goBack = () => {
  router.push('/profile');
};

const goHome = () => {
  router.push('/student/dashboard');
};

const handleRemoveFavorite = async (internshipId, title) => {
  const confirmMsg = languageState.lang === 'en'
    ? `Are you sure you want to remove "${title}" from your favorites?`
    : `Sei sicuro di voler rimuovere "${title}" dai tuoi preferiti?`;

  if (!window.confirm(confirmMsg)) {
    return;
  }

  removingId.value = internshipId;
  try {
    const res = await fetch(`https://s-t-e-p.onrender.com/api/v1/students/me/favorites/${internshipId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${loggedUser.token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      // Aggiornamento immediato della lista dei preferiti (AC-US06-01)
      if (Array.isArray(data.favorites)) {
        favorites.value = data.favorites;
      } else {
        favorites.value = favorites.value.filter((f) => f.id !== internshipId);
      }
      successNotice.value = languageState.lang === 'en'
        ? 'Offer removed from favorites successfully.'
        : 'Offerta rimossa dai preferiti con successo.';
    } else {
      const errData = await res.json().catch(() => ({}));
      alert(errData.error || (languageState.lang === 'en' ? 'Error removing from favorites.' : 'Errore durante la rimozione dai preferiti.'));
    }
  } catch (e) {
    console.error('Errore rimozione preferito:', e);
    alert(languageState.lang === 'en' ? 'Server connection error.' : 'Errore di connessione al server.');
  } finally {
    removingId.value = null;
  }
};
</script>
