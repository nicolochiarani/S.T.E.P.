import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import ResetPasswordView from '../views/ResetPasswordView.vue';
import VatVerificationView from '../views/VatVerificationView.vue';
import EnteRegisterView from '../views/EnteRegisterView.vue';
import SchoolHomeView from '../views/SchoolHomeView.vue';
import CompanyHomeView from '../views/CompanyHomeView.vue';
import StudentGoogleAuthView from '../views/StudentGoogleAuthView.vue';
import StudentRegisterView from '../views/StudentRegisterView.vue';
import StudentHomeView from '../views/StudentHomeView.vue';
import AccountSettingsView from '../views/AccountSettingsView.vue';
import { loggedUser } from '../states/loggedUser.js';

const routes = [
  {
    path: '/',
    name: 'Login',
    component: LoginView,
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPasswordView,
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
    path: '/school/home',
    redirect: '/school/dashboard',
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
    path: '/company/home',
    redirect: '/company/dashboard',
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
    name: 'StudentGoogleAuth',
    component: StudentGoogleAuthView,
  },
  {
    path: '/student/home',
    redirect: '/student/dashboard',
  },
  {
    path: '/student/dashboard',
    name: 'StudentHome',
    component: StudentHomeView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/account/settings',
    name: 'AccountSettings',
    component: AccountSettingsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/register/student/complete',
    name: 'StudentRegister',
    component: StudentRegisterView,
    beforeEnter: (to, from, next) => {
      if (!sessionStorage.getItem('step_student_registration')) {
        next('/register/student');
      } else {
        next();
      }
    },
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
