import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Jobs from './pages/Jobs'
import Candidates from './pages/Candidates'
import Interviews from './pages/Interviews'
import EmailHub from './pages/EmailHub'
import NaukriSearch from './pages/NaukriSearch'
import Users from './pages/Users'
import Settings from './pages/Settings'
import Pipeline from './pages/Pipeline'
import UploadResumes from './pages/UploadResumes'
import JDMatch from './pages/JDMatch'
import InterviewGen from './pages/InterviewGen'
import Reports from './pages/Reports'

function ProtectedRoute({ children, adminOnly }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ width: 28, height: 28, border: '2px solid var(--border2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }} />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index                element={<Dashboard />} />
            <Route path="jobs"          element={<Jobs />} />
            <Route path="candidates"    element={<Candidates />} />
            <Route path="interviews"    element={<Interviews />} />
            <Route path="email-hub"     element={<EmailHub />} />
            <Route path="naukri"        element={<NaukriSearch />} />
            <Route path="reports"       element={<Reports />} />
            <Route path="pipeline"      element={<Pipeline />} />
            <Route path="upload"        element={<UploadResumes />} />
            <Route path="jd-match"      element={<JDMatch />} />
            <Route path="interview-gen" element={<InterviewGen />} />
            <Route path="users"         element={<ProtectedRoute adminOnly><Users /></ProtectedRoute>} />
            <Route path="settings"      element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
