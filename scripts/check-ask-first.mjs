#!/usr/bin/env node
// Hold the "Say back the reading first" rule in CLAUDE.md (flag #317). Claude Code loads that file in every session
// here, and Forge starts every GPT session with it. The rule's first version (flag #288) was saved only in Claude's
// memory folder and only for videos, and a session deleted its first wording ten seconds after writing it. So this
// fails `npm test` if the file, the section or any part of the rule is gone.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const HEADING = '## Say back the reading first'

// Each part of the rule, by words its section must keep.
const PARTS = [
  ['when it applies: words with more than one reading', 'could be read more than one way'],
  ['the layout and size words from flags #304 and #316', '"individual screens", "breakout", "scrollable", "expand", "bigger"'],
  ['a typed answer on a question card', 'an answer he types on a question card'],
  ['a picture he sends back', 'a picture he sends back'],
  ['work whose purpose is not settled', "work whose purpose isn't settled yet"],
  ['before any preview, mockup, storyboard, recording or code', 'Before any preview, mockup, storyboard, recording or code'],
  ['say back the problem, what you will make and how it changes it', 'Say back in plain words, in your reply, the problem he wants solved'],
  ['check each option against the problem', 'Check each option against the problem'],
  ['the low-resolution example (flag #304)', 'scaling up the same screenshot adds no detail'],
  ['each reading as its own option on a question card', 'ask on a question card with each reading as its own option'],
  ['build only on his pick', 'Build only on his pick'],
  ['a bar press approves only its own words', 'A bar press approves only what its own words say'],
  ['a suggested subject is not his pick (flag #288)', "isn't his pick until he picks it on a card"],
  ['videos: audience and takeaway first (flag #288)', "who it's for and what they should take away"],
  ['videos: one step at a time', 'Then go one step at a time'],
  ['feature words from their own screenshot (flag #316)', "write each feature's words from what its own screenshot shows"],
  ['the three cases', 'Where it went wrong'],
  ['case: flag #288', 'flag #288'],
  ['case: flag #304', 'flag #304'],
  ['case: flag #316', 'flag #316'],
  ['keep the section whole', 'Keep this section whole']
]

const flat = s => s.replace(/\s+/g, ' ')

/** What's missing from CLAUDE.md's rule, one line each; empty when it's whole. */
export function problems(text) {
  if (text === undefined) return ['CLAUDE.md is missing. It holds the rules every session here starts with.']
  const start = text.indexOf(HEADING)
  if (start < 0) return ['CLAUDE.md has no "' + HEADING.slice(3) + '" section (flag #317).']
  const next = text.indexOf('\n## ', start + HEADING.length)
  // Line breaks fall where the file wraps, so compare with every run of spaces and line breaks as one space.
  const section = flat(text.slice(start, next < 0 ? undefined : next))
  return PARTS.filter(([, words]) => !section.includes(flat(words))).map(
    ([part, words]) => 'CLAUDE.md\'s "' + HEADING.slice(3) + '" section lost ' + part + ': expected the words "' + words + '".'
  )
}

const file = join(root, 'CLAUDE.md')
const text = existsSync(file) ? readFileSync(file, 'utf8') : undefined
const found = problems(text)

// The check must fail while the problem is there: no file, no section, a part dropped, or the rule moved under
// another heading.
if (text !== undefined && !found.length) {
  const cut = text.slice(0, text.indexOf(HEADING))
  const cases = [
    ['no CLAUDE.md', undefined],
    ['no section', cut],
    ['a part dropped', text.replace('Build only on his pick', 'Build it')],
    ['the rule moved past another heading', text.replace('Where it went wrong', '## Notes\n\nWhere it went wrong')]
  ]
  for (const [name, broken] of cases) if (!problems(broken).length) found.push('The check passed with ' + name + '.')
}

if (found.length) {
  console.error(found.join('\n'))
  process.exitCode = 1
} else {
  console.log('CLAUDE.md keeps all ' + PARTS.length + ' parts of "' + HEADING.slice(3) + '".')
}
