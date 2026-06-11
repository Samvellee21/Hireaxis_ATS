// HireAxis ATS — API layer
// All HTTP calls to the FastAPI backend. No DOM access here.

const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://127.0.0.1:8000'
  : window._BACKEND_URL || '';

    const Api = {
      _token() { return localStorage.getItem('ats_api_token'); },
      currentUser() { try { return JSON.parse(localStorage.getItem('ats_current_user')); } catch { return null; } },
      isLoggedIn() { return !!this._token(); },

      async _req(method, path, body = null) {
        const headers = { 'Content-Type': 'application/json' };
        const token = this._token();
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const opts = { method, headers };
        if (body !== null) opts.body = JSON.stringify(body);
        const res = await fetch(`${API_URL}${path}`, opts);
        if (res.status === 401) {
          localStorage.removeItem('ats_api_token');
          localStorage.removeItem('ats_current_user');
          location.reload(); return;
        }
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || `Error ${res.status}`);
        }
        return res.json();
      },

      async login(email, password) {
        const form = new FormData();
        form.append('username', email);
        form.append('password', password);
        const res = await fetch(`${API_URL}/api/auth/login`, { method: 'POST', body: form });
        if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.detail || 'Login failed'); }
        const data = await res.json();
        localStorage.setItem('ats_api_token', data.access_token);
        localStorage.setItem('ats_current_user', JSON.stringify({ id: data.user_id, name: data.name, role: data.role, email, active: true }));
        return data;
      },

      logout() { localStorage.removeItem('ats_api_token'); localStorage.removeItem('ats_current_user'); },

      jobs: {
        list: (p = {}) => { const q = new URLSearchParams(p).toString(); return Api._req('GET', `/api/jobs${q ? '?' + q : ''}`); },
        get: (id) => Api._req('GET', `/api/jobs/${id}`),
        create: (d) => Api._req('POST', '/api/jobs/', d),
        update: (id, d) => Api._req('PUT', `/api/jobs/${id}`, d),
        status: (id, s) => Api._req('PATCH', `/api/jobs/${id}/status`, { new_status: s }),
        recruiters: (id, ids) => Api._req('PATCH', `/api/jobs/${id}/recruiters`, ids),
        delete: (id) => Api._req('DELETE', `/api/jobs/${id}`)
      },

      candidates: {
        list: (p = {}) => { const q = new URLSearchParams(p).toString(); return Api._req('GET', `/api/candidates${q ? '?' + q : ''}`); },
        get: (id) => Api._req('GET', `/api/candidates/${id}`),
        create: (d) => Api._req('POST', '/api/candidates/', d),
        update: (id, d) => Api._req('PUT', `/api/candidates/${id}`, d),
        stage: (id, s, note) => Api._req('PATCH', `/api/candidates/${id}/stage`, { new_status: s, note: note || '' }),
        hireDate: (id, d) => Api._req('PATCH', `/api/candidates/${id}/hiredate?hire_date=${encodeURIComponent(d)}`),
        notes: (id, n) => Api._req('PATCH', `/api/candidates/${id}/notes?notes=${encodeURIComponent(n)}`),
        linkJob: (id, jobId) => Api._req('PATCH', `/api/candidates/${id}/linkjob?job_id=${encodeURIComponent(jobId || '')}`),
        delete: (id) => Api._req('DELETE', `/api/candidates/${id}`),
        async uploadResume(file, jobId) {
          const form = new FormData();
          form.append('file', file);
          form.append('job_id', jobId || '');
          const res = await fetch(`${API_URL}/api/candidates/upload-resume`, {
            method: 'POST', headers: { 'Authorization': `Bearer ${Api._token()}` }, body: form
          });
          if (!res.ok) throw new Error('Resume upload failed');
          return res.json();
        }
      },

      interviews: {
        list: (cid) => Api._req('GET', `/api/interviews${cid ? '?candidate_id=' + cid : ''}`),
        schedule: (d) => Api._req('POST', '/api/interviews/', d),
        feedback: (id, d) => Api._req('PATCH', `/api/interviews/${id}/feedback`, d),
        delete: (id) => Api._req('DELETE', `/api/interviews/${id}`)
      },

      dashboard: { get: () => Api._req('GET', '/api/dashboard') },

      users: {
        list: () => Api._req('GET', '/api/auth/users'),
        create: (d) => Api._req('POST', '/api/auth/users', d),
        toggle: (id) => Api._req('PATCH', `/api/auth/users/${id}/toggle`),
        delete: (id) => Api._req('DELETE', `/api/auth/users/${id}`),
        resetPassword: (id, pwd) => Api._req('PATCH', `/api/auth/users/${id}/password`, { new_password: pwd })
      },

      me: { saveSettings: (d) => Api._req('PATCH', '/api/auth/me/settings', d) },

      email: {
        templates: () => Api._req('GET', '/api/email/templates'),
        send: (d) => Api._req('POST', '/api/email/send', d),
        log: () => Api._req('GET', '/api/email/log')
      },

      naukri: {
        jobs: () => Api._req('GET', '/api/naukri/jobs'),
        addJob: (d) => Api._req('POST', '/api/naukri/jobs/', d),
        async importCsv(file, jobId) {
          const form = new FormData();
          form.append('file', file);
          if (jobId) form.append('job_id', jobId);
          const res = await fetch(`${API_URL}/api/naukri/import-csv`, {
            method: 'POST', headers: { 'Authorization': `Bearer ${Api._token()}` }, body: form
          });
          if (!res.ok) throw new Error('Import failed');
          return res.json();
        }
      }
    };

export { Api, API_URL };
