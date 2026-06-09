import { useEffect, useState } from 'react'
import { Mail, Send, Search } from 'lucide-react'
import api from '../lib/api'
import { Btn } from '../components/ui/Field'

const templates = {
  shortlist: { subject: 'You have been shortlisted!', body: 'Dear {name},\n\nCongratulations! We are pleased to inform you that you have been shortlisted for the position of {job}.\n\nWe will reach out shortly with further details.\n\nBest regards,\nHireAxis HR Team' },
  interview: { subject: 'Interview Scheduled — {job}', body: 'Dear {name},\n\nWe are pleased to schedule your interview for the position of {job}.\n\nDate: {date}\nMode: Online\n\nPlease confirm your availability.\n\nBest regards,\nHireAxis HR Team' },
  offer:     { subject: 'Offer Letter — {job}', body: 'Dear {name},\n\nWe are delighted to offer you the position of {job} at HireAxis.\n\nPlease find the offer details attached.\n\nBest regards,\nHireAxis HR Team' },
  reject:    { subject: 'Application Update — {job}', body: 'Dear {name},\n\nThank you for your interest in the {job} position at HireAxis.\n\nAfter careful consideration, we regret to inform you that we will not be moving forward at this time.\n\nBest regards,\nHireAxis HR Team' },
}

export default function EmailHub() {
  const [candidates, setCandidates] = useState([])
  const [selected, setSelected]     = useState([])
  const [subject, setSubject]       = useState('')
  const [body, setBody]             = useState('')
  const [search, setSearch]         = useState('')
  const [sending, setSending]       = useState(false)
  const [result, setResult]         = useState(null)
  const [tplKey, setTplKey]         = useState('')

  useEffect(() => { api.get('/candidates/').then((r) => setCandidates(r.data)) }, [])

  const applyTemplate = (key) => { setTplKey(key); setSubject(templates[key].subject); setBody(templates[key].body) }

  const toggleCandidate = (id) => setSelected((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id])
  const filtered = candidates.filter((c) => c.name?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()))

  const handleSend = async () => {
    if (!selected.length || !subject || !body) return
    setSending(true); setResult(null)
    try {
      const res = await api.post('/email/send-bulk', { candidate_ids: selected, subject, body })
      setResult({ ok: true, msg: res.data.message || `Sent to ${selected.length} candidates` })
      setSelected([])
    } catch (e) {
      setResult({ ok: false, msg: e.response?.data?.detail || 'Failed to send emails' })
    } finally { setSending(false) }
  }

  const inputStyle = { width: '100%', padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13 }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Email Hub</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Send bulk emails to candidates</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Recipients */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Select Recipients</span>
            <button onClick={() => setSelected(filtered.length === selected.length ? [] : filtered.map((c) => c.id))}
              style={{ background: 'none', border: 'none', color: 'var(--accent2)', fontSize: 12, cursor: 'pointer' }}>
              {selected.length === filtered.length ? 'Deselect all' : 'Select all'}
            </button>
          </div>
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 24, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" style={{ ...inputStyle, paddingLeft: 30 }} />
          </div>
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {filtered.map((c) => (
              <label key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', cursor: 'pointer', borderBottom: '1px solid var(--border)', transition: 'background 0.1s' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg3)'}
                onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                <input type="checkbox" checked={selected.includes(c.id)} onChange={() => toggleCandidate(c.id)} style={{ accentColor: 'var(--accent)' }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.email}</div>
                </div>
              </label>
            ))}
          </div>
          {selected.length > 0 && (
            <div style={{ padding: '10px 20px', background: 'var(--accent-glow)', borderTop: '1px solid rgba(124,106,255,0.2)', fontSize: 12, color: 'var(--accent2)', fontWeight: 500 }}>
              {selected.length} recipient{selected.length > 1 ? 's' : ''} selected
            </div>
          )}
        </div>

        {/* Compose */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Compose Email</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 8 }}>Quick Templates</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[['shortlist','Shortlist'],['interview','Interview'],['offer','Offer'],['reject','Reject']].map(([k, l]) => (
                  <button key={k} onClick={() => applyTemplate(k)} style={{ padding: '5px 12px', borderRadius: 'var(--r-sm)', border: 'none', fontSize: 12, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 500, background: tplKey === k ? 'var(--accent)' : 'var(--bg4)', color: tplKey === k ? '#fff' : 'var(--text2)', transition: 'all 0.15s' }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Subject</div>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Email subject…" style={inputStyle} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Body</div>
              <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Use {name}, {job}, {date} as placeholders…"
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: 12 }} />
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>Placeholders: {'{name}'}, {'{job}'}, {'{date}'}</div>
            </div>

            {result && (
              <div style={{ padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: 13, background: result.ok ? 'var(--green-bg)' : 'var(--red-bg)', color: result.ok ? 'var(--green)' : 'var(--red)', border: `1px solid ${result.ok ? 'rgba(34,211,160,0.2)' : 'rgba(255,79,114,0.2)'}` }}>
                {result.msg}
              </div>
            )}

            <button onClick={handleSend} disabled={sending || !selected.length || !subject || !body}
              style={{ ...Btn.primary, justifyContent: 'center', padding: 12, opacity: (sending || !selected.length || !subject || !body) ? 0.5 : 1 }}>
              <Send size={14} />
              {sending ? 'Sending…' : `Send to ${selected.length || 0} recipient${selected.length !== 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
