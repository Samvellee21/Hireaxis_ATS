import { useEffect, useState } from 'react'
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, Key } from 'lucide-react'
import api from '../lib/api'
import Modal from '../components/ui/Modal'
import Badge from '../components/ui/Badge'
import { Input, Select, Btn } from '../components/ui/Field'

const emptyForm = { name: '', email: '', password: '', role: 'recruiter' }

export default function Users() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [modal, setModal]     = useState(false)
  const [pwModal, setPwModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm]       = useState(emptyForm)
  const [newPw, setNewPw]     = useState('')
  const [saving, setSaving]   = useState(false)

  const load = () => { setLoading(true); api.get('/auth/users').then((r) => setUsers(r.data)).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModal(true) }
  const openEdit   = (u) => { setEditing(u); setForm({ name: u.name, email: u.email, role: u.role, password: '' }); setModal(true) }
  const f = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      editing ? await api.patch(`/auth/users/${editing.id}`, { name: form.name, email: form.email, role: form.role })
               : await api.post('/auth/users', form)
      setModal(false); load()
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => { if (!confirm('Delete this user?')) return; await api.delete(`/auth/users/${id}`); load() }
  const handleToggle = async (u) => { await api.patch(`/auth/users/${u.id}/toggle`); load() }

  const handleResetPw = async (e) => {
    e.preventDefault(); setSaving(true)
    try { await api.patch(`/auth/users/${editing.id}/password`, { new_password: newPw }); setPwModal(false); setNewPw('') }
    finally { setSaving(false) }
  }

  const filtered = users.filter((u) => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  const iconBtn = { background: 'none', border: 'none', cursor: 'pointer', padding: 5, borderRadius: 4, color: 'var(--text3)', transition: 'color 0.12s' }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne,sans-serif', fontSize: 20, fontWeight: 700 }}>User Management</h1>
          <div style={{ color: 'var(--text3)', fontSize: 12, marginTop: 2 }}>{users.length} users</div>
        </div>
        <button onClick={openCreate} style={Btn.primary}><Plus size={14} />Add User</button>
      </div>

      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users…"
          style={{ width: '100%', maxWidth: 360, padding: '9px 12px 9px 34px', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r-sm)', color: 'var(--text)', fontSize: 13 }} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div style={{ width: 24, height: 24, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 14 }}>
          {filtered.map((u) => (
            <div key={u.id} style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--accent-glow)', border: '1px solid rgba(124,106,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne,sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--accent2)', flexShrink: 0 }}>
                  {u.name?.[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
                <Badge variant={u.role === 'admin' ? 'purple' : 'blue'}>{u.role}</Badge>
                <Badge variant={u.active ? 'green' : 'red'}>{u.active ? 'Active' : 'Inactive'}</Badge>
              </div>
              <div style={{ display: 'flex', gap: 6, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <button onClick={() => handleToggle(u)} style={iconBtn} title="Toggle">
                  {u.active ? <ToggleRight size={15} style={{ color: 'var(--green)' }} /> : <ToggleLeft size={15} />}
                </button>
                <button onClick={() => openEdit(u)} style={iconBtn}><Edit2 size={13} /></button>
                <button onClick={() => { setEditing(u); setNewPw(''); setPwModal(true) }} style={iconBtn} title="Reset password"><Key size={13} /></button>
                <button onClick={() => handleDelete(u.id)} style={{ ...iconBtn, marginLeft: 'auto' }}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit User' : 'Add User'}>
        <form onSubmit={handleSave}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label="Name *"  required value={form.name}  onChange={f('name')} />
            <Input label="Email *" required type="email" value={form.email} onChange={f('email')} />
            {!editing && <Input label="Password *" required type="password" value={form.password} onChange={f('password')} />}
            <Select label="Role" value={form.role} onChange={f('role')}>
              <option value="recruiter">Recruiter</option>
              <option value="admin">Admin</option>
              <option value="interviewer">Interviewer</option>
            </Select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button type="button" onClick={() => setModal(false)} style={Btn.ghost}>Cancel</button>
            <button type="submit" disabled={saving} style={{ ...Btn.primary, opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Saving…' : editing ? 'Update' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={pwModal} onClose={() => setPwModal(false)} title={`Reset Password — ${editing?.name}`} size="sm">
        <form onSubmit={handleResetPw}>
          <Input label="New Password *" required type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <button type="button" onClick={() => setPwModal(false)} style={Btn.ghost}>Cancel</button>
            <button type="submit" disabled={saving} style={{ ...Btn.amber, opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Resetting…' : 'Reset Password'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
