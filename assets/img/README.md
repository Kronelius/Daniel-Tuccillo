# Images

- `og-image.jpg` (1200 x 630): the picture shown when the link is shared. It is a capture of the top of the page.
- `daniel.jpg` (optional, about 320 x 400): drop a portrait here and it shows in the About section. Until it exists,
  nothing is drawn.

## Selected work

Use real app screens with sample data. Capture the desktop galleries at 1422 × 921 CSS pixels and
double resolution. In Forge the session sidebar should take up about a quarter of the width, with
five dashboard tiles across. Leave the rest of the list below the fold. The [layout](../css/styles.css)
sizes Clean Corner, Concordia Floors and LeadStart for their 1200-pixel windows so controls appear
at the same scale on desktop. Narrow screens give each desktop capture a full row.

The [Forge dashboard](forge/desktop.webp) uses the base Forge theme in dark mode. Keep the space
theme on all five [phone screens](forge/), each 804 × 1748 pixels. Keep the Repos view at the same
scale as the other screens, even when more projects appear below the fold. Use the current GLD mark,
Classic Super Clippy, and no Focus selections. The Repos capture uses an idle list without status badges.

The [PolishPoint images](polishpoint/) show a single sample visit to Flagler Townhomes in the offline
demo. The 2844 × 1842 office record includes all five clock entries. The 804 × 1748 customer screens
show the same crew's arrival, checkout and completed checklist. Capture both at 402 × 874 at double
resolution and keep the demo banners out of the captures. The hero uses [its own image](shots/polishpoint.webp): the
demo's dashboard at 1200 × 760 CSS pixels and 1.25 resolution (1500 × 950), also without the banner.

The [GLD images](gld/) come from GLD's sandbox (`vite --mode sandbox`, the made-up user Sam Rivera) in the dark
look, at 402 × 874 CSS pixels and double resolution (804 × 1748), with the clock set to Thursday, December 17,
2:30 PM Pacific and the sandbox badge hidden. Give the page the phone's safe areas, 45 pixels at the top and 30 at
the bottom (Chrome's `Emulation.setSafeAreaInsetsOverride`), so the screens sit as they do on a phone. The six are
Today, Spanish lessons' month (tap its card in Today's Daily Goals), Workouts, the coach scrolled to show the week
card's top, Travel Mode (the plane button beside + Add on Today) and Profile's Google section. The sandbox doesn't
emulate Google, so that capture comes from a scratch copy of GLD whose sandbox answers Connected as
sam.rivera@gmail.com, with Tasks and Calendar on.

[ReciFeast’s planner](shots/reci-phone.webp) uses the same 402 × 874 phone frame as the galleries. Fit each
screenshot inside the frame at its original aspect ratio.

## Contrast inside a picture

Every card edge and dividing line inside a screenshot is at least 3 times as light or dark as what's beside it
(WCAG's 3 to 1 for the parts of a picture you need to see). A pale grey edge on a white card, or a white card on a
near-white page, doesn't pass. `npm test` reads the pixels of every screenshot index.html shows and fails on a faint
edge or line at least 160 pixels long, saying where it is.

- Strengthen the edges in the capture itself, with a stylesheet added for the shot, never by painting the picture.
  The PolishPoint captures draw card edges, dividers and table rows in the app's blue-grey (`#6e839d`) and the dark
  sidebar's lines in white at 40%. The GLD captures (Daniel's pick, 2026-12-18: "Brighten the edges in the
  pictures") set GLD's dark edge tokens (`--dl-hair`, `--dl-hair-2`, `--dl-edge`, `--color-card-border`,
  `--color-border-light`, `--color-border-mid`) to `#737e8b`, the white buttons' and chips' `--dl-keyline` to
  `#848f9c` (their fill is lighter at the top), give the wells inside cards (`.ck-fix`, `.dl-next-last`) a 1px inset
  edge in `#737e8b`, and draw the coach card's empty bar track (`.ck-bar i`) in `#737e8b`.
- Drawn art that the scan reads as lines is named in the check's `ART` list, with its picture's fingerprint and the
  area it covers: today GLD's Today, whose coach card has rows of tiles in the habit's colour. Only lines wholly
  inside that area are left out, and a retake is scanned whole again.
- The site shows each picture smaller than it was taken (the office record at about 0.6 of its size on a Mac, the
  PolishPoint window at the top of the page at about 0.4 of its 1200 CSS pixels), which softens thin lines. The
  window's edges are 2 CSS pixels wide for that reason. Read on the live site on 2026-12-18, the PolishPoint
  retakes' thin lines came to 2.1 to 2.9 to 1 in places, where 3 CSS pixel lines held 3 to 1; Daniel kept the thin
  lines (his pick, 2026-12-18).
- The other five projects' pictures are held as they are (Daniel's pick, 2026-12-18: "PolishPoint only"). The check
  knows each by its fingerprint and scans it the moment it's retaken.
