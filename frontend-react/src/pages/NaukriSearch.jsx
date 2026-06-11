import { useState } from 'react'
import { Search, Download, ExternalLink, User, MapPin, Briefcase, BookOpen } from 'lucide-react'
import api from '../lib/api'
import { Btn } from '../components/ui/Field'

export default function NaukriSearch() {
  const [query, setQuery]       = useState('')
  const [location, setLocation] = useState('')
  const [experience, setExp]    = useState('')
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(false)
  const [searched, setSearched] = useState(false)
  const [importing, setImporting] = useState(null)

  const handleSearch = async (e) => {
    e.preventDefault(); setLoading(true); setSearched(true)
    try {
      const res = await api.get('/naukri/search', { params: { query, location, experience } })
      setResults(res.data)
    } catch { setResults([]) }
    finally { setLoading(false) }
  }

  const handleImport = async (c) => {
    setImporting(c.profile_url || c.name)
    try { await api.post('/naukri/import', c); alert(`${c.name} imported!`) }
    catch (e) { alert(e.response?.data?.detail || 'Import failed') }
    finally { setImporting(null) }
  }

  const inputStyle = { padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13 }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Naukri Connect</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Search and import candidates from Naukri</div>
      </div>

      <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20, marginBottom: 20 }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Skills, role, keyword…" style={{ ...inputStyle, width: '100%', paddingLeft: 30 }} />
          </div>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location" style={{ ...inputStyle, width: 140 }} />
          <input value={experience} onChange={(e) => setExp(e.target.value)} placeholder="Experience (e.g. 2-5)" style={{ ...inputStyle, width: 170 }} />
          <button type="submit" disabled={loading || !query} style={{ ...Btn.primary, opacity: loading || !query ? 0.6 : 1 }}>
            <Search size={13} />{loading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </div>

      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text3)' }}>
          <Search size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
          <p style={{ fontSize: 13 }}>No results. Try different keywords.</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 14 }}>{results.length} candidates found</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {results.map((r, i) => (
              <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 18, transition: 'border-color 0.15s' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border2)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-glow)', border: '1px solid rgba(124,106,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <User size={16} style={{ color: 'var(--accent2)' }} />
                    </div>
                    <div>
                      <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 14, fontWeight: 700 }}>{r.name}</div>
                      <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                        {r.current_role && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text2)' }}><Briefcase size={11} />{r.current_role}</span>}
                        {r.location && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text2)' }}><MapPin size={11} />{r.location}</span>}
                        {r.experience && <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text2)' }}><BookOpen size={11} />{r.experience}</span>}
                      </div>
                      {r.skills?.length > 0 && (
                        <div style={{ display: 'flex', gap: 5, marginTop: 8, flexWrap: 'wrap' }}>
                          {r.skills.slice(0, 5).map((s) => (
                            <span key={s} style={{ fontSize: 11, background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 20, padding: '2px 8px', color: 'var(--text2)' }}>{s}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {r.profile_url && (
                      <a href={r.profile_url} target="_blank" rel="noreferrer" style={{ padding: '6px 10px', background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text2)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
                        <ExternalLink size={13} />
                      </a>
                    )}
                    <button onClick={() => handleImport(r)} disabled={importing === (r.profile_url || r.name)}
                      style={{ ...Btn.primary, background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid rgba(34,211,160,0.2)', opacity: importing === (r.profile_url || r.name) ? 0.6 : 1 }}>
                      <Download size={13} />
                      {importing === (r.profile_url || r.name) ? 'Importing…' : 'Import'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
