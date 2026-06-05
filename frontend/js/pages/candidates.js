import { Api }                              from '../api.js';
import { S, currentUser }                    from '../state.js';
import { loading, pageContent, notify, statusBadge, scoreBadge, ctcDisplay, formatDate, today } from '../helpers.js';
import { openModal, closeModal }             from '../modal.js';
import { parseProgressLoading, errBox, warnBox, handleModalResume, extractIntoModal, runModalExtract } from '../resume-parser.js';

export let cf = { search: '', dept: '', status: '', jobId: '' };

export async function renderCandidates() {
      document.getElementById('topbar-actions').innerHTML = '<button class="btn btn-primary btn-sm" onclick="openAddCandidate()">+ Add Candidate</button>';
      loading();
      try {
        S.candidates = await Api.candidates.list();
        S.jobs = S.jobs || await Api.jobs.list();
        cf = { search: '', dept: '', status: '', jobId: '' };
        refreshCandidateTable();
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }

export function refreshCandidateTable() {
      const all = S.candidates || [];
      const jobs = S.jobs || [];
      const s = cf.search.toLowerCase();
      const list = all.filter(c => {
        const ms = !s || c.name.toLowerCase().includes(s) || (c.email||'').toLowerCase().includes(s) || (c.role||'').toLowerCase().includes(s) || (c.skills||[]).join(' ').toLowerCase().includes(s);
        const md = !cf.dept || c.department === cf.dept;
        const mst = !cf.status || c.status === cf.status;
        const mj = !cf.jobId || c.jobId === cf.jobId;
        return ms && md && mst && mj;
      });
      pageContent(`
    <div class="flex items-center gap-3" style="margin-bottom:16px;flex-wrap:wrap">
      <div class="search-wrap"><svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input class="input" placeholder="Search name, email, skills…" value="${cf.search}" oninput="cf.search=this.value;refreshCandidateTable()" style="padding-left:36px">
      </div>
      <select class="select" style="width:150px" onchange="cf.dept=this.value;refreshCandidateTable()">
        <option value="">All Departments</option>
        ${['Tech','HR','Sales','Finance','Operations','Marketing'].map(d=>`<option value="${d}" ${cf.dept===d?'selected':''}>${d}</option>`).join('')}
      </select>
      <select class="select" style="width:140px" onchange="cf.status=this.value;refreshCandidateTable()">
        <option value="">All Statuses</option>
        ${['New','Screening','Interview','Offer','Rejected','Hired'].map(s=>`<option value="${s}" ${cf.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
      <select class="select" style="width:160px" onchange="cf.jobId=this.value;refreshCandidateTable()">
        <option value="">All Jobs</option>
        ${jobs.map(j=>`<option value="${j.id}" ${cf.jobId===j.id?'selected':''}>${j.title}</option>`).join('')}
      </select>
      <span class="muted text-sm">${list.length} of ${all.length}</span>
    </div>
    <div class="card">
      <div class="table-wrap">
        ${list.length===0?'<div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><h3>No candidates</h3><p>Adjust filters or add a candidate.</p></div>':`
        <table><thead><tr><th>Candidate</th><th>Role / Job</th><th>Dept</th><th>Exp</th><th>CTC</th><th>Notice</th><th>Status</th><th>Score</th><th></th></tr></thead><tbody>
        ${list.map(c => {
          const j = jobs.find(jb => jb.id === c.jobId);
          return `<tr onclick="openCandidate('${c.id}')" style="cursor:pointer">
            <td><div style="font-weight:500">${c.name}</div><div style="font-size:11px;color:var(--text3)">${c.email||''}</div></td>
            <td><div style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.role||''}</div>${j?`<div style="font-size:10px;color:var(--accent2)">${j.title}</div>`:''}</td>
            <td><span class="badge badge-gray">${c.department||'—'}</span></td>
            <td>${c.experience||0}yr</td>
            <td><span style="font-size:12px">${c.ctcCurrent?c.ctcCurrent+'→'+(c.ctcExpected||'?')+' '+(c.ctcUnit||'LPA'):'—'}</span></td>
            <td><span style="font-size:11px;color:var(--text2)">${c.noticePeriod?c.noticePeriod+' days':'—'}</span></td>
            <td>${statusBadge(c.status)}</td>
            <td>${scoreBadge(c.score)}</td>
            <td onclick="event.stopPropagation()"><button class="btn btn-ghost btn-sm btn-icon" onclick="event.stopPropagation();deleteCandidate('${c.id}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
            </button></td>
          </tr>`;
        }).join('')}
        </tbody></table>`}
      </div>
    </div>`);
    }

export async function deleteCandidate(id) {
      if (!confirm('Delete this candidate?')) return;
      try {
        await Api.candidates.delete(id);
        notify('Candidate deleted', 'error');
        S.clear('candidates'); await renderCandidates();
      } catch (e) { notify(e.message, 'error'); }
    }

export async function openCandidate(id) {
      loading();
      try {
        const [c, interviews] = await Promise.all([Api.candidates.get(id), Api.interviews.list(id)]);
        const jobs = S.jobs || await Api.jobs.list();
        S.jobs = jobs;
        const stages = ['New','Screening','Interview','Offer','Rejected','Hired'];
        const stageIdx = stages.indexOf(c.status);
        const jobName = (jobs.find(j=>j.id===c.jobId)||{}).title||'—';
        openModal(`
    <div class="modal-header">
      <div><div class="modal-title">${c.name}</div><div style="color:var(--text3);font-size:12px;margin-top:2px">${c.role||''} · ${c.department||''} · Job: ${jobName}</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div class="status-steps">
        ${stages.map((s,i)=>`<div class="status-step ${i<stageIdx?'done':i===stageIdx?'current':''}" onclick="updateCandStatus('${c.id}','${s}')">${s}</div>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <div id="cand-status-badge">${statusBadge(c.status)}</div>
        ${scoreBadge(c.score)}
        <select class="select" style="width:auto;margin-left:auto" onchange="updateCandStatus('${c.id}',this.value)">
          ${stages.map(s=>`<option value="${s}" ${c.status===s?'selected':''}>${s}</option>`).join('')}
        </select>
      </div>
      ${c.status==='Offer'||c.status==='Hired'?`
      <div style="background:var(--green-bg);border:1px solid rgba(34,211,160,0.2);border-radius:var(--r-sm);padding:10px 14px">
        <div class="label" style="margin-bottom:6px">Date of Hire (for TTH calculation)</div>
        <div style="display:flex;gap:8px"><input class="input" type="date" id="cand-hiredate" value="${c.hireDate||''}" style="flex:1">
        <button class="btn btn-success btn-sm" onclick="saveHireDate('${c.id}')">Save</button></div>
      </div>`:''}
      <div class="detail-grid">
        <div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">${c.email||'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Phone</div><div class="detail-value">${c.phone||'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Experience</div><div class="detail-value">${c.experience||0} year${c.experience!==1?'s':''}</div></div>
        <div class="detail-item"><div class="detail-label">Designation</div><div class="detail-value">${c.designation||'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Current CTC</div><div class="detail-value" style="color:var(--green)">${c.ctcCurrent?c.ctcCurrent+' '+(c.ctcUnit||'LPA'):'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Expected CTC</div><div class="detail-value" style="color:var(--accent2)">${c.ctcExpected?c.ctcExpected+' '+(c.ctcUnit||'LPA'):'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Notice Period</div><div class="detail-value">${c.noticePeriod?c.noticePeriod+' days':'—'}</div></div>
        <div class="detail-item"><div class="detail-label">Source</div><div class="detail-value">${c.source||'—'}</div></div>
      </div>
      <div><div class="detail-label" style="margin-bottom:6px">Linked Job</div>
        <select class="select" onchange="linkCandidateJob('${c.id}',this.value)">
          <option value="">— No job linked —</option>
          ${jobs.map(j=>`<option value="${j.id}" ${c.jobId===j.id?'selected':''}>${j.title}</option>`).join('')}
        </select>
      </div>
      <div><div class="detail-label" style="margin-bottom:8px">Skills</div>
        <div class="skills-wrap">${(c.skills||[]).map(s=>`<span class="skill-tag">${s}</span>`).join('')||'<span class="muted text-sm">None listed</span>'}</div>
      </div>
      <div><div class="detail-label" style="margin-bottom:5px">Notes</div>
        <textarea class="textarea" id="cand-notes-${c.id}" rows="2">${c.notes||''}</textarea>
        <button class="btn btn-ghost btn-sm" style="margin-top:6px" onclick="saveNotes('${c.id}')">Save Notes</button>
      </div>
      ${c.resumeUrl?`<div><div class="detail-label" style="margin-bottom:5px">Resume</div><a href="${API_URL}${c.resumeUrl}" target="_blank" class="btn btn-ghost btn-sm">&#128196; View Resume</a></div>`:''}
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div class="detail-label">Interview Rounds (${interviews.length})</div>
          <button class="btn btn-primary btn-sm" onclick="closeModal();openAddInterview('${c.id}')">+ Add Round</button>
        </div>
        ${interviews.length===0?'<div style="color:var(--text3);font-size:13px;padding:10px 0">No interview rounds yet.</div>':`
        <div class="interview-timeline">
          ${interviews.sort((a,b)=>new Date(a.date)-new Date(b.date)).map((iv,i)=>`
            <div class="interview-round">
              <div class="interview-round-line">
                <div class="interview-round-dot ${iv.status==='Completed'?'done':iv.status==='Cancelled'?'rejected':''}"></div>
                ${i<interviews.length-1?'<div class="interview-round-connector"></div>':''}
              </div>
              <div class="interview-round-body">
                <div style="display:flex;align-items:flex-start;justify-content:space-between">
                  <div><div style="font-weight:600;font-size:13px">${iv.roundName}</div><div style="font-size:12px;color:var(--text3)">${iv.interviewer} · ${formatDate(iv.date)}</div></div>
                  <div style="display:flex;gap:6px;align-items:center">
                    ${iv.rating?`<span style="font-size:12px;color:var(--amber)">&#9733; ${iv.rating}/5</span>`:''}
                    <span class="badge ${iv.status==='Completed'?'badge-green':iv.status==='Cancelled'?'badge-red':'badge-amber'}">${iv.status}</span>
                  </div>
                </div>
                ${iv.feedback?`<div style="font-size:12px;color:var(--text2);margin-top:8px;line-height:1.5">${iv.feedback}</div>`:''}
              </div>
            </div>`).join('')}
        </div>`}
      </div>
    </div>`, true);
      } catch (e) { closeModal(); notify(e.message, 'error'); }
    }

export async function updateCandStatus(id, status) {
      try {
        await Api.candidates.stage(id, status);
        const b = document.getElementById('cand-status-badge');
        if (b) b.innerHTML = statusBadge(status);
        notify(`Moved to ${status}`);
        S.clear('candidates');
      } catch (e) { notify(e.message, 'error'); }
    }

export async function saveNotes(id) {
      const notes = document.getElementById('cand-notes-'+id)?.value || '';
      try { await Api.candidates.notes(id, notes); notify('Notes saved'); }
      catch (e) { notify(e.message, 'error'); }
    }

export async function saveHireDate(id) {
      const hd = document.getElementById('cand-hiredate')?.value;
      if (!hd) { notify('Select a date', 'error'); return; }
      try { await Api.candidates.hireDate(id, hd); notify('Hire date saved'); S.clear('candidates'); }
      catch (e) { notify(e.message, 'error'); }
    }

export async function linkCandidateJob(candId, jobId) {
      try { await Api.candidates.linkJob(candId, jobId); notify('Job linked'); S.clear('candidates'); }
      catch (e) { notify(e.message, 'error'); }
    }

export async function openAddCandidate(prefill) {
      const p = prefill || {};
      const jobs = S.jobs || await Api.jobs.list().catch(()=>[]);
      S.jobs = jobs;
      openModal(`
    <div class="modal-header">
      <div><div class="modal-title">Add Candidate</div><div style="font-size:12px;color:var(--text3);margin-top:2px">Upload resume to auto-fill</div></div>
      <button class="close-btn" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div style="background:var(--accent-glow);border:1px solid rgba(124,106,255,0.2);border-radius:var(--r-sm);padding:12px;display:flex;align-items:center;gap:12px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent2)" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        <div style="flex:1"><div style="font-size:13px;font-weight:500;color:var(--accent2)">Auto-fill from Resume</div></div>
        <input type="file" id="modal-resume-file" accept=".pdf,.doc,.docx,.txt" class="hidden" onchange="handleModalResume(this)">
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('modal-resume-file').click()">Upload</button>
        <button class="btn btn-ghost btn-sm" onclick="document.getElementById('modal-paste-area').classList.toggle('hidden')">Paste Text</button>
      </div>
      <textarea class="textarea hidden" id="modal-paste-area" placeholder="Paste resume text…" rows="4" style="margin-top:-8px"></textarea>
      <div id="modal-parse-status"></div>
      <button class="btn btn-primary btn-sm" id="modal-extract-btn" style="display:none" onclick="extractIntoModal()">Extract &amp; Fill Fields</button>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Personal Info</div><div class="section-sep-line"></div></div>
      <div class="input-row">
        <div class="form-group"><div class="label">Full Name * <span class="label-auto" id="lbl-name" style="display:none">Auto</span></div><input class="input" id="ac-name" placeholder="Jane Doe" value="${p.name||''}"></div>
        <div class="form-group"><div class="label">Email</div><input class="input" id="ac-email" type="email" placeholder="jane@email.com" value="${p.email||''}"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Phone</div><input class="input" id="ac-phone" placeholder="+91 9999999999" value="${p.phone||''}"></div>
        <div class="form-group"><div class="label">Source</div><select class="select" id="ac-source">${['LinkedIn','Naukri','Referral','Job Board','Walk-in','Other'].map(s=>`<option ${p.source===s?'selected':''}>${s}</option>`).join('')}</select></div>
      </div>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">Professional</div><div class="section-sep-line"></div></div>
      <div class="input-row">
        <div class="form-group"><div class="label">Role Applied * <span class="label-auto" id="lbl-role" style="display:none">Auto</span></div><input class="input" id="ac-role" placeholder="e.g. Senior Developer" value="${p.role||''}"></div>
        <div class="form-group"><div class="label">Department *</div><select class="select" id="ac-dept">${['Tech','HR','Sales','Finance','Operations','Marketing'].map(d=>`<option ${p.department===d?'selected':''}>${d}</option>`).join('')}</select></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Designation <span class="label-auto" id="lbl-desig" style="display:none">Auto</span></div><input class="input" id="ac-designation" placeholder="e.g. Frontend Lead" value="${p.designation||''}"></div>
        <div class="form-group"><div class="label">Experience (yrs) <span class="label-auto" id="lbl-exp" style="display:none">Auto</span></div><input class="input" id="ac-exp" type="number" min="0" max="50" placeholder="3" value="${p.experience||''}"></div>
      </div>
      <div class="form-group"><div class="label">Skills (comma separated) <span class="label-auto" id="lbl-skills" style="display:none">Auto</span></div><input class="input" id="ac-skills" placeholder="React, Node.js, AWS" value="${(p.skills||[]).join(', ')}"></div>
      <div class="section-sep"><div class="section-sep-line"></div><div class="section-sep-text">CTC &amp; Link</div><div class="section-sep-line"></div></div>
      <div class="input-row">
        <div class="form-group"><div class="label">Current CTC</div>
          <div style="display:flex;gap:6px"><input class="input" id="ac-ctc-current" type="number" min="0" placeholder="12" style="flex:1" value="${p.ctcCurrent||''}">
          <select class="select" id="ac-ctc-unit" style="width:90px"><option value="LPA">LPA</option><option value="LPM">LPM</option><option value="USD">USD</option></select></div>
        </div>
        <div class="form-group"><div class="label">Expected CTC</div><input class="input" id="ac-ctc-expected" type="number" min="0" placeholder="18" value="${p.ctcExpected||''}"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Notice Period</div>
          <select class="select" id="ac-notice"><option value="">Select</option>${['0','15','30','45','60','90'].map(n=>`<option value="${n}" ${p.noticePeriod===n?'selected':''}>${n==='0'?'Immediate':n+' days'}</option>`).join('')}</select>
        </div>
        <div class="form-group"><div class="label">Link to Job</div>
          <select class="select" id="ac-job"><option value="">— No job —</option>${jobs.map(j=>`<option value="${j.id}" ${p.jobId===j.id?'selected':''}>${j.title}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-group"><div class="label">Notes</div><textarea class="textarea" id="ac-notes" rows="2">${p.notes||''}</textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveAddCandidate()">Add Candidate</button>
    </div>`, true);
      setTimeout(() => {
        const pa = document.getElementById('modal-paste-area');
        if (pa) pa.addEventListener('input', () => {
          const btn = document.getElementById('modal-extract-btn');
          if (btn) btn.style.display = pa.value.trim().length > 20 ? 'flex' : 'none';
        });
      }, 100);
    }

export async function saveAddCandidate() {
      const name = document.getElementById('ac-name').value.trim();
      const role = document.getElementById('ac-role').value.trim();
      if (!name || !role) { notify('Name and role required', 'error'); return; }
      const payload = {
        name,
        email: document.getElementById('ac-email').value.trim(),
        phone: document.getElementById('ac-phone').value.trim(),
        source: document.getElementById('ac-source').value,
        role, department: document.getElementById('ac-dept').value,
        designation: document.getElementById('ac-designation').value.trim(),
        experience: parseFloat(document.getElementById('ac-exp').value)||0,
        skills: document.getElementById('ac-skills').value.split(',').map(s=>s.trim()).filter(Boolean),
        ctcCurrent: document.getElementById('ac-ctc-current').value.trim(),
        ctcExpected: document.getElementById('ac-ctc-expected').value.trim(),
        ctcUnit: document.getElementById('ac-ctc-unit').value,
        noticePeriod: document.getElementById('ac-notice').value,
        jobId: document.getElementById('ac-job').value||null,
        notes: document.getElementById('ac-notes').value.trim(),
        score: 70
      };
      try {
        await Api.candidates.create(payload);
        notify(`${name} added`);
        S.clear('candidates'); closeModal(); await renderCandidates();
      } catch (e) { notify(e.message, 'error'); }
    }
