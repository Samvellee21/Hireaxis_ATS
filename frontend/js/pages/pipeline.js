import { Api }             from '../api.js';
import { S }              from '../state.js';
import { loading, pageContent } from '../helpers.js';

export async function renderPipeline() {
      loading();
      try {
        S.candidates = S.candidates || await Api.candidates.list();
        const candidates = S.candidates;
        const stages = ['New','Screening','Interview','Offer','Rejected'];
        const colors = { New:'var(--blue)', Screening:'var(--amber)', Interview:'var(--accent2)', Offer:'var(--green)', Rejected:'var(--red)' };
        pageContent(`<div class="pipeline">
          ${stages.map(stage => {
            const sc = candidates.filter(c=>c.status===stage);
            return `<div class="pipeline-col">
              <div class="pipeline-col-header"><div class="pipeline-col-title" style="color:${colors[stage]}">${stage}</div><div class="pipeline-count">${sc.length}</div></div>
              <div class="pipeline-cards">
                ${sc.map(c=>`<div class="pipeline-card" onclick="openCandidate('${c.id}')">
                  <div style="font-weight:500;font-size:13px;margin-bottom:2px">${c.name}</div>
                  <div style="font-size:11px;color:var(--text3);margin-bottom:6px">${c.role||''}</div>
                  ${c.ctcCurrent?`<div style="font-size:10px;color:var(--text3)">CTC: ${c.ctcCurrent}&#8594;<span style="color:var(--accent2)">${c.ctcExpected||'?'} ${c.ctcUnit||'LPA'}</span></div>`:''}
                  <div style="display:flex;justify-content:space-between;margin-top:6px">
                    <span class="badge badge-gray" style="font-size:10px">${c.department||''}</span>
                    <span style="font-size:11px;color:${(c.score||0)>=80?'var(--green)':(c.score||0)>=60?'var(--amber)':'var(--red)'};font-weight:600">${c.score||0}%</span>
                  </div>
                </div>`).join('')}
                ${sc.length===0?'<div style="text-align:center;padding:20px 10px;color:var(--text3);font-size:12px">No candidates</div>':''}
              </div>
            </div>`;
          }).join('')}
        </div>`);
      } catch (e) { pageContent(`<div style="padding:40px;color:var(--red)">${e.message}</div>`); }
    }
