import { useAuth } from '../../hooks/useAuth.jsx'
import { Link } from 'react-router-dom'
import { ADMIN_EMAIL } from '../../lib/constants.js'

const NAV_ITEMS = [
  {
    id: 'resumes',
    label: 'My Resumes',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    id: 'templates',
    label: 'Templates',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    id: 'developer',
    label: 'Developer',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
]

// Desktop sidebar
export default function Sidebar({ activeTab, onTabChange }) {
  const { user } = useAuth()
  const isAdmin = user?.email === ADMIN_EMAIL

  return (
    <aside className="sidebar-desktop" style={{
      width: 224,
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      padding: '20px 12px',
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      flexShrink: 0,
      overflowY: 'auto',
      position: 'sticky',
      top: 56,
      height: 'calc(100vh - 56px)',
    }}>
      {NAV_ITEMS.map((item) => {
        const active = activeTab === item.id
        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 11,
              padding: '10px 14px', borderRadius: 10,
              background: active ? 'rgba(41, 151, 255, 0.14)' : 'transparent',
              color: active ? 'var(--accent)' : 'var(--text-secondary)',
              border: active ? '1px solid rgba(41, 151, 255, 0.28)' : '1px solid transparent',
              cursor: 'pointer', fontSize: 13.5,
              fontWeight: active ? 600 : 500,
              fontFamily: 'var(--font-body)', transition: 'all 0.18s',
              textAlign: 'left', width: '100%',
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
          >
            <span style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>{item.icon}</span>
            {item.label}
          </button>
        )
      })}

      {/* Admin Link ONLY if logged in as admin */}
      {isAdmin && (
        <Link
          to="/admin"
          style={{
            display: 'flex', alignItems: 'center', gap: 11,
            padding: '10px 14px', borderRadius: 10,
            background: 'rgba(255,255,255,0.04)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border)',
            fontSize: 13.5, fontWeight: 500,
            fontFamily: 'var(--font-body)', textDecoration: 'none',
            marginTop: 6, transition: 'all 0.18s'
          }}
        >
          <span style={{ fontSize: 15 }}>🛡️</span>
          Admin Portal
        </Link>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
        <div style={{
          padding: '12px 14px', background: 'var(--bg-card)',
          border: '1px solid var(--border)', borderRadius: 12,
        }}>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Signed in as
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', wordBreak: 'break-all', lineHeight: 1.45 }}>
            {user?.email}
          </div>
          <div style={{
            marginTop: 10, padding: '5px 8px', borderRadius: 6,
            background: 'rgba(255, 159, 10, 0.1)', border: '1px solid rgba(255, 159, 10, 0.22)',
            fontSize: 10.5, color: 'var(--warning)', fontWeight: 600
          }}>
            ⏳ 10-Day Auto Purge Policy
          </div>
        </div>
      </div>
    </aside>
  )
}

// Mobile bottom navigation bar
export function BottomNav({ activeTab, onTabChange }) {
  const items = [
    { id: 'resumes', label: 'Resumes', svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14,2 14,8 20,8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
    { id: 'templates', label: 'Templates', svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg> },
    { id: 'developer', label: 'About', svg: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg> },
  ]

  return (
    <nav className="bottom-nav">
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => onTabChange(item.id)}
          className={`bottom-nav-btn ${activeTab === item.id ? 'active' : ''}`}
        >
          {item.svg}
          {item.label}
        </button>
      ))}
    </nav>
  )
}
