import { useState } from 'react'
import { Save, Lock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import api from '../lib/api'
import { Input, Btn } from '../components/ui/Field'

export default function Settings() {
  const { user } = useAuth()
  const [pf, setPf] = useState({ name: user?.name || '', email: user?.email || '' })
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm: '' })
  const [pfMsg, setPfMsg] = useState(null)
  const [pwMsg, setPwMsg] = useState(null)
  const [savingPf, setSavingPf] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const handleProfile = async (e) => {
    e.preventDefault(); setSavingPf(true); setPfMsg(null)
    try {
      await api.patch('/auth/me/settings', { name: pf.name, email: pf.email })
      setPfMsg({ ok: true, text: 'Profile updated successfully' })
    } catch (err) {
      setPfMsg({ ok: false, text: err.response?.data?.detail || 'Update failed' })
    } finally { setSavingPf(false) }
  }

  const handlePw = async (e) => {
    e.preventDefault()
    if (pw.new_password !== pw.confirm) { setPwMsg({ ok: false, text: 'Passwords do not match' }); return }
    setSavingPw(true); setPwMsg(null)
    try {
      await api.patch('/auth/me/settings', { current_password: pw.current_password, new_password: pw.new_password })
      setPwMsg({ ok: true, text: 'Password changed successfully' })
      setPw({ current_password: '', new_password: '', confirm: '' })
    } catch (err) {
      setPwMsg({ ok: false, text: err.response?.data?.detail || 'Change failed' })
    } finally { setSavingPw(false) }
  }

  const section = { background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 24, marginBottom: 16 }
  const sectionTitle = { fontFamily: 'Syne,sans-serif', fontSize: 15, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }
  const msg = (m) => m ? <div style={{ padding: '10px 14px', borderRadius: 'var(--r-sm)', fontSize: 13, marginBottom: 12, background: m.ok ? 'var(--green-bg)' : 'var(--red-bg)', color: m.ok ? 'var(--green)' : 'var(--red)', border: `1px solid ${m.ok ? 'rgba(34,211,160,0.2)' : 'rgba(255,79,114,0.2)'}` }}>{m.text}</div> : null

  return (
    <div style={{ maxWidth: 560 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>Settings</h1>
        <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>Manage your account</div>
      </div>

      <div style={section}>
        <div style={sectionTitle}>Profile Information</div>
        <form onSubmit={handleProfile}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label="Full Name" value={pf.name} onChange={(e) => setPf({ ...pf, name: e.target.value })} />
            <Input label="Email" type="email" value={pf.email} onChange={(e) => setPf({ ...pf, email: e.target.value })} />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 5, fontWeight: 500 }}>Role</div>
              <input value={user?.role || ''} disabled style={{ width: '100%', padding: '9px 12px', background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text3)', fontSize: 13, cursor: 'not-allowed' }} />
            </div>
          </div>
          {msg(pfMsg)}
          <button type="submit" disabled={savingPf} style={{ ...Btn.primary, marginTop: 4, opacity: savingPf ? 0.7 : 1 }}>
            <Save size={13} />{savingPf ? 'Saving…' : 'Save Profile'}
          </button>
        </form>
      </div>

      <div style={section}>
        <div style={sectionTitle}><Lock size={15} style={{ color: 'var(--amber)' }} />Change Password</div>
        <form onSubmit={handlePw}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label="Current Password" type="password" value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
            <Input label="New Password"     type="password" value={pw.new_password}     onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
            <Input label="Confirm Password" type="password" value={pw.confirm}          onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </div>
          {msg(pwMsg)}
          <button type="submit" disabled={savingPw} style={{ ...Btn.amber, marginTop: 4, opacity: savingPw ? 0.7 : 1 }}>
            <Lock size={13} />{savingPw ? 'Changing…' : 'Change Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
