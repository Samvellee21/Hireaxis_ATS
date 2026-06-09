import { Api }                                          from './api.js';
import { S, currentUser, setCurrentUser, clearCurrentUser } from './state.js';
import { notify }                                          from './helpers.js';

export const ADMIN_PAGES     = ['dashboard', 'reports', 'users', 'settings'];
export const RECRUITER_PAGES = ['jobs','candidates','interviews','pipeline','upload',
                                'jd-match','interview-gen','naukri','email-hub'];

export function canAccess(page) {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true;
  return RECRUITER_PAGES.includes(page);
}

export async function doLogin() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pass  = document.getElementById('login-pass').value;
  document.getElementById('login-err').classList.add('hidden');
  if (!email || !pass) { showLoginErr('Please enter your email and password.'); return; }
  const btn = document.querySelector('[onclick="doLogin()"]');
  try {
    if (btn) { btn.disabled = true; btn.textContent = 'Signing in…'; }
    await Api.login(email, pass);
    setCurrentUser(Api.currentUser());
    launchApp();
  } catch (err) {
    showLoginErr(err.message || 'Incorrect email or password.');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Sign in to HireAxis ATS'; }
  }
}

export function showLoginErr(msg) {
  const el = document.getElementById('login-err');
  el.textContent = msg;
  el.classList.remove('hidden');
}

export function doLogout() {
  Api.logout();
  clearCurrentUser();
  S.clear();
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login-page').classList.remove('hidden');
  document.getElementById('login-email').value = '';
  document.getElementById('login-pass').value = '';
  document.getElementById('login-err').classList.add('hidden');
}

export function launchApp() {
  document.getElementById('login-page').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  const ini = currentUser.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('sidebar-avatar').textContent = ini;
  document.getElementById('sidebar-name').textContent  = currentUser.name;
  document.getElementById('sidebar-role').textContent  = currentUser.role === 'admin' ? 'Administrator' : 'Recruiter';
  if (currentUser.role === 'admin') {
    document.getElementById('nav-admin-group').classList.remove('hidden');
    document.getElementById('nav-admin-section').classList.remove('hidden');
  } else {
    document.getElementById('nav-admin-group').classList.add('hidden');
    document.getElementById('nav-admin-section').classList.add('hidden');
  }
  // showPage is registered on window by main.js
  window.showPage(currentUser.role === 'admin' ? 'dashboard' : 'jobs');
}
