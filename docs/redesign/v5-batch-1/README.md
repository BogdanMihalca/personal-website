# v5.0 batch 1: removals, the night comms desk, the skyline footer

Measured on 20 Dec 2026 against a local production build with test data.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home and /about, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home and /about, 1.2 s on /contact |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 72 ms |
| First-load JS | v5 asks under 120 KB | 143.8 KB: not met yet, planned for a later batch |
| 3D scene | under 220 KB | 191.4 KB |
| Frame rate, every city, desktop and slowed phone | | 60 a second (this Mac only) |

Every suite passes: access and automation 142, home 61, other pages 229,
engagement 60, live scene 80, dashboard 81, the v4 suites (31, 31, 73, 58),
the pre-launch audit 35, and the new station console suite 37.

## Removed

- The home "route so far" strip. The photos stay in the 3D world, and /about
  lists them as plain text for screen readers.
- The edge star layer that showed as grey bars where a browser could not
  combine its two masks.
- The sunset drawing in place of a portrait: a matte frame around a crop of
  the city poster stands in until there is a photo.
- The orange product and timeline asides: the same lines, now quiet ink with
  a thin sea-blue bar.
- 41 old component files nothing imported, which held the only drone text.
- The old cyberpunk terminal and its games (about 2,800 lines), at Bogdan's
  request.

## Added or changed

- /contact: a night desk in both themes. Four intent chips tune the message
  hint and are sent as "About: …" in the message. The station card has the
  address, a copy button, local time on a sun or moon arc, a note on the hour,
  a dish that pulses while you type, and CH-01 to CH-03 links.
- The night skyline closes every page, with `GS-BCN · enter` into the world.
- The Oradea to Barcelona arc on /about opens the world; ⌘K says "Explore 3D world".
- With reduced motion the hero keeps its poster, but asking for the world opens it.
- The station console (`~` or the footer dot): help, iss, time, weather, moon,
  notes and open, go, world, whoami, theme, legacy, sudo hire, coffee, clear.
- PlanFlip in dark mode sits on pine charcoal #0D1D1A.
- EN · RO · ES with even spacing.

Weather and moon need their API keys in production; locally the console says
the service did not answer.
