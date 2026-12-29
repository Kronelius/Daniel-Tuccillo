#!/usr/bin/env node
// Each feature's words come from its own screenshot (Pan Pal's flag #316, December 18, 2026).
//
// A preview of the project pages told one three-step story per project beside screenshots that showed
// something else: Forge's dashboard sat beside a story about a silent test call. Its pages also showed one
// screen at a time behind pills and a dropdown, a misread of Daniel's "individual screens rather than
// scrollable"; he meant every feature as its own section down a scrolling page.
//
// This check reads the words on every screenshot that has text beside it (kept in scripts/screen-text.json,
// written by `npm run screens` with macOS's text reader) and fails when a project feature's text or a
// homepage caption:
//   - quotes a figure or a name that isn't on its own screenshot, or
//   - shares less than MIN_SHARED of its wording with it.
// A fact that isn't on the screenshot (one Daniel gave, or one worked out from it) is listed beside the text
// with where it comes from: `offScreen: { words: [...], from: '...' }` on a feature in assets/js/projects.js,
// or a shot in scripts/more-work.mjs, or `data-off-screen="..." data-off-screen-from="..."` on a homepage caption. Daniel's own phone notes are
// his words and aren't checked.
// It also fails when a project page stops showing each feature as its own section with its own screenshot.
//
//   node scripts/check-screen-text.mjs                  check the site (npm test)
//   node scripts/check-screen-text.mjs --write          read the screenshots again (npm run screens)
//   node scripts/check-screen-text.mjs --cases <file>   check a preview's texts before Daniel sees them:
//                                                       a JSON list of { image, text, heading?, offScreen? }
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import projects from '../assets/js/projects.js'
import { pages as morePages } from './more-work.mjs'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const store = join(root, 'scripts', 'screen-text.json')
const MIN_SHARED = 0.3

// The Dec 18 preview's story beside Forge's dashboard, and one more like it: each must fail.
const STORIES = [
  { image: 'assets/img/forge/desktop.webp', heading: 'Research', text: 'Goga Fetch got the test call to connect. It ended in silence. The connection worked, but the test hadn’t proved that anyone could hear a reply.' },
  { image: 'assets/img/forge/desktop.webp', heading: 'Hand off the failed test', text: 'Daniel approved the switch to his plan. Pan Pal gave the coding agent in the Forge repo the original request, the research and the failed call. The test microphone hadn’t sent any audio.' },
  { image: 'assets/img/forge/desktop.webp', heading: 'Check the result', text: 'With audio reaching the model, the call got a spoken reply. The coding agent tested interruptions too. Once the code was in, Pan Pal checked both reports against the assignment before closing it.' },
  { image: 'assets/img/shots/cleancorner-inspections.webp', heading: 'Reconnect', text: 'The phone sends the saved clock-out when it gets a connection. The server records the time and checks for unfinished work.' }
]

const args = process.argv.slice(2)
const problems = []
const html = file => readFileSync(join(root, file), 'utf8')
const plain = value => value.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
const hash = file => createHash('sha256').update(readFileSync(join(root, file))).digest('hex')

// ---------- the texts that sit beside a screenshot ----------

