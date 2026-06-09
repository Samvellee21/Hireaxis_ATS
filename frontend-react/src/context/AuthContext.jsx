import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/api'

const AuthContext = createContext({ user: null, loading: false, login: async () => {}, logout: () => {} })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ats_user')) } catch { return null }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('ats_token')
    if (token) {
      api.get('/auth/me')
        .then((res) => { setUser(res.data); localStorage.setItem('ats_user', JSON.stringify(res.data)) })
        .catch(() => { localStorage.removeItem('ats_token'); localStorage.removeItem('ats_user'); setUser(null) })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const form = new URLSearchParams({ username: email, password })
    const res = await api.post('/auth/login', form)
    localStorage.setItem('ats_token', res.data.access_token)
    const userData = { id: res.data.user_id, name: res.data.name, role: res.data.role, email }
    localStorage.setItem('ats_user', JSON.stringify(userData))
    setUser(userData)
    return userData
  }

  const logout = () => {
    localStorage.removeItem('ats_token')
    localStorage.removeItem('ats_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
