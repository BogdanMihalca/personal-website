# v5.0 batch 2: tints, horizons, type, clay art, /about, /blog

Measured on 20 Dec 2026 against a local production build with test data.
The build used the project files as last committed: the WealthDash demo work
in progress elsewhere did not type-check yet.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home and /about, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home and /about, 0.8 s on /blog |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 64 ms |
| First-load JS | v5 asks under 120 KB | 144.0 KB: not met yet, planned for batch 4 |
| 3D scene | under 220 KB | 191.4 KB |
| Frame rate, every city, desktop and slowed phone | | 60 a second (this Mac only) |

Every suite passes: access and automation 142, home 61, other pages 229,
engagement 60, live scene 80, dashboard 81, the v4 suites (31, 31, 73, 58),
the pre-launch audit 35, the station console 37. The 3D suite (73) was rerun
on its own: under the full parallel run one timing check came in at 20 px,
alone it measures 3.8 px.

## Changed

- Bricolage Grotesque is variable, 500 to 800, still 34 KB. Hero 800, h2 600,
  h3 500.
- A tint per chapter in both themes, with faint stars in dark mode.
- One ridge per horizon, at most 64 px high; the dusk band is a single ridge.
- Page headers sit on a tinted band that ends in a ridge.
- One clay drawing set for note categories, without circles behind them, and
  four station drawings: ISS, dish, plane, cable car.
- /about: facts in one compact card, "Away from the desk" tiles (coffee,
  running, space with an orbiting dot, the city clock), the route as a card
  with a plane that flies it on scroll, the timeline nodes filling on scroll.
  Every motion is still under reduced motion.
- /blog: "Notes" with the dish, "{n} transmissions so far", "Start here" with
  the lead and featured notes on page 1 (a swipe strip on phones), a sticky
  filter bar with colour dots and a ⌘K hint, a clay glyph on each row, and
  dotted page nodes between Newer and Older.

## Tests changed

- The night discovery fires after 22:00, so the test moves the sun to 02:00.
