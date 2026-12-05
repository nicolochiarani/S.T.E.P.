<template>
  <div class="min-h-screen flex flex-col bg-gray-50 text-gray-800 relative pb-12">
    <!-- Header superiore grigio chiaro #cfd6dc -->
    <header class="bg-[#cfd6dc] shadow-sm border-b border-gray-300">
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center relative">
        <div class="flex items-center space-x-3 cursor-pointer" @click="$router.push('/')">
          <div class="w-10 h-10 rounded-full bg-teal-700 flex items-center justify-center text-white font-bold text-xl shadow">S</div>
        </div>
        <div class="absolute left-1/2 transform -translate-x-1/2 text-center">
          <span class="text-2xl font-black text-teal-900 tracking-tight">S.T.E.P.</span>
          <span class="block text-xs font-semibold text-gray-600 uppercase tracking-wider">
            {{ t('Sistema Tirocini ed Esperienze Professionali', 'Internships & Professional Experiences System') }}
          </span>
        </div>
        <div v-if="loggedUser.token" class="flex items-center space-x-4">
          <span class="text-sm font-medium text-gray-700 hidden sm:inline">{{ loggedUser.email }}</span>
          <button @click="handleLogout" class="px-4 py-1.5 text-sm bg-red-600 text-white rounded-full hover:bg-red-700 font-medium transition shadow-sm">
            {{ t('Esci', 'Logout') }}
          </button>
        </div>
        <div v-else class="w-10"></div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 flex items-center justify-center">
      <router-view />
    </main>

    <!-- Footer globale con Toggle Lingua in basso a destra (visibile ovunque tranne nelle viste dedicate che hanno già il loro footer integrato) -->
    <footer v-if="!isProfileOrEditView" class="w-full px-6 py-4 flex justify-between items-center bg-white border-t border-gray-200 mt-auto">
      <span class="text-xs text-gray-500">S.T.E.P. &copy; 2026 - {{ t('Tutti i diritti riservati', 'All rights reserved') }}</span>
      <div class="inline-flex items-center space-x-2 bg-slate-200 hover:bg-slate-300 px-4 py-1.5 rounded-full shadow-sm border border-slate-300 transition cursor-pointer">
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
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { loggedUser, clearLoggedUser } from './states/loggedUser.js';
import { languageState, setLanguage, t } from './states/language.js';

const route = useRoute();
const router = useRouter();

const isProfileOrEditView = computed(() => {
  return route.path.startsWith('/profile');
});

const handleLogout = () => {
  clearLoggedUser();
  router.push('/');
};
</script>
