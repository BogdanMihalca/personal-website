# v4.0 phase B: the smooth clay city

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home, at most 1.1 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 72 ms |
| First-load JavaScript on home | under 145 KB | 143.5 KB |
| 3D scene, orbit maths and data | under 220 KB | 181.7 KB |
| Frame rate, desktop and phone size | | 60 a second, on an Apple M5 Pro only |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| City: labels at 7 widths, drift, drag, thumb scrolling, theme switches (new) | 31 |
| v4.0 type, colours, labels, hills, links, print | 31 |
| Demo panels keep their height, 7 widths | 28 |
| Light switch clear of the hills, 7 widths | 7 |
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

Added at Bogdan's request: the port with a marina, a cargo quay and a cruise
ship, the airport, the red cable car from the beach to Montjuïc, people on the
sand, a larger Columbus column, and more detailed buildings.

Departures from the spec: real planes and a helicopter instead of paper planes.
"Explore world" appears in phase C, when it has somewhere to go.
