# v4.0 phase C: the full-screen city

Measured on 20 Dec 2026 against a local production build with test data, so the
notes in the screenshots are sample notes.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home, at most 1.2 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 64 ms |
| 3D scene, orbit maths and data | under 220 KB | 185.7 KB |
| Frame rate, desktop and phone size | | 60 a second, on an Apple M5 Pro only |
| Original URLs | all resolve | 126 of 126 |

The new world suite passes 71 checks: opening, closing, Esc, Back, direct links,
keyboard, touch, photos, the sun slider, reduced motion and six screen sizes.

After the speed run one attribute moved in the journey strip. The build, home,
live scene, scene lights, city and world suites were run again after it.

Open: the v4.0 type suite passes 30 of 31. Its check for a gap above the footer
predates the skyline that now stands there, and has to be updated.

The photos in `public/photos/barcelona/` are placeholders made from the 3D city.
Replace the files under the same names, and edit `src/content/journey.ts` for the
captions and to remove the "Placeholder" mark.
