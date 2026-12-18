#!/usr/bin/env node
// Check the captures against the portfolio markup. The app owns the appearance
// of its borders and dividers, including intentionally subtle lines.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const html = readFileSync(join(root, 'index.html'), 'utf8')
const temp = mkdtempSync(join(tmpdir(), 'portfolio-screens-'))
const problems = []
let count = 0

try {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    const classes = tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? []
    if (classes.includes('mark') || classes.includes('portrait')) continue

    const src = tag.match(/\bsrc="([^"]+)"/)?.[1]
    if (!src?.startsWith('assets/img/')) {
      problems.push('Missing local screenshot source in ' + tag)
      continue
    }
    const width = Number(tag.match(/\bwidth="(\d+)"/)?.[1])
    const height = Number(tag.match(/\bheight="(\d+)"/)?.[1])
    // Decode the full file with macOS's image reader. The BMP header reports
    // the actual dimensions even when the WebP uses lossless compression.
    const bmp = join(temp, count++ + '.bmp')
    try {
      execFileSync('/usr/bin/sips', ['-s', 'format', 'bmp', join(root, src), '--out', bmp], { stdio: 'pipe' })
      const data = readFileSync(bmp)
      const w = data.readInt32LE(18)
      const h = Math.abs(data.readInt32LE(22))
      if (width !== w || height !== h) {
        problems.push(src + ' is ' + w + ' × ' + h + '. Check the width and height in index.html.')
      }
    } catch (error) {
      problems.push('Cannot decode ' + src + ' with macOS sips. ' + error.message)
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true })
}

if (!count) problems.push('No app screenshots found in index.html.')
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else {
  console.log(count + ' app screenshots decoded and matched their dimensions in index.html.')
}
