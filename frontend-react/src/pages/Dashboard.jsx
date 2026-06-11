import { useEffect, useState } from 'react'
import api from '../lib/api'
import Badge from '../components/ui/Badge'

const statusVariant = { New: 'blue', Screening: 'purple', Interview: 'yellow', Offer: 'green', Hired: 'green', Rejected: 'red' }

function StatCard({ label, value, sub, color }) {
  const colors = {
    purple: 'var(--accent)',
    green:  'var(--green)',
    amber:  'var(--amber)',
    blue:   'var(--blue)',
  }
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20, display: 'flex', flexDirection: 'column', gap: 8, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: colors[color] || colors.purple }} />
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text3)' }}>{label}</div>
      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 28, fontWeight: 800, lineHeight: 1 }}>{value ?? 'N/A'}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{sub}</div>}
    </div>
  )
}

function ScoreBar({ pct }) {
  const color = pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--amber)' : 'var(--red)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 80, height: 4, background: 'var(--bg4)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2 }} />
      </div>
      <span style={{ fontSize: 12, color, fontWeight: 600 }}>{pct}%</span>
    </div>
  )
}

export default function Dashboard() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/').then((r) => setData(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
      <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
    </div>
  )

  const funnel   = data?.funnel || {}
  const jobs     = data?.jobs   || {}
  const recent   = data?.recentCandidates || []
  const activity = data?.activity || []
  const offers   = (funnel['Offer'] || 0) + (funnel['Hired'] || 0)
  const rejected = funnel['Rejected'] || 0

  const funnelStages = [
    { label: 'New',        color: 'var(--blue)' },
    { label: 'Screening',  color: 'var(--accent)' },
    { label: 'Interview',  color: 'var(--amber)' },
    { label: 'Offer',      color: 'var(--green)' },
    { label: 'Hired',      color: 'var(--green)' },
    { label: 'Rejected',   color: 'var(--red)' },
  ]
  const totalFunnel = Object.values(funnel).reduce((a, b) => a + b, 0)

  return (
    <div>
      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        <StatCard label="Total Candidates" value={data?.totalCandidates}                     sub={`${totalFunnel} active pipeline`} color="purple" />
        <StatCard label="Open Jobs"        value={jobs.open}                                 sub={`${jobs.closed ?? 0} closed`}    color="blue" />
        <StatCard label="Avg. Time to Hire" value={data?.avgTimeToHire ? `${data.avgTimeToHire}d` : 'N/A'} sub="tracked from open date"  color="amber" />
        <StatCard label="Offers Made"      value={offers}                                    sub={`${rejected} rejected`}           color="green" />
      </div>

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Left: recent candidates */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 15, fontWeight: 700 }}>Recent Candidates</span>
            <a href="/candidates" style={{ fontSize: 12, color: 'var(--accent2)', textDecoration: 'none' }}>View all →</a>
          </div>
          {recent.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text3)', fontSize: 13 }}>No candidates yet</div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Name', 'Role', 'CTC', 'Status', 'Score'].map((h) => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text3)', background: 'var(--bg3)', borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recent.map((c, i) => {
                    const score = c.matchScore ?? c.score ?? null
                    return (
                      <tr key={c.id || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s', cursor: 'default' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg3)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                        <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                          {c.email && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{c.email}</div>}
                        </td>
                        <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text2)', verticalAlign: 'middle' }}>{c.role || 'Unknown'}</td>
                        <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text2)', verticalAlign: 'middle' }}>
                          {c.ctcCurrent && c.ctcExpected ? `${c.ctcCurrent} LPA → ${c.ctcExpected} LPA` : '—'}
                        </td>
                        <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                          <Badge variant={statusVariant[c.status] || 'default'}>{c.status || '—'}</Badge>
                        </td>
                        <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                          {score != null ? <ScoreBar pct={Math.round(score)} /> : <span style={{ color: 'var(--text3)', fontSize: 12 }}>—</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Pipeline overview */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20 }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Pipeline Overview</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {funnelStages.map(({ label, color }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                    <span style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                    <div style={{ flex: 1, height: 4, background: 'var(--bg4)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: totalFunnel ? `${((funnel[label] || 0) / totalFunnel) * 100}%` : '0%', background: color, borderRadius: 2, transition: 'width 0.4s' }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, minWidth: 16, textAlign: 'right' }}>{funnel[label] || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity feed */}
          {activity.length > 0 && (
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20 }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Activity Feed</div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {activity.slice(0, 6).map((a, i) => (
                  <div key={a.id || i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 0', borderBottom: i < Math.min(activity.length, 6) - 1 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: 5 }} />
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{a.msg}</div>
                      <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 2 }}>{a.user} · {a.time ? new Date(a.time).toLocaleTimeString() : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
