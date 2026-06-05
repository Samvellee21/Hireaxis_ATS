import { Api }                                              from '../api.js';
import { S, currentUser, setCurrentUser }                   from '../state.js';
import { pageContent, notify }                              from '../helpers.js';
import { canAccess }                                        from '../auth.js';
import { renderAccessDenied }                              from '../nav.js';

export function renderSettings() {
      if (!canAccess('settings')) { renderAccessDenied('settings'); return; }
      pageContent(`
    <div style="max-width:560px">
      <div class="card" style="margin-bottom:16px">
        <div class="card-header"><span class="fw-600">My Account</span></div>
        <div class="card-body flex flex-col gap-3">
          <div class="input-row">
            <div class="form-group"><div class="label">Name</div><input class="input" id="set-name" value="${currentUser.name}"></div>
            <div class="form-group"><div class="label">Email</div><input class="input" id="set-email" value="${currentUser.email}"></div>
          </div>
          <div class="form-group"><div class="label">New Password (leave blank to keep)</div><input class="input" id="set-pass" type="password" placeholder="New password…"></div>
          <button class="btn btn-primary" onclick="saveSettings()">Save Changes</button>
        </div>
      </div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-header"><span class="fw-600">Export Data</span></div>
        <div class="card-body">
          <div class="flex items-center justify-between">
            <div><div style="font-weight:500;font-size:13px">Export All Candidates</div><div class="muted text-sm">Download as CSV</div></div>
            <button class="btn btn-ghost btn-sm" onclick="exportCSV()">Export CSV</button>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="fw-600">About Swift ATS</span></div>
        <div class="card-body" style="font-size:13px;color:var(--text2);line-height:1.8">
          <div><strong style="color:var(--text)">Version:</strong> 3.0.0 — Full RBAC + Jobs + Interviews + Naukri + Email</div>
          <div><strong style="color:var(--text)">Backend:</strong> FastAPI + MongoDB</div>
          <div><strong style="color:var(--text)">Built by:</strong> Spritle Software</div>
        </div>
      </div>
    </div>`);
    }

export async function saveSettings() {
      const name=document.getElementById('set-name').value.trim()||currentUser.name;
      const email=document.getElementById('set-email').value.trim()||currentUser.email;
      const newPass=document.getElementById('set-pass').value;
      const payload={name,email};
      if(newPass&&newPass.length>=6) payload.new_password=newPass;
      try {
        await Api.me.saveSettings(payload);
        const updated = {...currentUser, name, email};
        setCurrentUser(updated);
        localStorage.setItem('ats_current_user', JSON.stringify(updated));
        document.getElementById('sidebar-name').textContent=name;
        document.getElementById('sidebar-avatar').textContent=name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
        notify('Settings saved');
      } catch(e){notify(e.message,'error');}
    }

export async function exportCSV() {
      try {
        const [candidates,jobs]=await Promise.all([Api.candidates.list(),Api.jobs.list()]);
        const h=['Name','Email','Phone','Role','Department','Designation','Experience','Skills','CurrentCTC','ExpectedCTC','CTCUnit','NoticePeriod','Status','Score','Source','Job','AddedDate','HireDate'];
        const rows=candidates.map(c=>{
          const j=jobs.find(jb=>jb.id===c.jobId);
          return [c.name,c.email||'',c.phone||'',c.role||'',c.department||'',c.designation||'',c.experience||0,(c.skills||[]).join(';'),c.ctcCurrent||'',c.ctcExpected||'',c.ctcUnit||'LPA',c.noticePeriod||'',c.status,c.score||0,c.source||'',j?j.title:'',c.addedDate||'',c.hireDate||''].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',');
        });
        const csv=[h.join(','),...rows].join('\n');
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
        a.download='spritle_ats_export.csv'; a.click(); notify('CSV exported');
      } catch(e){notify(e.message,'error');}
    }
