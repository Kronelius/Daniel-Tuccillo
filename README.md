# Daniel Tuccillo: portfolio

A fast, zero-build freelance portfolio. Plain HTML, CSS and JS, no framework, no build step. Deploys from `main` on
GitHub Pages.

Direction "Gilt Editorial": cream paper, a huge serif name, and stylized app windows as the visual anchor. Two
typefaces (Playfair Display, Plus Jakarta Sans), one accent (gold). No blur filters and no fixed backgrounds: motion is
transform and opacity only, and it all stands down for `prefers-reduced-motion`.

## Files

```
index.html              The whole page (all copy and every app window lives here)
assets/css/styles.css   Design tokens in :root at the top
assets/js/main.js       Menu, entrance, scroll reveals, parallax and project galleries
assets/img/forge/       Forge icon, desktop dashboard and five phone screenshots
assets/img/polishpoint/ PolishPoint icon, office record, customer timeline and checklist
assets/img/             og-image.jpg, and an optional daniel.jpg
```

## Page structure

Hero (name, one line, two buttons, three windows) then Selected work (Forge, PolishPoint, GLD, Clean Corner,
Concordia Floors, ReciFeast, LeadStart), How I work, What I do, Now and About, Contact.

## Editing

- **Forge in Selected work** pairs one dashboard capture with a phone carousel. Keep the images in
  [the phone strip](index.html#forge) and their captions in the same order. All five phone captures use
  the same 402 × 874 viewport at double resolution. The arrow buttons cycle through them. A swipe,
  drag, wheel gesture or arrow key also changes screens. The hero uses its own illustrations.
- **[PolishPoint in Selected work](index.html#polishpoint)** pairs the office time entries with the
  customer's timeline and checklist for the same visit. Tap either screen to enlarge it, then tap
  again or press Escape to return. Both galleries share their layout and controls. Each keeps its
  own place. The PolishPoint image at the top of the page is separate.
- **An app window** is a `.wc > .win` block inside its `.piece`. It is drawn with sample data in `em` units, so it
  scales with its container. A new window reuses the classes at the top of the "Windows" part of `styles.css`
  (`.row`, `.chip`, `.dot`, `.bar`, `.split`, `.phone`).
- **A piece's link** is the `.go` line in its text. Pieces with no public link say so in a `.go.none` line.
- **Now** is `#about`'s left column. Keep it fresh, and update its "Updated" line.
- **Contact** is an email button. There is no form to set up.

## Run it locally

```bash
python3 -m http.server 8766   # then open http://localhost:8766
```

## Redesign, December 2026 (Super Clippy's idea #1399)

The first refresh of this site (earlier in December) was rebuilt as the Gilt Editorial direction. Three directions
were drawn first with GPT Image 2 through Codex, and the Gilt Editorial one was picked. The app windows are built in
code rather than drawn as pictures, since no real screenshots exist for several of the apps and a picture of a window
comes out with garbled text.
