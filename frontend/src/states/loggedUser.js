import { reactive } from 'vue';

const storedUser = localStorage.getItem('step_logged_user');
let initialData = {
  token: null,
  id: null,
  email: null,
  role: null,
  school: null,
  tempVatData: null,
};

if (storedUser) {
  try {
    const parsed = JSON.parse(storedUser);
    initialData = { ...initialData, ...parsed };
  } catch (e) {
    localStorage.removeItem('step_logged_user');
  }
}

export const loggedUser = reactive(initialData);

export function setLoggedUser(data) {
  loggedUser.token = data.token;
  loggedUser.id = data.school?.id || data.company?.id || data.student?.id || data.id;
  loggedUser.email = data.school?.email || data.company?.email || data.student?.email || data.email;
  loggedUser.role = data.school?.role || data.company?.role || data.student?.role || data.role || 'school';
  loggedUser.school = data.school || data.company || data.student || data;
  
  localStorage.setItem('step_logged_user', JSON.stringify({
    token: loggedUser.token,
    id: loggedUser.id,
    email: loggedUser.email,
    role: loggedUser.role,
    school: loggedUser.school,
  }));
}

export function setTempVatData(data) {
  loggedUser.tempVatData = data;
}

export function clearLoggedUser() {
  loggedUser.token = null;
  loggedUser.id = null;
  loggedUser.email = null;
  loggedUser.role = null;
  loggedUser.school = null;
  loggedUser.tempVatData = null;
  localStorage.removeItem('step_logged_user');
}
