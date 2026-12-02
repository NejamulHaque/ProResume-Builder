import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAuth }       from '../hooks/useAuth.jsx'
import { useAutoSave }   from '../hooks/useAutoSave.js'
import { getResume, createResume, updateResume, signOut } from '../lib/supabase.js'
import { DEFAULT_RESUME_DATA, genId } from '../lib/resumeDefaults.js'
import { resumeToLatex, latexToResume, downloadTexFile } from '../lib/latexConverter.js'
import ResumeForm        from '../components/resume/ResumeForm.jsx'
import ResumePreview, { ResumePrintTarget } from '../components/resume/ResumePreview.jsx'
import ATSScore          from '../components/resume/ATSScore.jsx'
import ShareResumeButton from '../components/resume/ShareResumeButton.jsx'
import { AutoDeleteModal, AutoDeleteBanner } from '../components/ui/AutoDeleteNotice.jsx'
import JobDescriptionMatcher from '../components/resume/JobDescriptionMatcher.jsx'
import SampleDataPicker from '../components/resume/SampleDataPicker.jsx'
import IRUSAssistant from '../components/resume/IRUSAssistant.jsx'
import CoverLetterModal from '../components/resume/CoverLetterModal.jsx'
import LatexEditor from '../components/resume/LatexEditor.jsx'
import SecurityScannerModal from '../components/resume/SecurityScannerModal.jsx'
import ResumeTranslatorModal from '../components/resume/ResumeTranslatorModal.jsx'
import ExportSuiteModal from '../components/resume/ExportSuiteModal.jsx'
import VersionHistoryModal from '../components/resume/VersionHistoryModal.jsx'

const ACCENT_PALETTES = [
  { id: 'blue',    name: 'Apple Blue', color: '#2997ff' },
  { id: 'indigo',  name: 'Indigo',     color: '#7c6fff' },
  { id: 'emerald', name: 'Emerald',    color: '#30d158' },
  { id: 'rose',    name: 'Rose',       color: '#ff375f' },
  { id: 'gold',    name: 'Gold',       color: '#b8860b' },
  { id: 'cyan',    name: 'Teal',       color: '#00d4aa' },
  { id: 'purple',  name: 'Purple',     color: '#a259ff' },
]

const FONT_OPTIONS = [
  { id: 'sans',  name: 'Modern Sans',   font: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif' },
  { id: 'serif', name: 'Classic Serif', font: 'Georgia, "Times New Roman", serif' },
  { id: 'mono',  name: 'Code Mono',     font: '"JetBrains Mono", "Fira Code", monospace' },
]

// ─── Mobile tab bar for editor ─────────────────────
function EditorMobileTabs({ activeTab, onChange }) {
  const tabs = [
    { id: 'form',    label: 'Edit'    },
    { id: 'latex',   label: 'LaTeX'   },
    { id: 'preview', label: 'Preview' },
    { id: 'ats',     label: 'ATS'     },
  ]
  return (
    <div style={{
      display: 'flex', background: 'var(--bg-secondary)',
      borderBottom: '1px solid var(--border)', padding: '0 8px',
    }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          flex: 1, padding: '11px 8px', border: 'none', cursor: 'pointer',
          background: 'transparent',
          color: activeTab === t.id ? 'var(--text-primary)' : 'var(--text-muted)',
          borderBottom: activeTab === t.id ? '2px solid var(--accent)' : '2px solid transparent',
          fontFamily: 'var(--font-body)', fontSize: 13, fontWeight: activeTab === t.id ? 600 : 500,
          transition: 'all 0.15s',
        }}>
          {t.label}
        </button>
      ))}
    </div>
  )
}

