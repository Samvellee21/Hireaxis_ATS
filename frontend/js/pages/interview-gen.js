import { Api }             from '../api.js';
import { S }              from '../state.js';
import { pageContent, notify } from '../helpers.js';

export async function renderInterviewGen() {
      const candidates = S.candidates || await Api.candidates.list().catch(()=>[]);
      S.candidates = candidates;
      pageContent(`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
      <div class="card">
        <div class="card-header"><span class="fw-600">Interview Setup</span></div>
        <div class="card-body flex flex-col gap-3">
          <div class="form-group"><div class="label">Select Candidate (optional)</div>
            <select class="select" id="int-cand" onchange="prefillIntRole()"><option value="">— Select to auto-fill —</option>
              ${candidates.map(c=>`<option value="${c.id}" data-role="${c.role||''}">${c.name} — ${c.role||''}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><div class="label">Job Role *</div><input class="input" id="int-role" placeholder="e.g. Senior React Developer"></div>
          <div class="form-group"><div class="label">Interview Type</div><select class="select" id="int-type"><option>Technical</option><option>Behavioral (HR)</option><option>Leadership</option><option>Culture Fit</option><option>Mixed (Technical + HR)</option></select></div>
          <div class="input-row">
            <div class="form-group"><div class="label">Level</div><select class="select" id="int-level"><option>Junior</option><option selected>Mid-level</option><option>Senior</option><option>Leadership</option></select></div>
            <div class="form-group"><div class="label">Questions</div><select class="select" id="int-count"><option value="5">5</option><option value="8" selected>8</option><option value="10">10</option><option value="12">12</option></select></div>
          </div>
          <button class="btn btn-primary w-full" onclick="generateQs()">Generate Questions</button>
        </div>
      </div>
      <div id="int-results"><div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg><h3>Questions appear here</h3><p>Configure and click generate</p></div></div>
    </div>`);
    }

export function prefillIntRole() { const sel=document.getElementById('int-cand'); const opt=sel.options[sel.selectedIndex]; if(opt&&opt.dataset.role) document.getElementById('int-role').value=opt.dataset.role; }

export function generateQs() {
      const role=document.getElementById('int-role').value.trim();
      if(!role){notify('Enter a role','error');return;}
      const type=document.getElementById('int-type').value;
      const level=document.getElementById('int-level').value;
      const count=parseInt(document.getElementById('int-count').value);
      const cand=(S.candidates||[]).find(c=>c.id===document.getElementById('int-cand').value);
      const skills=cand?cand.skills:[];
      document.getElementById('int-results').innerHTML=`<div style="text-align:center;padding:60px;color:var(--text3)"><div class="spinner" style="margin:0 auto 12px"></div>Generating ${count} questions…</div>`;
      setTimeout(()=>{
        const qs=buildQuestions(role,type,level,skills,count);
        document.getElementById('int-results').innerHTML=`<div class="card"><div class="card-header"><span class="fw-600">${type} — ${role}</span><span class="badge badge-purple">${level}</span></div>
          <div style="padding:16px;display:flex;flex-direction:column;gap:12px;max-height:620px;overflow-y:auto">
            ${qs.map((q,i)=>`<div style="background:var(--bg3);border:1px solid var(--border);border-radius:var(--r);padding:14px">
              <div style="display:flex;gap:10px;margin-bottom:8px"><span style="background:var(--accent-glow);color:var(--accent2);border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0">${i+1}</span><div class="q-text int-q">${q.q}</div></div>
              <div style="margin-left:32px"><div style="font-size:10px;font-weight:600;text-transform:uppercase;color:var(--text3);margin-bottom:4px;letter-spacing:0.06em">Ideal Answer Guide</div><div style="font-size:12px;color:var(--text2);line-height:1.6">${q.a}</div></div>
            </div>`).join('')}
          </div>
          <div style="padding:14px 20px;border-top:1px solid var(--border)"><button class="btn btn-ghost btn-sm" onclick="copyQs()">Copy All Questions</button></div>
        </div>`;
      },600);
    }

export function copyQs(){const els=document.querySelectorAll('.int-q');const txt=Array.from(els).map((el,i)=>`${i+1}. ${el.textContent}`).join('\n\n');navigator.clipboard.writeText(txt).then(()=>notify('Copied!')).catch(()=>notify('Copy failed','error'));}

export function buildQuestions(role,type,level,skills,count){
      const isTech=type.includes('Technical')||type.includes('Mixed');
      const isHR=type.includes('Behavioral')||type.includes('Culture')||type.includes('Mixed');
      const isLead=type.includes('Leadership')||(level==='Leadership');
      const isSr=level==='Senior'||level==='Leadership';
      const techSkillQs=skills.slice(0,3).map((sk,i)=>[{q:`Walk me through a challenging project where you used ${sk}. What was your specific contribution and outcome?`,a:'Look for specific measurable results.'},{q:`What is the most complex problem you have solved using ${sk}?`,a:'Expect depth of knowledge and architectural thinking.'},{q:`How do you handle performance issues related to ${sk}?`,a:'Systematic approach: reproduce, isolate, fix, verify.'}][i%3]);
      const techGeneral=[{q:`How do you stay up to date with new tools in ${role}?`,a:'Specific sources, recent learning, practical application.'},{q:'Tell me about a time you had to learn a new technology quickly under pressure.',a:'Self-learning ability, structured approach, prioritization.'},{q:isSr?'How do you approach system design from scratch?':'How do you prioritize tasks when multiple urgent things compete?',a:isSr?'Requirements, scalability, trade-offs, documentation.':'Urgency vs impact, communication, tools, follow-through.'},{q:'Describe a time you pushed back on a technical decision.',a:'Respectful, data-backed, can commit once decided.'},{q:'What does code quality mean to you?',a:'Code reviews, testing, documentation — specific practices.'}];
      const hrQs=[{q:`Tell me about yourself and why you are interested in this ${role} role.`,a:'Concise narrative, genuine enthusiasm.'},{q:'Describe a significant workplace challenge and how you handled it.',a:'STAR format — problem-solving, resilience, measurable outcome.'},{q:'How do you handle tight deadlines and high-pressure situations?',a:'Concrete strategies, stays calm, learns from experience.'},{q:'Tell me about working with a difficult colleague. How did you resolve it?',a:'Empathy, conflict resolution, focus on team success.'},{q:'What are your top 3 strengths and how do they apply to this role?',a:'Self-awareness, examples mapping directly to requirements.'},{q:'Where do you see yourself in 3 years?',a:'Ambition aligned with company growth, realistic goals.'},{q:'How do you give and receive feedback?',a:'Specific, timely, open to receiving without defensiveness.'}];
      const leadQs=[{q:'How do you motivate a team struggling with morale?',a:'Understand root cause, open communication, celebrate wins.'},{q:'Describe how you have developed someone on your team.',a:'Structured 1:1s, goals, coaching vs directing.'},{q:'How have you handled a team that missed a critical deadline?',a:'Take ownership, root cause analysis, protect team trust.'},{q:'How do you build team culture in a fast-moving environment?',a:'Rituals, psychological safety, clarity of values.'}];
      let pool=[];
      if(isTech&&techSkillQs){pool.push(...techSkillQs.filter(Boolean));}
      if(isTech){pool=[...pool,...techGeneral];}
      if(isHR){pool=[...pool,...hrQs];}
      if(isLead){pool=[...pool,...leadQs];}
      if(pool.length===0){pool=[...hrQs,...techGeneral];}
      pool=pool.flat().filter(Boolean);
      for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
      return pool.slice(0,count);
    }
