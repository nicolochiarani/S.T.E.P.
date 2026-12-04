import { reactive } from 'vue';

const savedLang = localStorage.getItem('step_lang') || 'it';

export const languageState = reactive({
  lang: savedLang === 'en' ? 'en' : 'it',
});

export function setLanguage(newLang) {
  if (newLang === 'en' || newLang === 'it') {
    languageState.lang = newLang;
    localStorage.setItem('step_lang', newLang);
  }
}

export function toggleLanguage() {
  const next = languageState.lang === 'it' ? 'en' : 'it';
  setLanguage(next);
}

export function t(itText, enText) {
  return languageState.lang === 'en' ? (enText || itText) : itText;
}
