import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, BarChart2, Briefcase, Users, MessageSquare,
  List, Upload, CheckSquare, HelpCircle, Package, Mail,
  UserCog, Settings, LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navSections = [
  {
    label: 'Overview',
    items: [
      { to: '/',        icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/reports', icon: BarChart2,        label: 'Reports & Analytics' },
    ]
  },
  {
    label: 'Recruiting',
    items: [
      { to: '/jobs',          icon: Briefcase,    label: 'Job Requisitions' },
      { to: '/candidates',    icon: Users,        label: 'Candidates' },
      { to: '/interviews',    icon: MessageSquare,label: 'Interviews' },
      { to: '/pipeline',      icon: List,         label: 'Pipeline Board' },
      { to: '/upload',        icon: Upload,       label: 'Upload Resumes' },
      { to: '/jd-match',      icon: CheckSquare,  label: 'JD Matching' },
      { to: '/interview-gen', icon: HelpCircle,   label: 'Q&A Generator' },
    ]
  },
  {
    label: 'Integrations',
    items: [
      { to: '/naukri',    icon: Package, label: 'Naukri Connect', accent: true },
      { to: '/email-hub', icon: Mail,    label: 'Email Hub' },
    ]
  },
]

const adminItems = [
  { to: '/users',    icon: UserCog,  label: 'User Management' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

const navItemBase = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '9px 10px', borderRadius: 6,
  color: 'var(--text2)', cursor: 'pointer',
  transition: 'all 0.12s', fontSize: 13, fontWeight: 500,
  border: 'none', background: 'none', width: '100%',
  textAlign: 'left', textDecoration: 'none',
}

function NavItem({ to, icon: Icon, label, accent }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      style={({ isActive }) => ({
        ...navItemBase,
        background: isActive ? 'var(--accent-glow)' : 'none',
        color: isActive ? 'var(--accent2)' : accent ? 'var(--orange)' : 'var(--text2)',
      })}
      onMouseEnter={(e) => {
        const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
        if (!isActive) {
          e.currentTarget.style.background = 'var(--bg4)'
          e.currentTarget.style.color = 'var(--text)'
        }
      }}
      onMouseLeave={(e) => {
        const isActive = e.currentTarget.getAttribute('aria-current') === 'page'
        e.currentTarget.style.background = isActive ? 'var(--accent-glow)' : 'none'
        e.currentTarget.style.color = isActive ? 'var(--accent2)' : accent ? 'var(--orange)' : 'var(--text2)'
      }}
    >
      <Icon size={15} />
      {label}
    </NavLink>
  )
}

const sectionLabel = {
  fontSize: 10, fontWeight: 600, letterSpacing: '0.08em',
  color: 'var(--text3)', textTransform: 'uppercase',
  padding: '10px 10px 4px',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside style={{
      width: 228, flexShrink: 0,
      background: 'var(--bg2)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      height: '100vh', overflow: 'hidden',
      position: 'fixed', left: 0, top: 0, zIndex: 40,
    }}>

      {/* Logo */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          borderRadius: 9, padding: '6px 10px',
          fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 800,
          color: 'white', flexShrink: 0, letterSpacing: '-0.3px',
        }}>H</div>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 800 }}>
            HireAxis<span style={{ color: 'var(--accent2)' }}>ATS</span>
          </div>
          <div style={{ fontSize: 9, color: 'var(--text3)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            HireAxis
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
        {navSections.map(({ label, items }) => (
          <div key={label}>
            <div style={sectionLabel}>{label}</div>
            {items.map((item) => <NavItem key={item.to} {...item} />)}
          </div>
        ))}

        {user?.role === 'admin' && (
          <div>
            <div style={sectionLabel}>Admin</div>
            {adminItems.map((item) => <NavItem key={item.to} {...item} />)}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
        <div style={{ padding: '8px 10px', marginBottom: 4 }}>
          <span style={{ fontSize: 10, color: 'var(--text3)' }}>Powered by HireAxis</span>
        </div>
        <div
          onClick={handleLogout}
          title="Sign out"
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 6, cursor: 'pointer', transition: 'background 0.12s' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg4)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
        >
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'var(--accent-glow)', border: '1px solid rgba(124,106,255,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Syne, sans-serif', fontSize: 12, fontWeight: 700,
            color: 'var(--accent2)', flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: 10, color: 'var(--text3)' }}>
              {user?.role === 'admin' ? 'Administrator' : user?.role || 'User'}
            </div>
          </div>
          <LogOut size={14} style={{ color: 'var(--text3)', flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  )
}
