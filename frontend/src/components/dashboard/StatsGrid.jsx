import { formatDistanceToNow } from 'date-fns'

function StatCard({ icon, label, value, color }) {
  return (
    <div
      className="card"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '20px 22px',
        minWidth: 0,
      }}
    >
      <div style={{
        width: 46,
        height: 46,
        borderRadius: 12,
        flexShrink: 0,
        background: `${color}18`,
        border: `1px solid ${color}30`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
      }}>
        {icon}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{
          fontSize: 'clamp(18px, 2vw, 22px)',
          fontWeight: 700,
          fontFamily: 'var(--font-display)',
          color,
          lineHeight: 1.25,
          letterSpacing: '-0.02em',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {value}
        </div>
        <div style={{
          fontSize: 12.5,
          color: 'var(--text-secondary)',
          marginTop: 4,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {label}
        </div>
      </div>
    </div>
  )
}

export default function StatsGrid({ resumes }) {
  const total = resumes.length
  const pub = resumes.filter((r) => r.is_public).length
  const latest = resumes[0]?.updated_at
  const lastStr = latest
    ? formatDistanceToNow(new Date(latest), { addSuffix: true }).replace('about ', '')
    : '—'

  return (
    <div className="grid-3 stats-grid-wrap" style={{ marginBottom: 28 }}>
      <StatCard icon="📄" label="Total Resumes" value={total} color="var(--accent)" />
      <StatCard icon="✏️" label="Last Edited" value={lastStr} color="var(--success)" />
      <StatCard icon="🌐" label="Public Resumes" value={pub} color="var(--warning)" />
    </div>
  )
}
