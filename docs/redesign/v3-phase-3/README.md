# v3.0 phase 3: human layer, subpages and hardening

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.7 s on home, at most 1.1 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 160 ms |
| First-load JavaScript, every page | under 145 KB | at most 143.3 KB |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| Easter eggs, About, note reading; keyboard, touch, no JavaScript, reduced motion (new) | 108 |
| Light switch, countdown, landmarks, ISS beam, demos, wheel | 52 |
| Home page | 61 |
| All other pages | 229 |
| Live scene and demos | 79 |
| Orbit thread, dusk band, footer, filters, email | 42 |
| Likes, comments, sign-in, consent | 60 |
| Dashboard | 81 |
| Access rules and automation API | 108 |

The city test (Lisbon) passes too. After the last change, which only removed the
image component's JavaScript, the first, third and fourth suites, Lighthouse and
the interaction times ran again.

## Good to know

- The portrait is a labelled empty frame until `person.portrait` in
  `src/site.config.ts` names a photo. Tried with a stand-in picture.
- Terminal 0 is the old code in a real dialog. Its glitch effect flashed ten
  times a second and is now slower, because fast flashing can trigger seizures.
  The games have buttons on touch screens.
- `crypto` in the terminal asks CoinGecko from the visitor's browser, as it did
  on the old site. `weather` and `moon` need API keys and were not tested.
- The reading progress line needs scroll timelines in CSS. Browsers without them
  do not show it.
