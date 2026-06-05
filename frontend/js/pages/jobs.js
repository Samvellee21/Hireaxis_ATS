import { Api }                              from '../api.js';
import { S, currentUser }                    from '../state.js';
import { loading, pageContent, notify, jobStatusBadge, formatDate, calcTTH, today } from '../helpers.js';
import { openModal, closeModal }             from '../modal.js';

export let jobFilters = { search: '', status: '', dept: '' };

export async function renderJobs() {
      document.getElementById('topbar-actions').innerHTML = currentUser.role === 'admin' ? '<button class="btn btn-primary btn-sm" onclick="openAddJob()">+ New Requisition</button>' : '';
      loading();
      try {
        S.jobs = await Api.jobs.list();
        S.users = S.users || await Api.users.list();
        jobFilters = { search: '', status: '', dept: '' };
        refreshJobList();
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }

export function refreshJobList() {
      const all = S.jobs || [];
      const s = jobFilters.search.toLowerCase();
      const list = all.filter(j => {
        const ms = !s || j.title.toLowerCase().includes(s) || j.department.toLowerCase().includes(s) || (j.hiringManager||'').toLowerCase().includes(s);
        const mst = !jobFilters.status || j.status === jobFilters.status;
        const md = !jobFilters.dept || j.department === jobFilters.dept;
        return ms && mst && md;
      });
      const users = S.users || [];
      pageContent(`
    <div class="flex items-center gap-3" style="margin-bottom:16px;flex-wrap:wrap">
      <div class="search-wrap"><svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input class="input" placeholder="Search job title, dept…" value="${jobFilters.search}" oninput="jobFilters.search=this.value;refreshJobList()" style="padding-left:36px">
      </div>
      <select class="select" style="width:130px" onchange="jobFilters.status=this.value;refreshJobList()">
        <option value="">All Status</option>
        ${['Open','Closed','Reopened'].map(s=>`<option value="${s}" ${jobFilters.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
      <select class="select" style="width:140px" onchange="jobFilters.dept=this.value;refreshJobList()">
        <option value="">All Departments</option>
        ${['Tech','HR','Sales','Finance','Operations','Marketing'].map(d=>`<option value="${d}" ${jobFilters.dept===d?'selected':''}>${d}</option>`).join('')}
      </select>
      <span class="muted text-sm">${list.length} requisitions</span>
    </div>
    ${list.length === 0 ? '<div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg><h3>No job requisitions</h3><p>' + (currentUser.role==='admin'?'Create your first requisition.':'No jobs assigned to you yet.') + '</p></div>' : `
    <div class="jobs-grid">
      ${list.map(j => {
        const tth = calcTTH(j);
        const recruiterNames = (j.recruiterIds||[]).map(id=>(users.find(u=>u.id===id)||{}).name).filter(Boolean).join(', ') || 'Unassigned';
        return `<div class="job-card" onclick="openJob('${j.id}')">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <div><div class="job-card-title">${j.title}</div><div style="font-size:11px;color:var(--accent2);font-weight:500;margin-top:1px">${j.company||'Spritle Software'}</div></div>
            ${jobStatusBadge(j.status)}
          </div>
          <div style="font-size:12px;color:var(--text3);margin-top:5px">${j.department} · ${j.positionType||'New'}${j.positionType==='Replacement'&&j.replacingEmployee?' <span style="color:var(--amber)">· Replacing: '+j.replacingEmployee+'</span>':''}${(j.openings||1)>1?' · '+(j.openings)+' openings':''}</div>
          <div class="job-meta">
            <span class="badge badge-gray">👤 ${j.hiringManager||'TBD'}</span>
            <span class="badge badge-blue">${j.candidateCount||0} candidates</span>
            ${tth?`<span class="badge badge-green">⏱ ${tth}d TTH</span>`:''}
            ${j.naukriUrl?'<span class="badge badge-orange">Naukri</span>':''}
          </div>
          <div style="margin-top:10px;font-size:11px;color:var(--text3)">Opened ${formatDate(j.openDate)} · Recruiter: ${recruiterNames}</div>
          ${currentUser.role==='admin'?`<div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap" onclick="event.stopPropagation()">
            <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();openAddJob('${j.id}')">✏ Edit</button>
            ${j.status==='Open'?`<button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();changeJobStatus('${j.id}','Closed')">Close</button>`:''}
            ${j.status==='Closed'?`<button class="btn btn-success btn-sm" onclick="event.stopPropagation();changeJobStatus('${j.id}','Reopened')">Reopen</button>`:''}
            ${j.status==='Reopened'?`<button class="btn btn-ghost btn-sm" onclick="event.stopPropagation();changeJobStatus('${j.id}','Closed')">Close</button>`:''}
            <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();deleteJob('${j.id}')">Delete</button>
          </div>`:''}
        </div>`;
      }).join('')}
    </div>`}`);
    }

export async function changeJobStatus(id, newStatus) {
      try {
        await Api.jobs.status(id, newStatus);
        notify(`Status changed to ${newStatus}`);
        S.clear('jobs'); await renderJobs();
      } catch (e) { notify(e.message, 'error'); }
    }

export async function deleteJob(id) {
      if (!confirm('Delete this job requisition?')) return;
      try {
        await Api.jobs.delete(id);
        notify('Job deleted', 'error');
        S.clear('jobs'); await renderJobs();
      } catch (e) { notify(e.message, 'error'); }
    }

export async function openJob(id) {
      const j = (S.jobs||[]).find(x => x.id === id);
      if (!j) return;
      const users = S.users || [];
      const recruiters = users.filter(u => u.role === 'recruiter' && u.active);
      let jobCands = [];
      try { jobCands = await Api.candidates.list({ job_id: id }); } catch {}
      const tth = calcTTH(j);
      openModal(`
    <div class="modal-header">
      <div><div class="modal-title">${j.title}</div><div style="color:var(--accent2);font-size:12px;font-weight:500;margin-top:1px">${j.company||'Spritle Software'}</div></div>
      <div style="display:flex;gap:8px;align-items:center">${jobStatusBadge(j.status)}<button class="close-btn" onclick="closeModal()">✕</button></div>
    </div>
    <div class="modal-body">
      <div class="detail-grid">
        <div class="detail-item"><div class="detail-label">Company</div><div class="detail-value">${j.company||'Spritle Software'}</div></div>
        <div class="detail-item"><div class="detail-label">Hiring Manager</div><div class="detail-value">${j.hiringManager||'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Position Type</div><div class="detail-value">${j.positionType||'New'}${(j.openings||1)>1?' ('+j.openings+' openings)':''}</div></div>
        ${j.positionType==='Replacement'&&j.replacingEmployee?`<div class="detail-item"><div class="detail-label">Replacing</div><div class="detail-value" style="color:var(--amber)">${j.replacingEmployee}</div></div>`:''}
        <div class="detail-item"><div class="detail-label">Open Date</div><div class="detail-value">${formatDate(j.openDate)}</div></div>
        <div class="detail-item"><div class="detail-label">Close Date</div><div class="detail-value">${j.closeDate?formatDate(j.closeDate):'Active'}</div></div>
        <div class="detail-item"><div class="detail-label">CTC Budget</div><div class="detail-value">${j.ctcBudget?j.ctcBudget+' LPA':'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Experience</div><div class="detail-value">${j.experience?j.experience+'+ yrs':'—'}</div></div>
        ${tth?`<div class="detail-item"><div class="detail-label">Time to Hire</div><div class="detail-value" style="color:var(--green)">${tth} days</div></div>`:''}
      </div>
      ${j.naukriUrl?`<div style="background:var(--orange-bg);border:1px solid rgba(255,107,53,0.2);border-radius:var(--r-sm);padding:10px 14px;display:flex;align-items:center;gap:10px"><span style="font-size:12px;color:var(--orange);font-weight:600">Naukri:</span><a href="${j.naukriUrl}" target="_blank" style="font-size:12px;color:var(--orange);text-decoration:none;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${j.naukriUrl}</a></div>`:''}
      ${j.description?`<div><div class="detail-label" style="margin-bottom:5px">Description</div><div style="font-size:13px;color:var(--text2);line-height:1.6">${j.description}</div></div>`:''}
      <div><div class="detail-label" style="margin-bottom:8px">Required Skills</div><div class="skills-wrap">${(j.skills||[]).map(s=>`<span class="skill-tag">${s}</span>`).join('')||'None specified'}</div></div>
      ${currentUser.role==='admin'?`<div><div class="detail-label" style="margin-bottom:6px">Assigned Recruiters</div><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px">${recruiters.map(r=>`<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" value="${r.id}" ${(j.recruiterIds||[]).includes(r.id)?'checked':''} onchange="toggleRecruiter('${j.id}','${r.id}',this.checked)" style="accent-color:var(--accent)"> ${r.name}</label>`).join('')}</div></div>`:''}
      <div><div class="detail-label" style="margin-bottom:8px">Status History</div>${(j.statusHistory||[]).slice().reverse().map(h=>`<div class="history-item"><div class="history-dot"></div><div><div style="font-size:13px;font-weight:500">${h.status}</div><div style="font-size:11px;color:var(--text3)">${formatDate(h.date)} · by ${h.by}</div></div></div>`).join('')||'<span class="muted text-sm">No history</span>'}</div>
      <div><div class="detail-label" style="margin-bottom:8px">Candidates (${jobCands.length})</div>${jobCands.map(c=>`<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);cursor:pointer" onclick="closeModal();openCandidate('${c.id}')"><div class="avatar" style="font-size:11px">${c.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div><div style="flex:1"><div style="font-weight:500;font-size:13px">${c.name}</div><div style="font-size:11px;color:var(--text3)">${c.designation||c.role} · ${c.experience}yr</div></div>${statusBadge(c.status)}</div>`).join('')||'<div style="color:var(--text3);font-size:13px">No candidates linked.</div>'}</div>
    </div>
    <div class="modal-footer">
      ${currentUser.role==='admin'?`<button class="btn btn-ghost" onclick="closeModal();openAddJob('${j.id}')">✏ Edit Job</button>`:''}
      ${currentUser.role==='admin'&&j.status==='Open'?`<button class="btn btn-danger" onclick="closeModal();changeJobStatus('${j.id}','Closed')">Close Job</button>`:''}
      ${currentUser.role==='admin'&&j.status==='Closed'?`<button class="btn btn-success" onclick="closeModal();changeJobStatus('${j.id}','Reopened')">Reopen Job</button>`:''}
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
    </div>`, true);
    }

export async function toggleRecruiter(jobId, recruiterId, checked) {
      const j = (S.jobs||[]).find(x => x.id === jobId);
      if (!j) return;
      const ids = [...(j.recruiterIds||[])];
      if (checked) { if (!ids.includes(recruiterId)) ids.push(recruiterId); }
      else { const i = ids.indexOf(recruiterId); if (i >= 0) ids.splice(i, 1); }
      try {
        await Api.jobs.recruiters(jobId, ids);
        j.recruiterIds = ids;
        notify('Recruiters updated');
      } catch (e) { notify(e.message, 'error'); }
    }

export async function openAddJob(editId) {
      const users = S.users || await Api.users.list().catch(()=>[]);
      S.users = users;
      const recruiters = users.filter(u => u.role === 'recruiter' && u.active);
      const naukriJobs = [];
      const ej = editId ? (S.jobs||[]).find(j => j.id === editId) : null;
      const isEdit = !!ej;
      const v = (field, def='') => ej ? (ej[field] !== undefined && ej[field] !== null ? ej[field] : def) : def;
      openModal(`
    <div class="modal-header">
      <div><div class="modal-title">${isEdit?'Edit Job Requisition':'New Job Requisition'}</div><div style="font-size:12px;color:var(--text3);margin-top:2px">${isEdit?ej.title:'Fill in the requisition details'}</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Basic Info</div><div class="section-sep-line"></div></div>
      <div class="input-row">
        <div class="form-group"><div class="label">Job Title *</div><input class="input" id="jb-title" placeholder="e.g. Senior React Developer" value="${v('title')}"></div>
        <div class="form-group"><div class="label">Company / Client *</div><input class="input" id="jb-company" placeholder="Spritle Software" value="${v('company','Spritle Software')}"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Department *</div><select class="select" id="jb-dept">${['Tech','HR','Sales','Finance','Operations','Marketing'].map(d=>`<option ${v('department')===d?'selected':''}>${d}</option>`).join('')}</select></div>
        <div class="form-group"><div class="label">Hiring Manager</div><input class="input" id="jb-hm" placeholder="e.g. Rajan Kumar" value="${v('hiringManager')}"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Position Type</div><select class="select" id="jb-type" onchange="toggleReplacementField(this.value)"><option ${v('positionType','New')==='New'?'selected':''}>New</option><option ${v('positionType')==='Replacement'?'selected':''}>Replacement</option></select></div>
        <div class="form-group"><div class="label">No. of Openings</div><input class="input" id="jb-openings" type="number" placeholder="1" min="1" value="${v('openings',1)}"></div>
      </div>
      <div id="replacement-field" style="${v('positionType')==='Replacement'?'':'display:none'}">
        <div class="form-group" style="background:var(--amber-bg);border:1px solid rgba(245,158,11,0.2);border-radius:var(--r-sm);padding:12px">
          <div class="label">Replacing Employee Name *</div>
          <input class="input" id="jb-replace-emp" placeholder="Name of employee being replaced" value="${v('replacingEmployee')}">
        </div>
      </div>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Requirements</div><div class="section-sep-line"></div></div>
      <div class="input-row">
        <div class="form-group"><div class="label">Min. Experience (yrs)</div><input class="input" id="jb-exp" type="number" placeholder="3" min="0" value="${v('experience','')}"></div>
        <div class="form-group"><div class="label">CTC Budget (LPA)</div><input class="input" id="jb-ctc" type="number" placeholder="25" min="0" value="${v('ctcBudget','')}"></div>
      </div>
      <div class="form-group"><div class="label">Required Skills (comma separated)</div><input class="input" id="jb-skills" placeholder="React, TypeScript, Node.js" value="${(v('skills',[])||[]).join(', ')}"></div>
      <div class="form-group"><div class="label">Job Description</div><textarea class="textarea" id="jb-desc" rows="3">${v('description')}</textarea></div>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Naukri (Optional)</div><div class="section-sep-line"></div></div>
      <div class="form-group"><div class="label">Naukri Job URL</div><input class="input" id="jb-naukri-url" placeholder="https://www.naukri.com/job-listings-..." value="${v('naukriUrl','')}"></div>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Assignment</div><div class="section-sep-line"></div></div>
      <div class="form-group"><div class="label">Assign Recruiters</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;padding:12px;background:var(--bg3);border-radius:var(--r-sm);border:1px solid var(--border)">
          ${recruiters.map(r=>`<label style="display:flex;align-items:center;gap:6px;font-size:13px;cursor:pointer;padding:4px 8px;border-radius:4px;background:var(--bg4)"><input type="checkbox" value="${r.id}" id="jb-rec-${r.id}" ${isEdit&&(ej.recruiterIds||[]).includes(r.id)?'checked':''} style="accent-color:var(--accent)"> ${r.name}</label>`).join('')}
          ${recruiters.length===0?'<span style="color:var(--text3);font-size:12px">No recruiters yet. Create recruiter accounts first.</span>':''}
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveAddJob('${editId||''}')">${isEdit?'Save Changes':'Create Requisition'}</button>
    </div>`, true);
    }

export function toggleReplacementField(val) {
      const el = document.getElementById('replacement-field');
      if (el) el.style.display = val === 'Replacement' ? 'block' : 'none';
    }

export async function saveAddJob(editId) {
      const title = document.getElementById('jb-title').value.trim();
      const company = document.getElementById('jb-company').value.trim();
      const dept = document.getElementById('jb-dept').value;
      const posType = document.getElementById('jb-type').value;
      if (!title) { notify('Job title required', 'error'); return; }
      if (!company) { notify('Company name required', 'error'); return; }
      if (posType==='Replacement' && !document.getElementById('jb-replace-emp').value.trim()) { notify('Replacing employee name required', 'error'); return; }
      const recruiters = (S.users||[]).filter(u => u.role==='recruiter' && u.active);
      const selectedRecs = recruiters.filter(r => document.getElementById('jb-rec-'+r.id)?.checked).map(r => r.id);
      const payload = {
        title, company, department: dept,
        hiringManager: document.getElementById('jb-hm').value.trim(),
        positionType: posType,
        replacingEmployee: posType==='Replacement' ? document.getElementById('jb-replace-emp').value.trim() : '',
        openings: parseInt(document.getElementById('jb-openings').value)||1,
        experience: parseFloat(document.getElementById('jb-exp').value)||0,
        ctcBudget: document.getElementById('jb-ctc').value.trim(),
        skills: document.getElementById('jb-skills').value.split(',').map(s=>s.trim()).filter(Boolean),
        description: document.getElementById('jb-desc').value.trim(),
        naukriUrl: document.getElementById('jb-naukri-url').value.trim(),
        recruiterIds: selectedRecs
      };
      try {
        if (editId) { await Api.jobs.update(editId, payload); notify(`"${title}" updated`); }
        else { await Api.jobs.create(payload); notify(`Job "${title}" created`); }
        S.clear('jobs'); closeModal(); await renderJobs();
      } catch (e) { notify(e.message, 'error'); }
    }
