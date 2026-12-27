import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import ResetPasswordView from '../views/ResetPasswordView.vue';
import VatVerificationView from '../views/VatVerificationView.vue';
import EnteRegisterView from '../views/EnteRegisterView.vue';
import SchoolHomeView from '../views/SchoolHomeView.vue';
import CompanyHomeView from '../views/CompanyHomeView.vue';
import CreateInternshipView from '../views/CreateInternshipView.vue';
import CompanyInternshipsView from '../views/CompanyInternshipsView.vue';
import ArchivedInternshipsView from '../views/ArchivedInternshipsView.vue';
import StudentGoogleAuthView from '../views/StudentGoogleAuthView.vue';
import StudentRegisterView from '../views/StudentRegisterView.vue';
import StudentHomeView from '../views/StudentHomeView.vue';
import StudentSearchView from '../views/StudentSearchView.vue';
import InternshipDetailView from '../views/InternshipDetailView.vue';
import AccountSettingsView from '../views/AccountSettingsView.vue';
import ProfileAreaView from '../views/ProfileAreaView.vue';
import EditProfileView from '../views/EditProfileView.vue';
import InternshipApplicationsView from '../views/InternshipApplicationsView.vue';
import ApplicationDetailView from '../views/ApplicationDetailView.vue';
import AwaitingSchoolApplicationsView from '../views/AwaitingSchoolApplicationsView.vue';
import ActiveInternshipsView from '../views/ActiveInternshipsView.vue';
import CompleteInternshipView from '../views/CompleteInternshipView.vue';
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
    path: '/school/documents/upload',
    name: 'SchoolUploadDocument',
    component: () => import('../views/SchoolUploadDocumentView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'school') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/school/documents/manage',
    name: 'SchoolUpdateDocument',
    component: () => import('../views/SchoolUpdateDocumentView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'school') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/school/internship-requests',
    name: 'SchoolInternshipRequests',
    component: () => import('../views/SchoolInternshipRequestsView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'school') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/school/internship-requests/:id',
    name: 'SchoolInternshipDetail',
    component: () => import('../views/SchoolInternshipDetailView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'school') {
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
    path: '/company/internships',
    name: 'CompanyInternships',
    component: CompanyInternshipsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/internships/create',
    name: 'CreateInternship',
    component: CreateInternshipView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/internships/edit/:id',
    name: 'EditInternship',
    component: CreateInternshipView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/internships/archived',
    name: 'ArchivedInternships',
    component: ArchivedInternshipsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/internships/:internshipId/applications',
    name: 'InternshipApplications',
    component: InternshipApplicationsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/applications/awaiting-school',
    name: 'AwaitingSchoolApplications',
    component: AwaitingSchoolApplicationsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/applications/active',
    name: 'ActiveInternships',
    component: ActiveInternshipsView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/applications/:id/complete',
    name: 'CompleteInternship',
    component: CompleteInternshipView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/company/applications/:id',
    name: 'ApplicationDetail',
    component: ApplicationDetailView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'company') {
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
    path: '/student/search',
    name: 'StudentSearch',
    component: StudentSearchView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/internships/:id',
    name: 'InternshipDetail',
    component: InternshipDetailView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/internships/:id/apply',
    name: 'internship-apply',
    component: () => import('../views/InternshipApplyView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/account/settings',
    redirect: '/profile',
  },
  {
    path: '/profile',
    name: 'ProfileArea',
    component: ProfileAreaView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/profile/edit',
    name: 'EditProfile',
    component: EditProfileView,
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token) {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/profile/applications',
    name: 'StudentApplications',
    component: () => import('../views/StudentApplicationsView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/profile/favorites',
    name: 'StudentFavorites',
    component: () => import('../views/StudentFavoriteInternshipsView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/profile/experiences',
    name: 'StudentExperiences',
    component: () => import('../views/StudentExperiencesView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
        next('/');
      } else {
        next();
      }
    },
  },
  {
    path: '/profile/documents',
    name: 'SchoolDocuments',
    component: () => import('../views/SchoolDocumentsView.vue'),
    beforeEnter: (to, from, next) => {
      if (!loggedUser.token || loggedUser.role !== 'student') {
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
