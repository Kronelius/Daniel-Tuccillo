# Daniel-Tuccillo: rules for every session

Daniel's portfolio site (workwithdanielt.com). The [README](README.md) is the source for its files, page structure,
checks and publishing.

Claude Code loads this file in every session here, and Forge starts every GPT session (Codex) with it whole, in
AGENTS.md's place. A note in Claude's memory folder reaches a GPT session only as one line of its index, so a rule meant
for every session in this repo belongs in this file.

## Say back the reading first (flag #317)

Before you build from Daniel's words, make sure you're building what he means.

It applies when his words could be read more than one way, or don't say what the work is for:

- a layout, size or look word, such as "individual screens", "breakout", "scrollable", "expand", "bigger" or "sharper";
- an answer he types on a question card, in place of an option or beside one (it usually changes the plan);
- a picture he sends back of what you made (it says "not this", not what he wants instead);
- work whose purpose isn't settled yet: a video, a storyline, what a page or section should get across.

Before any preview, mockup, storyboard, recording or code:

1. Say back in plain words, in your reply, the problem he wants solved (in his words), what you'll make, and how it
   changes that problem.
2. Check each option against the problem before you offer or recommend it. One that leaves the problem as it is isn't
   an option: scaling up the same screenshot adds no detail, so it's no fix for low resolution.
3. Where there's more than one reading, ask on a question card with each reading as its own option. A rough sketch of
   each reading is fine (the cheap first round). Build only on his pick.
4. A bar press approves only what its own words say. A subject, example or story you suggested isn't his pick until he
   picks it on a card.

Videos, each one on its own: agree with him on who it's for and what they should take away, on a question card he
answers, before you pick its example or make a storyline, scenes, storyboard, narration, images or a recording. Start
from the goal he already gave for the portfolio: showing how well he designs workflows. Then go one step at a time, each
approved before the next: the audience and takeaway, a real example chosen in words, the narration in words, then
pictures and recording. No next-step bar starts any of these before that.

Project pages: write each feature's words from what its own screenshot shows, never from a story carried across pages.
`npm test` holds it ([scripts/check-screen-text.mjs](scripts/check-screen-text.mjs), flag #316): every figure and name in
a feature's text or a homepage caption must be on its own screenshot, and at least 3 in 10 of its words, and each
project page shows every feature in its own section, with no tabs, pills or dropdown.

- Read the screenshot before writing: `npm run screens` saves the words on each one to `scripts/screen-text.json`.
- A fact that isn't on the screenshot (one Daniel gave, or one worked out from it) goes in the feature's `offScreen`
  (`{ "words": [...], "from": "..." }`), or a caption's `data-off-screen` and `data-off-screen-from`, saying where it
  comes from.
- Check a preview's text before he sees it, while it isn't in the site yet:
  `node scripts/check-screen-text.mjs --cases <file.json>`, a list of `{ "image", "heading", "text", "offScreen" }`.

Where it went wrong (one GPT session, "Website repo check", each admitted in its own reply):

- Dec 17, 2026 (flag #288): it picked a booking-form storyline for the Forge video, made a storyboard and put up a
  recording step before anyone agreed what the video should get across. The rule it saved went only to Claude's memory
  folder, and covered videos only.
- Dec 18, 2026 (flag #304): Daniel said the screenshots looked low resolution and asked to "expand things a bit". The
  session enlarged the frame around the same image and recommended it as a readability fix.
- Dec 18, 2026 (flag #316): "let's have them be individual screens rather than scrollable" was built as one screen at a
  time behind pills and a dropdown. He meant each screen in its own section down the page.

Keep this section whole when this file is rewritten: `npm test` runs
[scripts/check-ask-first.mjs](scripts/check-ask-first.mjs), which fails without it.
