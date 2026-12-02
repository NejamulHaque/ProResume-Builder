/**
 * Context-aware Career & ATS Intelligence Engine for Smart ATS Resume Architect.
 * Synthesizes outputs directly from the user's real resume fields, inputs, and target role.
 */

const TECH_TERMS = [
  'REST APIs', 'REST API', 'API', 'APIs', 'REST', 'GraphQL', 'SQL', 'NoSQL', 'AWS', 'GCP', 'Azure',
  'CI/CD', 'Docker', 'Kubernetes', 'Linux', 'Ubuntu', 'SSH', 'TCP/IP', 'DNS',
  'HTTP', 'HTTPS', 'HTML5', 'HTML', 'CSS3', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js',
  'Node.js', 'Express', 'Python', 'Django', 'Flask', 'Java', 'Spring', 'Go',
  'Rust', 'C++', 'PostgreSQL', 'MongoDB', 'Redis', 'Git', 'GitHub', 'UI/UX',
  'Figma', 'AI', 'ML', 'NLP', 'LLM', 'ATS', 'DevSecOps', 'DevOps', 'QA', 'SLA',
  'SaaS', 'B2B', 'B2C', 'CLI', 'SDK', 'JSON', 'JWT', 'OAuth', 'XSS', 'CSRF',
  'Accessibility', 'Performance Optimization', 'Responsive Design', 'System Design', 'Microservices',
]

const WEAK_PREFIXES = [
  /^(i\s+)?was\s+responsible\s+for\s+/i,
  /^(i\s+)?helped\s+(with|to)\s+/i,
  /^(i\s+)?assisted\s+(with|in)\s+/i,
  /^(i\s+)?worked\s+on\s+/i,
  /^(i\s+)?did\s+/i,
  /^(i\s+)?made\s+/i,
  /^(i\s+)?handled\s+/i,
  /^(i\s+)?tasked\s+with\s+/i,
  /^(i\s+)?participated\s+in\s+/i,
]

const PAST_TO_GERUND = {
  built: 'building',
  created: 'creating',
  developed: 'developing',
  designed: 'designing',
  configured: 'configuring',
  managed: 'managing',
  checked: 'auditing',
  tested: 'testing',
  fixed: 'resolving',
  improved: 'improving',
  optimized: 'optimizing',
  deployed: 'deploying',
  implemented: 'implementing',
  led: 'leading',
  maintained: 'maintaining',
  automated: 'automating',
  monitored: 'monitoring',
  analyzed: 'analyzing',
  wrote: 'authoring',
  migrated: 'migrating',
  integrated: 'integrating',
  secured: 'hardening',
  hardened: 'hardening',
  launched: 'launching',
  researched: 'researching',
}

function preserveTechCasing(text) {
  let out = text
  for (const term of TECH_TERMS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(`\\b${escaped}\\b`, 'gi')
    out = out.replace(re, term)
  }
  return out
}

function lowerFirstWordPreservingTech(text) {
  if (!text) return ''
  const firstSpace = text.indexOf(' ')
  const first = firstSpace === -1 ? text : text.slice(0, firstSpace)
  const rest = firstSpace === -1 ? '' : text.slice(firstSpace)
  const isKnownUpper = TECH_TERMS.some(t => t.toLowerCase() === first.toLowerCase()) || /^[A-Z0-9/+-]{2,}$/.test(first)
  if (isKnownUpper) return preserveTechCasing(text)
  return preserveTechCasing(first.charAt(0).toLowerCase() + first.slice(1) + rest)
}

function convertSecondaryVerbsToGerund(text) {
  return text.replace(/\band\s+([a-z]+)\b/gi, (match, verb) => {
    const g = PAST_TO_GERUND[verb.toLowerCase()]
    return g ? `and ${g}` : match
  })
}

function convertSecondaryVerbsToBase(text) {
  const PAST_TO_IMPROVED = {
    fixed: 'resolved',
    checked: 'audited',
    made: 'built',
    did: 'executed',
    worked: 'collaborated',
  }
  return text.replace(/\band\s+([a-z]+)\b/gi, (match, verb) => {
    const rep = PAST_TO_IMPROVED[verb.toLowerCase()]
    return rep ? `and ${rep}` : match
  })
}

