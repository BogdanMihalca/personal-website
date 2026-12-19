# Phase 1: design system and home

Screenshots come from a production build with a local test database. The notes
are sample posts, not the live ones.

- `home-{chalk,obsidian}-{1440,390}.jpg`: the page as built. There is no ISS data until Phase 3, so the pass card says so.
- `hero-sample-pass-*.jpg`: the same hero with a labelled sample pass (`ISS_SAMPLE=1` at build time).

## Gate results

| Check | Result |
| --- | --- |
| Lighthouse mobile, 3 local runs | 100 in performance, accessibility, best practices and SEO |
| LCP, TBT, CLS | 1.4 s, 0 to 1 ms, 0 |
| CH-01 heading on a 390×844 phone | starts at 1190 px (limit 1266 px) |
| Posters, AVIF | 22 to 24 KB desktop, 17 to 18 KB phone |
| First-load JavaScript, gzipped | **139 KB, over the 120 KB budget.** A page with no site code on this stack loads about 135 KB |

## Waiting for later phases

- `/work`, `/work/*`, `/about` and `/contact` return 404 until Phase 2.
- ⌘K opens the blog until the command palette arrives.
- The demos are static and the case studies use placeholder copy.
- Posters are rendered from the prototype; run `npm run render-posters` again once the production scene exists.
