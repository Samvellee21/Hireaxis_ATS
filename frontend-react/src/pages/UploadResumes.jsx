import { useState, useRef } from 'react'
import { Upload } from 'lucide-react'
import { Btn } from '../components/ui/Field'

function extractInfo(text) {
  const emailM = text.match(/[\w.+\-]+@[\w\-]+\.[\w.]+/)
  const phoneM = text.match(/(\+91[\-\s]?)?[6-9]\d{9}|\b\d{10}\b/)
  const expM   = text.match(/(\d+(?:\.\d+)?)\s*(?:\+\s*)?years?\s*(?:of\s*)?(?:exp|experience)/i)
  const ctcCurM = text.match(/current\s*(?:ctc|salary)[^0-9]*(\d+(?:\.\d+)?)/i)
  const ctcExpM = text.match(/expected\s*(?:ctc|salary)[^0-9]*(\d+(?:\.\d+)?)/i)

  const skillKeywords = ['react','angular','vue','node','python','java','typescript','javascript','sql','mongodb','aws','docker','kubernetes','git','figma','flutter','swift','kotlin','go','rust','nextjs','graphql','redis','postgresql','mysql']
  const lower = text.toLowerCase()
  const skills = skillKeywords.filter((s) => lower.includes(s))

  const nameM = text.match(/^([A-Z][a-z]+(?: [A-Z][a-z]+){1,2})/m)

  const filled = [nameM, emailM, phoneM, expM, skills.length].filter(Boolean).length

  return {
    name:        nameM?.[1] || 'Unknown',
    email:       emailM?.[0] || '',
    phone:       phoneM?.[0] || '',
    experience:  expM ? parseFloat(expM[1]) : 0,
    skills,
    ctcCurrent:  ctcCurM ? parseFloat(ctcCurM[1]) : null,
    ctcExpected: ctcExpM ? parseFloat(ctcExpM[1]) : null,
    _filled:     filled,
  }
}

export default function UploadResumes() {
  const [resumeText, setResumeText] = useState('')
  const [dragOver, setDragOver]     = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null)
  const [extractResult, setExtractResult] = useState(null)
  const [extracting, setExtracting] = useState(false)
  const fileRef = useRef()

  const handleFile = async (file) => {
    setUploadStatus({ type: 'info', msg: `Reading ${file.name}…` })
    setExtractResult(null)
    try {
      const text = await readFileAsText(file)
      if (!text || text.trim().length < 20) {
        setUploadStatus({ type: 'warn', msg: 'No text extracted. Paste text manually.' })
        return
      }
      setUploadStatus({ type: 'success', msg: `✓ ${file.name} — ${text.length.toLocaleString()} chars. Parsing…` })
      setResumeText(text)
      setTimeout(() => doExtract(text), 300)
    } catch (err) {
      setUploadStatus({ type: 'error', msg: `Could not read ${file.name}: ${err.message}` })
    }
  }

  const readFileAsText = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = reject
    if (file.name.endsWith('.pdf')) {
      resolve('[PDF reading requires pdf.js — paste text manually]')
    } else {
      reader.readAsText(file)
    }
  })

  const doExtract = (text) => {
    const t = text || resumeText
    if (t.trim().length < 20) return
    setExtracting(true)
    setExtractResult(null)
    setTimeout(() => {
      const ex = extractInfo(t)
      setExtractResult(ex)
      setExtracting(false)
    }, 700)
  }

  const statusStyle = (type) => ({
    padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: 12, marginTop: 8,
    background: type === 'success' ? 'var(--green-bg)' : type === 'error' ? 'var(--red-bg)' : type === 'warn' ? 'var(--amber-bg)' : 'var(--blue-bg)',
    color:      type === 'success' ? 'var(--green)'    : type === 'error' ? 'var(--red)'    : type === 'warn' ? 'var(--amber)'    : 'var(--blue)',
    border: `1px solid ${type === 'success' ? 'rgba(34,211,160,0.2)' : type === 'error' ? 'rgba(255,79,114,0.2)' : type === 'warn' ? 'rgba(245,158,11,0.2)' : 'rgba(56,189,248,0.2)'}`,
  })

  const card = { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)' }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Upload Resumes</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Auto-parse resume details from file or text</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Left: upload */}
        <div>
          <div style={card}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Upload & Auto-Parse Resume</span>
              <span style={{ background: 'var(--green-bg)', color: 'var(--green)', fontSize: 11, padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>Smart Extract</span>
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]) }}
                style={{ border: `2px dashed ${dragOver ? 'var(--accent)' : 'var(--border2)'}`, borderRadius: 'var(--r)', padding: 28, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', background: dragOver ? 'var(--accent-glow)' : 'transparent' }}
              >
                <Upload size={32} style={{ margin: '0 auto 10px', display: 'block', color: 'var(--text3)' }} />
                <div style={{ fontWeight: 500, marginBottom: 4 }}>Click or drag resume here</div>
                <div style={{ color: 'var(--text3)', fontSize: 12 }}>PDF, DOCX, TXT — extracts name, email, phone, skills</div>
              </div>
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
              {uploadStatus && <div style={statusStyle(uploadStatus.type)}>{uploadStatus.msg}</div>}
            </div>
          </div>
        </div>

        {/* Right: text extractor */}
        <div style={card}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700 }}>Resume Text Extractor</span>
          </div>
          <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Paste resume text to extract fields.</div>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste resume text here…"
              style={{ width: '100%', padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13, minHeight: 160, resize: 'vertical', fontFamily: "'DM Sans',sans-serif" }}
            />
            <button onClick={() => doExtract()} disabled={extracting || resumeText.trim().length < 20} style={{ ...Btn.primary, justifyContent: 'center', opacity: (extracting || resumeText.trim().length < 20) ? 0.6 : 1 }}>
              {extracting ? 'Analysing…' : 'Extract All Details'}
            </button>

            {extracting && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text3)', fontSize: 12 }}>
                <div style={{ width: 16, height: 16, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
                Analysing…
              </div>
            )}

            {extractResult && (
              <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 16 }}>
                <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--accent2)' }}>{extractResult._filled} fields extracted</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    ['Name',       extractResult.name],
                    ['Email',      extractResult.email || '—'],
                    ['Phone',      extractResult.phone || '—'],
                    ['Experience', extractResult.experience ? `${extractResult.experience} yrs` : '—'],
                    ['Skills',     extractResult.skills.join(', ') || 'None'],
                    ['Current CTC',  extractResult.ctcCurrent  ? `${extractResult.ctcCurrent} LPA` : '—'],
                    ['Expected CTC', extractResult.ctcExpected ? `${extractResult.ctcExpected} LPA` : '—'],
                  ].map(([k, v]) => (
                    <div key={k} style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', padding: '8px 12px', fontSize: 12, color: 'var(--text2)' }}>
                      <strong style={{ color: 'var(--accent2)', fontWeight: 500 }}>{k}:</strong> {v}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
