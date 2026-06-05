import { currentUser } from './state.js';

export function renderAccessDenied(page) {
      document.getElementById('page-title').textContent = 'Access Denied';
      document.getElementById('page-content').innerHTML = `<div class="access-denied"><div class="access-denied-icon">\u{1F512}</div><h3 style="font-size:20px;margin-bottom:8px">Access Denied</h3><p style="color:var(--text3);margin-bottom:20px">You don't have permission to access <strong>${page}</strong>.</p><button class="btn btn-ghost" onclick="showPage('${currentUser.role === 'admin' ? 'dashboard' : 'jobs'}')">&#8592; Go back</button></div>`;
    }

export function openSidebar() {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-overlay').classList.add('open');
      document.body.style.overflow = 'hidden';
    }

export function closeSidebar() {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-overlay').classList.remove('open');
      document.body.style.overflow = '';
    }
