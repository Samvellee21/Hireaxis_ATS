import { Api }                                      from '../api.js';
import { S }                                          from '../state.js';
import { loading, pageContent, statusBadge, scoreBadge, ctcDisplay, timeAgo, formatDate } from '../helpers.js';

export async function renderDashboard() {
      loading();
      document.getElementById('topbar-actions').innerHTML = `<button class="btn btn-ghost btn-sm" onclick="showPage('reports')">View Reports &#8594;</button>`;
      try {
        const d = await Api.dashboard.get();
        const funnel = d.funnel || {};
        const jobs = d.jobs || {};
        const recent = d.recentCandidates || [];
        const activity = d.activity || [];
        const recruiterStats = d.recruiterPerformance || [];
        const avgTTH = d.avgTimeToHire;
        const totalCands = d.totalCandidates || 0;
        pageContent(`
    <div class="stat-grid">
      <div class="stat-card purple"><div class="stat-label">Total Candidates</div><div class="stat-value">${totalCands}</div><div class="stat-sub">${(funnel.New||0)+(funnel.Screening||0)+(funnel.Interview||0)} active pipeline</div></div>
      <div class="stat-card green"><div class="stat-label">Open Jobs</div><div class="stat-value">${jobs.open||0}</div><div class="stat-sub">${jobs.closed||0} closed</div></div>
      <div class="stat-card amber"><div class="stat-label">Avg. Time to Hire</div><div class="stat-value" style="font-size:${avgTTH?'28':'18'}px">${avgTTH ? avgTTH + ' days' : 'N/A'}</div><div class="stat-sub">tracked from open date</div></div>
      <div class="stat-card blue"><div class="stat-label">Offers Made</div><div class="stat-value">${(funnel.Offer||0)+(funnel.Hired||0)}</div><div class="stat-sub">${funnel.Rejected||0} rejected</div></div>
    </div>
    <div class="dash-grid">
      <div class="flex flex-col gap-4">
        <div class="card">
          <div class="card-header"><span class="fw-600">Recent Candidates</span><button class="btn btn-ghost btn-sm" onclick="showPage('candidates')">View all &#8594;</button></div>
          <div class="table-wrap">
            <table><thead><tr><th>Name</th><th>Role</th><th>CTC</th><th>Status</th><th>Score</th></tr></thead><tbody>
            ${recent.map(c => `<tr onclick="openCandidate('${c.id}')" style="cursor:pointer"><td><div style="font-weight:500">${c.name}</div><div style="font-size:11px;color:var(--text3)">${c.email||''}</div></td><td style="max-width:140px">${c.role||''}</td><td><span style="font-size:11px;color:var(--text2)">${ctcDisplay(c)}</span></td><td>${statusBadge(c.status)}</td><td>${scoreBadge(c.score)}</td></tr>`).join('')}
            </tbody></table>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="fw-600">Recruiter Performance</span></div>
          <div class="card-body">
            ${recruiterStats.length === 0 ? '<div style="color:var(--text3);font-size:13px">No recruiters yet.</div>' : ''}
            ${recruiterStats.map(r => `<div class="perf-row"><div class="avatar" style="flex-shrink:0">${(r.name||'?').split(' ').map(w=>w[0]).join('').slice(0,2)}</div><div style="flex:1"><div style="font-weight:500;font-size:13px">${r.name||'Unknown'}</div><div style="font-size:11px;color:var(--text3)">${r.total||0} candidates</div></div><div style="text-align:right"><div style="font-family:'Syne',sans-serif;font-size:20px;font-weight:700;color:var(--green)">${r.hired||0}</div><div style="font-size:10px;color:var(--text3)">offers/hires</div></div></div>`).join('')}
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-4">
        <div class="card">
          <div class="card-header"><span class="fw-600">Pipeline Overview</span></div>
          <div class="card-body">
            ${Object.entries(funnel).map(([s, n]) => `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;margin-bottom:4px"><span style="font-size:12px;font-weight:500">${s}</span><span style="font-size:12px;color:var(--text3)">${n}</span></div><div class="progress"><div class="progress-fill" style="width:${totalCands?Math.round(n/totalCands*100):0}%;background:${s==='Offer'||s==='Hired'?'var(--green)':s==='Rejected'?'var(--red)':s==='Interview'?'var(--amber)':s==='Screening'?'var(--blue)':'var(--accent)'}"></div></div></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><span class="fw-600">Activity Feed</span></div>
          <div class="card-body" style="max-height:300px;overflow-y:auto">
            ${activity.length === 0 ? '<div style="color:var(--text3);font-size:13px">No activity yet.</div>' : activity.map(a => `<div class="activity-item"><div class="activity-dot"></div><div><div class="activity-text">${a.msg}</div><div class="activity-time">${timeAgo(a.time)}</div></div></div>`).join('')}
          </div>
        </div>
      </div>
    </div>`);
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }
