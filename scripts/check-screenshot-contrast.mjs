#!/usr/bin/env node
// Every screenshot the page shows: no faint card edge or line inside it.
//
// Why (Super Clippy's flag #296, 2026-12-18): Daniel said PolishPoint's cards didn't stand out from the background
// ("the contrast between the cards and the background is just not great enough"). A session fixed the pictures' zoom
// and framing but not that, because the only contrast checks it ran read the page's own text, never what is drawn
// inside a screenshot. This reads the pixels of every screenshot index.html shows.
//
// The bar is WCAG's 3 to 1 for parts of a picture you need to see (the same 3 to 1 Daniel picked for icons): a card
// edge or a dividing line at least 160 pixels long is faint when it is less than 3 times as light or dark as what is
// beside it, and more than 1.04 (below that there is no line to see at all). It is measured against the pixels right
// beside it, so a fade or a shadow doesn't count, and coloured fills (a button, a bar, artwork) are left out.
//
// Pictures held as they are (Daniel's pick, 2026-12-18: "PolishPoint only") are listed in HELD with the fingerprint
// they had then. The moment one is retaken its fingerprint changes and it is scanned like any other. GLD's pictures
// were retaken with brighter edges on his pick ("Brighten the edges in the pictures", 2026-12-18) and are scanned; the
// one area of drawn art the scan reads as lines is named in ART.
//
// Run: npm test (macOS: pictures are read with the system's own `sips`, so nothing needs installing).

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SIPS = '/usr/bin/sips'

const HELD_WHY = 'held as they are on Daniel\'s pick, 2026-12-18 ("PolishPoint only"), each scanned once retaken'
const HELD = {
  'assets/img/shots/cleancorner.webp': 'aaa433bf6907b0c30f88162251eaefaaff3b8abda967fdf7cbdff597b0c423ff',
  'assets/img/forge/desktop.webp': '7185d2dcab01c3177a9fb17c3c76d1c143048a17a98833f21ddd34807833804c',
  'assets/img/forge/overview.webp': '41fce14a303e7fb0be13d1e51ffeae9fd36b415867bd4025266b4698a53cfe60',
  'assets/img/forge/panel.webp': 'a36a8025f1759550cd251f7ccd2b5169641549216403c9cdc6a887e8b3bafc8f',
  'assets/img/forge/sessions.webp': '5a2bef7cffe076d2947217604d8e4169cd1f5711b284c2ad7b26651a0ffa5d15',
  'assets/img/forge/repos.webp': 'efc9de86c22dc4bf8968568e6b49b25386f8578254df0a76658d817eab2d3350',
  'assets/img/shots/concordia.webp': '48595ad734dce19b870048c34fe32f5ad156deb43af23e380b634a1a626c494a',
  'assets/img/shots/reci-phone.webp': 'b6ee8e231e2009b30c4195f353ef8e38b295a338da3567e8b5a9445e73386df3',
  'assets/img/shots/leadstart.webp': '4ef3d17486a55bfdc4cc45163047cad33d2e861977b99457b62400c9a6b131b2',
}

// Artwork the scan reads as lines: rows of tiles drawn on purpose are not a card edge or a dividing line. Each entry is
// one picture as it was checked (its fingerprint) and the area its art covers, in the picture's own pixels (x0, y0, x1,
// y1). Only lines wholly inside that area are left out, and the moment the picture is retaken it is scanned whole again.
const ART = {
  'assets/img/gld/today.webp': {
    fingerprint: '4a7d6592f138a110f5c315bbd064cb5a794b2a734cebc7787afbcef187fcc59e',
    what: "the coach card's tile art (rounded squares in the habit's colour, fading out to the left), inside the card's edges",
    area: [460, 540, 784, 716],
  },
}
export const inArea = (l, [x0, y0, x1, y1]) => l.dir === 'h'
  ? l.pos >= y0 && l.pos <= y1 && l.from >= x0 && l.from + l.len <= x1
  : l.pos >= x0 && l.pos <= x1 && l.from >= y0 && l.from + l.len <= y1

// The PolishPoint pictures Daniel flagged, as they were before the retake: the scan has to find their faint lines.
const FLAGGED = [
  { rev: 'e59426d', path: 'assets/img/polishpoint/office.webp' },
  { rev: 'e59426d', path: 'assets/img/shots/polishpoint.webp' },
]

// ---------- Reading a picture ----------

export function decode(file) {
  const dir = mkdtempSync(join(tmpdir(), 'shot-'))
  try {
    const out = join(dir, 'x.bmp')
    execFileSync(SIPS, ['-s', 'format', 'bmp', file, '--out', out], { stdio: 'ignore' })
    const b = readFileSync(out)
    const off = b.readUInt32LE(10), w = b.readInt32LE(18), hRaw = b.readInt32LE(22), bpp = b.readUInt16LE(28)
    const h = Math.abs(hRaw), bytes = bpp / 8, stride = Math.ceil((w * bytes) / 4) * 4
    const px = new Uint8Array(w * h * 3)
    for (let y = 0; y < h; y++) {
      const row = hRaw < 0 ? y : h - 1 - y
      for (let x = 0; x < w; x++) {
        const s = off + row * stride + x * bytes, d = (y * w + x) * 3
        px[d] = b[s + 2]; px[d + 1] = b[s + 1]; px[d + 2] = b[s]
      }
    }
    return { w, h, px }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

// ---------- Contrast (WCAG 2.2) ----------

const lin = new Float64Array(256).map((_, i) => { const f = i / 255; return f <= 0.04045 ? f / 12.92 : ((f + 0.055) / 1.055) ** 2.4 })
const lum = (r, g, b) => 0.2126 * lin[r] + 0.7152 * lin[g] + 0.0722 * lin[b]
const spread = (c) => Math.max(...c) - Math.min(...c)
export const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)

// Walk one column (or row) and split it into runs of near-constant colour.
function segments(get, n) {
  const out = []
  let start = 0, c = get(0), e = c
  for (let i = 1; i <= n; i++) {
    const p = i < n ? get(i) : null
    if (p && Math.abs(p[0] - c[0]) <= 5 && Math.abs(p[1] - c[1]) <= 5 && Math.abs(p[2] - c[2]) <= 5) { e = p; continue }
    out.push({ at: start, len: i - start, c, e })
    if (p) { start = i; c = p; e = p }
  }
  return out
}

// A boundary: a flat run (6 px or more) to another flat run, through at most 6 px of thin runs (the line itself).
const FLAT = 6, THIN = 6
function boundaries(segs) {
  const out = []
  for (let i = 0; i < segs.length; i++) {
    const a = segs[i]
    if (a.len < FLAT) continue
    let thin = 0, j = i + 1
    while (j < segs.length && segs[j].len < FLAT && thin + segs[j].len <= THIN) thin += segs[j++].len
    if (j >= segs.length || segs[j].len < FLAT) continue
    const b = segs[j], mid = segs.slice(i + 1, j)
    // Measured against the pixels right beside it: a fade steps a little at every pixel, an edge all at once.
    // Only pale and grey surfaces are judged: a coloured fill (a button, a bar, artwork) is told apart by its colour.
    if (spread(a.e) > 64 || spread(b.c) > 64) continue
    const ya = lum(...a.e), yb = lum(...b.c)
    let line = 1
    for (const m of mid) { const ym = lum(...m.c); line = Math.max(line, Math.min(ratio(ym, ya), ratio(ym, yb))) }
    out.push({ at: a.at + a.len, thick: thin, a: a.e, b: b.c, edge: ratio(ya, yb), line, vis: Math.max(ratio(ya, yb), line) })
  }
  return out
}

export function scan(img, { step = 2, minLen = 160, low = 1.04, bar = 3 } = {}) {
  const { w, h, px } = img
  const at = (x, y) => { const d = (y * w + x) * 3; return [px[d], px[d + 1], px[d + 2]] }
  const found = []
  for (const dir of ['h', 'v']) {
    // h: lines running left to right, found by walking down each column.
    const across = dir === 'h' ? w : h, along = dir === 'h' ? h : w
    const hits = new Map()
    for (let k = 0; k < across; k += step) {
      const segs = segments((i) => (dir === 'h' ? at(k, i) : at(i, k)), along)
      for (const bd of boundaries(segs)) {
        if (bd.vis < low || bd.vis >= bar) continue
        const list = hits.get(bd.at) ?? []
        list.push({ k, bd })
        hits.set(bd.at, list)
      }
    }
    // One line wavers a pixel or two along its length (compression): positions 2 or fewer apart are one line.
    const ats = [...hits.keys()].sort((p, q) => p - q)
    const groups = []
    for (const a of ats) {
      const g = groups.at(-1)
      if (g && a - g.last <= 2) { g.list.push(...hits.get(a)); g.last = a } else groups.push({ last: a, list: [...hits.get(a)] })
    }
    for (const { list: all } of groups) {
      const seen = new Set()
      const list = all.sort((p, q) => p.k - q.k).filter((p) => (seen.has(p.k) ? false : seen.add(p.k)))
      let run = [list[0]]
      const flush = () => {
        const len = run.at(-1).k - run[0].k + step
        if (len >= minLen) {
          const vs = run.map((r) => r.bd.vis).sort((p, q) => p - q)
          const bd = run[Math.floor(run.length / 2)].bd
          found.push({ dir, pos: bd.at, from: run[0].k, len, vis: +vs[Math.floor(vs.length / 2)].toFixed(2), a: bd.a, b: bd.b })
        }
      }
      for (let i = 1; i < list.length; i++) {
        if (list[i].k - run.at(-1).k <= step * 3) run.push(list[i])
        else { flush(); run = [list[i]] }
      }
      flush()
    }
  }
  return found.sort((p, q) => p.vis - q.vis)
}

const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
const describe = (l) => `${l.dir === 'h' ? 'a line across' : 'a line down'} at ${l.dir === 'h' ? 'y' : 'x'} ${l.pos}, from ${l.from} for ${l.len} px: ${l.vis} to 1 (${hex(l.a)} beside ${hex(l.b)})`

// ---------- Made-up pictures: the scan must tell a faint card from a clear one ----------

function canvas(w, h, ground) {
  const px = new Uint8Array(w * h * 3)
  for (let i = 0; i < w * h; i++) px.set(ground, i * 3)
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set(c, (y * w + x) * 3) }
  return { img: { w, h, px }, rect }
}
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))

function card(ground, fill, outline, width = 2) {
  const { img, rect } = canvas(400, 300, rgb(ground))
  if (outline) rect(40, 40, 360, 260, rgb(outline))
  rect(40 + (outline ? width : 0), 40 + (outline ? width : 0), 360 - (outline ? width : 0), 260 - (outline ? width : 0), rgb(fill))
  return img
}

const SELF = [
  { name: 'a white card on a pale grey page, no edge', img: () => card('#f6f6f6', '#ffffff'), faint: true },
  { name: 'a white card with a pale grey edge', img: () => card('#f6f6f6', '#ffffff', '#e5e7eb', 1), faint: true },
  { name: 'a white card with a blue-grey edge', img: () => card('#f6f6f6', '#ffffff', '#6e839d'), faint: false },
  {
    name: 'a faint dividing line in a white card',
    img: () => { const { img, rect } = canvas(400, 300, rgb('#ffffff')); rect(30, 150, 370, 151, rgb('#e5e7eb')); return img },
    faint: true,
  },
  {
    name: 'a fade from white to grey',
    img: () => { const { img, rect } = canvas(400, 300, rgb('#ffffff')); for (let y = 0; y < 300; y++) { const v = 255 - Math.round((y / 299) * 40); rect(0, y, 400, y + 1, [v, v, v]) } return img },
    faint: false,
  },
  {
    name: 'a green progress bar on white',
    img: () => { const { img, rect } = canvas(400, 300, rgb('#ffffff')); rect(30, 140, 370, 160, rgb('#22c55e')); return img },
    faint: false,
  },
]

// ---------- The page's pictures ----------

