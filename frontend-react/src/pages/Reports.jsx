import { useEffect, useState } from 'react'
import api from '../lib/api'

const sources = ['LinkedIn', 'Naukri', 'Referral', 'Job Board', 'Walk-in', 'Other', 'Direct']

export default function Reports() {
  const [jobs, setJobs]             = useState([])
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    Promise.all([api.get('/jobs/'), api.get('/candidates/')])
      .then(([j, c]) => { setJobs(j.data); setCandidates(c.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
      <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
    </div>
  )

  const tthJobs = jobs
    .filter((j) => j.hireDate && j.openDate)
    .map((j) => ({ ...j, tth: Math.round((new Date(j.hireDate) - new Date(j.openDate)) / 86400000) }))
    .filter((j) => j.tth > 0)

  const avgTTH = tthJobs.length ? Math.round(tthJobs.reduce((a, b) => a + b.tth, 0) / tthJobs.length) : null

  const statusGroups = [
    { label: 'Open',     color: 'var(--green)', count: jobs.filter((j) => j.status === 'Open').length },
    { label: 'Closed',   color: 'var(--red)',   count: jobs.filter((j) => j.status === 'Closed').length },
    { label: 'Reopened', color: 'var(--amber)', count: jobs.filter((j) => j.status === 'Reopened').length },
  ]

  const card = { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Reports & Analytics</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Hiring metrics and pipeline insights</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Time to hire */}
        <div style={card}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Time-to-Hire Analysis</span>
            <span style={{ background: 'var(--accent-glow)', color: 'var(--accent2)', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>{tthJobs.length} records</span>
          </div>
          <div style={{ padding: 20 }}>
            <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 36, fontWeight: 800, color: 'var(--accent2)', marginBottom: 4 }}>
              {avgTTH || '—'}<span style={{ fontSize: 16, color: 'var(--text3)', marginLeft: 4 }}>days avg</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>Date of Hire – Job Open Date</div>
            {tthJobs.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text3)' }}>No hire date data yet. Set hireDate and openDate on jobs to see trends.</div>
            ) : tthJobs.map((j) => (
              <div key={j.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{j.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>{j.department}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 18, fontWeight: 700, color: j.tth <= 30 ? 'var(--green)' : j.tth <= 60 ? 'var(--amber)' : 'var(--red)' }}>{j.tth}d</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Job status + sources */}
        <div style={card}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Job Status Summary</span>
          </div>
          <div style={{ padding: 20 }}>
            {statusGroups.map(({ label, color, count }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
                  <span style={{ fontSize: 13 }}>{label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>{count}</div>
                  <div style={{ width: 100, height: 6, background: 'var(--bg4)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: jobs.length ? `${Math.round((count / jobs.length) * 100)}%` : '0%', background: color, borderRadius: 3 }} />
                  </div>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
              <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 10, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Candidate Sources</div>
              {sources.map((src) => {
                const n = candidates.filter((c) => c.source === src).length
                return (
                  <div key={src} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: 'var(--text2)' }}>{src}</span>
                    <span style={{ fontWeight: 500 }}>{n}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
