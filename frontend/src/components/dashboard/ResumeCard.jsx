import { useState, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { TEMPLATE_COLORS } from '../../lib/resumeDefaults.js'

export default function ResumeCard({ resume, onEdit, onDelete, onDuplicate }) {
  const [deleting,    setDeleting]    = useState(false)
  const [confirming,  setConfirming]  = useState(false)
  const [duplicating, setDuplicating] = useState(false)

  const color = TEMPLATE_COLORS[resume.template] || 'var(--accent)'

  // Auto-reset confirmation state after 4 seconds if user doesn't click again
  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), 4000)
    return () => clearTimeout(timer)
  }, [confirming])

  const handleDeleteClick = async (e) => {
    e.stopPropagation()
    if (!confirming) {
      setConfirming(true)
      return
    }

    setDeleting(true)
    setConfirming(false)
    try {
      await onDelete(resume.id)
    } finally {
      setDeleting(false)
    }
  }

  const handleDuplicate = async (e) => {
    e.stopPropagation()
    setDuplicating(true)
    try {
      await onDuplicate(resume.id)
    } finally {
      setDuplicating(false)
    }
  }

  const updatedAgo = resume.updated_at
    ? formatDistanceToNow(new Date(resume.updated_at), { addSuffix: true }).replace('about ', '')
    : 'just now'

  // Calculate days left in 10-day retention
  const createdAtMs = new Date(resume.created_at || resume.updated_at || Date.now()).getTime()
  const expiresAtMs = createdAtMs + (10 * 86400000)
  const daysLeft = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 86400000))

  return (
    <div
      onClick={() => onEdit(resume.id)}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.22s',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'var(--border-light)'
        e.currentTarget.style.transform   = 'translateY(-2px)'
        e.currentTarget.style.boxShadow   = 'var(--shadow-md)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border)'
        e.currentTarget.style.transform   = 'translateY(0)'
        e.currentTarget.style.boxShadow   = 'none'
      }}
    >
      {/* Preview area */}
      <div style={{
        height: 148,
        background: `linear-gradient(135deg, ${color}18, ${color}07)`,
        borderBottom: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Ruled lines texture */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 14px, rgba(255,255,255,0.018) 14px, rgba(255,255,255,0.018) 15px)',
        }} />

        {/* Template icon */}
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: color,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 6px 20px ${color}45`,
          position: 'relative', zIndex: 1,
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
          </svg>
        </div>

        {/* 10-day auto-delete tag */}
        <span style={{
          position: 'absolute', top: 10, left: 10,
          background: 'rgba(255,159,10,0.14)', color: 'var(--warning)',
          border: '1px solid rgba(255,159,10,0.28)',
          padding: '2px 8px', borderRadius: 6,
          fontSize: 10.5, fontWeight: 600, letterSpacing: '0.02em',
        }}>
          ⏳ {daysLeft}d left
        </span>

        {/* Public badge */}
        {resume.is_public && (
          <span style={{
            position: 'absolute', top: 10, right: 10,
            background: 'rgba(48,209,88,0.14)', color: 'var(--success)',
            border: '1px solid rgba(48,209,88,0.28)',
            padding: '2px 8px', borderRadius: 6,
            fontSize: 10.5, fontWeight: 600, letterSpacing: '0.04em',
          }}>PUBLIC</span>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 14.5, fontWeight: 600, marginBottom: 4,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            color: 'var(--text-primary)'
          }}>
            {resume.title || 'Untitled Resume'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 16 }}>
            <span style={{ textTransform: 'capitalize' }}>{resume.template || 'modern'}</span>
            {' · '}Updated {updatedAgo}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(resume.id) }}
            className="btn btn-primary btn-sm"
            style={{ flex: 1, justifyContent: 'center' }}
          >
            Edit
          </button>

          <button
            onClick={handleDuplicate}
            disabled={duplicating || deleting}
            className="btn btn-secondary btn-sm btn-icon"
            title="Duplicate Resume"
            aria-label="Duplicate Resume"
          >
            {duplicating
              ? <div className="spinner sm" />
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>}
          </button>

          <button
            onClick={handleDeleteClick}
            disabled={deleting}
            className="btn btn-danger btn-sm"
            style={{
              padding: confirming ? '6px 12px' : '0',
              width: confirming ? 'auto' : 34,
              height: 34,
              justifyContent: 'center',
              fontSize: 11.5,
              fontWeight: 600,
              background: confirming ? 'var(--danger)' : undefined,
              color: confirming ? '#ffffff' : undefined,
            }}
            title={confirming ? 'Click again to confirm deletion' : 'Delete Resume'}
            aria-label={confirming ? 'Confirm delete resume' : 'Delete resume'}
          >
            {deleting ? (
              <div className="spinner sm" />
            ) : confirming ? (
              'Confirm?'
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
