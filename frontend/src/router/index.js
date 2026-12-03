import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import VatVerificationView from '../views/VatVerificationView.vue';
import EnteRegisterView from '../views/EnteRegisterView.vue';
import SchoolHomeView from '../views/SchoolHomeView.vue';
import CompanyHomeView from '../views/CompanyHomeView.vue';
import { loggedUser } from '../states/loggedUser.js';

const routes = [
  {
    path: '/',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/verify-vat',
    name: 'VatVerification',
    component: VatVerificationView,
  },
  {
    path: '/register-school',
    name: 'SchoolRegister',
    component: EnteRegisterView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.tempVatData) {
        next('/verify-vat');
      } else {
        next();
      }
    },
  },
  {
    path: '/school/dashboard',
    name: 'SchoolHome',
    component: SchoolHomeView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/dashboard',
    name: 'CompanyHome',
    component: CompanyHomeView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/register/student',
    name: 'StudentRegisterPlaceholder',
    component: {
      template: '<div class="p-8 text-center bg-white rounded-xl shadow"><h1 class="text-2xl font-bold mb-4">Registrazione Studente (US-01)</h1><p class="text-gray-600 mb-4">Vista di supporto per la registrazione studente.</p><button @click="$router.push(\'/\')" class="btn bg-teal-600 text-white px-4 py-2 rounded-full">Torna al Login</button></div>'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
