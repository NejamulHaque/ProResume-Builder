import { useState, useMemo, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { generateCoverLetter } from '../../lib/aiEngine.js'
import { IRUS_AI_URL } from '../../lib/constants.js'

export default function CoverLetterModal({ isOpen, onClose, resumeData }) {
  const [targetRole,    setTargetRole]    = useState(resumeData.personal?.title || 'Software Engineer')
  const [companyName,   setCompanyName]   = useState('Acme Corp')
  const [hiringManager, setHiringManager] = useState('Hiring Team')
  const [tone,          setTone]          = useState('confident')
  const [copied,        setCopied]        = useState(false)

  useEffect(() => {
    if (resumeData.personal?.title) {
      setTargetRole(resumeData.personal.title)
    }
  }, [resumeData.personal?.title])

  const candidateName = resumeData.personal?.fullName?.trim() || 'Candidate'

  const letterBody = useMemo(() => {
    return generateCoverLetter(resumeData, {
      targetRole,
      companyName,
      hiringManager,
      tone,
    })
  }, [resumeData, targetRole, companyName, hiringManager, tone])

  if (!isOpen) return null

  const handleCopy = () => {
    navigator.clipboard.writeText(letterBody)
    setCopied(true)
    toast.success('Cover letter copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([letterBody], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${candidateName.toLowerCase().replace(/\s+/g, '_')}_cover_letter.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Cover letter downloaded (.txt)')
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1100,
      background: 'rgba(0, 0, 0, 0.82)', backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      animation: 'fadeIn 0.2s ease'
    }}>
      <div style={{
        background: 'var(--bg-elevated)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: 760,
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 25px 80px rgba(0,0,0,0.85)', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 24px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'rgba(41,151,255,0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18
            }}>
              ✉️
            </div>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, margin: 0 }}>
                IRUS AI Cover Letter Writer
              </h3>
              <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>
                Synthesized directly from your live resume profile
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn btn-ghost btn-xs"
            style={{ fontSize: 18, color: 'var(--text-secondary)' }}
            aria-label="Close Cover Letter Writer"
          >
            ✕
          </button>
        </div>

        {/* Form Inputs & Tone Selector */}
        <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="cl-role" className="form-label" style={{ fontSize: 11.5 }}>Target Job Title</label>
            <input id="cl-role" className="input" value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="e.g. Lead Engineer" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="cl-company" className="form-label" style={{ fontSize: 11.5 }}>Target Company</label>
            <input id="cl-company" className="input" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="e.g. Google" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="cl-manager" className="form-label" style={{ fontSize: 11.5 }}>Hiring Manager / Team</label>
            <input id="cl-manager" className="input" value={hiringManager} onChange={e => setHiringManager(e.target.value)} placeholder="e.g. Engineering Lead" />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label htmlFor="cl-tone" className="form-label" style={{ fontSize: 11.5 }}>Writing Tone</label>
            <select id="cl-tone" className="input" value={tone} onChange={e => setTone(e.target.value)}>
              <option value="confident">Confident &amp; Direct</option>
              <option value="technical">Technical &amp; Systems</option>
              <option value="enthusiastic">Startup / Enthusiastic</option>
            </select>
          </div>
        </div>

        {/* Live Letter View */}
        <div style={{ flex: 1, padding: 20, overflowY: 'auto', background: '#070709' }}>
          <pre style={{
            fontFamily: 'var(--font-body)', fontSize: 13, lineHeight: 1.7,
            color: 'var(--text-primary)', whiteSpace: 'pre-wrap', margin: 0,
            background: 'var(--bg-card)', padding: '22px 26px', borderRadius: 12,
            border: '1px solid var(--border)'
          }}>
            {letterBody}
          </pre>
        </div>

        {/* Footer actions */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'var(--bg-secondary)', flexWrap: 'wrap', gap: 10
        }}>
          <a
            href={IRUS_AI_URL}
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600, fontSize: 12 }}
          >
            🤖 Launch IRUS AI Platform ↗
          </a>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={handleDownload} className="btn btn-secondary btn-sm">
              📥 Download (.txt)
            </button>
            <button onClick={handleCopy} className="btn btn-primary btn-sm">
              {copied ? '✓ Copied!' : '📋 Copy Letter'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
