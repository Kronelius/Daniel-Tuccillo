# Images

- `og-image.jpg` (1200 × 630) is the existing link preview. It stays separate from the page artwork.
- The [Magnificence artwork](magnificence/) comes from Forge. The opening and contact sections use
  the left and right sky images on desktop and the phone image at widths up to 700 CSS pixels.

## Pan Pal

The chat and its button use four pictures on every page. [stand.svg](pan-pal/stand.svg) and
[wave.svg](pan-pal/wave.svg) share one 111 × 106 frame, so he stays put when the greeting ends and his paw
comes down. The wave is animated inside its own file, which can’t tell when Reduce Motion is on, so the page
shows [wave-still.svg](pan-pal/wave-still.svg) then.
[face.svg](pan-pal/face.svg) is his face in a circle for the top of the chat. To change his look, replace the
four files at the same proportions.

All eight [Forge screenshots](forge/) were taken while Forge's orchestrator was still Super Clip. His face is
on each of them, and three show his name. Retake them once Forge itself shows Pan Pal.

## Selected work

The [PolishPoint workday](polishpoint/cleaner.webp) and
[Clean Corner checklist](shots/clean-corner-cleaner.webp) show the cleaner app with sample
visits. Each appears on its own project page.

Use real app screens with sample data. Capture the desktop galleries at 1422 × 921 CSS pixels and
double resolution. In Forge the session sidebar should take up about a quarter of the width, with
five dashboard tiles across. Leave the rest of the list below the fold. The [layout](../css/styles.css)
sizes Clean Corner, Concordia Floors and LeadStart for their 1200-pixel windows so controls appear
at the same scale on desktop. Narrow screens give each desktop capture a full row.

The Forge [dashboard](forge/desktop.webp), [Sessions](forge/sessions-desktop.webp) and [Work](forge/work-desktop.webp)
use the base Forge theme in dark mode. Keep the space
theme on all five [phone screens](forge/), each 804 × 1748 pixels. Keep the Repos view at the same
scale as the other screens, even when more projects appear below the fold. Use the current GLD mark,
the classic orchestrator face, and no Focus selections. The Repos capture uses an idle list without status badges.

The [PolishPoint images](polishpoint/) show a single sample visit to Flagler Townhomes in the offline
demo. The 2844 × 1842 office record includes all five clock entries. The [schedule](polishpoint/schedule.webp),
[dashboard](polishpoint/dashboard.webp) and [customers](polishpoint/customers.webp) use the same size.
The 804 × 1748 customer screens show the same crew's arrival, checkout and completed checklist. Capture both at 402 × 874 at double
resolution and keep the demo banners out of the captures.

The [office dashboard on the phone](polishpoint/dashboard-phone.webp) uses the same mobile dimensions.

The [DealMate Portal images](dealmate/) come from the sample seller account. Keep the account switcher
out of the shots. Home, Offers, Compare and Messages use the same order on desktop and phone.

The [GLD images](gld/) come from GLD's sandbox (`vite --mode sandbox`, the made-up user Sam Rivera) in the dark
look, at 402 × 874 CSS pixels and double resolution (804 × 1748), with the clock set to Thursday, December 17,
2:30 PM Pacific and the sandbox badge hidden. Give the page the phone's safe areas, 45 pixels at the top and 30 at
the bottom (Chrome's `Emulation.setSafeAreaInsetsOverride`), so the screens sit as they do on a phone. The six are
Today, Spanish lessons' month (tap its card in Today's Daily Goals), Workouts, the coach scrolled to show the week
card's top, Travel Mode (the plane button beside + Add on Today) and Profile's Google section. The sandbox doesn't
emulate Google, so that capture comes from a scratch copy of GLD whose sandbox answers Connected as
sam.rivera@gmail.com, with Tasks and Calendar on.

ReciFeast’s [planner](shots/reci-phone.webp) and [recipe feed](shots/reci-recipes.webp) use the same
402 × 874 phone frame as the other galleries. Preserve the original aspect ratio.

The [desktop windows](shots/) use 1500 × 950 images from a 1200 × 760 viewport. Clean Corner shows the
hub, inspections and checklist. Concordia Floors shows the app, quotes and calendar. LeadStart shows the
overview, planner and inbox.

Check the edges of each screenshot where the desktop arrows appear. The arrows default to white over
dark backgrounds. On the `.screens` element, use `data-ink="dark"` for two light edges or
`data-ink="split"` for a dark sidebar and a light right edge.

## App styling

Keep the borders, dividers, shadows and text at their natural weight. Use the app's own styles
when capturing it. Do not brighten edges, draw extra outlines, sharpen the image or apply a
contrast filter for the portfolio. A darker border can look thicker even when it stays one pixel wide.

- GLD uses the dark theme from its sandbox. Keep the original card edges, progress tracks and
  inset panels, including the habit rows in Travel Mode.
- PolishPoint uses the improved page, text, badge and row colors with the original subtle borders.
  The reviewed sample used the demo at 76016d1 with the border and divider overrides from that
  change removed in an isolated preview. Keep the app's color improvements on future captures.

Compare the capture with the app at the same size, then review the gallery on desktop and phone.
Check the enlarged PolishPoint views too. Run `npm test` on a Mac to verify that the screenshots
decode and match the dimensions declared in [the page](../../index.html).
