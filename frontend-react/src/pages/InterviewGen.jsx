import { useEffect, useState } from 'react'
import { MessageSquare, Copy } from 'lucide-react'
import api from '../lib/api'
import { Select, Row, Btn } from '../components/ui/Field'

function buildQuestions(role, type, level, skills, count) {
  const isTech = type.includes('Technical') || type.includes('Mixed')
  const isHR   = type.includes('Behavioral') || type.includes('Culture') || type.includes('Mixed')
  const isLead = type.includes('Leadership') || level === 'Leadership'
  const isSr   = level === 'Senior' || level === 'Leadership'

  const techSkillQs = skills.slice(0, 3).map((sk, i) => [
    { q: `Walk me through a challenging project where you used ${sk}. What was your specific contribution and outcome?`, a: 'Look for specific measurable results.' },
    { q: `What is the most complex problem you have solved using ${sk}?`, a: 'Expect depth of knowledge and architectural thinking.' },
    { q: `How do you handle performance issues related to ${sk}?`, a: 'Systematic approach: reproduce, isolate, fix, verify.' },
  ][i % 3])

  const techGeneral = [
    { q: `How do you stay up to date with new tools in ${role}?`, a: 'Specific sources, recent learning, practical application.' },
    { q: 'Tell me about a time you had to learn a new technology quickly under pressure.', a: 'Self-learning ability, structured approach, prioritization.' },
    { q: isSr ? 'How do you approach system design from scratch?' : 'How do you prioritize tasks when multiple urgent things compete?', a: isSr ? 'Requirements, scalability, trade-offs, documentation.' : 'Urgency vs impact, communication, tools, follow-through.' },
    { q: 'Describe a time you pushed back on a technical decision.', a: 'Respectful, data-backed, can commit once decided.' },
    { q: 'What does code quality mean to you?', a: 'Code reviews, testing, documentation — specific practices.' },
  ]

  const hrQs = [
    { q: `Tell me about yourself and why you are interested in this ${role} role.`, a: 'Concise narrative, genuine enthusiasm.' },
    { q: 'Describe a significant workplace challenge and how you handled it.', a: 'STAR format — problem-solving, resilience, measurable outcome.' },
    { q: 'How do you handle tight deadlines and high-pressure situations?', a: 'Concrete strategies, stays calm, learns from experience.' },
    { q: 'Tell me about working with a difficult colleague. How did you resolve it?', a: 'Empathy, conflict resolution, focus on team success.' },
    { q: 'What are your top 3 strengths and how do they apply to this role?', a: 'Self-awareness, examples mapping directly to requirements.' },
    { q: 'Where do you see yourself in 3 years?', a: 'Ambition aligned with company growth, realistic goals.' },
    { q: 'How do you give and receive feedback?', a: 'Specific, timely, open to receiving without defensiveness.' },
  ]

  const leadQs = [
    { q: 'How do you motivate a team struggling with morale?', a: 'Understand root cause, open communication, celebrate wins.' },
    { q: 'Describe how you have developed someone on your team.', a: 'Structured 1:1s, goals, coaching vs directing.' },
    { q: 'How have you handled a team that missed a critical deadline?', a: 'Take ownership, root cause analysis, protect team trust.' },
    { q: 'How do you build team culture in a fast-moving environment?', a: 'Rituals, psychological safety, clarity of values.' },
  ]

  let pool = []
  if (isTech && techSkillQs) pool.push(...techSkillQs.filter(Boolean))
  if (isTech) pool = [...pool, ...techGeneral]
  if (isHR)   pool = [...pool, ...hrQs]
  if (isLead) pool = [...pool, ...leadQs]
  if (!pool.length) pool = [...hrQs, ...techGeneral]
  pool = pool.flat().filter(Boolean)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, count)
}

