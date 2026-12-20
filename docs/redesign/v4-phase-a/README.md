# v4.0 phase A: surface and fixes

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.7 s on home, at most 1.1 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 168 ms (theme switch) |
| First-load JavaScript on home | under 145 KB | 143.5 KB |
| 3D scene, orbit maths and data | under 200 KB | 173.7 KB |
| Fonts on home | | 62.6 KB in 3 files |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| v4.0 type, colours, labels, hills, links, print (new) | 31 |
| Demo panels keep their height, 7 widths (new) | 28 |
| Light switch clear of the hills, 7 widths (new) | 7 |
| Pre-launch audit | 41 |
| Access rules and automation API | 142 |
| Home page | 61 |
| All other pages | 229 |
| Live scene and demos | 80 |
| Scene lights, launches, demos by themselves | 52 |
| Reading, palette, Easter eggs | 108 |
| Orbit thread, footer, filters, email | 41 |
| Likes, comments, sign-in, consent | 60 |
| Dashboard | 81 |

The city test (Lisbon) passes too.

Departures from the spec: Bricolage Grotesque comes in one width, because the
adjustable width would nearly double the file. The fonts are cut down by
`scripts/subset-fonts.py`.

The city model is unchanged: the smooth clay city is phase B.
