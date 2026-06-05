import { pageContent, notify }               from '../helpers.js';
import { parseProgressLoading, errBox, warnBox } from '../resume-parser.js';

export function renderUpload() {
      document.getElementById('topbar-actions').innerHTML = '<button class="btn btn-primary btn-sm" onclick="openAddCandidate()">+ Add Candidate</button>';
      pageContent(`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div>
        <div class="card" style="margin-bottom:16px">
          <div class="card-header"><span class="fw-600">Upload &amp; Auto-Parse Resume</span><span class="badge badge-green">Smart Extract</span></div>
          <div class="card-body flex flex-col gap-3">
            <div class="upload-zone" id="upload-zone" onclick="document.getElementById('resume-file').click()">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin:0 auto 10px;display:block;color:var(--text3)"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <div style="font-weight:500;margin-bottom:4px">Click or drag resume here</div>
              <div style="color:var(--text3);font-size:12px">PDF, DOCX, TXT — extracts name, email, phone, skills, CTC</div>
            </div>
            <input type="file" id="resume-file" accept=".pdf,.doc,.docx,.txt" class="hidden" onchange="handlePageResumeUpload(this)">
            <div id="upload-status"></div>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="fw-600">Resume Text Extractor</span></div>
        <div class="card-body flex flex-col gap-3">
          <div style="font-size:12px;color:var(--text3)">Paste resume text to extract fields and open the Add Candidate form pre-filled.</div>
          <textarea class="textarea" id="resume-text" placeholder="Paste resume text here…" style="min-height:200px"></textarea>
          <button class="btn btn-primary w-full" onclick="aiExtractPage()">Extract All Details</button>
          <div id="extract-result"></div>
        </div>
      </div>
    </div>`);
      const zone = document.getElementById('upload-zone');
      if (zone) {
        zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag-over'); });
        zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
        zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handlePageFile(e.dataTransfer.files[0]); });
      }
    }

export function handlePageResumeUpload(input) { if (input.files[0]) handlePageFile(input.files[0]); }

export function handlePageFile(file) {
      const statusEl = document.getElementById('upload-status');
      if (statusEl) statusEl.innerHTML = parseProgressLoading(file.name);
      waitForParsers().then(() => readAnyFile(file)).then(text => {
        if (!text || text.trim().length < 20) { if (statusEl) statusEl.innerHTML = warnBox('No text extracted. Paste text manually.'); return; }
        if (statusEl) statusEl.innerHTML = `<div style="background:var(--green-bg);border:1px solid rgba(34,211,160,0.2);border-radius:var(--r-sm);padding:10px 14px;font-size:12px;color:var(--green)">✓ <strong>${file.name}</strong> — ${text.length.toLocaleString()} chars. Parsing…</div>`;
        const rtEl = document.getElementById('resume-text');
        if (rtEl) rtEl.value = text;
        setTimeout(() => aiExtractPage(), 100);
      }).catch(err => { if (statusEl) statusEl.innerHTML = errBox('Could not read ' + file.name + ': ' + err.message); });
    }

export function aiExtractPage() {
      const text = document.getElementById('resume-text').value.trim();
      if (text.length < 20) { notify('Paste resume text first', 'error'); return; }
      document.getElementById('extract-result').innerHTML = '<div style="color:var(--text3);font-size:12px;padding:8px 0;display:flex;align-items:center;gap:8px"><div class="spinner"></div>Analysing…</div>';
      setTimeout(() => {
        const ex = extractInfo(text);
        document.getElementById('extract-result').innerHTML = `
      <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:16px">
        <div style="font-family:'Syne',sans-serif;font-size:13px;font-weight:700;margin-bottom:12px;color:var(--accent2)">${ex._filled} fields extracted</div>
        <div class="flex flex-col gap-2">
          <div class="ai-field"><strong>Name:</strong> ${ex.name}</div>
          <div class="ai-field"><strong>Email:</strong> ${ex.email||'—'}</div>
          <div class="ai-field"><strong>Phone:</strong> ${ex.phone||'—'}</div>
          <div class="ai-field"><strong>Experience:</strong> ${ex.experience||0} yrs</div>
          <div class="ai-field"><strong>Skills:</strong> ${ex.skills.join(', ')||'None'}</div>
          <div class="ai-field"><strong>Current CTC:</strong> ${ex.ctcCurrent?ex.ctcCurrent+' LPA':'—'}</div>
          <div class="ai-field"><strong>Expected CTC:</strong> ${ex.ctcExpected?ex.ctcExpected+' LPA':'—'}</div>
          <div class="ai-field"><strong>Notice:</strong> ${ex.noticePeriod?ex.noticePeriod+' days':'—'}</div>
        </div>
        <button class="btn btn-success w-full" style="margin-top:12px" onclick="openAddCandidate(${JSON.stringify(ex).replace(/</g,'&lt;').replace(/>/g,'&gt;')})">
          ✓ Open Add Form (Pre-filled)
        </button>
      </div>`;
      }, 700);
    }
