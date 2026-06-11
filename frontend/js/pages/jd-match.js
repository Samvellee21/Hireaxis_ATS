import { Api }             from '../api.js';
import { S }              from '../state.js';
import { pageContent, notify } from '../helpers.js';

export async function renderJDMatch() {
      pageContent(`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div class="card">
        <div class="card-header"><span class="fw-600">Job Description</span></div>
        <div class="card-body flex flex-col gap-3">
          <div class="form-group"><div class="label">Job Title *</div><input class="input" id="jd-title" placeholder="e.g. Senior React Developer"></div>
          <div class="form-group"><div class="label">Required Skills (comma separated)</div><input class="input" id="jd-skills" placeholder="React, TypeScript, Node.js, AWS"></div>
          <div class="input-row">
            <div class="form-group"><div class="label">Min. Experience (yr)</div><input class="input" id="jd-exp" type="number" placeholder="3" min="0" max="30"></div>
            <div class="form-group"><div class="label">Max CTC Budget (LPA)</div><input class="input" id="jd-ctc-max" type="number" placeholder="25" min="0"></div>
          </div>
          <div class="form-group"><div class="label">Department</div><select class="select" id="jd-dept">${['Tech','HR','Sales','Finance','Operations','Marketing'].map(d=>`<option>${d}</option>`).join('')}</select></div>
          <div class="form-group"><div class="label">Full JD (optional)</div><textarea class="textarea" id="jd-text" placeholder="Paste full JD…" style="min-height:80px"></textarea></div>
          <button class="btn btn-primary w-full" onclick="runMatch()">Match Candidates</button>
        </div>
      </div>
      <div id="jd-results"><div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg><h3>Ready to match</h3><p>Fill JD details and click Match</p></div></div>
    </div>`);
      if (!S.candidates) { try { S.candidates = await Api.candidates.list(); } catch {} }
    }

// Mirrors score_service.py — keep weights in sync
function _jdFitScore(c, jdSkills, minExp, maxCtc) {
  let sc = 0;
  const cs = (c.skills || []).map(s => s.toLowerCase().trim());

  // Skills (50 pts)
  if (jdSkills.length) {
    const matched = jdSkills.filter(js => cs.some(cs => cs.includes(js) || js.includes(cs))).length;
    sc += Math.round(matched / jdSkills.length * 50);
  } else {
    sc += 25;
  }

  // Experience (25 pts)
  const cExp = parseFloat(c.experience) || 0;
  if (minExp > 0) {
    sc += cExp >= minExp ? 25 : Math.round(cExp / minExp * 25);
  } else {
    sc += 12;
  }

  // CTC within budget (15 pts)
  const cCtc = parseFloat(c.ctcExpected) || 0;
  if (maxCtc < 999 && cCtc > 0) {
    if (cCtc <= maxCtc)          sc += 15;
    else if (cCtc <= maxCtc * 1.1) sc += 7;
  } else {
    sc += 7;
  }

  // Notice period (10 pts)
  const notice = parseInt(c.noticePeriod) || null;
  if (notice !== null) {
    if (notice === 0)       sc += 10;
    else if (notice <= 30)  sc += 8;
    else if (notice <= 60)  sc += 5;
    else if (notice <= 90)  sc += 2;
  }

  return Math.min(100, Math.max(0, sc));
}

export function runMatch() {
      const title = document.getElementById('jd-title').value.trim();
      if (!title) { notify('Enter a job title', 'error'); return; }
      const jdSkills = document.getElementById('jd-skills').value.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
      const minExp = parseInt(document.getElementById('jd-exp').value)||0;
      const maxCtc = parseFloat(document.getElementById('jd-ctc-max').value)||999;
      const candidates = S.candidates || [];
      const scored = candidates.map(c => {
        const jdScore = _jdFitScore(c, jdSkills, minExp, maxCtc);
        const cs = (c.skills||[]).map(s=>s.toLowerCase());
        const ms = jdSkills.filter(js => cs.some(cs => cs.includes(js) || js.includes(cs)));
        return { ...c, jdScore, matchedSkills: ms, ctcFit: !c.ctcExpected || parseFloat(c.ctcExpected) <= maxCtc };
      }).sort((a,b) => b.jdScore-a.jdScore).slice(0, 8);
      document.getElementById('jd-results').innerHTML = `
    <div class="card">
      <div class="card-header"><span class="fw-600">Results — ${title}</span><span class="badge badge-blue">${scored.length} ranked</span></div>
      <div class="card-body flex flex-col gap-3">
        ${scored.map((c,i) => `<div class="match-card" style="${i===0?'border-color:var(--green);':''}">
          <div style="text-align:center;flex-shrink:0;min-width:52px">
            <div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:800;color:${c.jdScore>=80?'var(--green)':c.jdScore>=60?'var(--amber)':'var(--red)'}">${c.jdScore}%</div>
            ${i===0?'<div style="font-size:9px;color:var(--green);font-weight:700">TOP</div>':''}
          </div>
          <div style="flex:1;min-width:0">
            <div style="font-weight:500">${c.name} <span style="font-size:11px;color:var(--text3)">· ${c.experience||0}yr</span> ${!c.ctcFit?'<span class="badge badge-amber" style="font-size:9px">CTC over budget</span>':''}</div>
            <div style="font-size:11px;color:var(--text3);margin-bottom:4px">${c.role||''}${c.ctcExpected?' · Exp: '+c.ctcExpected+' '+(c.ctcUnit||'LPA'):''}</div>
            ${c.matchedSkills.length?`<div class="skills-wrap">${c.matchedSkills.map(s=>`<span class="skill-tag" style="color:var(--green);border-color:rgba(34,211,160,0.25)">${s}</span>`).join('')}</div>`:''}
          </div>
          <button class="btn btn-ghost btn-sm" onclick="openCandidate('${c.id}')">View</button>
        </div>`).join('')}
      </div>
    </div>`;
    }
