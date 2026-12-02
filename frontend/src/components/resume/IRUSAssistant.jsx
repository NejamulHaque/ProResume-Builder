import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import {
  enhanceBulletPoint,
  generateSummary,
  analyzeAtsKeywords,
  generateCoverLetter,
} from '../../lib/aiEngine.js'
import { IRUS_AI_URL } from '../../lib/constants.js'

export default function IRUSAssistant({ resumeData, onApplySummary, onApplyBullet }) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('copilot')
  const [inputText, setInputText] = useState('')
  const [targetRole, setTargetRole] = useState(resumeData?.personal?.title || 'Software Engineer')
  const [companyName, setCompanyName] = useState('')
  const [resultType, setResultType] = useState('summary') // 'summary' | 'bullet' | 'ats' | 'cover_letter'
  const [generatedResult, setGeneratedResult] = useState('')
  const [bulletOptions, setBulletOptions] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)

  // Keep targetRole synced when user updates Professional Title in the form
  useEffect(() => {
    if (resumeData?.personal?.title) {
      setTargetRole(resumeData.personal.title)
    }
  }, [resumeData?.personal?.title])

  const handleGenerate = (type) => {
    setIsGenerating(true)
    setResultType(type)

    setTimeout(() => {
      setIsGenerating(false)

      if (type === 'summary') {
        const res = generateSummary(resumeData, targetRole, 'comprehensive')
        setBulletOptions([])
        setGeneratedResult(res)
        toast.success('Tailored executive summary generated!')
        return
      }

      if (type === 'bullet') {
        const firstExistingBullet = resumeData?.experience?.[0]?.bullets?.find(Boolean) || ''
        const sourceText = inputText.trim() || firstExistingBullet
        if (!sourceText) {
          toast.error('Enter a bullet point or draft task below to enhance it.')
          return
        }
        const options = enhanceBulletPoint(sourceText, targetRole)
        setBulletOptions(options)
        setGeneratedResult(options[0] || '')
        toast.success(`Generated ${options.length} exact ATS bullet variations!`)
        return
      }

      if (type === 'ats') {
        const audit = analyzeAtsKeywords(resumeData, targetRole, inputText)
        setBulletOptions([])
        setGeneratedResult(audit.summaryText)
        toast.success(`ATS Audit Complete: ${audit.matchPct}% match`)
        return
      }

      // cover_letter
      const letter = generateCoverLetter(resumeData, {
        targetRole,
        companyName: companyName.trim() || '[Company Name]',
        hiringManager: 'Hiring Team',
        tone: 'confident',
      })
      setBulletOptions([])
      setGeneratedResult(letter)
      toast.success('Tailored cover letter generated!')
    }, 300)
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-sm"
        style={{
          background: 'linear-gradient(135deg, #2997ff 0%, #a259ff 100%)',
          color: '#fff',
          border: 'none',
          borderRadius: 980,
          padding: '6px 13px',
          fontSize: 12,
          fontWeight: 600,
          boxShadow: '0 2px 10px rgba(41, 151, 255, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          cursor: 'pointer',
          flexShrink: 0,
        }}
        title="Open IRUS AI Copilot"
      >
        <span>🤖</span>
        <span>IRUS AI</span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0, 0, 0, 0.82)', backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20, animation: 'fadeIn 0.2s ease'
        }}>
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: 660,
            maxHeight: '90vh', overflowY: 'auto', padding: '24px 26px',
            boxShadow: '0 25px 80px rgba(0,0,0,0.85)',
            animation: 'modalEnter 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative'
          }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, borderBottom: '1px solid var(--border)', paddingBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 19,
                }}>
                  🤖
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, margin: 0 }}>
                      IRUS AI Resume Intelligence
                    </h3>
                    <span className="badge badge-success" style={{ fontSize: 10, padding: '2px 8px' }}>
                      Active
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>
                    Powered by <a href={IRUS_AI_URL} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)', textDecoration: 'none' }}>irus-ai.onrender.com</a>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="btn btn-ghost btn-xs"
                style={{ fontSize: 18, color: 'var(--text-secondary)' }}
                aria-label="Close IRUS AI"
              >
                ✕
              </button>
            </div>

            {/* Sub-tabs */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 18, background: 'var(--bg-card)', padding: 4, borderRadius: 980 }}>
              {[
                { id: 'copilot', label: '✨ AI Generator' },
                { id: 'cover_letter', label: '✉️ Cover Letter' },
                { id: 'web_app', label: '🌐 IRUS Web App' },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    flex: 1, padding: '8px 12px', border: 'none', borderRadius: 980,
                    fontSize: 12.5, fontWeight: 600, fontFamily: 'var(--font-body)', cursor: 'pointer',
                    background: activeTab === t.id ? '#ffffff' : 'transparent',
                    color: activeTab === t.id ? '#000000' : 'var(--text-secondary)',
                    transition: 'all 0.15s'
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* TAB 1: AI GENERATOR */}
            {activeTab === 'copilot' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="form-group">
                  <label htmlFor="irus-target-role" className="form-label">Target Role / Designation</label>
                  <input
                    id="irus-target-role"
                    className="input"
                    value={targetRole}
                    onChange={e => setTargetRole(e.target.value)}
                    placeholder="e.g. Full-Stack Engineer, DevSecOps Intern, Product Manager"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="irus-context-input" className="form-label">
                    Bullet Draft or Job Description (for Bullet Enhance &amp; ATS Audit)
                  </label>
                  <textarea
                    id="irus-context-input"
                    className="input"
                    rows={3}
                    value={inputText}
                    onChange={e => setInputText(e.target.value)}
                    placeholder="Paste a rough bullet (e.g. 'Built REST APIs with Node.js and reduced errors') or paste a Job Description for exact keyword gap analysis…"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                  <button
                    onClick={() => handleGenerate('summary')}
                    disabled={isGenerating}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '10px 12px', justifyContent: 'center', fontWeight: 600 }}
                  >
                    📝 Craft Summary
                  </button>
                  <button
                    onClick={() => handleGenerate('bullet')}
                    disabled={isGenerating}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '10px 12px', justifyContent: 'center', fontWeight: 600 }}
                  >
                    ⚡ Enhance Bullet
                  </button>
                  <button
                    onClick={() => handleGenerate('ats')}
                    disabled={isGenerating}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '10px 12px', justifyContent: 'center', fontWeight: 600 }}
                  >
                    🎯 ATS Audit
                  </button>
                </div>

                {/* Multi-bullet variations */}
                {resultType === 'bullet' && bulletOptions.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase' }}>
                      ✓ Select or Copy an ATS-Optimized Bullet:
                    </div>
                    {bulletOptions.map((opt, idx) => (
                      <div key={idx} style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)', padding: 12,
                        display: 'flex', flexDirection: 'column', gap: 8
                      }}>
                        <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>{opt}</p>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => { navigator.clipboard.writeText(opt); toast.success('Bullet copied!') }}
                            className="btn btn-ghost btn-xs"
                          >
                            📋 Copy
                          </button>
                          {onApplyBullet && (
                            <button
                              onClick={() => { onApplyBullet(opt); toast.success('Added to experience!'); setIsOpen(false) }}
                              className="btn btn-primary btn-xs"
                            >
                              Apply to Experience ✓
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Single Output Area (Summary or ATS Audit) */}
                {generatedResult && resultType !== 'bullet' && (
                  <div style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)', padding: 16, marginTop: 4
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase' }}>
                        ✓ {resultType === 'ats' ? 'ATS Keyword Analysis' : 'IRUS AI Executive Summary'}
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedResult)
                          toast.success('Copied to clipboard!')
                        }}
                        className="btn btn-ghost btn-xs"
                      >
                        📋 Copy
                      </button>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap', margin: 0 }}>
                      {generatedResult}
                    </p>

                    {resultType === 'summary' && onApplySummary && (
                      <button
                        onClick={() => {
                          onApplySummary(generatedResult)
                          toast.success('Applied to Resume Summary!')
                          setIsOpen(false)
                        }}
                        className="btn btn-primary btn-sm"
                        style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
                      >
                        Apply to Resume Summary ✓
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: COVER LETTER */}
            {activeTab === 'cover_letter' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="grid-2">
                  <div className="form-group">
                    <label htmlFor="irus-cl-role" className="form-label">Target Role</label>
                    <input
                      id="irus-cl-role"
                      className="input"
                      value={targetRole}
                      onChange={e => setTargetRole(e.target.value)}
                      placeholder="e.g. Software Engineer"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="irus-cl-company" className="form-label">Target Company</label>
                    <input
                      id="irus-cl-company"
                      className="input"
                      value={companyName}
                      onChange={e => setCompanyName(e.target.value)}
                      placeholder="e.g. Stripe, Google"
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleGenerate('cover_letter')}
                  disabled={isGenerating}
                  className="btn btn-primary btn-md"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {isGenerating ? <div className="spinner sm" /> : '🚀 Generate Tailored Cover Letter'}
                </button>

                {generatedResult && resultType === 'cover_letter' && (
                  <div style={{
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)', padding: 16
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>Generated Cover Letter:</span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedResult)
                          toast.success('Cover letter copied!')
                        }}
                        className="btn btn-secondary btn-xs"
                      >
                        📋 Copy Letter
                      </button>
                    </div>
                    <textarea
                      className="input"
                      rows={9}
                      value={generatedResult}
                      onChange={e => setGeneratedResult(e.target.value)}
                      style={{ fontSize: 12.5, lineHeight: 1.6 }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: WEB APP LINK */}
            {activeTab === 'web_app' && (
              <div style={{
                textAlign: 'center', padding: '28px 20px', background: 'var(--bg-card)',
                borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)'
              }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                  IRUS AI Cloud Intelligence
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, maxWidth: 440, margin: '0 auto 22px', lineHeight: 1.6 }}>
                  Access deep conversational career intelligence, interview simulations, and AI document editing directly on IRUS AI.
                </p>
                <a
                  href={IRUS_AI_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-lg"
                >
                  Launch IRUS AI Web Console ↗
                </a>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  )
}
