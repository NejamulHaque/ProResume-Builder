import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { enhanceBulletPoint, generateSummary } from '../../lib/aiEngine.js'
import { IRUS_AI_URL } from '../../lib/constants.js'

const IMPACT_VERBS = [
  'Architected', 'Spearheaded', 'Engineered', 'Optimized', 'Accelerated',
  'Orchestrated', 'Delivered', 'Automated', 'Scaled', 'Pioneered',
  'Transformed', 'Streamlined', 'Designed', 'Launched', 'Maximized'
]

/**
 * Enhanced Bullet Point Improver powered by context-aware ATS AI Engine
 */
export function BulletImprover({ bullet, onAccept }) {
  const [generating, setGenerating] = useState(false)
  const [suggestions, setSuggestions] = useState([])

  if (!bullet || bullet.trim().length < 5) return null

  const hasMetrics = /\d+|%|\$|₹|£|\bx\b/i.test(bullet)

  const generateWithIRUS = () => {
    setGenerating(true)
    setTimeout(() => {
      const options = enhanceBulletPoint(bullet)
      setSuggestions(options)
      setGenerating(false)
      if (options.length > 0) {
        toast.success(`Generated ${options.length} optimized bullets!`, { icon: '🤖' })
      }
    }, 250)
  }

  return (
    <div style={{
      marginTop: 8, padding: '12px 14px',
      background: 'rgba(41, 151, 255, 0.06)', border: '1px solid rgba(41, 151, 255, 0.2)',
      borderRadius: 12, fontSize: 12, animation: 'fadeIn 0.2s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13 }}>🤖</span>
          <span style={{ color: hasMetrics ? 'var(--success)' : 'var(--accent)', fontWeight: 600 }}>
            IRUS AI Bullet Enhancer
          </span>
          <span style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>({hasMetrics ? 'Quantified' : 'Needs Metrics'})</span>
        </div>

        <button
          type="button"
          onClick={generateWithIRUS}
          disabled={generating}
          className="btn btn-xs"
          style={{
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            color: '#fff', border: 'none', borderRadius: 980, fontWeight: 600, padding: '4px 10px'
          }}
        >
          {generating ? 'Enhancing…' : '✨ IRUS AI Rewrite'}
        </button>
      </div>

      {/* Suggested variations */}
      {suggestions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Choose an optimized variation:</div>
          {suggestions.map((sug, i) => (
            <div
              key={i}
              onClick={() => { onAccept(sug); setSuggestions([]); toast.success('Bullet updated!') }}
              style={{
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 8, padding: '9px 11px', cursor: 'pointer',
                fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.5,
                transition: 'all 0.15s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'rgba(41,151,255,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-elevated)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <span>{sug}</span>
                <span style={{ color: 'var(--accent)', fontWeight: 600, fontSize: 11, flexShrink: 0 }}>Apply ↗</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Action Verbs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
        <span style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>Action Verbs:</span>
        {IMPACT_VERBS.slice(0, 6).map(word => (
          <button
            key={word}
            type="button"
            onClick={() => {
              const clean = bullet.trim().replace(/^[-•*]\s*/, '')
              const firstWord = clean.split(/\s+/)[0]
              const rest = clean.slice(firstWord.length).trim()
              const replaced = rest ? `${word} ${rest}` : `${word} ${clean}`
              onAccept(replaced)
            }}
            className="btn btn-xs"
            style={{
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              color: 'var(--text-secondary)', padding: '2px 8px', borderRadius: 980, fontSize: 10.5
            }}
          >
            + {word}
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * Full Professional IRUS AI Summary Generator
 */
export function SummaryGenerator({ resumeData, onAccept }) {
  const [open, setOpen] = useState(false)
  const [generating, setGenerating] = useState(false)

  const title = resumeData.personal?.title || 'Software Engineer'

  const TONES = [
    {
      id: 'executive',
      label: '👑 Executive / Lead',
      template: generateSummary(resumeData, title, 'executive'),
    },
    {
      id: 'technical',
      label: '⚡ Technical / Systems',
      template: generateSummary(resumeData, title, 'technical'),
    },
    {
      id: 'growth',
      label: '🚀 Startup / Product',
      template: generateSummary(resumeData, title, 'growth'),
    },
    {
      id: 'comprehensive',
      label: '🎯 High-Impact ATS Match',
      template: generateSummary(resumeData, title, 'comprehensive'),
    }
  ]

  const handleGenerate = (tpl) => {
    setGenerating(true)
    setTimeout(() => {
      onAccept(tpl)
      setGenerating(false)
      setOpen(false)
      toast.success('IRUS AI summary applied to your resume!', { icon: '✨' })
    }, 200)
  }

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="btn btn-sm"
          style={{
            background: 'rgba(41,151,255,0.12)',
            border: '1px solid rgba(41,151,255,0.28)',
            color: 'var(--accent)', fontWeight: 600, borderRadius: 980, padding: '6px 13px',
            display: 'inline-flex', alignItems: 'center', gap: 6
          }}
        >
          <span>🤖</span> {open ? 'Close IRUS AI Generator' : 'IRUS AI Generate Summary ✨'}
        </button>

        <a
          href={IRUS_AI_URL}
          target="_blank"
          rel="noreferrer"
          style={{ fontSize: 11.5, color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}
        >
          Open IRUS AI Platform ↗
        </a>
      </div>

      {open && (
        <div style={{
          marginTop: 10, padding: 14, background: 'var(--bg-secondary)',
          border: '1px solid var(--border)', borderRadius: 12, fontSize: 12,
          boxShadow: 'var(--shadow-md)', animation: 'fadeIn 0.2s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
              Choose a tailored IRUS AI Tone:
            </span>
            <span style={{ fontSize: 10.5, color: 'var(--text-secondary)' }}>
              Role: {title}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {TONES.map(t => (
              <div
                key={t.id}
                style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border)',
                  borderRadius: 10, padding: 12,
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: 'var(--accent)', fontSize: 12 }}>{t.label}</span>
                  <button
                    type="button"
                    onClick={() => handleGenerate(t.template)}
                    disabled={generating}
                    className="btn btn-primary btn-xs"
                    style={{ fontWeight: 600, padding: '4px 12px' }}
                  >
                    Use This ✨
                  </button>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 12, lineHeight: 1.55, margin: 0 }}>
                  "{t.template}"
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
