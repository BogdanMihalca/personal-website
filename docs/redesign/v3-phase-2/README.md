# v3.0 phase 2: sunlit city and living demos

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.7 s on home, at most 1.1 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 192 ms (theme switch, which draws the city again); the rest at most 48 ms |
| First-load JavaScript on home | under 145 KB | 143.3 KB |
| 3D scene with orbit maths and data, loaded later | under 200 KB | 172.5 KB |
| Posters | about 40 KB | 32 to 40 KB (AVIF) |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| Light switch, countdown, landmarks, ISS beam, demos, wheel (new) | 52 |
| Home page | 61 |
| All other pages | 229 |
| Live scene and demos | 79 |
| Orbit thread, dusk band, footer, filters, email | 42 |
| Likes, comments, sign-in, consent | 60 |
| Dashboard | 81 |
| Access rules and automation API | 108 |

The city test (Lisbon) passes too.

## Different from the review

- The paper planes are now an airliner, two light planes and a helicopter. Planes
  on clockwise loops used to fly backwards, because the code aimed the nose at
  where the plane had been. A check over 200 seconds confirms that every nose
  points along its path.
- The helicopter turns on the spot instead of doing a barrel roll.
- The posters show day in Chalk and night in Obsidian. The live scene then moves
  to the real light of the moment.
