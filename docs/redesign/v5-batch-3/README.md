# v5.0 batch 3: notes, /work, ⌘K, 404, print

Measured on 21 Dec 2026 against a local production build with test data.
The results table is filled in from the final gate run.

| Check | Target | Result |
| --- | --- | --- |
| Lighthouse mobile, 9 pages | 95 or higher | 99 for speed on home and /about, otherwise 100 |
| Largest Contentful Paint | under 2.0 s | 1.96 s on home, 1.8 s on /about, 0.8 s on /blog |
| Cumulative Layout Shift | under 0.05 | 0 |
| Slowest interaction, processor slowed 4 times | under 200 ms | 64 to 88 ms |
| First-load JS | v5 asks under 120 KB, interim 145 KB | 145.6 KB on /contact, 0.6 KB over: bundler chunk overhead, the page's own code did not change. Accepted by Bogdan for now (21 Dec 2026); batch 4 cuts JS |
| 3D scene | under 220 KB | 191.4 KB |
| Frame rate, every city, desktop and slowed phone | | 60 a second (this Mac only) |

## Changed

### Notes (`/blog/[slug]`)

- The header stays at the top while reading, frosted, with the reading
  thread under it.
- "On this page" contents on wide screens when a note has three or more
  sections. Every heading has an address to link to.
- A Copy button on every code block.
- Share sits on the meta line: the phone's share sheet, or "Link copied".
- Likes and comments sit behind one "Discuss" control with the counts on
  it. A link to `#comments` opens it. Sign-out is inside it.
- An author card and the next-note card at the end. Tags wrap on narrow
  screens.
- A print and PDF stylesheet: light paper in both themes, no header,
  horizons, console, ⌘K, world, Discuss or cookie notice; link addresses
  printed after external links.

### /work and case studies

- The case studies use only the text Bogdan supplied: the fintech lending
  platform, the waste-management route tool, and a new research
  collaboration platform. No client names, no invented numbers.
- The home section is "Built with other teams": "Client work. The names
  stay private, the work doesn't."
- Demos rebuilt to match: a street map where the route is optimised and a tap
  on a corner adds or removes a bin; independent micro-frontend deploys; a
  headless CMS entry publishing through GraphQL and Gatsby.
- The other person's WealthDash and PlanFlip demos: contrast in both
  themes, a valid definition list, no italic logo, a focus ring on the
  expense box, every control at least 24 px, and panels that keep their
  height whatever they show.

### Elsewhere

- /contact follows the light and dark theme (it was always dark).
- ⌘K follows the theme too, frosted, with a category dot on each note.
- 404 is "Signal lost", with a drifting plane, the ISS position, and a way
  back home, to the notes, or into the 3D city.
- Fixed: after a pause, the footer link into the 3D world sometimes closed
  the world on its first frame.