function pictures() {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
  const out = new Set()
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    const cls = tag.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/) ?? []
    // Icons and the portrait aren't screenshots.
    if (cls.includes('mark') || cls.includes('portrait')) continue
    const src = tag.match(/\bsrc="([^"]+)"/)?.[1]
    if (src && src.startsWith('assets/img/')) out.add(src)
  }
  return [...out]
}

const sha = (buf) => createHash('sha256').update(buf).digest('hex')

function main() {
  const problems = []
  if (!existsSync(SIPS)) {
    console.error(`check-screenshot-contrast: ${SIPS} isn't here. This check reads pictures with macOS's own sips: run it on a Mac.`)
    process.exit(1)
  }

  // 1. The scan itself, on made-up pictures.
  for (const t of SELF) {
    const n = scan(t.img()).length
    if ((n > 0) !== t.faint) problems.push(`self-test: ${t.name} should ${t.faint ? 'be found faint' : 'pass'}, found ${n} faint line(s)`)
  }

  // An art area leaves out only the lines wholly inside it.
  {
    const { img, rect } = canvas(400, 300, rgb('#ffffff'))
    rect(30, 60, 370, 61, rgb('#e5e7eb'))
    rect(30, 200, 370, 201, rgb('#e5e7eb'))
    const left = scan(img).filter((l) => !inArea(l, [0, 40, 400, 100]))
    if (left.length !== 1 || left[0].pos < 190) problems.push(`self-test: an art area should leave out the faint line inside it and keep the one below it, kept ${left.length}`)
  }

  // 2. The pictures Daniel flagged, as they were: the scan must find what he saw.
  let history = 0
  for (const f of FLAGGED) {
    let buf
    try { buf = execFileSync('git', ['show', `${f.rev}:${f.path}`], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }) } catch { continue }
    const dir = mkdtempSync(join(tmpdir(), 'flagged-'))
    try {
      const file = join(dir, 'x.webp')
      writeFileSync(file, buf)
      const n = scan(decode(file)).length
      history++
      if (n === 0) problems.push(`self-test: ${f.path} as it was at ${f.rev} (the picture Daniel flagged) should be found faint, found none`)
    } finally { rmSync(dir, { recursive: true, force: true }) }
  }

  // 3. Every screenshot the page shows.
  const list = pictures()
  let scanned = 0, held = 0, artLines = 0
  for (const src of list) {
    const file = join(ROOT, src)
    if (!existsSync(file)) { problems.push(`${src}: index.html shows it, but the file isn't there`); continue }
    const fingerprint = sha(readFileSync(file))
    if (HELD[src] === fingerprint) { held++; continue }
    const art = ART[src]?.fingerprint === fingerprint ? ART[src] : null
    const all = scan(decode(file))
    const found = art ? all.filter((l) => !inArea(l, art.area)) : all
    if (art) artLines += all.length - found.length
    scanned++
    if (found.length) {
      problems.push(`${src}: ${found.length} faint card edge(s) or line(s), under 3 to 1:\n` + found.slice(0, 12).map((l) => '    ' + describe(l)).join('\n') + (found.length > 12 ? `\n    and ${found.length - 12} more` : ''))
    }
  }

  const historyNote = history ? `the ${history} flagged pictures found faint` : 'the flagged pictures skipped (no git history here)'
  if (problems.length) {
    console.error('check-screenshot-contrast: failed\n')
    for (const p of problems) console.error('  ' + p)
    console.error('\nA card edge or dividing line in a screenshot has to be at least 3 times as light or dark as what is beside it.')
    console.error('Retake the picture with stronger edges and lines (see assets/img/README.md, "Contrast inside a picture").')
    process.exit(1)
  }
  const artNote = artLines ? `, ${artLines} line(s) in drawn art left out (${Object.values(ART).map((a) => a.what).join('; ')})` : ''
  console.log(`check-screenshot-contrast: ok. ${scanned} screenshots scanned${artNote}, ${held} ${HELD_WHY}; ${SELF.length + 1} made-up pictures read right, ${historyNote}.`)
}

main()
