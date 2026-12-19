# Daniel Tuccillo: portfolio

A fast, zero-build freelance portfolio. Plain HTML, CSS and JS, no framework, no build step. Deploys from `main` on
GitHub Pages.

The page stays dark in both system appearances. It uses Forge’s Magnificence sky, cobalt lighting and
locally hosted Poppins. The galleries and in-page links respect reduced motion. The Halo effect is on
the outside of each screen, including the expanded Forge viewer. The captures retain the app’s own colors.

## Files

```
index.html              Homepage, galleries, shared header, contact panel and footer
assets/css/styles.css   Design tokens in :root at the top
assets/js/main.js       Navigation, galleries, screenshot viewer and scroll animations
assets/css/projects.css Project pages and the Super Clip panel
assets/js/projects.js   Shared source for the project pages and guide
assets/js/super-clip.js In-browser guided demos and sample answers
projects/               Static HTML pages linked from Selected work
assets/fonts/           Poppins Latin weights 400 to 700 and the SIL Open Font License
assets/img/magnificence/ Forge sky artwork for desktop and phone
assets/img/forge/       Forge icon, three desktop and five phone screenshots
assets/img/polishpoint/ PolishPoint icon, four desktop and three phone screenshots
assets/img/gld/         GLD icon and six phone screenshots
assets/img/dealmate/    DealMate Portal icon, four desktop and four phone screenshots
assets/img/shots/       ReciFeast icon and phone screens, plus the other desktop captures
assets/img/             og-image.jpg for shared links
scripts/                Project page renderer and website checks
```

## Page structure

The introduction leads to Selected work. Web Apps opens with Forge, PolishPoint, Clean Corner,
Concordia Floors, LeadStart and DealMate Portal. Mobile Apps follows with GLD and ReciFeast side by side.
The rest of the page covers How I work, What I do, Now and About, and Contact.

Each Explore link leads to a separate project page. Screenshots alternate sides on desktop.
At 760 CSS pixels and below each image sits above its description. Reduced motion shows the
content immediately. The text and images are available even with JavaScript disabled.

Super Clip uses local examples and makes no AI calls. The guide opens on the closest feature
on a project page. On the homepage the guide follows the project in view and defaults to Forge.
Questions and drafts stay in memory for the current document.

## Editing

- **Project pages** use [the project list](assets/js/projects.js) for the screenshots, features,
  stack and guide. Forge’s phone notes are grouped with its Sessions screenshot. After editing
  this list or the shared header, footer or Super Clip markup in the homepage, run
  `npm run projects` and commit the updated pages. GitHub Pages serves the files directly.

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
- **Contact** in the header opens an email card without scrolling the page. At widths of
  700 px or less the header shows only the DT logo and Contact.
  Close it with Escape, the close button or a press outside. The bottom Contact section
  remains available at `#contact`. Keep the email address, subject, LinkedIn and GitHub
  links in `#contact-card` and `#contact` in sync. There is no form to set up.

## Run it locally

```bash
python3 -m http.server 8766   # then open http://localhost:8766
```

## Checks

`npm test` uses the Mac’s built-in image reader to decode every app screenshot and check its dimensions
against the page. Follow the [capture guide](assets/img/README.md#app-styling) to preserve each app’s
own borders, dividers and colors.

## Redesign, December 2026 (Super Clip's idea #1399)

The first refresh of this site (earlier in December) was rebuilt as the Gilt Editorial direction. Three directions
were drawn first with GPT Image 2 through Codex, and the Gilt Editorial one was picked. The original design used
illustrations. All eight projects in Selected work now show real screenshots with sample data.
