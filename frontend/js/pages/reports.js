import { Api }             from '../api.js';
import { S }              from '../state.js';
import { loading, pageContent, formatDate, scoreBadge } from '../helpers.js';

export async function renderReports() {
      loading();
      try {
        const [jobs, candidates] = await Promise.all([Api.jobs.list(), Api.candidates.list()]);
        S.jobs = jobs; S.candidates = candidates;
        const tthJobs = jobs.filter(j => j.hireDate && j.openDate).map(j => ({ ...j, tth: calcTTH(j) })).filter(j => j.tth != null);
        const avgTTH = tthJobs.length ? Math.round(tthJobs.reduce((a, b) => a + b.tth, 0) / tthJobs.length) : null;
        const sources = ['LinkedIn','Naukri','Referral','Job Board','Walk-in','Other'];
        pageContent(`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">
      <div class="card">
        <div class="card-header"><span class="fw-600">Time-to-Hire Analysis</span><span class="badge badge-purple">${tthJobs.length} records</span></div>
        <div class="card-body">
          <div style="font-family:'Syne',sans-serif;font-size:36px;font-weight:800;color:var(--accent2);margin-bottom:4px">${avgTTH||'—'}<span style="font-size:16px;color:var(--text3);margin-left:4px">days avg</span></div>
          <div style="font-size:12px;color:var(--text3);margin-bottom:16px">Date of Hire – Job Open Date</div>
          ${tthJobs.map(j => `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)"><div><div style="font-size:13px;font-weight:500">${j.title}</div><div style="font-size:11px;color:var(--text3)">${j.department} · Opened ${formatDate(j.openDate)}</div></div><div style="text-align:right"><div style="font-family:'Syne',sans-serif;font-size:18px;font-weight:700;color:${j.tth<=30?'var(--green)':j.tth<=60?'var(--amber)':'var(--red)'}">${j.tth}d</div><div style="font-size:10px;color:var(--text3)">Hired ${formatDate(j.hireDate)}</div></div></div>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-header"><span class="fw-600">Job Status Summary</span></div>
        <div class="card-body">
          ${[['Open','green'],['Closed','red'],['Reopened','amber']].map(([s,c]) => { const n = jobs.filter(j=>j.status===s).length; return `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px"><div style="display:flex;align-items:center;gap:10px"><div style="width:8px;height:8px;border-radius:50%;background:var(--${c})"></div><span style="font-size:13px">${s}</span></div><div style="display:flex;align-items:center;gap:12px"><div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:700">${n}</div><div class="progress" style="width:100px"><div class="progress-fill" style="width:${jobs.length?Math.round(n/jobs.length*100):0}%;background:var(--${c})"></div></div></div></div>`; }).join('')}
          <div style="margin-top:16px;border-top:1px solid var(--border);padding-top:16px">
            <div style="font-size:12px;color:var(--text3);margin-bottom:10px">CANDIDATE SOURCES</div>
            ${sources.map(src => { const n = candidates.filter(c=>c.source===src).length; return `<div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px"><span style="color:var(--text2)">${src}</span><span style="font-weight:500">${n}</span></div>`; }).join('')}
          </div>
        </div>
      </div>
    </div>`);
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }
