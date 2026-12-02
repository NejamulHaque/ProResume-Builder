import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { updateResume } from '../../lib/supabase.js'

export default function ShareResumeButton({ resumeId, isPublic, onToggle }) {
  const [loading, setLoading] = useState(false)
  const [copied,  setCopied]  = useState(false)

  const shareUrl = `${window.location.origin}/resume/view/${resumeId}`

  const handleToggle = async () => {
    if (!resumeId) {
      toast.error('Save your resume first to enable sharing')
      return
    }
    setLoading(true)
    try {
      const { error } = await updateResume(resumeId, { is_public: !isPublic })
      if (error) throw error
      onToggle(!isPublic)
      toast.success(isPublic ? 'Resume is now private' : 'Resume is now public — share link ready!')
    } catch (e) {
      toast.error('Failed to update: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success('Public link copied!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy link')
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`btn btn-xs ${isPublic ? 'btn-success' : 'btn-secondary'}`}
        style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
        title={isPublic ? 'Publicly viewable — click to make private' : 'Private — click to publish shareable link'}
      >
        {loading ? (
          <div className="spinner sm" />
        ) : isPublic ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        )}
        <span>{isPublic ? 'Public' : 'Private'}</span>
      </button>

      {isPublic && resumeId && (
        <button
          onClick={handleCopy}
          className="btn btn-xs btn-secondary"
          style={{ height: 32, padding: '0 10px', fontSize: 11.5, fontWeight: 600 }}
          title={shareUrl}
        >
          {copied ? '✓ Copied' : 'Copy Link'}
        </button>
      )}
    </div>
  )
}