export default function InterviewGen() {
  const [candidates, setCandidates] = useState([])
  const [candId, setCandId]   = useState('')
  const [role, setRole]       = useState('')
  const [type, setType]       = useState('Technical')
  const [level, setLevel]     = useState('Mid-level')
  const [count, setCount]     = useState('8')
  const [questions, setQuestions] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [copied, setCopied]   = useState(false)

  useEffect(() => { api.get('/candidates/').then((r) => setCandidates(r.data)) }, [])

  const onCandChange = (e) => {
    setCandId(e.target.value)
    const c = candidates.find((c) => c.id === e.target.value)
    if (c?.role) setRole(c.role)
  }

  const generate = () => {
    if (!role.trim()) return
    setGenerating(true)
    setQuestions(null)
    const cand   = candidates.find((c) => c.id === candId)
    const skills = cand?.skills || []
    setTimeout(() => {
      setQuestions({ role, type, level, qs: buildQuestions(role, type, level, skills, parseInt(count)) })
      setGenerating(false)
    }, 600)
  }

  const copyAll = () => {
    if (!questions) return
    const text = questions.qs.map((q, i) => `${i + 1}. ${q.q}`).join('\n\n')
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  }

  const inputStyle = { width: '100%', padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontFamily: "'DM Sans',sans-serif", fontSize: 13 }
  const card = { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Q&A Generator</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Generate tailored interview questions with answer guides</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Left: setup */}
        <div style={card}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Interview Setup</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 5 }}>Select Candidate (optional)</div>
              <select value={candId} onChange={onCandChange} style={inputStyle}>
                <option value="">— Select to auto-fill role —</option>
                {candidates.map((c) => <option key={c.id} value={c.id}>{c.name}{c.role ? ` — ${c.role}` : ''}</option>)}
              </select>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 5 }}>Job Role *</div>
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Senior React Developer" style={inputStyle} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 5 }}>Interview Type</div>
              <select value={type} onChange={(e) => setType(e.target.value)} style={inputStyle}>
                {['Technical','Behavioral (HR)','Leadership','Culture Fit','Mixed (Technical + HR)'].map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <Row>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 5 }}>Level</div>
                <select value={level} onChange={(e) => setLevel(e.target.value)} style={inputStyle}>
                  {['Junior','Mid-level','Senior','Leadership'].map((l) => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, marginBottom: 5 }}>Questions</div>
                <select value={count} onChange={(e) => setCount(e.target.value)} style={inputStyle}>
                  {['5','8','10','12'].map((n) => <option key={n}>{n}</option>)}
                </select>
              </div>
            </Row>
            <button onClick={generate} disabled={generating || !role.trim()}
              style={{ ...Btn.primary, justifyContent: 'center', opacity: (generating || !role.trim()) ? 0.6 : 1 }}>
              {generating ? 'Generating…' : 'Generate Questions'}
            </button>
          </div>
        </div>

        {/* Right: results */}
        <div>
          {!questions && !generating && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', color: 'var(--text3)' }}>
              <MessageSquare size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
              <h3 style={{ fontFamily: 'Syne,sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 6 }}>Questions appear here</h3>
              <p style={{ fontSize: 13 }}>Configure and click generate</p>
            </div>
          )}

          {generating && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', color: 'var(--text3)' }}>
              <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite', marginBottom: 12 }} />
              <p style={{ fontSize: 13 }}>Generating {count} questions…</p>
            </div>
          )}

          {questions && !generating && (
            <div style={card}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>{questions.type} — {questions.role}</span>
                <span style={{ background: 'var(--accent-glow)', color: 'var(--accent2)', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>{questions.level}</span>
              </div>
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 520, overflowY: 'auto' }}>
                {questions.qs.map((q, i) => (
                  <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 14 }}>
                    <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
                      <span style={{ background: 'var(--accent-glow)', color: 'var(--accent2)', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                      <div style={{ fontWeight: 500, fontSize: 13, lineHeight: 1.5 }}>{q.q}</div>
                    </div>
                    <div style={{ marginLeft: 32 }}>
                      <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 4, letterSpacing: '0.06em' }}>Ideal Answer Guide</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{q.a}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)' }}>
                <button onClick={copyAll} style={{ ...Btn.ghost, gap: 6 }}>
                  <Copy size={13} />{copied ? 'Copied!' : 'Copy All Questions'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
