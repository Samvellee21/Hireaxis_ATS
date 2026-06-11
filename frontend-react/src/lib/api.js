import axios from 'axios'

const BASE = import.meta.env.VITE_BACKEND_URL || ''

const api = axios.create({ baseURL: `${BASE}/api` })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ats_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ats_token')
      localStorage.removeItem('ats_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