function extractCorePhrase(rawBullet) {
  let clean = (rawBullet || '').trim().replace(/^[-•*]\s*/, '').replace(/[.]+$/, '')
  for (const rx of WEAK_PREFIXES) {
    clean = clean.replace(rx, '')
  }
  clean = clean.trim()
  if (!clean) return { nounPhrase: 'core technical initiatives', actionPhrase: 'delivering core technical initiatives', directClause: '', hasMetrics: false }

  const hasMetrics = /\d+\s*%|\$\d+|\d+x|\d+\+|\b\d+\s*(ms|s|sec|min|hrs|hours|users|requests|days|weeks)\b/i.test(clean)
  const words = clean.split(/\s+/)
  const firstLower = words[0].toLowerCase()
  const rest = words.slice(1).join(' ')

  let actionPhrase
  let nounPhrase
  let directClause

  if (PAST_TO_GERUND[firstLower] && rest) {
    actionPhrase = convertSecondaryVerbsToGerund(`${PAST_TO_GERUND[firstLower]} ${lowerFirstWordPreservingTech(rest)}`)
    nounPhrase = lowerFirstWordPreservingTech(rest)
    directClause = convertSecondaryVerbsToBase(preserveTechCasing(clean))
  } else if (firstLower.endsWith('ing') && rest) {
    actionPhrase = convertSecondaryVerbsToGerund(lowerFirstWordPreservingTech(clean))
    nounPhrase = lowerFirstWordPreservingTech(rest)
    directClause = convertSecondaryVerbsToBase(preserveTechCasing(clean))
  } else if (firstLower.endsWith('ed') && rest) {
    actionPhrase = convertSecondaryVerbsToGerund(lowerFirstWordPreservingTech(clean))
    nounPhrase = lowerFirstWordPreservingTech(rest)
    directClause = convertSecondaryVerbsToBase(preserveTechCasing(clean))
  } else {
    actionPhrase = convertSecondaryVerbsToGerund(`implementing ${lowerFirstWordPreservingTech(clean)}`)
    nounPhrase = lowerFirstWordPreservingTech(clean)
    directClause = convertSecondaryVerbsToBase(`Delivered ${lowerFirstWordPreservingTech(clean)}`)
  }

  return { clean: preserveTechCasing(clean), actionPhrase, nounPhrase, directClause, hasMetrics }
}

/**
 * Generates 3 grammatically exact, domain-accurate bullet rewrites from user's bullet.
 */
export function enhanceBulletPoint(rawBullet, roleContext = '') {
  const { clean, actionPhrase, nounPhrase, directClause, hasMetrics } = extractCorePhrase(rawBullet)
  if (!clean) return []

  const lowerAll = `${clean} ${roleContext}`.toLowerCase()
  const isSecurity = /security|linux|ssh|firewall|port|devsecops|cyber|auth|vulnerability|hardening|bash/i.test(lowerAll)
  const isFrontend = /react|ui|ux|css|html|frontend|design|figma|accessibility|lighthouse|component/i.test(lowerAll)
  const isData = /python|ml|ai|nlp|data|sql|analytics|model|pipeline|etl/i.test(lowerAll)

  const metricSuffix1 = hasMetrics
    ? ''
    : isSecurity
      ? ', strengthening system security posture and eliminating common misconfigurations'
      : isFrontend
        ? ', improving Lighthouse performance and user responsiveness'
        : isData
          ? ', improving model accuracy and query execution efficiency'
          : ', reducing manual overhead and accelerating delivery speed'

  const metricSuffix2 = hasMetrics
    ? ''
    : ' with measurable gains in reliability, maintainability, and turnaround time'

  const metricSuffix3 = hasMetrics
    ? ''
    : ' while adhering to automated testing, documentation, and code-review standards'

  // Construct 3 clean, grammatical options
  const opt1 = isSecurity
    ? `Hardened system reliability by ${actionPhrase}${metricSuffix1}.`
    : `Engineered end-to-end delivery by ${actionPhrase}${metricSuffix1}.`

  const opt2 = `${directClause}${metricSuffix2}.`

  const opt3 = `Streamlined operations by ${actionPhrase}${metricSuffix3}.`

  return [opt1, opt2, opt3]
}

/**
 * Synthesizes an accurate executive summary using the candidate's actual resume data.
 */
