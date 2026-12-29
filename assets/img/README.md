# Images

- `og-image.jpg` (1200 × 630) is the existing link preview. It stays separate from the page artwork.
- The [Magnificence artwork](magnificence/) comes from Forge. The opening and contact sections use
  the left and right sky images on desktop and the phone image at widths up to 700 CSS pixels.

## Pan Pal

His look is the cloud fluff panda Daniel approved on December 23, 2026. The master art is in the Forge repo's
`art/pan-pal/`, and every page here uses five files:

| File | Where it shows |
|---|---|
| [sitting.webp](pan-pal/sitting.webp) | The chat button at rest |
| [wave.mov](pan-pal/wave.mov) | The wave in Safari and on iPhone (HEVC). Listed first |
| [wave.webm](pan-pal/wave.webm) | The wave in Chrome, Edge and Firefox (VP9) |
| [wave-still.webp](pan-pal/wave-still.webp) | His paw held up, under Reduce Motion or when a phone refuses the clip |
| [face.svg](pan-pal/face.svg) | His face in a circle at the top of the chat |

The first four share one square frame with his body in the same spot, and the clip starts and ends on the sitting
picture, so nothing shifts. The button draws them at 120, 84 or 72 pixels, so the clips are 240 square. Replace
them together, at the same proportions.

The two pictures and both clips were made here from the master art and the wave's own 226 frames. If they
are made again, keep these (the first two went wrong on the iOS 27.3 simulator without them):

- His thin pale edge (`#c9d3ff`) is drawn into the art and his blue glow is a layer behind him. Safari on an
  iPhone drops a CSS `drop-shadow` glow from a playing clip and roughens the edge.
- The `.mov` has its colours premultiplied by its transparency. Otherwise the soft edge turns into a hard outline.
- Both clips have tagged colours (BT.709, and the sRGB curve for the `.mov`). Untagged, Safari guesses and his
  pinks turn dull next to the sitting picture.
- The held-up paw is the clip's frame 100. The master's own still has the tip of the lowered paw on his belly.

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
Pan Pal's own face, and no Focus selections. The Repos capture uses an idle list without status badges.

All eight were retaken on December 24, 2026, after Forge's orchestrator became Pan Pal. They come from Forge's built
screens with the same sample sessions as before and the clock set to Thursday, December 17, 10:34 PM Pacific. His
small faces wear the Santa hat Forge gives him until another accessory is chosen. The panel is opened from Sessions.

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

## Games, Agents and Workflow Automations

The [Bunker Busters screens](bunker-busters/) come from the live game at bunker-busters.vercel.app in a 1400 × 788
window at 1.5 times (2100 × 1182), on December 27, 2026: the title screen, a High ground match about 25 seconds in,
and the AI Skirmish map picker with no map pointed at. Wait for the counter in the corner to reach 60 fps.
[icon.svg](bunker-busters/icon.svg) is the game's own favicon.

The [Dead Tread screens](dead-tread/) come from the live game at dead-tread.vercel.app, in the same window at the same
size, on December 29, 2026: the menu, `#canyon` while driving at the outpost and firing, and `#base` once its opening
scene ends, with the headlights on. [icon.png](dead-tread/icon.png) is the game's own icon.

The [workflow screens](workflows/) are Forge's built screens with made-up clients, the clock at December 17, 2026 and
double resolution. The two call screens are cropped to the board (1392 × 1312). Keep the report's questions panel out
of the picture, and any real client's name out of every one. [demo.webp](workflows/demo.webp) is the PolishPoint demo in
a made-up brand, Harbor & Pine, from a 1200 × 760 window at double resolution.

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