function sitePairs () {
  const pairs = []
  for (const project of projects) {
    for (const feature of project.features) {
      pairs.push({
        where: `${project.title} · ${feature.tag} (assets/js/projects.js)`,
        image: 'assets/img/' + feature.image,
        heading: feature.heading,
        text: feature.text,
        own: project.title,
        offScreen: feature.offScreen
      })
    }
  }
  // Games, Agents and Workflow Automations: each feature and each caption.
  for (const page of morePages) {
    const shots = [...(page.games ?? []).flatMap(g => g.features), page.team?.shot, ...(page.flows ?? []).flatMap(f => f.shots)].filter(Boolean)
    for (const shot of shots) {
      pairs.push({
        where: `${page.title} · ${shot.tag ?? shot.caption} (scripts/more-work.mjs)`,
        image: 'assets/img/' + shot.image,
        heading: shot.heading,
        text: shot.text ?? shot.caption,
        own: page.title,
        offScreen: shot.offScreen
      })
    }
  }
  // Homepage captions follow the phone gallery's slides (see main.js: data-slide, counting from 1).
  const home = html('index.html')
  for (const article of home.split('<article ').slice(1)) {
    const id = article.match(/^[^>]*\bid="([^"]+)"/)?.[1]
    const title = plain(article.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1] ?? '')
    const phone = article.indexOf('rim-phone')
    if (phone < 0) continue
    const story = article.indexOf('class="captions"', phone)
    const shots = [...article.slice(phone, story < 0 ? undefined : story).matchAll(/<img\b[^>]*\bsrc="(assets\/img\/[^"]+)"/g)].map(m => m[1])
    const scenes = [...article.matchAll(/<section class="scene"([^>]*)>([\s\S]*?)<\/section>/g)]
    scenes.forEach(([, attrs, body], i) => {
      const slide = Number(attrs.match(/data-slide="(\d+)"/)?.[1] ?? i + 1)
      const listed = attrs.match(/data-off-screen="([^"]*)"/)?.[1]
      pairs.push({
        where: `${title} caption ${slide} (index.html #${id})`,
        image: shots[slide - 1],
        heading: plain([...body.matchAll(/<(?:span|h4)\b[^>]*>([\s\S]*?)<\/(?:span|h4)>/g)].map(m => m[1]).join('. ')),
        text: plain(body.match(/<p>([\s\S]*?)<\/p>/)?.[1] ?? ''),
        own: title,
        offScreen: listed === undefined ? undefined : { words: listed.split('|').map(w => w.trim()).filter(Boolean), from: attrs.match(/data-off-screen-from="([^"]*)"/)?.[1] }
      })
    })
  }
  return pairs
}

// ---------- reading the screenshots ----------

function readScreens (files) {
  if (!files.length) return {}
  const out = execFileSync('/usr/bin/swift', [join(root, 'scripts', 'read-screens.swift'), ...files.map(f => join(root, f))], { maxBuffer: 64 << 20 })
  return Object.fromEntries(Object.entries(JSON.parse(out)).map(([path, lines]) => [relative(root, path), lines]))
}

function transcripts (pairs, refresh) {
  const kept = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {}
  const images = [...new Set(pairs.map(p => p.image).filter(Boolean))].sort()
  const stale = images.filter(image => kept[image.replace('assets/img/', '')]?.sha256 !== hash(image))
  if (refresh) {
    const read = readScreens(stale)
    const next = {}
    for (const image of images) {
      const key = image.replace('assets/img/', '')
      next[key] = read[image] ? { sha256: hash(image), lines: read[image] } : kept[key]
    }
    writeFileSync(store, JSON.stringify(next, null, 2) + '\n')
    console.log(`Read ${stale.length} screenshot${stale.length === 1 ? '' : 's'}; ${images.length} kept in scripts/screen-text.json.`)
    return next
  }
  for (const image of stale) problems.push(`${image} has changed or has no words kept for it. Run npm run screens.`)
  return kept
}

// ---------- comparing words ----------

const dictionary = new Set(readFileSync('/usr/share/dict/words', 'utf8').split('\n').filter(w => /^[a-z]/.test(w)))
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
const PLAIN = new Set('i i’m i’d i’ve i’ll my me we our you your she’d he’d she’s he’s it’s its what’s that’s there’s here’s let’s did does don’t doesn’t can’t won’t isn’t'.split(' '))
const COMMON = new Set('the and for with that this from into each their them they then than what when where which while who why how just also only same more most other some such very about after before over under above below again still even every both there here been being does done make made show shows keep keeps stay stays need needs open opens without within across through between until next last same have has had will would could can your its are was were'.split(' '))

const tokens = value => value.replace(/[‘’']/g, '’').split(/[^\p{L}\p{N}’]+/u).filter(Boolean)
const fold = word => {
  const w = word.toLowerCase().replace(/’s$/, '').replace(/’$/, '')
  if (MONTHS.includes(w) || DAYS.includes(w)) return w.slice(0, 3)
  return w
}
function forms (word) {
  const w = fold(word)
  const out = new Set([w])
  for (const [end, put] of [['ies', 'y'], ['es', ''], ['s', ''], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e']]) {
    if (w.endsWith(end) && w.length - end.length >= 3) out.add(w.slice(0, -end.length) + put)
  }
  return out
}
const ordinary = word => {
  const w = word.toLowerCase().replace(/[‘’']/g, '’')
  return PLAIN.has(w) || [...forms(w)].some(f => dictionary.has(f))
}

function screen (lines) {
  const flat = lines.join('\n').replace(/(\d),(?=\d{3}(?!\d))/g, '$1').toLowerCase()
  const words = new Set()
  for (const t of tokens(lines.join(' '))) for (const f of forms(t)) words.add(f)
  return { flat, words }
}
const hasFigure = (seen, figure) => new RegExp(`(?<![\\d.])${figure.replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(seen.flat)
const hasWord = (seen, word) => [...forms(word)].some(f => seen.words.has(f))
const figuresIn = value => [...value.matchAll(/\d[\d,]*(?:\.\d+)?/g)].map(m => m[0].replace(/,/g, '').replace(/\.$/, ''))

// Capitalised words: names, places and the app's own labels. A sentence's first word counts only when it
// isn't an ordinary word, or when it's used as a name elsewhere on the site.
function namesIn (value, known) {
  const names = new Set()
  for (const sentence of value.split(/(?<=[.!?:])\s+/)) {
    tokens(sentence).forEach((word, i) => {
      if (!/^\p{Lu}/u.test(word) || /^\p{Lu}$/u.test(word) && word !== 'I') return
      const bare = word.replace(/’s$/, '').replace(/’$/, '')
      if (PLAIN.has(bare.toLowerCase())) return
      if (i === 0 && ordinary(bare) && !known.has(bare)) return
      names.add(bare)
    })
  }
  return names
}

function judge (pair, lines, known) {
  const found = []
  const seen = screen(lines)
  const listed = pair.offScreen?.words ?? []
  if (pair.offScreen && !pair.offScreen.from?.trim()) found.push('offScreen lists ' + listed.join(', ') + ' without saying where it comes from')
  const listedFigures = new Set(listed.flatMap(figuresIn))
  const listedWords = new Set(listed.flatMap(w => tokens(w)).flatMap(w => [...forms(w)]))
  const allowed = new Set([...tokens(pair.own ?? ''), 'Super', 'Clip'])
  const isListed = word => [...forms(word)].some(f => listedWords.has(f))
  const words = [pair.heading ?? '', pair.text ?? ''].join('. ')

  const figures = [...new Set(figuresIn(words))].filter(f => !listedFigures.has(f) && !hasFigure(seen, f))
  if (figures.length) found.push('figures not on its screenshot: ' + figures.join(', '))
  const names = [...namesIn(words, known)].filter(n => !allowed.has(n) && !isListed(n) && !hasWord(seen, n))
  if (names.length) found.push('names not on its screenshot: ' + names.join(', '))

  // Wording: the share of the text's own words (4+ letters, or a number spelled out) found on the screenshot.
  const content = tokens(pair.text ?? '').filter(w => NUMBERS.includes(w.toLowerCase()) || w.length >= 4 && /^\p{L}/u.test(w) && !COMMON.has(w.toLowerCase()))
  const shared = content.filter(w => {
    const n = NUMBERS.indexOf(w.toLowerCase())
    return n >= 0 ? hasFigure(seen, String(n)) : isListed(w) || hasWord(seen, w)
  })
  if (content.length && shared.length / content.length < MIN_SHARED) {
    found.push(`only ${shared.length} of its ${content.length} words are on its screenshot (at least ${Math.ceil(content.length * MIN_SHARED)} needed)`)
  }
  return found
}

function knownNames (texts) {
  const known = new Set()
  for (const value of texts) {
    for (const sentence of value.split(/(?<=[.!?:])\s+/)) {
      tokens(sentence).slice(1).forEach(word => { if (/^\p{Lu}\p{Ll}/u.test(word)) known.add(word.replace(/’s$/, '')) })
    }
  }
  return known
}

function checkPairs (pairs, kept, label) {
  const alts = [...html('index.html').matchAll(/\balt="([^"]+)"/g)].map(m => m[1]).concat(projects.flatMap(p => p.features.map(f => f.alt)))
  const known = knownNames([...pairs.flatMap(p => [p.heading ?? '', p.text ?? '']), ...alts])
  const failed = []
  for (const pair of pairs) {
    if (!pair.image) { failed.push(`${pair.where}: no screenshot sits beside it.`); continue }
    const lines = kept[pair.image.replace('assets/img/', '')]?.lines
    if (!lines) continue // Reported above as needing npm run screens.
    for (const issue of judge(pair, lines, known)) failed.push(`${pair.where} beside ${pair.image}: ${issue}.`)
  }
  if (failed.length) {
    problems.push(...failed)
    problems.push(`Write ${label} from what its own screenshot shows (scripts/screen-text.json has the words on each one). A fact that isn't on the screenshot goes in offScreen with where it comes from.`)
  }
}

// ---------- the project pages' layout ----------

function layoutProblems (page, count) {
  const found = []
  const sections = [...page.matchAll(/<section\b[^>]*class="feature-layout[^"]*"[^>]*>([\s\S]*?)<\/section>/g)]
  if (sections.length !== count) found.push(`${sections.length} feature sections for ${count} features`)
  sections.forEach(([whole, body], i) => {
    if (/\shidden\b|aria-hidden="true"/.test(whole.slice(0, whole.indexOf('>')))) found.push(`feature ${i + 1} is hidden until something is picked`)
    if ((body.match(/<img\b[^>]*class="tour-img"/g) ?? []).length !== 1) found.push(`feature ${i + 1} doesn't show its own screenshot`)
  })
  if (/role="(?:tab|tablist)"|<select\b|aria-selected=/.test(page)) found.push('it has tabs, pills or a dropdown for picking a screen')
  return found
}

function checkLayout () {
  for (const project of projects) {
    const file = 'projects/' + project.slug + '/index.html'
    for (const issue of layoutProblems(html(file), project.features.length)) {
      problems.push(`${file}: ${issue}. Each feature is its own section with its screenshot, one after another down the page (Daniel's pick, December 18, 2026).`)
    }
  }
  for (const { file, games } of morePages) {
    if (!games) continue
    const features = games.flatMap(g => g.features)
    for (const issue of layoutProblems(html(file), features.length)) problems.push(`${file}: ${issue}. Each feature is its own section with its screenshot.`)
  }
}

// ---------- run ----------

const casesAt = args.indexOf('--cases')
if (casesAt >= 0) {
  const file = resolve(args[casesAt + 1] ?? '')
  const shown = relative(root, file).startsWith('..') ? file : relative(root, file)
  const cases = JSON.parse(readFileSync(file, 'utf8')).map((c, i) => ({ where: `case ${i + 1} (${shown})`, ...c, image: c.image && relative(root, resolve(root, c.image)) }))
  const kept = existsSync(store) ? JSON.parse(readFileSync(store, 'utf8')) : {}
  const missing = [...new Set(cases.map(c => c.image).filter(image => image && kept[image.replace('assets/img/', '')]?.sha256 !== hash(image)))]
  const read = readScreens(missing)
  for (const image of missing) kept[image.replace('assets/img/', '')] = { lines: read[image] }
  checkPairs(cases, kept, 'each text')
} else {
  const pairs = sitePairs()
  const kept = transcripts([...pairs, ...STORIES], args.includes('--write'))
  if (args.includes('--write')) process.exit(0)
  checkPairs(pairs, kept, 'each feature’s text and each caption')

  // The check itself: the stories it was written for must still fail, and so must pills.
  const known = knownNames(STORIES.map(s => s.text))
  for (const story of STORIES) {
    const lines = kept[story.image.replace('assets/img/', '')]?.lines
    if (!lines || !judge(story, lines, known).length) problems.push(`This check no longer catches a story beside ${story.image}: “${story.heading}”.`)
  }
  const pills = '<section id="feature-1" class="feature-layout"><img class="tour-img" src="a.webp"></section><section id="feature-2" class="feature-layout" hidden><img class="tour-img" src="b.webp"></section><div role="tablist"><button role="tab" aria-selected="true">A</button></div>'
  if (layoutProblems(pills, 2).length < 2) problems.push('This check no longer catches a project page that shows one screen at a time behind pills.')
  checkLayout()
}

if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else if (casesAt >= 0) {
  console.log('Every case’s text matches its screenshot.')
} else {
  console.log(`${sitePairs().length} feature texts and captions match their own screenshots; ${projects.length} project pages show every feature in its own section.`)
}
