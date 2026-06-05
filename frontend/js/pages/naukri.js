import { Api }                              from '../api.js';
import { S, currentUser }                    from '../state.js';
import { loading, pageContent, notify, formatDate } from '../helpers.js';
import { openModal, closeModal }             from '../modal.js';

export async function renderNaukri() {
      loading();
      try {
        const [naukriJobs, jobs] = await Promise.all([Api.naukri.jobs(), (S.jobs || Api.jobs.list())]);
        S.jobs = jobs;
        document.getElementById('topbar-actions').innerHTML = '<button class="btn btn-orange btn-sm" onclick="openAddNaukriJob()">+ Add Naukri Job</button>';
        const nkConfig = JSON.parse(localStorage.getItem('nk_config')||'{}');
        pageContent(`
    <div style="display:grid;grid-template-columns:320px 1fr;gap:16px">
      <div class="flex flex-col gap-4">
        <div style="background:linear-gradient(135deg,rgba(255,107,53,0.12),rgba(255,107,53,0.04));border:1px solid rgba(255,107,53,0.22);border-radius:var(--r);padding:20px">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
            <div style="width:40px;height:40px;background:var(--orange);border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:18px;font-weight:800;color:white;flex-shrink:0">N</div>
            <div><div style="font-family:'Syne',sans-serif;font-size:16px;font-weight:700">Naukri.com</div><div style="font-size:11px;color:var(--text3)">Job board integration</div></div>
          </div>
          <div style="background:var(--amber-bg);border:1px solid rgba(245,158,11,0.2);border-radius:var(--r-sm);padding:10px;font-size:11px;color:var(--amber);line-height:1.6;margin-bottom:14px">
            ⚠ Naukri does not provide a public API. Import applicants via <strong>CSV export</strong> from your Naukri recruiter dashboard.
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="fw-600">Import Applicants from Naukri</span></div>
          <div class="card-body flex flex-col gap-3">
            <div style="font-size:12px;color:var(--text3);line-height:1.6">
              ${['Login to naukri.com/recruiter','Open Job Posting → Applicants','Click "Download Applicant Data" (CSV)','Upload the CSV file here','Candidates auto-import to ATS'].map((s,i)=>`<div style="display:flex;gap:8px;margin-bottom:6px"><span style="background:var(--orange-bg);color:var(--orange);border-radius:50%;width:18px;height:18px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0">${i+1}</span><span>${s}</span></div>`).join('')}
            </div>
            <div class="form-group"><div class="label">Link to Job Requisition</div>
              <select class="select" id="nk-import-job"><option value="">— Select requisition —</option>${jobs.map(j=>`<option value="${j.id}">${j.title}</option>`).join('')}</select>
            </div>
            <div class="upload-zone" style="padding:16px" onclick="document.getElementById('naukri-csv').click()">
              <div style="font-weight:500;font-size:13px;margin-bottom:3px;color:var(--orange)">Upload Naukri CSV Export</div>
              <div style="font-size:11px;color:var(--text3)">Click to browse</div>
            </div>
            <input type="file" id="naukri-csv" accept=".csv" class="hidden" onchange="handleNaukriCSV(this)">
            <div id="naukri-import-status"></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="fw-600">Naukri Job Posts (${naukriJobs.length})</span><button class="btn btn-orange btn-sm" onclick="openAddNaukriJob()">+ Add</button></div>
        ${naukriJobs.length===0?'<div class="empty-state" style="padding:40px"><h3>No Naukri job posts</h3><p>Add your Naukri job posts to link them to requisitions.</p></div>':`
        <div style="padding:14px;display:flex;flex-direction:column;gap:10px">
          ${naukriJobs.map(nj=>{
            const linkedJob = jobs.find(j=>j.id===nj.linked_requisition_id);
            return `<div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
                <div style="flex:1"><div style="font-weight:500;font-size:14px">${nj.title}</div>
                  <div style="font-size:11px;color:var(--text3);margin-top:2px">${nj.location||'—'} · Added ${formatDate(nj.added_date)}</div>
                  ${linkedJob?`<div style="margin-top:6px"><span style="font-size:11px;background:var(--accent-glow);color:var(--accent2);padding:2px 8px;border-radius:4px">&#8599; Linked: ${linkedJob.title}</span></div>`:'<div style="margin-top:6px"><span style="font-size:11px;color:var(--text3)">No requisition linked</span></div>'}
                </div>
              </div>
              <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">
                ${nj.url?`<a href="${nj.url}" target="_blank" class="btn btn-orange btn-sm">View on Naukri &#8594;</a>`:''}
              </div>
            </div>`;
          }).join('')}
        </div>`}
      </div>
    </div>`);
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }

export async function handleNaukriCSV(input) {
      const file = input.files[0]; if (!file) return;
      const jobId = document.getElementById('nk-import-job')?.value || null;
      const statusEl = document.getElementById('naukri-import-status');
      if (statusEl) statusEl.innerHTML = '<div style="color:var(--text3);font-size:12px;padding:6px 0;display:flex;align-items:center;gap:8px"><div class="spinner"></div>Importing…</div>';
      try {
        const result = await Api.naukri.importCsv(file, jobId);
        if (statusEl) statusEl.innerHTML = `<div style="color:var(--green);font-size:13px;padding:6px 0">✓ ${result.imported} candidates imported from Naukri</div>`;
        notify(`${result.imported} Naukri applicants imported`);
        S.clear('candidates');
      } catch (e) {
        if (statusEl) statusEl.innerHTML = `<div style="color:var(--red);font-size:13px">${e.message}</div>`;
        notify(e.message, 'error');
      }
    }

export async function openAddNaukriJob() {
      const jobs = S.jobs || await Api.jobs.list().catch(()=>[]);
      S.jobs = jobs;
      openModal(`
    <div class="modal-header"><div class="modal-title">Add Naukri Job Post</div><button class="close-btn" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div class="input-row">
        <div class="form-group"><div class="label">Job Title *</div><input class="input" id="nkj-title" placeholder="As posted on Naukri"></div>
        <div class="form-group"><div class="label">Location</div><input class="input" id="nkj-location" placeholder="e.g. Chennai, Remote"></div>
      </div>
      <div class="form-group"><div class="label">Naukri Job URL</div><input class="input" id="nkj-url" placeholder="https://www.naukri.com/job-listings-..."></div>
      <div class="form-group"><div class="label">Link to Job Requisition</div>
        <select class="select" id="nkj-req"><option value="">— No requisition linked —</option>
          ${jobs.map(j=>`<option value="${j.id}">${j.title} (${j.status})</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-orange" onclick="saveNaukriJob()">Add Job Post</button>
    </div>`);
    }

export async function saveNaukriJob() {
      const title = document.getElementById('nkj-title').value.trim();
      if (!title) { notify('Job title required', 'error'); return; }
      try {
        await Api.naukri.addJob({ title, location: document.getElementById('nkj-location').value.trim(), url: document.getElementById('nkj-url').value.trim(), linked_requisition_id: document.getElementById('nkj-req').value || null });
        notify('Naukri job added'); closeModal(); renderNaukri();
      } catch (e) { notify(e.message, 'error'); }
    }
