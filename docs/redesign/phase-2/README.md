# Phase 2: all pages and repo fixes

Screenshots come from a production build with a local test database. The notes
are sample posts, not the live ones.

## Gate results

| Check | Result |
| --- | --- |
| Lighthouse mobile, 9 pages, local | 100 in performance, accessibility, best practices and SEO (`lighthouse-mobile.json`) |
| LCP, TBT, CLS | 0.6 to 1.4 s, 0 to 1 ms, 0 |
| First-load JavaScript, gzipped | about 141 KB (limit 145 KB) |
| Old URLs | all resolve; unknown ones return 404 with the new page |
| City swap test | passes |

## Placeholders

- Portrait, both case studies, and the CV (still the old `resume.pdf`)
- ISS data, until Phase 3
