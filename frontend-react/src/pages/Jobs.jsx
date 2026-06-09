import { useEffect, useState } from 'react'
import { Plus, Search, Briefcase, Clock, Users as UsersIcon, Edit2, Trash2, X, ChevronDown } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'

const DEPTS = ['Tech', 'HR', 'Sales', 'Finance', 'Operations', 'Marketing']
const STATUS_COLORS = { Open: 'badge-green', Closed: 'badge-red', Reopened: 'badge-amber' }

const empty = {
  title: '', company: 'HireAxis', department: 'Tech',
  hiringManager: '', positionType: 'New', openings: 1,
  replacingEmployee: '', experience: '', ctcBudget: '',
  skills: '', description: '', naukriUrl: '', recruiterIds: []
}

function Spinner() {
  return <div className="spinner" />
}

function notify(msg, type = 'success') {
  const el = document.createElement('div')
  el.className = `notif notif-${type === 'error' ? 'error' : type === 'info' ? 'info' : 'success'}`
  el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}

export default function Jobs() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'

  const [jobs, setJobs]         = useState([])
  const [users, setUsers]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [statusF, setStatusF]   = useState('')
  const [deptF, setDeptF]       = useState('')
  const [modal, setModal]       = useState(false)
  const [editId, setEditId]     = useState(null)
  const [form, setForm]         = useState(empty)
  const [saving, setSaving]     = useState(false)
  const [detail, setDetail]     = useState(null)
  const [detailCands, setDetailCands] = useState([])

  const load = async () => {
    setLoading(true)
    try {
      const [jr, ur] = await Promise.all([api.get('/jobs/'), api.get('/auth/users')])
      setJobs(jr.data); setUsers(ur.data)
    } catch (e) { notify(e.response?.data?.detail || 'Failed to load', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditId(null); setForm(empty); setModal(true) }
  const openEdit = (j) => {
    setEditId(j.id)
    setForm({ ...empty, ...j, skills: (j.skills || []).join(', '), recruiterIds: j.recruiterIds || [] })
    setModal(true)
  }

  const openDetail = async (j) => {
    setDetail(j)
    try { const r = await api.get(`/candidates/?job_id=${j.id}`); setDetailCands(r.data) } catch { setDetailCands([]) }
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const toggleRecruiter = (id) => {
    setForm(p => ({
      ...p,
      recruiterIds: p.recruiterIds.includes(id)
        ? p.recruiterIds.filter(r => r !== id)
        : [...p.recruiterIds, id]
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { notify('Job title required', 'error'); return }
    setSaving(true)
    try {
      const payload = {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        experience: parseFloat(form.experience) || 0,
        openings: parseInt(form.openings) || 1,
        ctcBudget: form.ctcBudget || null,
      }
      if (editId) { await api.put(`/jobs/${editId}`, payload); notify(`"${form.title}" updated`) }
      else { await api.post('/jobs/', payload); notify(`"${form.title}" created`) }
      setModal(false); load()
    } catch (e) { notify(e.response?.data?.detail || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  const changeStatus = async (id, newStatus) => {
    try {
      await api.patch(`/jobs/${id}/status`, { new_status: newStatus })
      notify(`Status → ${newStatus}`)
      load()
      if (detail?.id === id) setDetail(prev => ({ ...prev, status: newStatus }))
    } catch (e) { notify(e.response?.data?.detail || 'Failed', 'error') }
  }

  const deleteJob = async (id) => {
    if (!confirm('Delete this job requisition?')) return
    try { await api.delete(`/jobs/${id}`); notify('Job deleted', 'error'); load() }
    catch (e) { notify(e.response?.data?.detail || 'Delete failed', 'error') }
  }

  const filtered = jobs.filter(j => {
    const q = search.toLowerCase()
    return (!q || j.title.toLowerCase().includes(q) || j.department.toLowerCase().includes(q) || (j.hiringManager || '').toLowerCase().includes(q))
      && (!statusF || j.status === statusF)
      && (!deptF || j.department === deptF)
  })

  const recruiterName = (id) => users.find(u => u.id === id)?.name || ''
  const recruiters = users.filter(u => u.role === 'recruiter' && u.active !== false)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
        <div />
        {isAdmin && (
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={13} /> New Requisition
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-wrap">
          <Search size={14} className="search-icon" />
          <input className="input" placeholder="Search title, dept…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <select className="select" style={{ width: 130 }} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Status</option>
          {['Open', 'Closed', 'Reopened'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="select" style={{ width: 140 }} value={deptF} onChange={e => setDeptF(e.target.value)}>
          <option value="">All Departments</option>
          {DEPTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <span className="muted text-sm">{filtered.length} requisitions</span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-between" style={{ justifyContent: 'center', padding: '60px 0' }}>
          <Spinner />
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Briefcase size={40} />
          <h3>No job requisitions</h3>
          <p>{isAdmin ? 'Create your first requisition.' : 'No jobs assigned to you yet.'}</p>
        </div>
      ) : (
        <div className="jobs-grid">
          {filtered.map(j => {
            const recNames = (j.recruiterIds || []).map(recruiterName).filter(Boolean).join(', ') || 'Unassigned'
            return (
              <div key={j.id} className="job-card" onClick={() => openDetail(j)}>
                <div className="flex justify-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="job-card-title">{j.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--accent2)', fontWeight: 500, marginTop: 1 }}>{j.company || 'HireAxis'}</div>
                  </div>
                  <span className={`badge ${STATUS_COLORS[j.status] || 'badge-gray'}`}>{j.status}</span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 5 }}>
                  {j.department} · {j.positionType || 'New'}
                  {(j.openings || 1) > 1 ? ` · ${j.openings} openings` : ''}
                </div>
                <div className="job-meta">
                  <span className="badge badge-gray">👤 {j.hiringManager || 'TBD'}</span>
                  <span className="badge badge-blue">{j.candidateCount || 0} candidates</span>
                  {j.naukriUrl && <span className="badge badge-orange">Naukri</span>}
                </div>
                <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text3)' }}>
                  Opened {j.openDate || j.open_date || '—'} · Recruiter: {recNames}
                </div>
                {isAdmin && (
                  <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap' }} onClick={e => e.stopPropagation()}>
                    <button className="btn btn-ghost btn-sm" onClick={() => openEdit(j)}>✏ Edit</button>
                    {j.status === 'Open' && <button className="btn btn-ghost btn-sm" onClick={() => changeStatus(j.id, 'Closed')}>Close</button>}
                    {j.status === 'Closed' && <button className="btn btn-success btn-sm" onClick={() => changeStatus(j.id, 'Reopened')}>Reopen</button>}
                    {j.status === 'Reopened' && <button className="btn btn-ghost btn-sm" onClick={() => changeStatus(j.id, 'Closed')}>Close</button>}
                    <button className="btn btn-danger btn-sm" onClick={() => deleteJob(j.id)}>Delete</button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal modal-xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{detail.title}</div>
                <div style={{ color: 'var(--accent2)', fontSize: 12, fontWeight: 500, marginTop: 1 }}>{detail.company}</div>
              </div>
              <div className="flex gap-2 items-center">
                <span className={`badge ${STATUS_COLORS[detail.status] || 'badge-gray'}`}>{detail.status}</span>
                <button className="close-btn" onClick={() => setDetail(null)}>✕</button>
              </div>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item"><div className="detail-label">Department</div><div className="detail-value">{detail.department}</div></div>
                <div className="detail-item"><div className="detail-label">Hiring Manager</div><div className="detail-value">{detail.hiringManager || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Position Type</div><div className="detail-value">{detail.positionType || 'New'}</div></div>
                <div className="detail-item"><div className="detail-label">Openings</div><div className="detail-value">{detail.openings || 1}</div></div>
                <div className="detail-item"><div className="detail-label">Experience</div><div className="detail-value">{detail.experience ? `${detail.experience}+ yrs` : '—'}</div></div>
                <div className="detail-item"><div className="detail-label">CTC Budget</div><div className="detail-value">{detail.ctcBudget ? `${detail.ctcBudget} LPA` : '—'}</div></div>
              </div>
              {detail.skills?.length > 0 && (
                <div>
                  <div className="detail-label" style={{ marginBottom: 8 }}>Required Skills</div>
                  <div className="skills-wrap">{detail.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}</div>
                </div>
              )}
              {detail.description && (
                <div>
                  <div className="detail-label" style={{ marginBottom: 5 }}>Description</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{detail.description}</div>
                </div>
              )}
              <div>
                <div className="detail-label" style={{ marginBottom: 8 }}>Candidates ({detailCands.length})</div>
                {detailCands.length === 0 ? (
                  <div style={{ color: 'var(--text3)', fontSize: 13 }}>No candidates linked.</div>
                ) : (
                  detailCands.slice(0, 5).map(c => (
                    <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                      <div className="avatar" style={{ fontSize: 11 }}>{c.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.designation || c.role} · {c.experience}yr</div>
                      </div>
                      <span className={`badge badge-${c.status === 'Hired' ? 'green' : c.status === 'Rejected' ? 'red' : 'blue'}`}>{c.status}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="modal-footer">
              {isAdmin && <button className="btn btn-ghost" onClick={() => { setDetail(null); openEdit(detail) }}>✏ Edit Job</button>}
              {isAdmin && detail.status === 'Open' && <button className="btn btn-danger" onClick={() => changeStatus(detail.id, 'Closed')}>Close Job</button>}
              {isAdmin && detail.status === 'Closed' && <button className="btn btn-success" onClick={() => changeStatus(detail.id, 'Reopened')}>Reopen</button>}
              <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div className="modal modal-xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{editId ? 'Edit Job Requisition' : 'New Job Requisition'}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{editId ? form.title : 'Fill in the requisition details'}</div>
              </div>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="section-sep"><div className="section-sep-line" /><div className="section-sep-text">Basic Info</div><div className="section-sep-line" /></div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Job Title *</div><input className="input" required value={form.title} onChange={f('title')} placeholder="e.g. Senior React Developer" /></div>
                  <div className="form-group"><div className="label">Company</div><input className="input" value={form.company} onChange={f('company')} /></div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Department *</div>
                    <select className="select" value={form.department} onChange={f('department')}>
                      {DEPTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><div className="label">Hiring Manager</div><input className="input" value={form.hiringManager} onChange={f('hiringManager')} placeholder="e.g. Rajan Kumar" /></div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Position Type</div>
                    <select className="select" value={form.positionType} onChange={f('positionType')}>
                      <option>New</option><option>Replacement</option>
                    </select>
                  </div>
                  <div className="form-group"><div className="label">No. of Openings</div><input className="input" type="number" min="1" value={form.openings} onChange={f('openings')} /></div>
                </div>
                {form.positionType === 'Replacement' && (
                  <div className="form-group" style={{ background: 'var(--amber-bg)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--r-sm)', padding: 12 }}>
                    <div className="label">Replacing Employee Name *</div>
                    <input className="input" value={form.replacingEmployee} onChange={f('replacingEmployee')} placeholder="Name of employee being replaced" />
                  </div>
                )}
                <div className="section-sep"><div className="section-sep-line" /><div className="section-sep-text">Requirements</div><div className="section-sep-line" /></div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Min. Experience (yrs)</div><input className="input" type="number" min="0" value={form.experience} onChange={f('experience')} placeholder="3" /></div>
                  <div className="form-group"><div className="label">CTC Budget (LPA)</div><input className="input" type="number" min="0" value={form.ctcBudget} onChange={f('ctcBudget')} placeholder="25" /></div>
                </div>
                <div className="form-group"><div className="label">Required Skills (comma separated)</div><input className="input" value={form.skills} onChange={f('skills')} placeholder="React, TypeScript, Node.js" /></div>
                <div className="form-group"><div className="label">Job Description</div><textarea className="textarea" rows={3} value={form.description} onChange={f('description')} /></div>
                <div className="section-sep"><div className="section-sep-line" /><div className="section-sep-text">Assignment</div><div className="section-sep-line" /></div>
                <div className="form-group">
                  <div className="label">Assign Recruiters</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, padding: 12, background: 'var(--bg3)', borderRadius: 'var(--r-sm)', border: '1px solid var(--border)' }}>
                    {recruiters.length === 0 ? <span style={{ color: 'var(--text3)', fontSize: 12 }}>No recruiters yet.</span> : recruiters.map(r => (
                      <label key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer', padding: '4px 8px', borderRadius: 4, background: 'var(--bg4)' }}>
                        <input type="checkbox" checked={form.recruiterIds.includes(r.id)} onChange={() => toggleRecruiter(r.id)} style={{ accentColor: 'var(--accent)' }} />
                        {r.name}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Save Changes' : 'Create Requisition'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
