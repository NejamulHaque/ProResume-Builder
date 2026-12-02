import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const puppeteer = require('../backend/node_modules/puppeteer-core')

const PUBLIC_DIR = path.resolve('./frontend/public')
const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

function buildSvgMarkup({ size, opaque = false, maskable = false }) {
  const rx = opaque ? 0 : Math.round(size * (114 / 512))
  const scale = maskable ? 0.78 : 1
  const offset = maskable ? (512 * (1 - scale)) / 2 : 0

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#18181d"/>
          <stop offset="100%" stop-color="#050507"/>
        </linearGradient>
        <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2997ff"/>
          <stop offset="100%" stop-color="#64d2ff"/>
        </linearGradient>
        <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="white" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="white" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="${opaque ? 0 : 114}" fill="url(#bg)"/>
      <rect width="512" height="512" rx="${opaque ? 0 : 114}" fill="url(#shine)"/>
      ${opaque ? '' : '<rect x="3" y="3" width="506" height="506" rx="111" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="4"/>'}
      <g transform="translate(${offset}, ${offset}) scale(${scale})">
        <path d="M148 96h148l68 68v236c0 17.7-14.3 32-32 32H148c-17.7 0-32-14.3-32-32V128c0-17.7 14.3-32 32-32z"
              fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.9)" stroke-width="14" stroke-linejoin="round"/>
        <path d="M296 96v68h68" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.9)" stroke-width="14" stroke-linejoin="round"/>
        <rect x="160" y="204" width="136" height="24" rx="12" fill="url(#acc)"/>
        <rect x="160" y="256" width="160" height="18" rx="9" fill="rgba(255,255,255,0.85)"/>
        <rect x="160" y="294" width="128" height="18" rx="9" fill="rgba(255,255,255,0.48)"/>
        <rect x="160" y="332" width="144" height="18" rx="9" fill="rgba(255,255,255,0.32)"/>
        <circle cx="356" cy="364" r="66" fill="url(#acc)" stroke="#0b0b0e" stroke-width="16"/>
        <path d="M330 364l18 18 36-38" fill="none" stroke="#ffffff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>
  `
}

/**
 * Packs PNG buffers into a valid multi-resolution Windows/Browser .ico binary
 */
function buildIcoFromPngs(entries) {
  // Header: 6 bytes (reserved=0, type=1 icon, count=entries.length)
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(entries.length, 4)

  let offset = 6 + entries.length * 16
  const dirEntries = []
  const imageBuffers = []

  for (const { size, buffer } of entries) {
    const dir = Buffer.alloc(16)
    dir.writeUInt8(size >= 256 ? 0 : size, 0) // width (0 means 256)
    dir.writeUInt8(size >= 256 ? 0 : size, 1) // height
    dir.writeUInt8(0, 2) // color palette
    dir.writeUInt8(0, 3) // reserved
    dir.writeUInt16LE(1, 4) // color planes
    dir.writeUInt16LE(32, 6) // bits per pixel
    dir.writeUInt32LE(buffer.length, 8) // size of image data
    dir.writeUInt32LE(offset, 12) // offset of image data
    dirEntries.push(dir)
    imageBuffers.push(buffer)
    offset += buffer.length
  }

  return Buffer.concat([header, ...dirEntries, ...imageBuffers])
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  })

  try {
    const page = await browser.newPage()

    const targets = [
      { file: 'favicon-16x16.png',            size: 16,  opaque: false, maskable: false },
      { file: 'favicon-32x32.png',            size: 32,  opaque: false, maskable: false },
      { file: 'favicon-48x48.png',            size: 48,  opaque: false, maskable: false },
      { file: 'favicon-96x96.png',            size: 96,  opaque: false, maskable: false },
      { file: 'apple-touch-icon-120x120.png', size: 120, opaque: true,  maskable: true  },
      { file: 'apple-touch-icon-152x152.png', size: 152, opaque: true,  maskable: true  },
      { file: 'apple-touch-icon.png',         size: 180, opaque: true,  maskable: true  },
      { file: 'mstile-150x150.png',           size: 150, opaque: true,  maskable: true  },
      { file: 'android-chrome-192x192.png',   size: 192, opaque: false, maskable: false },
      { file: 'android-chrome-512x512.png',   size: 512, opaque: false, maskable: false },
      { file: 'android-chrome-maskable-512x512.png', size: 512, opaque: true, maskable: true },
    ]

    const icoEntries = []

    for (const t of targets) {
      await page.setViewport({ width: t.size, height: t.size, deviceScaleFactor: 1 })
      await page.setContent(`
        <!DOCTYPE html>
        <html>
          <body style="margin:0;padding:0;background:transparent;overflow:hidden;width:${t.size}px;height:${t.size}px;">
            ${buildSvgMarkup(t)}
          </body>
        </html>
      `)
      const buf = await page.screenshot({
        type: 'png',
        omitBackground: !t.opaque,
        clip: { x: 0, y: 0, width: t.size, height: t.size }
      })
      fs.writeFileSync(path.join(PUBLIC_DIR, t.file), buf)
      console.log(`✅ Generated ${t.file} (${t.size}x${t.size})`)

      if ([16, 32, 48].includes(t.size)) {
        icoEntries.push({ size: t.size, buffer: buf })
      }
    }

    // Build multi-resolution favicon.ico
    const icoBuffer = buildIcoFromPngs(icoEntries)
    fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuffer)
    console.log('✅ Generated multi-resolution favicon.ico (16x16, 32x32, 48x48)')

    // Generate og-image.png (1200x630)
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;width:1200px;height:630px;background:#000000;color:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
          <div style="position:absolute;top:-120px;left:50%;transform:translateX(-50%);width:900px;height:480px;background:radial-gradient(circle, rgba(41,151,255,0.22) 0%, transparent 70%);"></div>
          <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 80px;">
            <div style="margin-bottom:28px;">
              ${buildSvgMarkup({ size: 96, opaque: false, maskable: false })}
            </div>
            <div style="font-size:16px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#2997ff;margin-bottom:14px;">
              Overleaf LaTeX Studio &bull; IRUS AI Copilot
            </div>
            <h1 style="font-size:58px;font-weight:700;letter-spacing:-0.035em;margin:0 0 18px;line-height:1.08;">
              Smart ATS Resume Architect
            </h1>
            <p style="font-size:22px;color:#a8a8b2;margin:0 0 32px;max-width:820px;line-height:1.45;letter-spacing:-0.015em;">
              Craft FAANG-grade resumes with live Overleaf LaTeX compilation, 98% ATS optimization, and 10-day ephemeral cloud privacy.
            </p>
            <div style="display:flex;gap:16px;font-size:15px;color:#30d158;font-weight:600;">
              <span>&#10003; 100% Free &amp; Open Source</span>
              <span style="color:#6e6e73;">&bull;</span>
              <span>&#10003; Vector PDF Export</span>
              <span style="color:#6e6e73;">&bull;</span>
              <span>&#10003; Zero Data Leak</span>
            </div>
          </div>
        </body>
      </html>
    `)
    const ogBuf = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } })
    fs.writeFileSync(path.join(PUBLIC_DIR, 'og-image.png'), ogBuf)
    console.log('✅ Generated og-image.png (1200x630)')
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
