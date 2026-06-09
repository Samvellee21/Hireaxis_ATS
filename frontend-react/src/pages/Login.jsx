import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const { login }  = useAuth()
  const navigate   = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch {
      setError('Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(124,106,255,0.12) 0%, transparent 70%)',
    }}>
      <div style={{ width: 420 }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg,#7c6aff 0%,#a594ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(124,106,255,0.35)' }}>
              <svg width="28" height="28" viewBox="0 0 28 28"><text x="2" y="22" fontFamily="Syne,sans-serif" fontWeight="800" fontSize="18" fill="white">HA</text></svg>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 26, fontWeight: 800, letterSpacing: '-0.5px', lineHeight: 1.1 }}>
                HireAxis<span style={{ color: 'var(--accent2)' }}>ATS</span>
              </div>
              <div style={{ color: 'var(--text3)', fontSize: 11, marginTop: 3, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                by HireAxis
              </div>
            </div>
          </div>
        </div>

        {/* Card */}
        <div style={{ padding: 48, background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 20, boxShadow: '0 40px 120px rgba(0,0,0,0.7)' }}>
          <div style={{ fontFamily: 'Syne,sans-serif', fontSize: 19, fontWeight: 700, marginBottom: 22 }}>Welcome back</div>

          {error && (
            <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(255,79,114,0.25)', color: 'var(--red)', padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Email address</div>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required
                style={{ width: '100%', padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13 }} />
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Password</div>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required
                style={{ width: '100%', padding: '9px 12px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13 }} />
            </div>
            <button type="submit" disabled={loading} style={{ marginTop: 6, padding: 12, fontSize: 14, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--r-sm)', cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontWeight: 500, transition: 'all 0.15s', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in…' : 'Sign in to HireAxis ATS'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