export function generateSummary(resumeData, targetRoleInput = '', tone = 'comprehensive') {
  const p = resumeData?.personal || {}
  const exp = resumeData?.experience || []
  const edu = resumeData?.education || []
  const proj = resumeData?.projects || []
  const techSkills = resumeData?.skills?.technical || []
  const softSkills = resumeData?.skills?.soft || []

  const role = (targetRoleInput || p.title || 'Software Engineer').trim()
  const isStudent = /student|undergraduate|intern|fresher|aspirant|graduate|b\.?tech|b\.?s\.?/i.test(
    `${role} ${edu.map(e => e.degree).join(' ')}`
  ) && exp.length <= 1

  const skillList = [...techSkills.slice(0, 5), ...softSkills.slice(0, 2)].filter(Boolean)
  const skillsText = skillList.length > 0
    ? skillList.join(', ')
    : 'modern software architecture, problem solving, and collaborative engineering'

  const latestCompany = exp[0]?.company ? ` with hands-on experience at ${exp[0].company}` : ''
  const topProject = proj[0]?.name ? ` Demonstrated practical impact building ${proj[0].name}.` : ''
  const eduText = edu[0]?.degree ? ` Pursuing/holding ${edu[0].degree}${edu[0].institution ? ` from ${edu[0].institution}` : ''}.` : ''

  if (tone === 'executive') {
    return isStudent
      ? `Driven ${role}${eduText} Skilled in ${skillsText}, with a focus on ownership, clean execution, and scalable system design.${topProject}`
      : `Strategic ${role}${latestCompany}, specializing in ${skillsText}. Proven ability to lead cross-functional initiatives, architect resilient platforms, and deliver high-impact product outcomes.${topProject}`
  }

  if (tone === 'technical') {
    return `Detail-oriented ${role} specializing in ${skillsText}.${latestCompany ? ` Applied engineering rigor${latestCompany}.` : ''}${topProject || eduText} Committed to maintainable architecture, security best practices, and high-reliability systems.`
  }

  if (tone === 'growth') {
    return `Agile ${role} passionate about 0-to-1 product building, rapid iteration, and user-centric engineering using ${skillsText}.${topProject}${latestCompany ? ` Proven adaptability${latestCompany}.` : ''}`
  }

  // comprehensive / ATS match
  return `Results-focused ${role}${isStudent ? '' : latestCompany} with core strengths in ${skillsText}.${eduText}${topProject} Focused on delivering reliable, ATS-aligned engineering and measurable impact.`
}

const ROLE_KEYWORD_BANK = {
  frontend: ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Responsive Design', 'Accessibility', 'REST APIs', 'Git', 'Performance Optimization'],
  backend: ['Node.js', 'Express', 'PostgreSQL', 'REST APIs', 'Authentication', 'Docker', 'CI/CD', 'Security', 'System Design', 'Git'],
  devsecops: ['Linux', 'Bash', 'SSH', 'Firewalls', 'Docker', 'CI/CD', 'Vulnerability Analysis', 'IAM', 'Networking', 'Git'],
  data: ['Python', 'SQL', 'Machine Learning', 'NLP', 'Data Pipelines', 'Pandas', 'REST APIs', 'Statistics', 'Visualization', 'Git'],
  product: ['Product Roadmap', 'User Research', 'A/B Testing', 'SQL', 'Agile', 'Stakeholder Management', 'KPIs', 'Go-To-Market', 'Analytics'],
  design: ['Figma', 'Design Systems', 'Prototyping', 'Wireframing', 'User Research', 'Accessibility (WCAG)', 'Typography', 'Interaction Design'],
  general: ['Problem Solving', 'Git', 'Communication', 'Agile', 'Documentation', 'Testing', 'Automation', 'Collaboration'],
}

/**
 * Performs an accurate ATS keyword and gap analysis against the user's resume and optional JD.
 */
