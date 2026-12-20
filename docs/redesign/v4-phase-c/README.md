# v4.0 phase C: the full-screen city

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home, at most 1.2 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 72 ms |
| 3D scene, orbit maths and data | under 220 KB | 185.7 KB |
| Frame rate, desktop and phone size | | 60 a second, on an Apple M5 Pro only |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| Full-screen world: opening, closing, Esc, Back, direct links, keyboard, touch, photos, sun slider, reduced motion, six screen sizes (new) | 71 |
| City: labels at 7 widths, drift, drag, thumb scrolling, theme switches | 31 |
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

The city test (Lisbon) passes too. Everything ran against the committed code.

The photos in `public/photos/barcelona/` are placeholders made from the 3D city.
Replace the files under the same names, and edit `src/content/journey.ts` for the
captions and to remove the "Placeholder" mark.
