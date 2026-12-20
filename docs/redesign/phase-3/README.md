# Phase 3: live layer

Measured on 20 Dec 2026 against a local production build with test data. The
dashboard, comments and cookie card shown here were committed just before it.

## Gate: budgets still met

| Budget | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 100 in every category |
| Largest Contentful Paint | under 2.0 s | 1.5 s on home, 0.6 to 0.9 s elsewhere |
| Interaction to Next Paint | under 200 ms | 80 ms at worst, with a 4x slower processor |
| Cumulative Layout Shift | under 0.05 | 0 |
| First-load JavaScript | under 145 KB (agreed in phase 1) | at most 142 KB |
| 3D scene with orbit maths (lazy) | under 200 KB | 157.5 KB |

Interaction to Next Paint is a lab figure from six taps on the home page. Real
figures need visitors.

## Checks

| Suite | Passed |
| --- | --- |
| Live scene, fallbacks, demos, 404 | 79 |
| Orbit refresh, against a stand-in for CelesTrak | 9 |
| Likes, comments, sign-in, cookie consent | 60 |
| Dashboard, every function | 81 |
| Access rules and automation API | 108 |
| Home page | 61 |
| All other pages | 229 |

The city test also passes: Lisbon gets the generic scene and no Barcelona label.

## Differences from the spec

- Likes, comments and view counts are shown, and Google Tag Manager stays behind
  a consent card. Bogdan asked for both on 20 Dec 2026.
- One lap of the ISS is one crossing of the scene's sky. At true scale it would be
  out of sight for most of every orbit.
- `satellite.js` is on version 6, because version 7 makes `next build` hang.
