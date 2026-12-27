#!/usr/bin/env node
// Check the captures against the portfolio markup. The app owns the appearance
// of its borders and dividers, including intentionally subtle lines.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import projects from '../assets/js/projects.js'
import { pages as morePages } from './more-work.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const pages = ['index.html', 'work.html', 'about.html', 'contact.html', ...morePages.map(p => p.file), ...projects.map(p => 'projects/' + p.slug + '/index.html')]
const temp = mkdtempSync(join(tmpdir(), 'portfolio-screens-'))
const problems = []
const decoded = new Map()

try {
  for (const page of pages) checkPage(page)
} finally {
  rmSync(temp, { recursive: true, force: true })
}

function checkPage(page) {
  const file = join(root, page)
  const html = readFileSync(file, 'utf8')
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    const classes = tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? []
    if (classes.some(c => ['mark', 'portrait', 'clip-art'].includes(c))) continue
    if (classes.includes('expanded-shot')) continue // Filled when the full-size viewer opens.

    const path = tag.match(/\bsrc="([^"]+)"/)?.[1]
    const src = path && relative(root, resolve(dirname(file), path))
    if (!src?.startsWith('assets/img/')) {
      problems.push('Missing local screenshot source in ' + tag)
      continue
    }
    const width = Number(tag.match(/\bwidth="(\d+)"/)?.[1])
    const height = Number(tag.match(/\bheight="(\d+)"/)?.[1])
    // Decode the full file with macOS's image reader. The BMP header reports
    // the actual dimensions even when the WebP uses lossless compression.
    const bmp = join(temp, 'image.bmp')
    try {
      if (!decoded.has(src)) {
        execFileSync('/usr/bin/sips', ['-s', 'format', 'bmp', join(root, src), '--out', bmp], { stdio: 'pipe' })
        const data = readFileSync(bmp)
        decoded.set(src, [data.readInt32LE(18), Math.abs(data.readInt32LE(22))])
      }
      const [w, h] = decoded.get(src)
      if (width !== w || height !== h) {
        problems.push(src + ' is ' + w + ' × ' + h + '. Check the width and height in ' + page + '.')
      }
    } catch (error) {
      problems.push('Cannot decode ' + src + ' with macOS sips. ' + error.message)
    }
  }
}

if (!decoded.size) problems.push('No app screenshots found.')
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else {
  console.log(decoded.size + ' unique app screenshots decoded and matched across ' + pages.length + ' pages.')
}
