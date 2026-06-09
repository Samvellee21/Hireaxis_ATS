import { useEffect, useState } from 'react'
import api from '../lib/api'
import Badge from '../components/ui/Badge'

const stages = ['New', 'Screening', 'Interview', 'Offer', 'Rejected']
const stageColors = {
  New:       'var(--blue)',
  Screening: 'var(--amber)',
  Interview: 'var(--accent2)',
  Offer:     'var(--green)',
  Rejected:  'var(--red)',
}
const statusVariant = { New: 'blue', Screening: 'yellow', Interview: 'purple', Offer: 'green', Rejected: 'red' }

export default function Pipeline() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    api.get('/candidates/').then((r) => setCandidates(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
      <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
    </div>
  )

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Pipeline Board</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>{candidates.length} candidates across all stages</div>
      </div>

      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8 }}>
        {stages.map((stage) => {
          const stageCandidates = candidates.filter((c) => c.status === stage)
          return (
            <div key={stage} style={{ flexShrink: 0, width: 210, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r)', display: 'flex', flexDirection: 'column' }}>
              {/* Column header */}
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700, color: stageColors[stage] }}>{stage}</div>
                <div style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 10, padding: '2px 8px', fontSize: 11, fontWeight: 600, color: 'var(--text2)' }}>
                  {stageCandidates.length}
                </div>
              </div>

              {/* Cards */}
              <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minHeight: 80 }}>
                {stageCandidates.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '20px 10px', color: 'var(--text3)', fontSize: 12 }}>No candidates</div>
                ) : (
                  stageCandidates.map((c) => (
                    <div key={c.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: 12, cursor: 'pointer', transition: 'border-color 0.15s' }}
                      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
                      onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                      <div style={{ fontWeight: 500, fontSize: 13, marginBottom: 2 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>{c.role || ''}</div>
                      {c.skills?.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
                          {c.skills.slice(0, 2).map((s) => (
                            <span key={s} style={{ fontSize: 10, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 20, padding: '1px 6px', color: 'var(--text2)' }}>{s}</span>
                          ))}
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                        <span style={{ fontSize: 10, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 7px', color: 'var(--text3)' }}>
                          {c.experience != null ? `${c.experience}yr` : c.source || ''}
                        </span>
                        {c.matchScore != null && (
                          <span style={{ fontSize: 11, fontWeight: 600, color: c.matchScore >= 80 ? 'var(--green)' : c.matchScore >= 60 ? 'var(--amber)' : 'var(--red)' }}>
                            {c.matchScore}%
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
