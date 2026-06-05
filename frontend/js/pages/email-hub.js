import { Api }                              from '../api.js';
import { S, currentUser }                    from '../state.js';
import { pageContent, notify, formatDate }   from '../helpers.js';

const EMAIL_TEMPLATES = [
      { id:'interview-invite', name:'Interview Invitation', subject:'Interview Invitation — {role} at {company}', body:'Dear {name},\n\nWe are pleased to invite you for an interview for the position of {role} at {company}.\n\nRound: {round}\nDate and Time: {datetime}\nInterviewer: {interviewer}\n\nPlease confirm your availability by replying to this email.\n\nBest regards,\n{recruiter}\n{company}' },
      { id:'offer-letter', name:'Offer Letter', subject:'Offer Letter — {role} at {company}', body:'Dear {name},\n\nWe are delighted to offer you the position of {role} at {company}.\n\nCTC: {ctc} LPA\nJoining Date: {date}\n\nPlease sign and return within 3 working days.\n\nCongratulations and welcome aboard!\n\nBest regards,\n{recruiter}' },
      { id:'rejection', name:'Rejection (Polite)', subject:'Update on your application — {role}', body:'Dear {name},\n\nThank you for your interest in the {role} position at {company}.\n\nAfter careful consideration, we have decided to move forward with another candidate.\n\nWe wish you all the best.\n\nRegards,\n{recruiter}\n{company}' },
      { id:'shortlist', name:'Shortlist Notification', subject:'Good news — you have been shortlisted for {role}', body:'Dear {name},\n\nWe are pleased to inform you that you have been shortlisted for the {role} position at {company}.\n\nNext steps will be communicated shortly.\n\nBest regards,\n{recruiter}\n{company}' },
      { id:'follow-up', name:'Follow-up / Status Check', subject:'Following up — {role} application', body:'Dear {name},\n\nI hope you are doing well. I wanted to follow up regarding your application for the {role} position at {company}.\n\nWe expect to get back to you by {date}.\n\nThank you for your patience.\n\nBest,\n{recruiter}\n{company}' }
    ];

export async function renderEmailHub() {
      const candidates = S.candidates || await Api.candidates.list().catch(()=>[]);
      S.candidates = candidates;
      let emailLog = [];
      try { emailLog = await Api.email.log(); } catch {}
      pageContent(`
    <div style="display:grid;grid-template-columns:340px 1fr;gap:16px">
      <div class="flex flex-col gap-4">
        <div class="card">
          <div class="card-header"><span class="fw-600">Compose Email</span></div>
          <div class="card-body flex flex-col gap-3">
            <div class="form-group"><div class="label">Template</div>
              <select class="select" id="em-template" onchange="loadEmailTemplate()"><option value="">— Select template —</option>
                ${EMAIL_TEMPLATES.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><div class="label">Candidate</div>
              <select class="select" id="em-candidate" onchange="prefillEmailCandidate()"><option value="">— Select candidate —</option>
                ${candidates.map(c=>`<option value="${c.id}" data-email="${c.email||''}" data-role="${c.role||''}" data-ctc="${c.ctcExpected||''}" data-jobid="${c.jobId||''}">${c.name} — ${c.role||''}</option>`).join('')}
              </select>
            </div>
            <div class="form-group"><div class="label">To (Email)</div><input class="input" id="em-to" placeholder="candidate@email.com"></div>
            <div class="form-group"><div class="label">CC</div><input class="input" id="em-cc" placeholder="optional"></div>
            <div class="form-group"><div class="label">Subject *</div><input class="input" id="em-subject" placeholder="Email subject…"></div>
            <div class="form-group"><div class="label">Message *</div><textarea class="textarea" id="em-body" rows="10" style="min-height:180px"></textarea></div>
            <div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r-sm);padding:10px;font-size:11px;color:var(--text3);line-height:1.6">
              <strong style="color:var(--text2)">Placeholders:</strong> {name}, {role}, {company}, {date}, {datetime}, {round}, {ctc}, {interviewer}, {recruiter}
            </div>
            <div style="display:flex;gap:8px">
              <button class="btn btn-primary" style="flex:1" onclick="openEmailClient()">Open in Mail App &#8594;</button>
              <button class="btn btn-ghost" onclick="copyEmailBody()">Copy</button>
            </div>
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-4">
        <div class="card">
          <div class="card-header"><span class="fw-600">Email Log</span></div>
          <div id="email-log-list" style="max-height:500px;overflow-y:auto">
            ${emailLog.length===0?'<div class="empty-state" style="padding:40px"><h3>No emails sent yet</h3><p>Emails sent via Email Hub appear here.</p></div>':`
            <div style="padding:14px;display:flex;flex-direction:column;gap:8px">
              ${emailLog.map(e=>`<div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r-sm);padding:12px">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px">
                  <div style="font-weight:500;font-size:13px">${e.subject}</div>
                  <span style="font-size:10px;color:var(--text3)">${e.timestamp?formatDate(e.timestamp):''}</span>
                </div>
                <div style="font-size:11px;color:var(--text3)">To: ${e.to} · <span class="badge badge-${e.status==='sent'?'green':e.status==='skipped'?'amber':'red'}">${e.status}</span></div>
              </div>`).join('')}
            </div>`}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="fw-600">Quick Templates</span></div>
          <div class="card-body flex flex-col gap-3">
            ${EMAIL_TEMPLATES.map(t=>`<div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r-sm);padding:12px;cursor:pointer" onclick="quickLoadTemplate('${t.id}')" onmouseover="this.style.borderColor='var(--accent)'" onmouseout="this.style.borderColor='var(--border)'">
              <div style="font-weight:500;font-size:13px;margin-bottom:3px">${t.name}</div>
              <div style="font-size:11px;color:var(--text3)">${t.subject}</div>
            </div>`).join('')}
          </div>
        </div>
      </div>
    </div>`);
    }

