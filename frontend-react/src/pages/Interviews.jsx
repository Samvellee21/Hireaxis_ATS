import { useEffect, useState } from 'react'
import { Plus, Search, CalendarCheck, Trash2, Clock, User, MessageSquare } from 'lucide-react'
import api from '../lib/api'

const STATUS_BADGE = { Scheduled: 'badge-blue', Completed: 'badge-green', Cancelled: 'badge-red', 'No Show': 'badge-amber' }
const ROUNDS = ['HR Screening', 'Technical 1', 'Technical 2', 'Managerial', 'Final']
const STATUSES = ['Scheduled', 'Completed', 'Cancelled', 'No Show']

const emptyForm = { candidateId: '', jobId: '', roundName: 'Technical 1', interviewer: '', date: '', status: 'Scheduled', notes: '' }
const emptyFeedback = { rating: 3, feedback: '', recommendation: 'Proceed', status: 'Completed' }

function notify(msg, type = 'success') {
  const el = document.createElement('div')
  el.className = `notif notif-${type}`
  el.textContent = msg
  document.body.appendChild(el)
  setTimeout(() => el.remove(), 3000)
}

export default function Interviews() {
  const [interviews, setInterviews] = useState([])
  const [candidates, setCandidates] = useState([])
  const [jobs, setJobs]             = useState([])
  const [loading, setLoading]       = useState(true)
  const [search, setSearch]         = useState('')
  const [modal, setModal]           = useState(false)
  const [fbModal, setFbModal]       = useState(false)
  const [fbTarget, setFbTarget]     = useState(null)
  const [form, setForm]             = useState(emptyForm)
  const [fb, setFb]                 = useState(emptyFeedback)
  const [saving, setSaving]         = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [iv, c, j] = await Promise.all([api.get('/interviews/'), api.get('/candidates/'), api.get('/jobs/')])
      setInterviews(iv.data); setCandidates(c.data); setJobs(j.data)
    } catch { notify('Failed to load', 'error') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openCreate  = () => { setForm(emptyForm); setModal(true) }
  const openFeedback = (iv) => { setFbTarget(iv); setFb({ ...emptyFeedback, rating: iv.rating || 3, feedback: iv.feedback || '', recommendation: iv.recommendation || 'Proceed' }); setFbModal(true) }
  const f  = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))
  const ff = (k) => (e) => setFb(p => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.candidateId) { notify('Select a candidate', 'error'); return }
    setSaving(true)
    try {
      await api.post('/interviews/', form)
      notify('Interview scheduled'); setModal(false); load()
    } catch (e) { notify(e.response?.data?.detail || 'Failed', 'error') }
    finally { setSaving(false) }
  }

  const handleFeedback = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await api.patch(`/interviews/${fbTarget.id}/feedback`, fb)
      notify('Feedback saved'); setFbModal(false); load()
    } catch (e) { notify(e.response?.data?.detail || 'Failed', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this interview?')) return
    try { await api.delete(`/interviews/${id}`); notify('Deleted', 'error'); load() }
    catch (e) { notify(e.response?.data?.detail || 'Delete failed', 'error') }
  }

  const getName = (id) => candidates.find(c => c.id === id)?.name || '—'
  const getJob  = (id) => jobs.find(j => j.id === id)?.title || '—'

  const filtered = interviews.filter(iv => {
    const q = search.toLowerCase()
    return !q || getName(iv.candidateId).toLowerCase().includes(q) || (iv.interviewer || '').toLowerCase().includes(q)
  })

  return (
    <div>
      <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, color: 'var(--text3)' }}>{interviews.length} scheduled</div>
        <button className="btn btn-primary btn-sm" onClick={openCreate}><Plus size={13} /> Schedule Interview</button>
      </div>

      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
        <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by candidate or interviewer…"
          style={{ maxWidth: 380, paddingLeft: 34 }} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}><div className="spinner" /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><CalendarCheck size={40} /><h3>No interviews</h3><p>Schedule your first interview.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {filtered.map((iv, idx) => (
            <div key={iv.id} style={{ display: 'flex', gap: 14, paddingBottom: 0 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', border: `2px solid var(--accent)`, background: 'var(--bg)', flexShrink: 0, marginTop: 18 }} />
                {idx < filtered.length - 1 && <div style={{ width: 2, background: 'var(--border)', flex: 1, minHeight: 20 }} />}
              </div>
              <div className="card" style={{ flex: 1, marginBottom: 10, padding: 14, transition: 'border-color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600 }}>{getName(iv.candidateId)}</span>
                      <span className={`badge ${STATUS_BADGE[iv.status] || 'badge-gray'}`}>{iv.status}</span>
                      <span style={{ fontSize: 11, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 8px', color: 'var(--text2)' }}>{iv.roundName}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 4 }}>{iv.jobId ? getJob(iv.jobId) : ''}</div>
                    <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
                      {iv.date && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text3)' }}><Clock size={11} />{iv.date}</span>}
                      {iv.interviewer && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text3)' }}><User size={11} />{iv.interviewer}</span>}
                      {iv.rating && <span style={{ fontSize: 11, color: 'var(--amber)' }}>★ {iv.rating}/5</span>}
                    </div>
                    {iv.feedback && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text2)', background: 'var(--bg4)', padding: '6px 10px', borderRadius: 'var(--r-sm)' }}>{iv.feedback}</div>}
                    {iv.notes && <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text3)' }}>{iv.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                    <button onClick={() => openFeedback(iv)} title="Add Feedback"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 4, color: 'var(--text3)' }}><MessageSquare size={13} /></button>
                    <button onClick={() => handleDelete(iv.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, borderRadius: 4, color: 'var(--text3)' }}><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Modal */}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Schedule Interview</div>
              <button className="close-btn" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="input-row">
                  <div className="form-group"><div className="label">Candidate *</div>
                    <select className="select" required value={form.candidateId} onChange={f('candidateId')}>
                      <option value="">Select Candidate</option>
                      {candidates.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><div className="label">Job (optional)</div>
                    <select className="select" value={form.jobId} onChange={f('jobId')}>
                      <option value="">Select Job</option>
                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                  </div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Round *</div>
                    <select className="select" value={form.roundName} onChange={f('roundName')}>
                      {ROUNDS.map(r => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="form-group"><div className="label">Date *</div>
                    <input className="input" required type="date" value={form.date} onChange={f('date')} />
                  </div>
                </div>
                <div className="input-row">
                  <div className="form-group"><div className="label">Interviewer *</div>
                    <input className="input" required value={form.interviewer} onChange={f('interviewer')} placeholder="Interviewer name" />
                  </div>
                  <div className="form-group"><div className="label">Status</div>
                    <select className="select" value={form.status} onChange={f('status')}>
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><div className="label">Notes</div>
                  <textarea className="textarea" rows={2} value={form.notes} onChange={f('notes')} placeholder="Any notes…" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Schedule'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {fbModal && fbTarget && (
        <div className="modal-backdrop" onClick={() => setFbModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Submit Feedback — {getName(fbTarget.candidateId)}</div>
              <button className="close-btn" onClick={() => setFbModal(false)}>✕</button>
            </div>
            <form onSubmit={handleFeedback}>
              <div className="modal-body">
                <div className="input-row">
                  <div className="form-group"><div className="label">Rating (1–5)</div>
                    <input className="input" type="number" min={1} max={5} value={fb.rating} onChange={ff('rating')} />
                  </div>
                  <div className="form-group"><div className="label">Recommendation</div>
                    <select className="select" value={fb.recommendation} onChange={ff('recommendation')}>
                      {['Proceed', 'Hold', 'Reject'].map(r => <option key={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group"><div className="label">Feedback *</div>
                  <textarea className="textarea" required rows={3} value={fb.feedback} onChange={ff('feedback')} placeholder="Provide interview feedback…" />
                </div>
                <div className="form-group"><div className="label">Final Status</div>
                  <select className="select" value={fb.status} onChange={ff('status')}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setFbModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Submit Feedback'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
