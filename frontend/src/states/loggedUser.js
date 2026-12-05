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
  const entity = data.school || data.company || data.student || data.user || data;
  loggedUser.token = data.token;
  loggedUser.id = entity.id || entity._id;
  loggedUser.email = entity.email;
  loggedUser.role = entity.role || data.role || 'school';
  loggedUser.school = entity;
  
  localStorage.setItem('step_logged_user', JSON.stringify({
    token: loggedUser.token,
    id: loggedUser.id,
    email: loggedUser.email,
    role: loggedUser.role,
    school: loggedUser.school,
  }));
}

export function updateLoggedUser(userData) {
  if (!userData) return;
  loggedUser.school = userData;
  loggedUser.email = userData.email || loggedUser.email;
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