export function loadEmailTemplate() {
      const id=document.getElementById('em-template').value; if(!id) return;
      const t=EMAIL_TEMPLATES.find(x=>x.id===id); if(!t) return;
      document.getElementById('em-subject').value=t.subject;
      document.getElementById('em-body').value=t.body;
      prefillEmailCandidate();
    }

export function quickLoadTemplate(id) { const sel=document.getElementById('em-template'); if(sel){sel.value=id;loadEmailTemplate();} }

export function prefillEmailCandidate() {
      const sel=document.getElementById('em-candidate'); if(!sel||!sel.value) return;
      const opt=sel.options[sel.selectedIndex];
      document.getElementById('em-to').value=opt.dataset.email||'';
      const c=(S.candidates||[]).find(x=>x.id===sel.value);
      if(!c) return;
      const jobs=S.jobs||[];
      const job=jobs.find(j=>j.id===c.jobId);
      const replacements={name:c.name,role:c.role||'',company:job?.company||'Spritle Software',ctc:c.ctcExpected||'—',date:'[Date]',datetime:'[Date & Time]',round:'[Round]',interviewer:'[Interviewer]',recruiter:currentUser.name};
      ['em-subject','em-body'].forEach(id=>{const el=document.getElementById(id);if(el)Object.entries(replacements).forEach(([k,v])=>{el.value=el.value.replace(new RegExp('{'+k+'}','g'),v||'');});});
    }

export function openEmailClient() {
      const to=document.getElementById('em-to').value.trim();
      const subject=document.getElementById('em-subject').value.trim();
      const body=document.getElementById('em-body').value.trim();
      const cc=document.getElementById('em-cc').value.trim();
      if(!to||!subject){notify('To and Subject are required','error');return;}
      const mailto=`mailto:${to}${cc?'?cc='+encodeURIComponent(cc)+'&':'?'}subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(mailto,'_blank');
      notify('Email client opened');
    }

export function copyEmailBody(){const body=document.getElementById('em-body').value;navigator.clipboard.writeText(body).then(()=>notify('Email body copied!')).catch(()=>notify('Copy failed','error'));}
