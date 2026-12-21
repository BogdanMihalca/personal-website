# Final polish: article images, reading, small surprises

Measured on 21 Dec 2026 against a local production build with test data.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile: home, /work, /about, /contact, /blog, longest note | 95 or higher | Speed 99, 100, 99, 100, 98, 95. Everything else 100 |
| Largest Contentful Paint | | 1.2 to 2.3 s, 2.9 s on the longest note (its picture) |
| Cumulative Layout Shift | under 0.05 | 0 |
| First-load JS | 145 KB, 145.6 KB accepted before | 143.9 to 147.0 KB |
| /about on paper | one page | one A4 page |

## To keep current

- `src/content/away.ts`: the coffee and running lines on /about. With null
  there, a general line shows instead.

- `person.strava` in `src/site.config.ts`: the Strava link on the running card.
  With null there is no link.

## Where things are

- Pictures in notes: `src/components/site/frame/`, `src/lib/picture.ts`.
  Hosts that may be resized are listed in `src/lib/image-hosts.ts`.
- Reading (chapter rail, quote pill, focus): `src/components/site/note/`.
- Transmission summary: `src/lib/summary.ts`. It only quotes the author: a list
  under a "TL;DR" heading at the top of a note, or else one under a heading
  like "What I would do". Notes without either have no box.
- Notes as Markdown: `/blog/<slug>.md`.
- The card in the hero shows the weather now and whether clouds are expected to
  hide the next ISS pass. `src/lib/sky-report.ts` asks OpenWeather at most once
  every ten minutes, for everybody, with `OPEN_WEATHER_API_KEY`.
- /contact is one station: `contact/desk.tsx` writes the topic, the typing and
  the state of the form on the page as data attributes, and the dish, the route,
  the beam and the stamp follow them in CSS (`site.css`, "the comms desk").
  Topics live in `contact/topics.ts`; their values are what the inbox gets.
- If the spam check cannot run, the button becomes "Email instead" and opens an
  email with the form's text in it. The same without JavaScript.
- The handwritten line uses a font file with only its own letters
  (`Caveat-aside.woff2`, Caveat, SIL Open Font License). Other words need a new
  file.
- Every ISS countdown is one clock and one list of passes:
  `src/lib/iss-passes.ts` (what a page knows), `getPassBook` in
  `src/lib/iss.ts` (works it out), `src/components/site/use-pass.ts` (the
  hook). They all run to the moment the station can first be seen: 10° up, lit,
  in the dark. Not to the highest point.
- The demos share `.demo-frame` and `.demo-strip` in `site.css`. The strip
  starts with "Simulated ·".
- `.tint` in `site.css` gives a stretch of a page its own colour in both
  themes: the archive on /blog, "Away from the desk" on /about.
- In development the forms use Cloudflare's test keys, which always pass. If
  the check cannot run for a visitor, the form turns into an email and the
  contact desk says "By email today".
- The footer's sky follows the hour at the station: dawn, day, golden hour,
  night, with the sun or the moon (in its real phase) where they are in their
  arc. `src/components/site/sky/`, colours in `site.css`. Contact on the home
  page wears the same sky. By day it has a light and a dark theme version.
- Its street follows the date: `src/content/seasons.ts`, drawings in
  `src/scenes/season-art.tsx`. Spring: blossom and swallows. Summer: green
  trees, umbrellas. Autumn: falling leaves. Winter: bare trees, smoke. On top:
  Christmas lights, New Year, Sant Jordi, Sant Joan, La Mercè, Halloween.

## Surprises

| What | How |
| --- | --- |
| Live ISS card | Press the ISS line in the status bar |
| Station console | `~`, or type `gs` |
| Another hour in the footer | `sky 13` in the console; `sky` alone goes back |
| Blueprint | Alt + X, or "xray" in ⌘K |
| Zero-G for 20 seconds | ↑ ↑ ↓ ↓ ← → ← → B A, or "zero-g" in ⌘K |
| The name | Move a mouse over it |
| Hello in three languages | Press EN · RO · ES |
| Sounds | Footer, off by default |
| A random note | "Surprise me" on /blog |

## Kept

View counts, likes, comments and signing in stay. The spec asked to hide them;
Bogdan decided to keep them visible (21 Dec 2026).
