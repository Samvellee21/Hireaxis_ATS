import { useEffect, useState } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import api from '../lib/api'

const STATUSES = ['New', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected']
const DEPTS = ['Tech', 'HR', 'Sales', 'Finance', 'Operations', 'Marketing']
const STATUS_BADGE = { New: 'badge-blue', Screening: 'badge-purple', Interview: 'badge-amber', Offer: 'badge-green', Hired: 'badge-green', Rejected: 'badge-red' }

const empty = {
  name: '', email: '', phone: '', jobId: '', role: '', department: 'Tech',
  designation: '', experience: '', ctcCurrent: '', ctcExpected: '', ctcUnit: 'LPA',
  noticePeriod: '', skills: '', source: 'Manual', notes: '', score: 70
}

function notify(msg, type = 'success') {
  const el = document.createElement('div')
  el.className = `notif notif-${type}`
  el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}

function ScoreBar({ score }) {
  if (score == null) return <span style={{ color: 'var(--text3)', fontSize: 12 }}>—</span>
  const color = score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--red)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div className="score-bar"><div className="score-fill" style={{ width: `${score}%`, background: color }} /></div>
      <span style={{ fontSize: 11, color, fontWeight: 600 }}>{score}%</span>
    </div>
  )
}

export default function Candidates() {
  const [candidates, setCandidates] = useState([])
  const [jobs, setJobs]             = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [statusF, setStatusF]       = useState('')
  const [deptF, setDeptF]           = useState('')
  const [modal, setModal]           = useState(false)
  const [editId, setEditId]         = useState(null)
  const [form, setForm]             = useState(empty)
  const [saving, setSaving]         = useState(false)
  const [detail, setDetail]         = useState(null)
  const [detailInterviews, setDetailInterviews] = useState([])
  const [stageNote, setStageNote]   = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [cr, jr] = await Promise.all([api.get('/candidates/'), api.get('/jobs/')])
      setCandidates(cr.data); setJobs(jr.data)
    } catch { notify('Failed to load', 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openDetail = async (c) => {
    setDetail(c); setStageNote('')
    try { const r = await api.get(`/interviews/?candidate_id=${c.id}`); setDetailInterviews(r.data) } catch { setDetailInterviews([]) }
  }

  const openCreate = () => { setEditId(null); setForm(empty); setModal(true) }
  const openEdit = (c) => {
    setEditId(c.id)
    setForm({ ...empty, ...c, skills: (c.skills || []).join(', ') })
    setModal(true)
  }

  const f = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { notify('Name required', 'error'); return }
    setSaving(true)
    try {
      const payload = { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean), experience: parseFloat(form.experience) || 0 }
      if (editId) { await api.put(`/candidates/${editId}`, payload); notify('Candidate updated') }
      else { await api.post('/candidates/', payload); notify('Candidate added') }
      setModal(false); load()
    } catch (e) { notify(e.response?.data?.detail || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this candidate?')) return
    try { await api.delete(`/candidates/${id}`); notify('Deleted', 'error'); load() }
    catch (e) { notify(e.response?.data?.detail || 'Delete failed', 'error') }
  }

  const changeStage = async (id, newStatus) => {
    try {
      await api.patch(`/candidates/${id}/stage`, { new_status: newStatus, note: stageNote })
      notify(`Stage → ${newStatus}`)
      setDetail(prev => ({ ...prev, status: newStatus }))
      setStageNote('')
      load()
    } catch (e) { notify(e.response?.data?.detail || 'Failed', 'error') }
  }

  const jobTitle = (id) => jobs.find(j => j.id === id)?.title || '—'

  const filtered = candidates.filter(c => {
    const q = search.toLowerCase()
    return (!q || c.name.toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (c.role || '').toLowerCase().includes(q))
      && (!statusF || c.status === statusF)
      && (!deptF || c.department === deptF)
  })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
        <div />
        <button className="btn btn-primary btn-sm" onClick={openCreate}><Plus size={13} /> Add Candidate</button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-wrap">
          <Search size={14} className="search-icon" />
          <input className="input" placeholder="Search name, email, role…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <select className="select" style={{ width: 140 }} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="select" style={{ width: 140 }} value={deptF} onChange={e => setDeptF(e.target.value)}>
          <option value="">All Departments</option>
          {DEPTS.map(d => <option key={d}>{d}</option>)}
        </select>
        <span className="muted text-sm">{filtered.length} candidates</span>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><Users size={40} /><h3>No candidates</h3><p>Add your first candidate to get started.</p></div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {['Name', 'Role / Dept', 'Experience', 'CTC', 'Notice', 'Status', 'Score'].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} onClick={() => openDetail(c)}>
                    <td>
                      <div style={{ fontWeight: 500 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.email || ''}</div>
                    </td>
                    <td>
                      <div>{c.role || '—'}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.department || ''}</div>
                    </td>
                    <td>{c.experience != null ? `${c.experience} yr` : '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>
                      {c.ctcCurrent ? `${c.ctcCurrent} → ${c.ctcExpected || '?'} ${c.ctcUnit || 'LPA'}` : '—'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text2)' }}>{c.noticePeriod || '—'}</td>
                    <td><span className={`badge ${STATUS_BADGE[c.status] || 'badge-gray'}`}>{c.status}</span></td>
                    <td><ScoreBar score={c.score} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal modal-xl" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{detail.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>{detail.email}</div>
              </div>
              <div className="flex gap-2 items-center">
                <span className={`badge ${STATUS_BADGE[detail.status] || 'badge-gray'}`}>{detail.status}</span>
                <button className="close-btn" onClick={() => setDetail(null)}>✕</button>
              </div>
            </div>
            <div className="modal-body">
              {/* Status progression */}
              <div className="status-steps">
                {STATUSES.map(s => {
                  const idx = STATUSES.indexOf(s), cur = STATUSES.indexOf(detail.status)
                  return (
                    <div key={s} className={`status-step ${idx < cur ? 'done' : idx === cur ? 'current' : ''}`}
                      onClick={() => changeStage(detail.id, s)}>{s}</div>
                  )
                })}
              </div>

              <div className="detail-grid">
                <div className="detail-item"><div className="detail-label">Role</div><div className="detail-value">{detail.role || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Department</div><div className="detail-value">{detail.department || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Experience</div><div className="detail-value">{detail.experience != null ? `${detail.experience} yrs` : '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Notice Period</div><div className="detail-value">{detail.noticePeriod || '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Current CTC</div><div className="detail-value">{detail.ctcCurrent ? `${detail.ctcCurrent} ${detail.ctcUnit || 'LPA'}` : '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Expected CTC</div><div className="detail-value">{detail.ctcExpected ? `${detail.ctcExpected} ${detail.ctcUnit || 'LPA'}` : '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Applied For</div><div className="detail-value">{detail.jobId ? jobTitle(detail.jobId) : '—'}</div></div>
                <div className="detail-item"><div className="detail-label">Source</div><div className="detail-value">{detail.source || '—'}</div></div>
              </div>

              {detail.skills?.length > 0 && (
                <div>
                  <div className="detail-label" style={{ marginBottom: 6 }}>Skills</div>
                  <div className="skills-wrap">{detail.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}</div>
                </div>
              )}

              {/* Stage change note */}
              <div className="form-group">
                <div className="label">Note for stage change</div>
                <input className="input" value={stageNote} onChange={e => setStageNote(e.target.value)} placeholder="Optional note…" />
              </div>

              {/* Interview timeline */}
              {detailInterviews.length > 0 && (
                <div>
                  <div className="detail-label" style={{ marginBottom: 8 }}>Interview Rounds</div>
                  <div className="interview-timeline">
                    {detailInterviews.map((iv, i) => (
                      <div key={iv.id} className="interview-round">
                        <div className="interview-round-line">
                          <div className={`interview-round-dot ${iv.status === 'Completed' ? 'done' : iv.status === 'Cancelled' ? 'rejected' : ''}`} />
                          {i < detailInterviews.length - 1 && <div className="interview-round-connector" />}
                        </div>
                        <div className="interview-round-body">
                          <div className="flex justify-between items-center">
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{iv.round}</div>
                            <span className={`badge ${iv.status === 'Completed' ? 'badge-green' : iv.status === 'Scheduled' ? 'badge-blue' : 'badge-red'}`}>{iv.status}</span>
                          </div>
                          {iv.scheduled_at && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>{new Date(iv.scheduled_at).toLocaleString()}</div>}
                          {iv.rating && <div style={{ fontSize: 12, color: 'var(--amber)', marginTop: 4 }}>{'★'.repeat(iv.rating)}{'☆'.repeat(5 - iv.rating)}</div>}
                          {iv.feedback && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>{iv.feedback}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {detail.notes && (
                <div>
                  <div className="detail-label" style={{ marginBottom: 5 }}>Notes</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{detail.notes}</div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => { setDetail(null); openEdit(detail) }}>✏ Edit</button>
              <button className="btn btn-danger" onClick={() => { setDetail(null); handleDelete(detail.id) }}>Delete</button>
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
              <div className="modal-title">{editId ? 'Edit Candidate' : 'Add Candidate'}</div>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="input-row">
                  <div className="form-group"><div className="label">Full Name *</div><input className="input" required value={form.name} onChange={f('name')} /></div>
                  <div className="form-group"><div className="label">Email</div><input className="input" type="email" value={form.email} onChange={f('email')} /></div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Phone</div><input className="input" value={form.phone} onChange={f('phone')} /></div>
                  <div className="form-group"><div className="label">Applied For (Job)</div>
                    <select className="select" value={form.jobId} onChange={f('jobId')}>
                      <option value="">Select Job</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                  </div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Role / Designation</div><input className="input" value={form.role} onChange={f('role')} placeholder="e.g. Senior Developer" /></div>
                  <div className="form-group"><div className="label">Department</div>
                    <select className="select" value={form.department} onChange={f('department')}>
                      {DEPTS.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Experience (yrs)</div><input className="input" type="number" min="0" step="0.5" value={form.experience} onChange={f('experience')} /></div>
                  <div className="form-group"><div className="label">Notice Period</div><input className="input" value={form.noticePeriod} onChange={f('noticePeriod')} placeholder="e.g. 30 days" /></div>
                </div>
                <div className="input-row-3">
                  <div className="form-group"><div className="label">Current CTC</div><input className="input" value={form.ctcCurrent} onChange={f('ctcCurrent')} placeholder="e.g. 12" /></div>
                  <div className="form-group"><div className="label">Expected CTC</div><input className="input" value={form.ctcExpected} onChange={f('ctcExpected')} placeholder="e.g. 18" /></div>
                  <div className="form-group"><div className="label">Unit</div>
                    <select className="select" value={form.ctcUnit} onChange={f('ctcUnit')}>
                      <option>LPA</option><option>Monthly</option>
                    </select>
                  </div>
                </div>
                <div className="form-group"><div className="label">Skills (comma separated)</div><input className="input" value={form.skills} onChange={f('skills')} placeholder="React, Node.js, Python" /></div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Source</div>
                    <select className="select" value={form.source} onChange={f('source')}>
                      {['Manual', 'LinkedIn', 'Naukri', 'Referral', 'Job Board', 'Walk-in'].map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><div className="label">Score (0–100)</div><input className="input" type="number" min="0" max="100" value={form.score} onChange={f('score')} /></div>
                </div>
                <div className="form-group"><div className="label">Notes</div><textarea className="textarea" rows={2} value={form.notes} onChange={f('notes')} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editId ? 'Save Changes' : 'Add Candidate'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