// ─── Apple-Grade Minimalist Top Studio Bar ───
function EditorBar({
  title, template, onTitleChange, onTemplateChange, onSave, saving, saveStatus,
  resumeId, isPublic, onVisibilityToggle, isMobile, onLogout, onSelectPreset,
  onShowNotice, resumeData, onApplySummary, onApplyBullet,
  onOpenCoverLetter, editorMode, onToggleEditorMode, onToggleAts, atsScore,
  onOpenSecurityScanner, onOpenTranslator, showQrCode, onToggleQrCode,
  onOpenExportSuite, onOpenVersionHistory, onBackDashboard
}) {
  const [toolsOpen, setToolsOpen] = useState(false)
  const toolsRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) setToolsOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="editor-bar" style={{
      height: 56,
      background: 'rgba(0, 0, 0, 0.82)',
      backdropFilter: 'saturate(180%) blur(20px)',
      WebkitBackdropFilter: 'saturate(180%) blur(20px)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      flexShrink: 0,
      gap: 12,
      zIndex: 100,
    }}>
      {/* ── ZONE 1: Back & Document Title ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, minWidth: 0 }}>
        <button
          onClick={onBackDashboard}
          className="btn btn-ghost btn-xs"
          style={{ padding: '6px 10px', color: 'var(--text-secondary)', height: 32 }}
          title="Back to Dashboard"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          <span className="desktop-only" style={{ fontSize: 12.5, fontWeight: 500 }}>Dashboard</span>
        </button>

        <span className="desktop-only" style={{ color: 'var(--border-light)', fontSize: 13 }}>/</span>

        <input
          value={title}
          onChange={e => onTitleChange(e.target.value)}
          className="editor-bar-title"
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid var(--border)',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'var(--font-display)',
            width: isMobile ? 120 : 180,
            minWidth: 0,
            borderRadius: 8,
            padding: '6px 11px',
            transition: 'border-color 0.15s',
          }}
          placeholder="Untitled Resume"
          title="Click to rename resume"
          aria-label="Resume title"
        />

        {!isMobile && (
          <button
            onClick={onShowNotice}
            className="btn btn-ghost btn-xs"
            style={{
              height: 26,
              padding: '0 8px',
              borderRadius: 980,
              fontSize: 11,
              fontWeight: 600,
              background: 'rgba(255, 159, 10, 0.1)',
              color: 'var(--warning)',
              border: '1px solid rgba(255, 159, 10, 0.22)'
            }}
            title="10-Day Ephemeral Retention Policy"
          >
            ⏳ 10d
          </button>
        )}
      </div>

      {/* ── ZONE 2: Studio Segmented Mode Switcher ── */}
      {!isMobile && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            display: 'flex',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid var(--border)',
            borderRadius: 980,
            padding: 3,
            gap: 2
          }}>
            <button
              onClick={() => onToggleEditorMode('form')}
              style={{
                background: editorMode === 'form' ? '#ffffff' : 'transparent',
                color: editorMode === 'form' ? '#000000' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 980,
                padding: '5px 14px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              Visual Form
            </button>
            <button
              onClick={() => onToggleEditorMode('latex')}
              style={{
                background: editorMode === 'latex' ? '#ffffff' : 'transparent',
                color: editorMode === 'latex' ? '#000000' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 980,
                padding: '5px 14px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              Overleaf LaTeX
            </button>
          </div>

          <IRUSAssistant resumeData={resumeData} onApplySummary={onApplySummary} onApplyBullet={onApplyBullet} />

          <button
            onClick={onToggleAts}
            className="btn btn-secondary btn-xs"
            style={{
              height: 32,
              padding: '0 12px',
              fontSize: 12,
              fontWeight: 600,
              color: atsScore >= 80 ? 'var(--success)' : 'var(--text-primary)',
            }}
            title="View ATS Readiness Breakdown"
          >
            <span>{atsScore}% ATS</span>
          </button>
        </div>
      )}

      {/* ── ZONE 3: Template, Tools, Export, Share & Save ── */}
      <div className="editor-bar-actions" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {!isMobile && (
          <select
            value={template}
            onChange={e => onTemplateChange(e.target.value)}
            className="editor-bar-template"
            aria-label="Resume template"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              height: 32,
              padding: '0 28px 0 11px',
              borderRadius: 980,
              fontSize: 12,
              fontWeight: 600,
              fontFamily: 'var(--font-body)',
              cursor: 'pointer',
              appearance: 'none',
              WebkitAppearance: 'none',
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%23a8a8b2' stroke-width='2.2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 10px center',
            }}
          >
            <option value="modern">Modern</option>
            <option value="minimal">Minimal</option>
            <option value="executive">Executive</option>
            <option value="technical">Technical</option>
            <option value="creative">Creative</option>
          </select>
        )}

        {/* Tools Menu Dropdown */}
        <div ref={toolsRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setToolsOpen(!toolsOpen)}
            className="btn btn-secondary btn-xs"
            style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
            title="Resume Tools, Security Audit & Presets"
          >
            Tools ▾
          </button>

          {toolsOpen && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              marginTop: 8,
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-light)',
              borderRadius: 14,
              padding: 6,
              width: 240,
              zIndex: 250,
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: 2
            }}>
              <button
                onClick={() => { setToolsOpen(false); onOpenSecurityScanner(); }}
                className="btn btn-ghost btn-xs"
                style={{ justifyContent: 'flex-start', padding: '9px 12px', width: '100%', fontSize: 12.5, borderRadius: 8, color: 'var(--text-primary)' }}
              >
                🛡️ Security &amp; Leak Audit
              </button>
              <button
                onClick={() => { setToolsOpen(false); onOpenVersionHistory(); }}
                className="btn btn-ghost btn-xs"
                style={{ justifyContent: 'flex-start', padding: '9px 12px', width: '100%', fontSize: 12.5, borderRadius: 8, color: 'var(--text-primary)' }}
              >
                📸 Version Snapshots
              </button>
              <button
                onClick={() => { setToolsOpen(false); onOpenCoverLetter(); }}
                className="btn btn-ghost btn-xs"
                style={{ justifyContent: 'flex-start', padding: '9px 12px', width: '100%', fontSize: 12.5, borderRadius: 8, color: 'var(--text-primary)' }}
              >
                ✉️ Cover Letter Writer
              </button>
              <button
                onClick={() => { setToolsOpen(false); onOpenTranslator(); }}
                className="btn btn-ghost btn-xs"
                style={{ justifyContent: 'flex-start', padding: '9px 12px', width: '100%', fontSize: 12.5, borderRadius: 8, color: 'var(--text-primary)' }}
              >
                🌍 Multi-Language Localizer
              </button>
              <button
                onClick={() => { setToolsOpen(false); onToggleQrCode(); }}
                className="btn btn-ghost btn-xs"
                style={{ justifyContent: 'flex-start', padding: '9px 12px', width: '100%', fontSize: 12.5, borderRadius: 8, color: 'var(--text-primary)' }}
              >
                📱 Header QR Code: {showQrCode ? 'ON' : 'OFF'}
              </button>
              <div style={{ borderTop: '1px solid var(--border)', margin: '4px 6px' }} />
              <div style={{ padding: '4px 6px' }}>
                <SampleDataPicker onSelectPreset={(p) => { setToolsOpen(false); onSelectPreset(p); }} />
              </div>
            </div>
          )}
        </div>

        {/* Export Suite Button */}
        <button
          onClick={onOpenExportSuite}
          className="btn btn-secondary btn-xs"
          style={{ height: 32, padding: '0 12px', fontSize: 12, fontWeight: 600 }}
          title="Export PDF, LaTeX, Markdown, TXT, JSON"
        >
          Export ▾
        </button>

        {!isMobile && (
          <ShareResumeButton resumeId={resumeId} isPublic={isPublic} onToggle={onVisibilityToggle} />
        )}

        {/* Save Button — crisp high-contrast black text & dark spinner on white Apple CTA */}
        <button
          onClick={onSave}
          disabled={saving}
          className="btn btn-primary btn-xs"
          style={{
            height: 32,
            padding: '0 16px',
            fontSize: 12,
            fontWeight: 600,
            minWidth: 74,
          }}
        >
          {saving ? (
            <>
              <span
                className="spinner sm"
                style={{ borderColor: 'rgba(0,0,0,0.2)', borderTopColor: '#000000' }}
              />
              <span>Saving</span>
            </>
          ) : saveStatus === 'saved' ? (
            'Saved ✓'
          ) : (
            'Save'
          )}
        </button>

        {/* Logout */}
        <button
          onClick={onLogout}
          className="btn btn-ghost btn-xs"
          title="Sign out"
          aria-label="Sign out"
          style={{ color: 'var(--text-secondary)', width: 32, height: 32, padding: 0 }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </header>
  )
}

