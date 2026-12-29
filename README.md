# Daniel Tuccillo: portfolio

The portfolio uses static HTML, CSS and JavaScript. GitHub Pages publishes `main`.
The public domain workwithdanielt.com and Pan Pal's chat endpoint are hosted separately on Vercel.

The page stays dark in both system appearances. It uses Forge’s Magnificence sky, cobalt lighting and
locally hosted Poppins. The galleries and in-page links respect reduced motion. The Halo effect is on
the outside of each screen, including the expanded Forge viewer. The captures retain the app’s own colors.

## Files

```
CLAUDE.md               Rules every session here starts with, Claude and GPT alike
index.html              Phone splash, desktop portfolio, shared header, contact panel and footer
work.html               Project galleries, process and services
about.html              Introduction, background and current projects
contact.html            Booking a call, email and profile links
games.html              Bunker Busters and Dead Tread, each with a link to play it
agents.html             Pan Pal with Start a chat, and the team of agents in Forge
automations.html        Four workflows, each as four steps with its screens
assets/css/styles.css   Design tokens in :root at the top
assets/js/main.js       Navigation, galleries, screenshot viewer and scroll animations
assets/css/projects.css Project pages and the Pan Pal panel
assets/js/projects.js   Shared source for the project pages and chat
assets/js/pan-pal.js    Chat composer, message history, links and booking a call, in the chat and on Contact
scripts/more-work.mjs   Words and pictures for the Games, Agents and Workflow Automations pages
scripts/pan-pal.mjs     Server-side Anthropic request and project context
api/chat.mjs            Vercel handler for the production chat
scripts/preview-chat.mjs Local preview server
projects/               Static HTML pages linked from Selected work
assets/fonts/           Poppins Latin weights 400 to 700 and the SIL Open Font License
assets/img/magnificence/ Forge sky artwork for desktop and phone
assets/img/daniel-seattle.webp Homepage portrait, separate from the link preview
assets/img/pan-pal/     Pan Pal sitting, his wave as a clip and held still, and his face for the chat
assets/img/bunker-busters/ Bunker Busters' icon and three screenshots
assets/img/workflows/   Screens for the Agents and Workflow Automations pages
assets/img/forge/       Forge icon, three desktop and five phone screenshots
assets/img/polishpoint/ PolishPoint icon, four desktop and three phone screenshots
assets/img/gld/         GLD icon and six phone screenshots
assets/img/dealmate/    DealMate Portal icon, four desktop and four phone screenshots
assets/img/shots/       ReciFeast icon and phone screens, plus the other desktop captures
assets/img/             og-image.jpg for shared links
assets/email-signature/ Email signature pieces that sent emails load. Never move, rename, replace or delete them
print/business-card/    Business card files to upload to a printer, used by no page
scripts/                Project page renderer, business card maker and website checks
```

## Page structure

The main address opens on the phone splash at widths up to 700 CSS pixels and on touch
screens in landscape up to 960 × 500. The three links open [My work](work.html),
[About me](about.html) and [Contact me](contact.html) in the same tab so browser Back
and Forward work normally. LinkedIn and GitHub have profile links. The other four social
icons have no links yet. The header and Pan Pal are available on the destination pages.

Desktop visitors and direct links to sections still get the full portfolio. Its introduction
pairs Daniel’s signature and text with the Seattle portrait. On the phone About page the
signature and title sit over the lower left of the portrait.
Selected work opens with Web Apps (Forge, PolishPoint, Clean Corner, Concordia Floors, LeadStart and
DealMate Portal). Mobile Apps shows GLD and ReciFeast side by side on desktop. At 700 CSS pixels and
below, each app’s gallery, description and backend details stay together before the next app begins.
After the apps, three picture cards lead to Games, Agents and Workflow Automations.
The rest of the page covers How I work, What I do, Now and About, and Contact.

