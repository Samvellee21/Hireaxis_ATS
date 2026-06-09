import { Outlet, useLocation, Link } from 'react-router-dom'
import Sidebar from './Sidebar'

const titles = {
  '/': 'Dashboard', '/jobs': 'Job Requisitions', '/candidates': 'Candidates',
  '/interviews': 'Interviews', '/email-hub': 'Email Hub', '/naukri': 'Naukri Connect',
  '/users': 'User Management', '/settings': 'Settings',
}

export default function Layout() {
  const loc   = useLocation()
  const title = titles[loc.pathname] || 'HireAxis ATS'

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      <Sidebar />

      {/* Main area — offset by sidebar width */}
      <div style={{ flex: 1, marginLeft: 228, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Topbar */}
        <div style={{
          height: 56, flexShrink: 0,
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg)',
          display: 'flex', alignItems: 'center',
          padding: '0 24px', gap: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700 }}>{title}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', borderLeft: '1px solid var(--border)', paddingLeft: 12, marginLeft: 4 }}>
              HireAxis ATS
            </div>
          </div>
        </div>

        {/* Page content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