export default function ResumeEditorPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const location   = useLocation()
  const { user, logout }   = useAuth()

  const [title,          setTitle]          = useState('Untitled Resume')
  const [template,       setTemplate]       = useState(location.state?.template || 'modern')
  const [accentColor,    setAccentColor]    = useState('#2997ff')
  const [customFont,     setCustomFont]     = useState(FONT_OPTIONS[0].font)
  const [editorMode,     setEditorMode]     = useState('form') // 'form' | 'latex'
  
  const [data,           setData]           = useState(() => JSON.parse(JSON.stringify(DEFAULT_RESUME_DATA)))
  const [latexCode,      setLatexCode]      = useState(() => resumeToLatex(DEFAULT_RESUME_DATA))
  
  const [isPublic,       setIsPublic]       = useState(false)
  const [createdAt,      setCreatedAt]      = useState(new Date().toISOString())
  const [loading,        setLoading]        = useState(Boolean(id))
  const [manualSaving,   setManualSaving]   = useState(false)
  const [previewVisible, setPreviewVisible] = useState(true)
  const [mobileTab,      setMobileTab]      = useState('form')
  const [isMobile,       setIsMobile]       = useState(() => typeof window !== 'undefined' ? window.innerWidth < 900 : false)
  const [show10DayNotice, setShow10DayNotice] = useState(false)
  const [showCoverLetter, setShowCoverLetter] = useState(false)
  const [showSecurityScanner, setShowSecurityScanner] = useState(false)
  const [showTranslator,  setShowTranslator]   = useState(false)
  const [showQrCode,      setShowQrCode]       = useState(false)
  const [showExportSuite, setShowExportSuite]  = useState(false)
  const [showVersionHistory, setShowVersionHistory] = useState(false)
  const [showAtsDrawer,   setShowAtsDrawer]   = useState(false)
  const [zoom,           setZoom]           = useState(0.76)
  const [splitRatio,     setSplitRatio]     = useState(() => {
    try { return Number(localStorage.getItem('proresume_split_ratio')) || 47 }
    catch { return 47 }
  })
  const [isDraggingSplit, setIsDraggingSplit] = useState(false)

  const handleMouseDownSplit = useCallback((e) => {
    e.preventDefault()
    setIsDraggingSplit(true)
  }, [])

  useEffect(() => {
    if (!isDraggingSplit) return
    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const newRatio = Math.min(Math.max((clientX / window.innerWidth) * 100, 28), 72)
      setSplitRatio(newRatio)
      try { localStorage.setItem('proresume_split_ratio', newRatio.toFixed(1)) } catch {}
    }
    const onEnd = () => setIsDraggingSplit(false)

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onEnd)
    window.addEventListener('touchmove', onMove)
    window.addEventListener('touchend', onEnd)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onEnd)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
    }
  }, [isDraggingSplit])

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    const hasSeen = sessionStorage.getItem('proresume_seen_10day_notice')
    if (!hasSeen) {
      setShow10DayNotice(true)
      sessionStorage.setItem('proresume_seen_10day_notice', 'true')
    }
  }, [])

  // Load existing resume if editing an ID, or reset to blank for /resume/new
  useEffect(() => {
    if (!id) {
      const blank = JSON.parse(JSON.stringify(DEFAULT_RESUME_DATA))
      setTitle('Untitled Resume')
      setTemplate(location.state?.template || 'modern')
      setData(blank)
      setLatexCode(resumeToLatex(blank))
      setIsPublic(false)
      setCreatedAt(new Date().toISOString())
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    getResume(id).then(({ data: row, error }) => {
      if (!active) return
      if (error || !row) {
        toast.error('Could not load resume')
        navigate('/dashboard')
        return
      }
      setTitle(row.title)
      setTemplate(row.template)
      const resData = row.data && Object.keys(row.data).length ? row.data : JSON.parse(JSON.stringify(DEFAULT_RESUME_DATA))
      setData(resData)
      setLatexCode(resumeToLatex(resData))
      setIsPublic(row.is_public)
      setCreatedAt(row.created_at || new Date().toISOString())
      setLoading(false)
    })
    return () => { active = false }
  }, [id, navigate, location.state?.template])

  const saveToDb = useCallback(async (currentData, currentTitle, currentTpl) => {
    if (!user) return
    if (id) {
      await updateResume(id, { title: currentTitle, template: currentTpl, data: currentData })
    } else {
      const { data: created, error } = await createResume(user.id, currentTitle, currentTpl, currentData)
      if (!error && created) {
        navigate(`/resume/${created.id}`, { replace: true })
      }
    }
  }, [id, user, navigate])

  const { status: autoSaveStatus, triggerChange, flushSave } = useAutoSave({
    saveFn: saveToDb,
    data,
    title,
    template,
    delay: 2000,
  })

  const handleDataChange = useCallback((newData) => {
    setData(newData)
    setLatexCode(resumeToLatex(newData))
    triggerChange(newData, title, template)
  }, [title, template, triggerChange])

  const handleTitleChange = (newTitle) => {
    setTitle(newTitle)
    triggerChange(data, newTitle, template)
  }

  const handleTemplateChange = (newTpl) => {
    setTemplate(newTpl)
    triggerChange(data, title, newTpl)
  }

  const handleToggleEditorMode = (mode) => {
    if (mode === 'latex') {
      setLatexCode(resumeToLatex(data))
    }
    setEditorMode(mode)
  }

  const handleLatexCompile = (code) => {
    setLatexCode(code)
    const parsed = latexToResume(code, data)
    setData(parsed)
    triggerChange(parsed, title, template)
  }

  const handleApplySummary = (summaryText) => {
    handleDataChange({
      ...data,
      personal: {
        ...data.personal,
        summary: summaryText
      }
    })
  }

  const handleApplyBullet = (bulletText) => {
    const currentExp = Array.isArray(data.experience) ? [...data.experience] : []
    if (currentExp.length === 0) {
      currentExp.push({
        id: genId(),
        company: '',
        role: data.personal?.title || '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [bulletText],
      })
    } else {
      const first = { ...currentExp[0] }
      const existingBullets = (first.bullets || []).filter(Boolean)
      first.bullets = [...existingBullets, bulletText]
      currentExp[0] = first
    }
    handleDataChange({ ...data, experience: currentExp })
  }

  const handleAddMissingSkill = (skill) => {
    const current = data.skills?.technical || []
    if (current.some(c => c.toLowerCase() === skill.toLowerCase())) return
    handleDataChange({
      ...data,
      skills: {
        ...data.skills,
        technical: [...current, skill]
      }
    })
  }

  const handleAddMultipleSkills = (newSkills) => {
    const current = data.skills?.technical || []
    const toAdd = newSkills.filter(s => !current.some(c => c.toLowerCase() === s.toLowerCase()))
    if (toAdd.length === 0) return
    handleDataChange({
      ...data,
      skills: {
        ...data.skills,
        technical: [...current, ...toAdd]
      }
    })
  }

  const handleRestoreSnapshot = (restoredData, restoredTitle) => {
    if (restoredData) handleDataChange(restoredData)
    if (restoredTitle) handleTitleChange(restoredTitle)
  }

  const atsScore = useMemo(() => {
    let score = 0
    if (data.personal?.fullName) score += 15
    if (data.personal?.email) score += 10
    if (data.personal?.phone) score += 5
    if (data.personal?.summary?.length > 30) score += 15
    if (data.experience?.length > 0) score += 20
    if (data.education?.length > 0) score += 15
    if (data.skills?.technical?.length >= 5) score += 10
    if (data.projects?.length > 0) score += 10
    return Math.min(score, 100)
  }, [data])

  const handleManualSave = async () => {
    setManualSaving(true)
    try {
      await flushSave(data, title, template)
      toast.success('Resume saved!')
    } catch {
      toast.error('Save failed')
    } finally {
      setManualSaving(false)
    }
  }

  const handleVisibilityToggle = async (val) => {
    setIsPublic(val)
    if (id) {
      await updateResume(id, { is_public: val })
    }
  }

  const handleSelectPreset = (presetData) => {
    handleDataChange(presetData)
    toast.success('Sample preset loaded!')
  }

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${title.toLowerCase().replace(/\s+/g, '_')}_backup.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('JSON backup downloaded!')
  }

  const handleExportTex = () => {
    const texCode = resumeToLatex(data)
    downloadTexFile(title, texCode)
    toast.success('Overleaf .tex source downloaded!')
  }

  const handleLogout = async () => {
    await signOut()
    logout()
    navigate('/')
    toast.success('Signed out')
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--bg-primary)' }}>
        <div className="spinner lg" />
      </div>
    )
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      
      {/* Modals */}
      <AutoDeleteModal
        isOpen={show10DayNotice}
        onClose={() => setShow10DayNotice(false)}
        onDownloadPdf={() => setShowExportSuite(true)}
      />

      <CoverLetterModal
        isOpen={showCoverLetter}
        onClose={() => setShowCoverLetter(false)}
        resumeData={data}
      />

      <SecurityScannerModal
        isOpen={showSecurityScanner}
        onClose={() => setShowSecurityScanner(false)}
        resumeData={data}
        latexCode={latexCode}
      />

      <ResumeTranslatorModal
        isOpen={showTranslator}
        onClose={() => setShowTranslator(false)}
        resumeData={data}
        onApplyLocale={handleDataChange}
      />

      <ExportSuiteModal
        isOpen={showExportSuite}
        onClose={() => setShowExportSuite(false)}
        resumeData={data}
        title={title}
      />

      <VersionHistoryModal
        isOpen={showVersionHistory}
        onClose={() => setShowVersionHistory(false)}
        resumeId={id || 'default'}
        currentData={data}
        currentTitle={title}
        onRestoreSnapshot={handleRestoreSnapshot}
      />

      {/* Sticky 10-day retention bar */}
      <AutoDeleteBanner
        createdAt={createdAt}
        onDownloadPdf={() => setShowExportSuite(true)}
      />

      {/* Top Bar */}
      <EditorBar
        title={title}
        template={template}
        onTitleChange={handleTitleChange}
        onTemplateChange={handleTemplateChange}
        onSave={handleManualSave}
        saving={manualSaving || autoSaveStatus === 'saving'}
        saveStatus={autoSaveStatus}
        resumeId={id}
        isPublic={isPublic}
        onVisibilityToggle={handleVisibilityToggle}
        isMobile={isMobile}
        onLogout={handleLogout}
        onSelectPreset={handleSelectPreset}
        onShowNotice={() => setShow10DayNotice(true)}
        resumeData={data}
        onApplySummary={handleApplySummary}
        onApplyBullet={handleApplyBullet}
        onOpenCoverLetter={() => setShowCoverLetter(true)}
        editorMode={editorMode}
        onToggleEditorMode={handleToggleEditorMode}
        onToggleAts={() => setShowAtsDrawer(!showAtsDrawer)}
        atsScore={atsScore}
        onOpenSecurityScanner={() => setShowSecurityScanner(true)}
        onOpenTranslator={() => setShowTranslator(true)}
        showQrCode={showQrCode}
        onToggleQrCode={() => setShowQrCode(!showQrCode)}
        onOpenExportSuite={() => setShowExportSuite(true)}
        onOpenVersionHistory={() => setShowVersionHistory(true)}
        onBackDashboard={() => navigate('/dashboard')}
      />

      {/* Desktop ATS Breakdown Modal */}
      {!isMobile && showAtsDrawer && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 950,
          background: 'rgba(0, 0, 0, 0.72)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }} onClick={() => setShowAtsDrawer(false)}>
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)', width: '100%', maxWidth: 480,
            padding: 24, boxShadow: 'var(--shadow-lg)'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 700, margin: 0 }}>
                ATS Readiness Breakdown
              </h3>
              <button onClick={() => setShowAtsDrawer(false)} className="btn btn-ghost btn-xs" style={{ fontSize: 16 }}>✕</button>
            </div>
            <ATSScore data={data} />
          </div>
        </div>
      )}

      {/* Mobile tabs */}
      {isMobile && <EditorMobileTabs activeTab={mobileTab} onChange={setMobileTab} />}

      {/* Main split workspace */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        
        {/* FORM / LATEX PANEL */}
        {editorMode === 'form' ? (
          <div
            className="editor-form-panel"
            style={{
              flex: (isMobile && mobileTab !== 'form') ? 0 : (!isMobile && previewVisible ? `${splitRatio} 0 0` : 1),
              width: (!isMobile && previewVisible) ? `${splitRatio}%` : '100%',
              display: (isMobile && mobileTab !== 'form') ? 'none' : 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: 'var(--bg-primary)',
            }}
          >
            <ResumeForm
              data={data}
              onChange={handleDataChange}
              topWidget={
                <JobDescriptionMatcher
                  currentSkills={[
                    ...(data.skills?.technical || []),
                    ...(data.skills?.soft || []),
                    ...(data.skills?.languages || [])
                  ]}
                  resumeData={data}
                  onAddSkill={handleAddMissingSkill}
                  onAddMultipleSkills={handleAddMultipleSkills}
                />
              }
            />
          </div>
        ) : (
          <div
            style={{
              flex: (isMobile && mobileTab !== 'latex') ? 0 : (!isMobile && previewVisible ? `${splitRatio} 0 0` : 1),
              width: (!isMobile && previewVisible) ? `${splitRatio}%` : '100%',
              display: (isMobile && mobileTab !== 'latex') ? 'none' : 'flex',
              flexDirection: 'column',
              height: '100%',
            }}
          >
            <LatexEditor
              latexCode={latexCode}
              onChange={setLatexCode}
              onCompile={handleLatexCompile}
              title={title}
              resumeData={data}
            />
          </div>
        )}

        {/* DRAGGABLE SPLIT-PANE DIVIDER */}
        {!isMobile && previewVisible && (
          <div
            onMouseDown={handleMouseDownSplit}
            style={{
              width: 6,
              cursor: 'col-resize',
              background: isDraggingSplit ? 'var(--accent)' : 'var(--bg-secondary)',
              borderLeft: '1px solid var(--border)',
              borderRight: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 40,
              userSelect: 'none',
              transition: 'background 0.15s',
              flexShrink: 0
            }}
            title="Drag to resize editor and preview"
          >
            <div style={{ width: 2, height: 32, borderRadius: 2, background: 'rgba(255,255,255,0.22)' }} />
          </div>
        )}

        {/* PREVIEW PANEL */}
        {(!isMobile ? previewVisible : mobileTab === 'preview') && (
          <div
            className="editor-preview-panel"
            style={{
              flex: !isMobile ? `${100 - splitRatio} 0 0` : 1,
              width: !isMobile ? `${100 - splitRatio}%` : '100%',
              background: '#070709',
              overflowY: 'auto',
              overflowX: 'auto',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '16px 20px 60px',
              position: 'relative',
            }}
          >
            {/* Apple Frosted Preview Customizer Toolbar */}
            <div style={{
              position: 'sticky',
              top: 0,
              zIndex: 20,
              background: 'rgba(18, 18, 22, 0.85)',
              backdropFilter: 'saturate(180%) blur(20px)',
              WebkitBackdropFilter: 'saturate(180%) blur(20px)',
              border: '1px solid var(--border-light)',
              borderRadius: 980,
              padding: '6px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              marginBottom: 20,
              boxShadow: 'var(--shadow-md)',
              flexWrap: 'wrap',
              maxWidth: '100%'
            }}>
              {/* Accent Palette */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                {ACCENT_PALETTES.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setAccentColor(p.color)}
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: p.color,
                      border: accentColor === p.color ? '2px solid #ffffff' : '1.5px solid transparent',
                      cursor: 'pointer',
                      boxShadow: accentColor === p.color ? `0 0 8px ${p.color}` : 'none',
                      transition: 'transform 0.15s',
                      transform: accentColor === p.color ? 'scale(1.15)' : 'scale(1)',
                    }}
                    title={p.name}
                    aria-label={`Select ${p.name} accent color`}
                  />
                ))}
              </div>

              <div style={{ width: 1, height: 16, background: 'var(--border-light)' }} />

              {/* Font Switcher */}
              <select
                value={customFont}
                onChange={e => setCustomFont(e.target.value)}
                aria-label="Resume font"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  fontSize: 11.5,
                  fontWeight: 500,
                  borderRadius: 980,
                  padding: '4px 24px 4px 10px',
                  cursor: 'pointer',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%23a8a8b2' stroke-width='2.2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 8px center',
                }}
              >
                {FONT_OPTIONS.map(f => (
                  <option key={f.id} value={f.font}>{f.name}</option>
                ))}
              </select>

              {/* QR Toggle */}
              <button
                onClick={() => setShowQrCode(!showQrCode)}
                className="btn btn-ghost btn-xs"
                style={{
                  padding: '4px 10px',
                  fontSize: 11.5,
                  fontWeight: 500,
                  background: showQrCode ? 'rgba(41,151,255,0.16)' : 'rgba(255,255,255,0.04)',
                  color: showQrCode ? 'var(--accent)' : 'var(--text-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: 980,
                }}
                title="Toggle Portfolio QR Code on Resume Header"
              >
                QR {showQrCode ? 'ON' : 'OFF'}
              </button>

              <div style={{ width: 1, height: 16, background: 'var(--border-light)' }} />

              {/* Zoom Controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  onClick={() => setZoom(z => Math.max(0.5, Number((z - 0.05).toFixed(2))))}
                  className="btn btn-ghost btn-xs"
                  style={{ padding: '2px 7px', fontSize: 13, color: 'var(--text-primary)' }}
                  aria-label="Zoom out"
                >
                  −
                </button>
                <span style={{ fontSize: 11.5, fontWeight: 600, minWidth: 36, textAlign: 'center', color: 'var(--text-secondary)' }}>
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom(z => Math.min(1.1, Number((z + 0.05).toFixed(2))))}
                  className="btn btn-ghost btn-xs"
                  style={{ padding: '2px 7px', fontSize: 13, color: 'var(--text-primary)' }}
                  aria-label="Zoom in"
                >
                  +
                </button>
                <button
                  onClick={() => setZoom(0.76)}
                  className="btn btn-ghost btn-xs"
                  style={{ fontSize: 11, color: 'var(--accent)', padding: '2px 6px' }}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Clean Single Paper Sheet Canvas (No double white box) */}
            <div style={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              <ResumePreview
                data={data}
                template={template}
                scale={zoom}
                accentColor={accentColor}
                customFont={customFont}
                showQrCode={showQrCode}
              />
            </div>

            {/* Page Indicator */}
            <div style={{
              marginTop: 22,
              fontSize: 11.5,
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--border)',
              padding: '5px 14px',
              borderRadius: 980
            }}>
              <span style={{ color: 'var(--success)' }}>●</span>
              <span>Page 1 of 1 — Optimal ATS Length</span>
            </div>
          </div>
        )}

        {/* ATS PANEL (mobile only) */}
        {isMobile && mobileTab === 'ats' && (
          <div style={{ flex: 1, padding: 24, overflowY: 'auto', background: 'var(--bg-primary)' }}>
            <ATSScore data={data} />
          </div>
        )}
      </div>

      {/* Single Native Print Target */}
      <ResumePrintTarget
        data={data}
        template={template}
        accentColor={accentColor}
        customFont={customFont}
        showQrCode={showQrCode}
      />
    </div>
  )
}
