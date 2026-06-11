import { useEffect, useState } from 'react'
import { CheckSquare } from 'lucide-react'
import api from '../lib/api'
import { Input, Select, Textarea, Row, Btn } from '../components/ui/Field'

function jdFitScore(c, jdSkills, minExp, maxCtc) {
  let sc = 0
  const cs = (c.skills || []).map((s) => s.toLowerCase().trim())

  if (jdSkills.length) {
    const matched = jdSkills.filter((js) => cs.some((s) => s.includes(js) || js.includes(s))).length
    sc += Math.round((matched / jdSkills.length) * 50)
  } else { sc += 25 }

  const cExp = parseFloat(c.experience) || 0
  if (minExp > 0) sc += cExp >= minExp ? 25 : Math.round((cExp / minExp) * 25)
  else sc += 12

  const cCtc = parseFloat(c.ctcExpected) || 0
  if (maxCtc < 999 && cCtc > 0) {
    if (cCtc <= maxCtc) sc += 15
    else if (cCtc <= maxCtc * 1.1) sc += 7
  } else { sc += 7 }

  const notice = parseInt(c.noticePeriod) || null
  if (notice !== null) {
    if (notice === 0) sc += 10
    else if (notice <= 30) sc += 8
    else if (notice <= 60) sc += 5
    else if (notice <= 90) sc += 2
  }

  return Math.min(100, Math.max(0, sc))
}

export default function JDMatch() {
  const [candidates, setCandidates] = useState([])
  const [form, setForm] = useState({ title: '', skills: '', exp: '', ctc: '', dept: 'Tech', jdText: '' })
  const [results, setResults]       = useState(null)
  const [matching, setMatching]     = useState(false)
  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  useEffect(() => { api.get('/candidates/').then((r) => setCandidates(r.data)) }, [])

  const runMatch = () => {
    if (!form.title.trim()) return
    setMatching(true)
    const jdSkills = form.skills.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)
    const minExp   = parseInt(form.exp) || 0
    const maxCtc   = parseFloat(form.ctc) || 999

    setTimeout(() => {
      const scored = candidates
        .map((c) => {
          const score = jdFitScore(c, jdSkills, minExp, maxCtc)
          const cs    = (c.skills || []).map((s) => s.toLowerCase())
          const matched = jdSkills.filter((js) => cs.some((s) => s.includes(js) || js.includes(s)))
          const ctcFit  = !c.ctcExpected || parseFloat(c.ctcExpected) <= maxCtc
          return { ...c, jdScore: score, matchedSkills: matched, ctcFit }
        })
        .sort((a, b) => b.jdScore - a.jdScore)
        .slice(0, 8)
      setResults({ title: form.title, scored })
      setMatching(false)
    }, 400)
  }

  const card = { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>JD Matching</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Match candidates to a job description by skill, experience and CTC</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Left: JD form */}
        <div style={card}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Job Description</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label="Job Title *" value={form.title} onChange={f('title')} placeholder="e.g. Senior React Developer" />
            <Input label="Required Skills (comma separated)" value={form.skills} onChange={f('skills')} placeholder="React, TypeScript, Node.js, AWS" />
            <Row>
              <Input label="Min. Experience (yr)" type="number" value={form.exp} onChange={f('exp')} placeholder="3" min="0" />
              <Input label="Max CTC Budget (LPA)" type="number" value={form.ctc} onChange={f('ctc')} placeholder="25" min="0" />
            </Row>
            <Select label="Department" value={form.dept} onChange={f('dept')}>
              {['Tech','HR','Sales','Finance','Operations','Marketing'].map((d) => <option key={d}>{d}</option>)}
            </Select>
            <Textarea label="Full JD (optional)" value={form.jdText} onChange={f('jdText')} placeholder="Paste full JD…" />
            <button onClick={runMatch} disabled={matching || !form.title.trim()}
              style={{ ...Btn.primary, justifyContent: 'center', opacity: (matching || !form.title.trim()) ? 0.6 : 1 }}>
              {matching ? 'Matching…' : 'Match Candidates'}
            </button>
          </div>
        </div>

        {/* Right: results */}
        <div>
          {!results && !matching && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', color: 'var(--text3)' }}>
              <CheckSquare size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Ready to match</h3>
              <p style={{ fontSize: 13 }}>Fill JD details and click Match</p>
            </div>
          )}

          {matching && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', color: 'var(--text3)' }}>
              <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite', marginBottom: 12 }} />
              <p style={{ fontSize: 13 }}>Scoring candidates…</p>
            </div>
          )}

          {results && !matching && (
            <div style={card}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Results — {results.title}</span>
                <span style={{ background: 'var(--blue-bg)', color: 'var(--blue)', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>{results.scored.length} ranked</span>
              </div>
              <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 520, overflowY: 'auto' }}>
                {results.scored.map((c, i) => (
                  <div key={c.id} style={{ background: 'var(--bg3)', border: `1px solid ${i === 0 ? 'var(--green)' : 'var(--border)'}`, borderRadius: 'var(--r)', padding: 14, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div style={{ textAlign: 'center', flexShrink: 0, minWidth: 52 }}>
                      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 800, color: c.jdScore >= 80 ? 'var(--green)' : c.jdScore >= 60 ? 'var(--amber)' : 'var(--red)' }}>{c.jdScore}%</div>
                      {i === 0 && <div style={{ fontSize: 9, color: 'var(--green)', fontWeight: 700 }}>TOP</div>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 500, fontSize: 13 }}>
                        {c.name}
                        <span style={{ fontSize: 11, color: 'var(--text3)', marginLeft: 6 }}>· {c.experience || 0}yr</span>
                        {!c.ctcFit && <span style={{ marginLeft: 6, fontSize: 10, background: 'var(--amber-bg)', color: 'var(--amber)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 20, padding: '1px 6px' }}>CTC over budget</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 6 }}>
                        {c.role || ''}
                        {c.ctcExpected ? ` · Exp: ${c.ctcExpected} LPA` : ''}
                      </div>
                      {c.matchedSkills.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                          {c.matchedSkills.map((s) => (
                            <span key={s} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: 'rgba(34,211,160,0.08)', color: 'var(--green)', border: '1px solid rgba(34,211,160,0.25)' }}>{s}</span>
                          ))}
                        </div>
                      )}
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
