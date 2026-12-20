# v4.0 phase D: four cities and the flight between them

Measured on 20 Dec 2026 against a local production build with test data.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.8 s on home, at most 1.2 s elsewhere |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 120 ms |
| 3D scene, orbit maths and data | under 220 KB | 191.4 KB |
| Frame rate in each city, desktop and phone with the processor slowed 4 times | | 60 a second, on an Apple M5 Pro only |
| 3D contexts left open after four flights, in React's strict mode | 1 | 1 |
| Original URLs | all resolve | 126 of 126 |

| Suite | Passed |
| --- | --- |
| Four cities: flights, skipping, Back, direct links, local time, discoveries, stamps, phones, closed cities (new) | 59 |
| Full-screen world | 71 |
| City in the hero | 31 |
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

The city test (Lisbon) passes too. The four-city suite had to be run again
after the full run: another test script had rebuilt the preview in the same
folder. Nothing in the code changed in between.

## Opening a city

Oradea, Bangkok and Bali are built but stay "Coming soon", as the spec asks,
until one real photo is listed for them. To open one:

1. Put the photos in `public/photos/<city>/` under the names already there.
2. In `src/content/journey.ts`, write the caption (and month if you like) for
   each, and remove `placeholder` from the ones that are real.

To see every city with its placeholders on your own computer, start the site
with `NEXT_PUBLIC_PREVIEW_CITIES=1`. The screenshots here come from that mode.

Left out: the winter snow and tropical rain switches the spec calls optional.