The homepage signature is drawn in two inline SVGs with a text heading for assistive
technology. The shared browser icons in `assets/img/dt.svg` and `assets/img/dt.png`
use the same DT paths as the header. `assets/img/apple-touch-icon.png` is the same drawing at
180 × 180 on a square navy ground. iPhones, Safari's Favorites and Forge's project tile
use it, since anything larger than 32 pixels would blur the small PNG. Render both PNGs
from `dt.svg` at their exact size and never upscale an existing one. Remove `rx="7"`
from the touch icon because iOS rounds the corners itself.

[Games](games.html), [Agents](agents.html) and [Workflow Automations](automations.html) are pages of their own
(December 27, 2026). Three places lead to them: the arrow beside Work in the
desktop header, the phone menu, and the picture cards after the apps on the homepage and My work.

On Games, each game ends with the same Behind block as a project page: its `stack` and `technical` in
[scripts/more-work.mjs](scripts/more-work.mjs). Pan Pal reads them from there too.

Each Explore link leads to a separate project page. Screenshots alternate sides on desktop.
At 760 CSS pixels and below each image sits above its description. Reduced motion shows the
content immediately. The text and images are available even with JavaScript disabled.

## Pan Pal

Use the Forge preview for real conversations. The desktop homepage, the three splash destinations,
Games, Agents, Workflow Automations and each project page share the same chat. Enter sends a message and Shift+Enter inserts a line break.
The chat remembers the project or feature in view when it opens. Closing and reopening it keeps
the draft while the page is open. Successful messages follow links in this tab on the same
origin. Completed exchanges stay in this tab and only the last four provide context for each
reply. Booking fields never enter that storage or the model request. Pan Pal greets visitors
with a desktop speech bubble and a wave. On phones he waves from the bottom right without a bubble.
The wave is a short clip that loads after the page. While the greeting is up he waves once, then sits for
30 seconds before the next one.
With Reduce Motion on, or when a phone saving power refuses the clip, he holds his paw up instead.
The greeting stays through scrolling until the visitor opens chat or dismisses the desktop bubble.
Start a chat on the Agents page opens it too, and closing it goes back to that button.
He knows what the three pages say (`more` in `scripts/pan-pal.mjs`), but has no links to them. Update that text when
the pages change. The greeting choice lasts for the tab. Chat opens with an introduction, three questions to start with and a booking
shortcut. Pressing a question sends it, and all three go once the conversation starts.

On phones the chat fills the screen, behind the clock and Safari's bar too. The keyboard waits until the
visitor taps the message box, which then rides up with it while the booking button steps aside. Check any
change to that on the iOS simulator with its on-screen keyboard, recorded frame by frame.

When someone sends a message, the request starts immediately. Three dots stay visible for
at least two seconds while Pan Pal waits for the answer. New replies appear progressively,
with any related link at the end. With Reduce Motion enabled, the dots stay still and the
answer appears in full after the same wait. Opening chat history and checking the calendar
do not use this delay.

The Website trainer in Forge’s Pan Pal page manages draft examples and offers a private
test before publication. The server requests an approved answer for the current question only.
If there is no match or the Studio is offline, the catalog chat still works. No website route
lists drafts or edits the trainer.

