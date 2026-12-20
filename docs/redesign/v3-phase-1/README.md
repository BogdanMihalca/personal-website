# v3.0 phase 1: continuity, light and rhythm

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Horizontal rules on the home page, 1440 px | at most 30% of before | 4 of 17 (24%) |
| Lowest contrast of small text, all tones | 4.5:1 | 5.6:1 |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.5 s on home, at most 1.1 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| First-load JavaScript on home | under 145 KB | 143.1 KB |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| Orbit thread, dusk band, footer, filters, email (new) | 42 |
| Home page | 61 |
| All other pages | 229 |
| Live scene and demos | 79 |
| Likes, comments, sign-in, consent | 60 |
| Dashboard | 81 |
| Access rules and automation API | 108 |

The city test (Lisbon) passes too.

The city model is still grey: its colours, light and new posters are phase 2.