export function analyzeAtsKeywords(resumeData, targetRole = '', jobDescription = '') {
  const p = resumeData?.personal || {}
  const resumeText = [
    p.title,
    p.summary,
    ...(resumeData?.experience || []).flatMap(e => [e.role, e.company, ...(e.bullets || [])]),
    ...(resumeData?.projects || []).flatMap(pr => [pr.name, pr.description, ...(pr.tech || [])]),
    ...(resumeData?.skills?.technical || []),
    ...(resumeData?.skills?.soft || []),
    ...(resumeData?.certifications || []).map(c => c.name),
    ...(resumeData?.education || []).map(ed => `${ed.degree} ${ed.honors || ''}`),
  ].filter(Boolean).join(' ').toLowerCase()

  let targetKeywords = []

  if (jobDescription && jobDescription.trim().length > 15) {
    // Extract meaningful technical and role keywords from pasted JD
    const matchedTech = []
    let remainingJd = jobDescription
    for (const term of TECH_TERMS) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const re = new RegExp(`\\b${escaped}\\b`, 'gi')
      if (re.test(remainingJd)) {
        matchedTech.push(term)
        remainingJd = remainingJd.replace(re, ' ')
      }
    }
    const STOP_WORDS = /^(with|that|this|from|have|will|your|team|work|role|experience|years|about|using|strong|skills|ability|including|looking|seeking|wanted|needed|required|preferred|must|good|great|ideal|candidate|join|company|build|develop|help)$/i
    const commonWords = remainingJd
      .replace(/[^a-zA-Z0-9+#./ -]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && !STOP_WORDS.test(w))
    const uniqueWords = []
    for (const w of [...matchedTech, ...commonWords]) {
      if (!uniqueWords.some(u => u.toLowerCase() === w.toLowerCase())) {
        uniqueWords.push(w)
      }
      if (uniqueWords.length >= 14) break
    }
    targetKeywords = uniqueWords
  } else {
    const r = (targetRole || p.title || '').toLowerCase()
    if (/devsecops|security|cyber|linux|cloud|devops/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.devsecops
    else if (/front|react|ui|web/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.frontend
    else if (/back|node|api|server|full/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.backend
    else if (/data|ml|ai|nlp|python/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.data
    else if (/product|manager|pm/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.product
    else if (/design|ux|figma/i.test(r)) targetKeywords = ROLE_KEYWORD_BANK.design
    else targetKeywords = [...ROLE_KEYWORD_BANK.backend.slice(0, 5), ...ROLE_KEYWORD_BANK.general.slice(0, 4)]
  }

  const matched = []
  const missing = []

  for (const kw of targetKeywords) {
    if (resumeText.includes(kw.toLowerCase())) matched.push(kw)
    else missing.push(kw)
  }

  const matchPct = targetKeywords.length > 0 ? Math.round((matched.length / targetKeywords.length) * 100) : 0

  const tips = []
  if (!p.summary || p.summary.trim().length < 40) tips.push('Add a 2–3 sentence Professional Summary tailored to your target role.')
  if ((resumeData?.experience || []).length === 0 && (resumeData?.projects || []).length === 0) {
    tips.push('Add at least 1 Experience or Project entry with quantified bullet points.')
  }
  if ((resumeData?.skills?.technical || []).length < 5) tips.push('List at least 5–10 core technical skills for ATS parsing.')
  if (missing.length > 0) tips.push(`Incorporate missing target keywords where truthful: ${missing.slice(0, 5).join(', ')}.`)

  return {
    targetKeywords,
    matched,
    missing,
    matchPct,
    summaryText: [
      `ATS Keyword Match: ${matchPct}% (${matched.length}/${targetKeywords.length} keywords matched)`,
      `Matched: ${matched.length ? matched.join(', ') : 'None yet'}`,
      `Missing: ${missing.length ? missing.join(', ') : 'None — strong alignment!'}`,
      tips.length ? `\nRecommended Improvements:\n• ${tips.join('\n• ')}` : '\nYour resume covers all key signals for this role!',
    ].join('\n'),
  }
}

/**
 * Generates an accurate, tailored cover letter from actual resume data.
 */
export function generateCoverLetter(resumeData, { targetRole, companyName, hiringManager, tone = 'confident' } = {}) {
  const p = resumeData?.personal || {}
  const candidateName = p.fullName?.trim() || '[Your Name]'
  const email = p.email?.trim() || '[your.email@example.com]'
  const phone = p.phone?.trim() || ''
  const location = p.location?.trim() || ''
  const role = (targetRole || p.title || 'Software Engineer').trim()
  const company = (companyName || '[Company Name]').trim()
  const manager = (hiringManager || 'Hiring Team').trim()

  const skillsList = [
    ...(resumeData?.skills?.technical || []).slice(0, 5),
    ...(resumeData?.skills?.soft || []).slice(0, 2),
  ].filter(Boolean)

  const skillsPhrase = skillsList.length > 0
    ? skillsList.join(', ')
    : 'software engineering, structured problem solving, and modern development workflows'

  const topExp = resumeData?.experience?.[0]
  const topProj = resumeData?.projects?.[0]
  const topEdu = resumeData?.education?.[0]

  let experienceParagraph = ''
  if (topExp && (topExp.role || topExp.company)) {
    const firstBullet = (topExp.bullets || []).find(Boolean)
    experienceParagraph = `In my work as ${topExp.role || role}${topExp.company ? ` at ${topExp.company}` : ''}, I focused on delivering reliable, high-quality results.${firstBullet ? ` Specifically, ${lowerFirstWordPreservingTech(firstBullet.replace(/[.]+$/, ''))}.` : ''}`
  } else if (topProj && topProj.name) {
    experienceParagraph = `Through hands-on projects such as ${topProj.name}${topProj.tech?.length ? ` (${topProj.tech.slice(0, 4).join(', ')})` : ''}, I have developed practical fluency in ${topProj.description ? lowerFirstWordPreservingTech(topProj.description.replace(/[.]+$/, '')) : 'building and shipping dependable technical solutions'}.`
  } else if (topEdu && topEdu.degree) {
    experienceParagraph = `My academic foundation in ${topEdu.degree}${topEdu.institution ? ` at ${topEdu.institution}` : ''} has equipped me with strong analytical rigor and hands-on fluency across ${skillsPhrase}.`
  } else {
    experienceParagraph = `I bring hands-on dedication across ${skillsPhrase}, along with a strong commitment to clean execution, rapid learning, and collaborative problem-solving.`
  }

  let openingLine = `I am writing to express my strong interest in the ${role} position at ${company}.`
  let closingTone = `I would welcome the opportunity to discuss how my skills in ${skillsPhrase} can contribute to ${company}'s goals.`

  if (tone === 'technical') {
    openingLine = `I am excited to apply for the ${role} role at ${company}, bringing practical engineering proficiency across ${skillsPhrase}.`
    closingTone = `I look forward to discussing how my technical background and systems mindset can add immediate value to the ${company} engineering team.`
  } else if (tone === 'enthusiastic') {
    openingLine = `I have been closely following ${company}'s work and am thrilled to apply for the ${role} opening.`
    closingTone = `I would love the chance to bring my energy, curiosity, and skills in ${skillsPhrase} to ${company}.`
  }

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const contactLine = [email, phone, location].filter(Boolean).join(' | ')

  return `${candidateName}
${contactLine}

${today}

To: ${manager}
${company}

Dear ${manager},

${openingLine} With a strong focus on ${skillsPhrase}, I am eager to contribute meaningfully to your team's initiatives.

${experienceParagraph}

What draws me to ${company} is your commitment to quality, continuous improvement, and real-world impact. I thrive in environments where ownership, clear communication, and thoughtful engineering turn complex challenges into dependable outcomes.

${closingTone} Thank you for your time and consideration.

Sincerely,

${candidateName}`
}

const LOCALE_TRANSLATIONS = {
  de: {
    prefix: 'Professionelles Profil: ',
    phrases: [
      [/software engineer/gi, 'Softwareentwickler'],
      [/computer science/gi, 'Informatik'],
      [/experienced/gi, 'Erfahrener'],
      [/specializing in/gi, 'mit Schwerpunkt auf'],
      [/skilled in/gi, 'versiert in'],
      [/results-driven/gi, 'Ergebnisorientierter'],
      [/passionate about/gi, 'mit Leidenschaft für'],
    ],
  },
  fr: {
    prefix: 'Profil Professionnel : ',
    phrases: [
      [/software engineer/gi, 'Ingénieur Logiciel'],
      [/computer science/gi, 'Informatique'],
      [/experienced/gi, 'Expérimenté'],
      [/specializing in/gi, 'spécialisé en'],
      [/skilled in/gi, 'compétent en'],
      [/results-driven/gi, 'Orienté résultats'],
      [/passionate about/gi, 'passionné par'],
    ],
  },
  es: {
    prefix: 'Perfil Profesional: ',
    phrases: [
      [/software engineer/gi, 'Ingeniero de Software'],
      [/computer science/gi, 'Ciencias de la Computación'],
      [/experienced/gi, 'Experimentado'],
      [/specializing in/gi, 'especializado en'],
      [/skilled in/gi, 'con experiencia en'],
      [/results-driven/gi, 'Orientado a resultados'],
      [/passionate about/gi, 'apasionado por'],
    ],
  },
  en: {
    prefix: '',
    phrases: [],
  },
}

export function localizeSummaryText(currentSummary, targetCode, fallbackTitle = 'Candidate') {
  const base = (currentSummary || '').trim()
  if (!base) {
    return `${fallbackTitle} focused on delivering measurable impact, reliable execution, and strong cross-functional collaboration.`
  }
  const cfg = LOCALE_TRANSLATIONS[targetCode] || LOCALE_TRANSLATIONS.en
  let adapted = base
  for (const [rx, replacement] of cfg.phrases) {
    adapted = adapted.replace(rx, replacement)
  }
  if (cfg.prefix && !adapted.startsWith(cfg.prefix)) {
    return `${cfg.prefix}${adapted}`
  }
  return adapted
}