With no approved answer, Forge sends the server the wording rules from Daniel's private voice guide instead
(`voice`: the guide's "Website chat" part, the hard rules and his word lists, without his quoted messages).
The model gets them after the site's own instructions. They decide how a reply is worded. The site's rules still
decide the facts, limits, booking, safety and format. An edit to the guide reaches the next reply with no release.
With the Studio offline, or a Forge too old to send them, the chat keeps the wording advice built into
`scripts/pan-pal.mjs`. The guide never goes to the browser and its text stays out of this public repo. The local
preview has no Forge connection, so it answers without the guide.

Calendar data goes through the dedicated availability and
confirmation actions. Only a visitor pressing Confirm booking can request an invitation.

Booking a call sends Daniel the visitor's name, email and conversation, and says so before confirmation. The
private Studio route writes the Daniel pipeline line only after a successful booking. The server still accepts
the separate `share` action for pages opened before its button was removed (December 23, 2026). A failed save leaves the calendar result intact.
The form never sends drafts, links or contact fields to the model. Chats over 256 exchanges or the byte
limit get an email alternative. No partial transcript is sent. The calendar can still book without it.
Install the Forge receiver before releasing the new website. Older calendar-only forms still work.

The box on Contact (`#book`, task #1949) books the same way, with the open times on the page. The Contact page and the
homepage's Contact section both have it, and Book a call in the header's contact card goes to `contact.html#book`.
It runs the chat's booking steps (`booker` in `assets/js/pan-pal.js`), so a change to those reaches both. What differs:

- It sends a name and email only, never the chat, even when this tab has one.
- It asks for times once the box is within 300 pixels of the screen, so a homepage visit that stops short of Contact
  doesn't ask. Each ask counts toward the `/api/chat` limits below.
- Forge holds an offered time for 10 minutes. A time that's been up for over 8 is asked for again before the booking
  is sent, and times left in a hidden tab for over 10 minutes load again when the visitor returns.
- The box keeps one height for every step: 304px on a computer, 408px at 700px and below, 484px below 360px. A longer
  message scrolls inside it.
- A booking made in the box shows in the chat too, and the other way round.
- With JavaScript off the box is hidden and Email Daniel stays.

The server bridge requires the Studio’s existing HTTPS Funnel origin in `FORGE_CLIP_ORIGIN`
(no path or trailing slash) and a separate private `FORGE_CLIP_KEY` of at least 32 random characters
matching the Studio keychain item. Keep both in server settings only. Without the connection the
calendar offers email and never fabricates open times. The local preview server has no real
booking transport. Tests inject fixtures.

`npm run preview:chat` starts the loopback server with a private runtime credential supplied by
the launcher. In Forge the credential comes from the Studio's Keychain. Keep it out of the
repository, HTML, browser scripts and logs. The server sends each submitted question, the
last four completed exchanges, a screen identifier and public portfolio facts to Claude Haiku 5.5.
In production the voice guide's rules go with them.
Unsent text stays in the browser. Replies are plain text with an optional link to a known screen
or the site's contact panel.

Daniel can read each chat in Forge as it's written, under Website chats on this repo's page (Pan Pal's
idea #1809). The site's server saves no transcripts. Forge keeps each chat until Daniel deletes it.
Each browser tab gives its chat a random name with the first message, kept in its session storage beside
the messages, or in memory where storage is blocked. The server sends Forge that name with each question
(`match`), then the reply when the site's own chat wrote it (`replied`). Forge already has the answers it
publishes. The name never goes to the model. `replied` gets one second, and if it fails the visitor's reply
stays the same. The visitor isn't told that Daniel can read the chat (his pick, December 22, 2026). Forge
needs its receiver for both before the website sends them, since an older Forge refuses a named `match`.

For private testing the server allows two concurrent requests, 12 per minute and 60 per run
across all pages. It binds to the local machine. A static host alone cannot serve the chat.

In production, Vercel runs `/api/chat` with `ANTHROPIC_API_KEY` stored as a production
secret. The GitHub Pages copy sends its chat requests to workwithdanielt.com over HTTPS.
The handler accepts the two production origins and the Kronelius Pages origin. Each warm
function instance allows two simultaneous requests, 12 starts per minute and 60 per hour.
These limits apply per instance. They do not cap total account spending.

`npm test` uses simulated replies and a temporary loopback server. It makes no paid API calls.

## Publishing

After pushing to `main`, check the GitHub Pages build and deploy the same commit to
the existing `workwithdanielt` project on Kronelius's Vercel account. Use a fresh export
directory linked to that project. Put the tracked `index.html`, `work.html`, `about.html`,
`contact.html`, `games.html`, `agents.html`, `automations.html`, `assets/` and `projects/`
under `public/`. Include `api/chat.mjs`, `scripts/pan-pal.mjs`, `scripts/more-work.mjs`, `scripts/forge-bridge.mjs` and
`assets/js/projects.js` at their original paths outside `public/` for the function. Keep drafts, credentials
and local preview scripts out of the export. Run `cx kronelius vercel deploy --prod`
from the export and verify the homepage, splash destinations, Games, Agents, Workflow Automations, project pages and chat on both hosts.

## Editing

- **Splash destinations** come from the sections in [index.html](index.html). After editing a
  section, run `npm run projects` and include the regenerated pages with the homepage.
  The three splash links open separate HTML files in the same tab. Keep these as ordinary links
  so phone browsers can use native history gestures.

- **Project pages** use [the project list](assets/js/projects.js) for the screenshots, features,
  stack and chat. Forge’s phone notes are grouped with its Sessions screenshot. After editing
  this list or the shared header, footer or Pan Pal markup in the homepage, run
  `npm run projects` and commit the updated pages. GitHub Pages serves the files directly.

- **Games, Agents and Workflow Automations** come from [scripts/more-work.mjs](scripts/more-work.mjs), with the header,
  footer and Pan Pal from the homepage. Run `npm run projects` after editing either. The Work menu, phone menu and
  picture cards are in [index.html](index.html). A new page also goes in the export list under [Publishing](#publishing).

- **Backend details** sit below each project’s screenshots in Selected work. In the project’s
  `.backend` block, give each tool its own `span` in `.backend-tools`. A second paragraph is optional.
  Check the tools against the app’s source. PolishPoint describes the product backend.
  The public demo uses sample data.
- **Galleries** use one `.deck` per display. Keep the screenshots in its `.screens` element, give
  each strip a unique ID and label, and put phone captions in slide order. When a slide has no
  caption, set `data-slide` on each remaining `.scene` to its slide number, counting from 1.
  The script adds the controls and counts the slides. Each display keeps its place independently.
  At widths up to 700 CSS pixels, Forge, PolishPoint and DealMate Portal show a centered phone
  below the desktop gallery, followed by the current caption when there is one.
- **Desktop navigation** appears inside a display when the pointer moves over it. Click anywhere in
  either shaded strip. The strips fade when the pointer leaves or rests for two seconds. Keyboard
  focus keeps the controls visible. On touchscreens, swipe or tap the arrows below each display.
  You can also drag, use the arrow keys, or scroll through a phone with the mouse wheel.
- **[Forge](index.html#forge)** pairs Dashboard, Sessions and Work with five phone screens.
  On desktop the two displays share a height. Click the center of a desktop screenshot to
  open the larger viewer. Use the arrows or swipe to browse. In Sessions, **Full window**
  reveals the surrounding app and **Close-up** returns to the requests waiting for review.
  Press Escape, click outside the viewer or use the close button to return to the selected
  screenshot. On phones, tapping Sessions still switches views in the same frame.
- **[PolishPoint](index.html#polishpoint)** shows the office record, schedule, dashboard and customers.
  The phone shows a visit, its checklist and the office dashboard. Tap the middle of either display to enlarge it. Tap again
  or press Escape to return. Both enlarged displays retain their own navigation.
- **[GLD](index.html#gld)** opens on Today without a caption. The other five screens have captions
  for a habit’s month, Workouts, the coach, Travel Mode and the Google connection.
- **[ReciFeast](index.html#recifeast)** shows two phone screens. **Clean Corner**, **Concordia Floors** and **LeadStart** each
  have three desktop screenshots. See the [capture guide](assets/img/README.md#selected-work) for
  viewport sizes and arrow colors.
- **A piece's link** is the `.go` line in its text. Pieces with no public link say so in a `.go.none` line.
- **[DealMate Portal](index.html#dealmate)** follows one seller through Home, Offers, Compare and
  Messages on desktop and phone. Both galleries use sample data and advance independently.
- **Now** is `#about`'s left column. Keep it fresh, and update its "Updated" line.
- **Phone navigation** uses the same screen sizes as the splash. The splash has no header.
  On the destination pages, project pages and direct links to homepage sections, the floating
  bar holds the DT logo, Contact and a menu button. The full-screen menu links to Web apps,
  Mobile apps, Games, Agents, Automations, How I work, What I do, About me and Contact me. While it is open, Pan Pal
  is hidden. The X or Escape closes the menu and preserves the position on the page.
- **The Work menu** opens from the arrow beside Work in the desktop header. Work itself still goes to the apps. The
  arrow again, Escape or a press outside closes it, and the page you're on is tinted. Phones don't show it.
- **Contact** in the header opens a card with Book a call and email, without scrolling the page.
  Close it with Escape, the close button or a press outside. The bottom Contact section
  remains available at `#contact`. Keep the email address, subject, LinkedIn and GitHub
  links in `#contact-card` and `#contact` in sync. Booking needs no setup of its own (see
  [Pan Pal](#pan-pal)).

## Email signature

The 16 pictures in [assets/email-signature/](assets/email-signature/README.md) are the pieces of the email signature
for daniel@workwithdanielt.com, which Forge puts under each email it sends from that address (Pan Pal's idea #1805).
No page links to them or shows them. Emails already sent load them from
`https://workwithdanielt.com/assets/email-signature/` for good, so never move, rename, replace or delete one.
A new design gets a new folder.

## Business card

[print/business-card/](print/business-card/) holds both sides of the business card, ready to upload (task #1806). Each
file comes as a PDF with vector type and a PNG at 600 dpi, and all of them are cut to 3.5 × 2 in. A printer takes the
`front-` and `back-` files of its size:

- `vistaprint-3.61x2.11in`, from [VistaPrint's size guide](https://www.vistaprint.com/hub/business-card-dimensions)
- `moo-3.66x2.16in`, from [MOO's guide](https://www.moo.com/us/business-cards/design-guidelines)
- `standard-3.75x2.25in`, for printers that ask for an eighth of an inch of bleed on each side

`front-art.png` and `back-art.png` are the cut-paper art, by GPT Image, without words. The words, QR code, sizes and
colors are in [scripts/print-card.swift](scripts/print-card.swift). After changing them or the art, run `npm run card`
on a Mac to make all 12 files again. They are in sRGB, so the printer converts them to its own inks. Expect the blues
to print calmer than they look on a screen.

No page uses this folder, and it isn't part of the Vercel export. The repo is public, so put only what's printed on the
card in it.

## Run it locally

```bash
python3 -m http.server 8766   # then open http://localhost:8766
```

## Checks

`npm test` uses the Mac’s built-in image reader to decode every app screenshot and check its dimensions
against the page. Follow the [capture guide](assets/img/README.md#app-styling) to preserve each app’s
own borders, dividers and colors.

It also checks that each project feature’s text, each homepage caption, and each feature and caption on Games, Agents
and Workflow Automations match their own screenshot.
Every figure and name must appear on it, and at least 3 in 10 of the text’s words. List a fact from
elsewhere in the feature’s (or screen’s) `offScreen`, or a caption’s `data-off-screen`, with its source. Project pages
must show every feature in its own section. After adding or changing a screenshot, run `npm run screens`.
It uses the Mac’s text reader to save the words in `scripts/screen-text.json`. [CLAUDE.md](CLAUDE.md) has the reasons.

`npm test` also fails if [CLAUDE.md](CLAUDE.md) loses any part of its "Say back the reading first" rule
([scripts/check-ask-first.mjs](scripts/check-ask-first.mjs), flag #317).

## Redesign, December 2026 (Pan Pal's idea #1399)

The first refresh of this site (earlier in December) was rebuilt as the Gilt Editorial direction. Three directions
were drawn first with GPT Image 2 through Codex, and the Gilt Editorial one was picked. The original design used
illustrations. All eight projects in Selected work now show real screenshots with sample data.
