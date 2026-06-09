import { Api }                              from '../api.js';
import { S, currentUser }                   from '../state.js';
import { loading, pageContent, notify, timeAgo } from '../helpers.js';
import { openModal, closeModal }            from '../modal.js';
import { canAccess }                        from '../auth.js';
import { renderAccessDenied }              from '../nav.js';

export async function renderUsers() {
      if (!canAccess('users')) { renderAccessDenied('users'); return; }
      document.getElementById('topbar-actions').innerHTML = '<button class="btn btn-primary btn-sm" onclick="openAddUser()">+ Add User</button>';
      loading();
      try {
        const users = await Api.users.list();
        S.users = users;
        pageContent(`<div class="users-grid">
          ${users.map(u=>`<div class="user-card">
            <div class="user-card-header">
              <div class="avatar-lg">${u.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase()}</div>
              <div><div style="font-weight:500">${u.name}</div><div style="font-size:12px;color:var(--text3)">${u.email}</div></div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
              <span class="badge ${u.role==='admin'?'badge-green':'badge-blue'}">${u.role==='admin'?'Administrator':'Recruiter'}</span>
              <span class="badge ${u.active!==false?'badge-green':'badge-red'}">${u.active!==false?'Active':'Disabled'}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              ${u.id!==currentUser.id?`
                <button class="btn btn-ghost btn-sm" onclick="toggleUser('${u.id}')">${u.active!==false?'Disable':'Enable'}</button>
                <button class="btn btn-ghost btn-sm" onclick="openResetPW('${u.id}','${u.name}')">Reset PW</button>
                <button class="btn btn-danger btn-sm" onclick="deleteUser('${u.id}','${u.name}')">Delete</button>`
              :'<span class="muted text-sm">(You)</span>'}
            </div>
          </div>`).join('')}
        </div>`);
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }

export function openAddUser() {
      openModal(`<div class="modal-header"><div class="modal-title">Create User Account</div><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div class="input-row">
        <div class="form-group"><div class="label">Full Name *</div><input class="input" id="nu-name" placeholder="Jane Smith"></div>
        <div class="form-group"><div class="label">Email *</div><input class="input" id="nu-email" type="email" placeholder="jane@hireaxis.com"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Password * (min 6 chars)</div><input class="input" id="nu-pass" type="password" placeholder="••••••••"></div>
        <div class="form-group"><div class="label">Role</div><select class="select" id="nu-role"><option value="recruiter">Recruiter</option><option value="admin">Admin</option></select></div>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="saveNewUser()">Create Account</button></div>`);
    }

export async function saveNewUser() {
      const name=document.getElementById('nu-name').value.trim();
      const email=document.getElementById('nu-email').value.trim();
      const pass=document.getElementById('nu-pass').value;
      const role=document.getElementById('nu-role').value;
      if(!name||!email||!pass){notify('All fields required','error');return;}
      if(pass.length<6){notify('Password must be 6+ chars','error');return;}
      try {
        await Api.users.create({name,email,password:pass,role});
        notify(`Account created for ${name}`); S.clear('users'); closeModal(); await renderUsers();
      } catch(e){notify(e.message,'error');}
    }

export async function toggleUser(id) {
      try {
        const result = await Api.users.toggle(id);
        notify(result.active ? 'User enabled' : 'User disabled');
        S.clear('users'); await renderUsers();
      } catch(e){notify(e.message,'error');}
    }

export function openResetPW(id, name) {
      openModal(`<div class="modal-header"><div class="modal-title">Reset Password</div><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div style="color:var(--text2);font-size:13px">New password for <strong style="color:var(--text)">${name}</strong></div>
      <div class="form-group"><div class="label">New Password (min 6 chars)</div><input class="input" id="reset-pw" type="password" placeholder="••••••••"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-primary" onclick="doResetPW('${id}')">Reset</button></div>`);
    }

export async function doResetPW(id) {
      const pass=document.getElementById('reset-pw').value;
      if(pass.length<6){notify('6+ chars required','error');return;}
      try { await Api.users.resetPassword(id,pass); notify('Password reset'); closeModal(); }
      catch(e){notify(e.message,'error');}
    }

export async function deleteUser(id, name) {
      if(!confirm(`Delete ${name}?`)) return;
      try { await Api.users.delete(id); notify(`${name} deleted`,'error'); S.clear('users'); await renderUsers(); }
      catch(e){notify(e.message,'error');}
    }
