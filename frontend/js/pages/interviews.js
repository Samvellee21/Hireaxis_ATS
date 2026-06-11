import { Api }                              from '../api.js';
import { S, currentUser }                    from '../state.js';
import { loading, pageContent, notify, statusBadge, formatDate, today } from '../helpers.js';
import { openModal, closeModal }             from '../modal.js';

export let ivFilters = { search: '', status: '' };

export async function renderInterviews() {
      document.getElementById('topbar-actions').innerHTML = '<button class="btn btn-primary btn-sm" onclick="openAddInterview()">+ Add Interview Round</button>';
      loading();
      try {
        S.interviews = await Api.interviews.list();
        S.candidates = S.candidates || await Api.candidates.list();
        ivFilters = { search: '', status: '' };
        refreshInterviewList();
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }

export function refreshInterviewList() {
      const all = S.interviews || [];
      const candidates = S.candidates || [];
      const s = ivFilters.search.toLowerCase();
      const list = all.filter(iv => {
        const c = candidates.find(x=>x.id===iv.candidateId)||{name:'',role:''};
        const ms = !s || c.name.toLowerCase().includes(s) || (iv.roundName||'').toLowerCase().includes(s) || (iv.interviewer||'').toLowerCase().includes(s);
        const mst = !ivFilters.status || iv.status === ivFilters.status;
        return ms && mst;
      }).sort((a,b) => new Date(b.date)-new Date(a.date));
      pageContent(`
    <div class="flex items-center gap-3" style="margin-bottom:16px;flex-wrap:wrap">
      <div class="search-wrap"><svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        <input class="input" placeholder="Search candidate, round, interviewer…" value="${ivFilters.search}" oninput="ivFilters.search=this.value;refreshInterviewList()" style="padding-left:36px">
      </div>
      <select class="select" style="width:150px" onchange="ivFilters.status=this.value;refreshInterviewList()">
        <option value="">All Statuses</option>
        ${['Scheduled','Completed','Cancelled','No Show'].map(s=>`<option value="${s}" ${ivFilters.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
      <span class="muted text-sm">${list.length} rounds</span>
    </div>
    <div class="card"><div class="table-wrap">
      ${list.length===0?'<div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><h3>No interview rounds</h3><p>Add rounds for candidates.</p></div>':`
      <table><thead><tr><th>Candidate</th><th>Round</th><th>Interviewer</th><th>Date</th><th>Rating</th><th>Status</th><th>Feedback</th><th></th></tr></thead><tbody>
      ${list.map(iv => {
        const c = candidates.find(x=>x.id===iv.candidateId)||{name:'Unknown',role:''};
        return `<tr>
          <td onclick="openCandidate('${c.id}')" style="cursor:pointer"><div style="font-weight:500">${c.name}</div><div style="font-size:11px;color:var(--text3)">${c.role||''}</div></td>
          <td><span class="badge badge-purple">${iv.roundName}</span></td>
          <td>${iv.interviewer||'—'}</td>
          <td>${formatDate(iv.date)}</td>
          <td>${iv.rating?`<span style="color:var(--amber)">&#9733; ${iv.rating}/5</span>`:'—'}</td>
          <td><span class="badge ${iv.status==='Completed'?'badge-green':iv.status==='Cancelled'?'badge-red':'badge-amber'}">${iv.status}</span></td>
          <td style="max-width:200px"><span style="font-size:12px;color:var(--text2);overflow:hidden;text-overflow:ellipsis;display:block;white-space:nowrap">${iv.feedback||'—'}</span></td>
          <td><button class="btn btn-ghost btn-sm btn-icon" onclick="deleteInterview('${iv.id}')"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg></button></td>
        </tr>`;
      }).join('')}
      </tbody></table>`}
    </div></div>`);
    }

export async function openAddInterview(prefillCandId) {
      const candidates = S.candidates || await Api.candidates.list().catch(()=>[]);
      S.candidates = candidates;
      openModal(`
    <div class="modal-header"><div class="modal-title">Add Interview Round</div><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div class="form-group"><div class="label">Candidate *</div>
        <select class="select" id="iv-cand"><option value="">— Select Candidate —</option>
          ${candidates.map(c=>`<option value="${c.id}" ${prefillCandId===c.id?'selected':''}>${c.name} — ${c.role||''}</option>`).join('')}
        </select>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Round Name *</div>
          <select class="select" id="iv-round"><option>HR Screening</option><option>Technical Round 1</option><option>Technical Round 2</option><option>System Design</option><option>Managerial Round</option><option>Culture Fit</option><option>Final Round</option><option>Client Interview</option></select>
        </div>
        <div class="form-group"><div class="label">Interviewer *</div><input class="input" id="iv-interviewer" placeholder="e.g. Rajan Kumar"></div>
      </div>
      <div class="input-row">
        <div class="form-group"><div class="label">Date *</div><input class="input" id="iv-date" type="date" value="${today()}"></div>
        <div class="form-group"><div class="label">Status</div><select class="select" id="iv-status"><option>Scheduled</option><option>Completed</option><option>Cancelled</option><option>No Show</option></select></div>
      </div>
      <div class="form-group"><div class="label">Feedback / Notes</div><textarea class="textarea" id="iv-feedback" rows="3" placeholder="Detailed interviewer feedback…"></textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveAddInterview()">Save Round</button>
    </div>`);
    }

export async function saveAddInterview() {
      const candId = document.getElementById('iv-cand').value;
      const round = document.getElementById('iv-round').value;
      const interviewer = document.getElementById('iv-interviewer').value.trim();
      const date = document.getElementById('iv-date').value;
      if (!candId || !round || !interviewer || !date) { notify('All fields required', 'error'); return; }
      try {
        await Api.interviews.schedule({ candidateId: candId, roundName: round, interviewer, date, status: document.getElementById('iv-status').value, notes: document.getElementById('iv-feedback').value.trim() });
        notify('Interview round saved');
        S.clear('interviews'); closeModal();
        if (document.getElementById('nav-interviews')?.classList.contains('active')) { S.interviews = await Api.interviews.list(); refreshInterviewList(); }
      } catch (e) { notify(e.message, 'error'); }
    }

export async function deleteInterview(id) {
      if (!confirm('Delete this interview round?')) return;
      try {
        await Api.interviews.delete(id);
        notify('Deleted', 'error');
        S.interviews = await Api.interviews.list(); refreshInterviewList();
      } catch (e) { notify(e.message, 'error'); }
    }
