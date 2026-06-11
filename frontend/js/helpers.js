// Pure UI helpers — no API calls, no state mutation.

export function pageContent(html) { document.getElementById('page-content').innerHTML = html; }

export function loading() { pageContent('<div style="padding:60px;text-align:center;color:var(--text3)"><div class="spinner" style="margin:0 auto 12px;width:24px;height:24px"></div>Loading…</div>'); }

export function notify(msg, type = 'success') {
      const col = { success: 'var(--green)', error: 'var(--red)', info: 'var(--accent)' };
      const icons = { success: '✓', error: '✕', info: 'ℹ' };
      const n = document.createElement('div');
      n.className = `notif notif-${type}`;
      n.innerHTML = `<span style="color:${col[type]}">${icons[type]}</span> ${msg}`;
      document.getElementById('notifs').appendChild(n);
      setTimeout(() => n.remove(), 3200);
    }

export function timeAgo(ts) {
      const d = Date.now() - ts;
      if (d < 60000) return 'just now';
      if (d < 3600000) return Math.floor(d / 60000) + 'm ago';
      if (d < 86400000) return Math.floor(d / 3600000) + 'h ago';
      return Math.floor(d / 86400000) + 'd ago';
    }

export function statusBadge(s) {
      const m = { New:'blue', Screening:'amber', Interview:'purple', Offer:'green', Rejected:'red', Hired:'green' };
      return `<span class="badge badge-${m[s]||'gray'}">${s}</span>`;
    }

export function jobStatusBadge(s) {
      const m = { Open:'green', Closed:'red', Reopened:'amber' };
      return `<span class="badge badge-${m[s]||'gray'}">${s}</span>`;
    }

export function scoreBadge(score) {
      const s = score || 0;
      const c = s >= 80 ? 'green' : s >= 60 ? 'amber' : 'red';
      return `<div style="display:flex;align-items:center;gap:6px"><div class="score-bar"><div class="score-fill" style="width:${s}%;background:var(--${c})"></div></div><span style="font-size:12px;color:var(--${c});font-weight:500">${s}%</span></div>`;
    }

export function ctcDisplay(c) {
      if (!c.ctcCurrent && !c.ctcExpected) return '—';
      const u = c.ctcUnit || 'LPA';
      return `${c.ctcCurrent||'?'} ${u} → ${c.ctcExpected||'?'} ${u}`;
    }

export function formatDate(d) {
      if (!d) return '—';
      try { return new Date(d).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' }); } catch { return d; }
    }

export function today() { return new Date().toISOString().split('T')[0]; }

export function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

export function calcTTH(job) {
      if (!job.hireDate || !job.openDate) return null;
      const diff = new Date(job.hireDate).getTime() - new Date(job.openDate).getTime();
      return isNaN(diff) ? null : Math.round(diff / 86400000);
    }
