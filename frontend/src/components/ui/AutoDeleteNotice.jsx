import { useState } from 'react'

/**
 * AutoDeleteModal:
 * Displays a clear modal explaining the 10-day ephemeral retention policy.
 */
export function AutoDeleteModal({ isOpen, onClose, onDownloadPdf }) {
  if (!isOpen) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0, 0, 0, 0.8)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20, animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{
        background: 'var(--bg-elevated)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: 460,
        padding: '28px 26px', boxShadow: 'var(--shadow-lg)',
        animation: 'modalEnter 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'rgba(255, 159, 10, 0.14)', border: '1px solid rgba(255, 159, 10, 0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            flexShrink: 0
          }}>
            ⏳
          </div>
          <div>
            <span style={{
              fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.08em', color: 'var(--warning)',
            }}>
              Privacy Retention Policy
            </span>
            <h3 style={{
              fontFamily: 'var(--font-display)', fontSize: 19, fontWeight: 700,
              marginTop: 2, color: 'var(--text-primary)', letterSpacing: '-0.02em'
            }}>
              Resumes auto-delete after 10 days
            </h3>
          </div>
        </div>

        <p style={{
          color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.6, marginBottom: 18,
        }}>
          To guarantee zero long-term exposure of your personal details, cloud-stored resumes are automatically purged after <strong>10 days</strong>.
        </p>

        <div style={{
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: 22,
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--success)' }}>✓</span>
            <span>Export a high-DPI <strong>Vector PDF</strong> or <strong>.tex</strong> backup anytime</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--success)' }}>✓</span>
            <span>Duplicate any resume on your dashboard to reset its 10-day window</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--accent)' }}>🔒</span>
            <span>100% private: zero ads, zero tracking, zero data brokering</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            onClick={onClose}
            className="btn btn-secondary btn-md"
            style={{ flex: 1 }}
          >
            Got it
          </button>
          {onDownloadPdf && (
            <button
              onClick={() => { onClose(); onDownloadPdf(); }}
              className="btn btn-primary btn-md"
              style={{ flex: 1.2 }}
            >
              Download PDF
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * AutoDeleteBanner:
 * Clean, single-line Apple minimal retention banner with working PDF export and accurate day countdown.
 */
export function AutoDeleteBanner({ createdAt, daysLeft: daysLeftProp, onDownload, onDownloadPdf, onDismiss }) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const computedDays = createdAt
    ? Math.max(0, Math.ceil((new Date(createdAt).getTime() + 10 * 86400000 - Date.now()) / 86400000))
    : (daysLeftProp ?? 10)

  const handleExportClick = onDownloadPdf || onDownload

  return (
    <div style={{
      background: 'rgba(255, 159, 10, 0.06)',
      borderBottom: '1px solid rgba(255, 159, 10, 0.18)',
      padding: '6px 18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: 12,
      color: 'var(--text-secondary)',
      zIndex: 9,
      flexShrink: 0,
      gap: 12,
      flexWrap: 'wrap',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <span style={{
          background: 'rgba(255, 159, 10, 0.14)',
          color: 'var(--warning)',
          fontWeight: 600,
          fontSize: 11,
          padding: '2px 8px',
          borderRadius: 980,
          border: '1px solid rgba(255, 159, 10, 0.28)',
          flexShrink: 0,
        }}>
          ⏳ {computedDays}d left
        </span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          10-Day Ephemeral Privacy: Cloud drafts auto-delete after 10 days. Export PDF for permanent backup.
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {handleExportClick && (
          <button
            onClick={handleExportClick}
            className="btn btn-secondary btn-xs"
            style={{ padding: '4px 10px', fontSize: 11, fontWeight: 600 }}
          >
            Save PDF
          </button>
        )}
        <button
          onClick={() => { setDismissed(true); if (onDismiss) onDismiss() }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: 15,
            lineHeight: 1,
            padding: '2px 4px',
          }}
          title="Dismiss notice"
          aria-label="Dismiss retention notice"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
