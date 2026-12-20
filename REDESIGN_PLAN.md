# bogdanmihalca.com spec v4.0: Ground Station, living diorama

# Part 0: v5.0 (20 Dec 2026)

The spec is stored word for word in `docs/redesign/SPEC_V5.md` and wins over
the parts below where they disagree.

## Idea

A personal website first. The 3D world stays, but as a secret found through
four quiet doors: the hero (button and the diorama itself), the Oradea to
Barcelona arc on /about, `GS-BCN · enter` in the footer, and ⌘K. Nothing on a
normal page shows or advertises it.

## What changes from v4.0

- Removed: the home "route so far" strip, the portrait placeholder art, the
  fixed edge shading, the coloured product asides.
- Every page gets a tinted hero band with one wavy horizon, the same buttons,
  cards and clay spot art, and the night skyline footer.
- Dark mode keeps a different dark tint for each section.
- /contact becomes a night "comms desk": intent chips, the live Barcelona card,
  the dish that pulses while you type.
- /about, /blog, the article page, /work, ⌘K and 404 are rebuilt to match.
- The hero opens in golden hour or daylight, with live light one click away.
- The world HUD turns to frosted glass, pins stop showing thumbnails, the time
  slider becomes a sun arc, and a one-time hint explains the controls.
- Budget: first-load JS under 120 KB (now 144 KB), the phone scene capped at
  30 frames a second and pixel ratio 1.5.

## Facts checked

- Oradea to Barcelona is 1,689 km in a straight line (haversine), as the spec says.
- No drone text exists in code that runs; it is only in old unused files in
  `src/components/custom/`.
- Fonts: Bricolage ships 500 to 700 only; the spec wants its full range, so
  the variable file comes back (Bogdan agreed to the size earlier).

## Decisions where the spec and earlier decisions disagree

Asked on 20 Dec 2026, Bogdan's answers:

- **Likes, comments, views:** kept on public articles, but quieter: likes and
  comments open from one "Discuss" control, sign-out moves inside that panel,
  views stay hidden below 25. (Spec §4.4 said remove them.)
- **Cities:** Oradea, Bangkok and Bali stay open with marked placeholder
  photos, inside the world only. The home strip still goes. (Spec §3 and
  batch 5 said close them.)
- **Old files:** unused old components are deleted once a build and the tests
  confirm nothing imports them; that also removes the only drone text.

## Batches

Each ends with screenshots at 1440 and 390 px, light and dark, one local
commit, and a stop for Bogdan's go.

- [x] 1. Removals and fixes, /contact rebuilt, the skyline footer on every page (results in `docs/redesign/v5-batch-1/`; the old terminal was replaced by a station console at Bogdan's request)
- [x] 2. Section tints in dark mode, horizons, type weights, clay art set, /about, /blog (results in `docs/redesign/v5-batch-2/`)
- [ ] 3. Article page fixes and layout, /work, ⌘K, 404, print
- [ ] 4. Hero light and city polish, posters, world HUD, pins, sun arc, hint, sharp ISS
- [ ] 5. More cities, as real photos arrive

## Needed from Bogdan

A portrait, photos with a one-line memory each, cleared case-study copy, the
hand-picked "Start here" notes (until then: the newest from three topics).

# Part 1: v4.0 (20 Dec 2026, built)

Bogdan's full text is in `docs/redesign/SPEC_V4.md` ("the spec") and wins over everything below. Where it is silent, Part 1 (v3.0) holds, then Part 2 (v2.3).

## Idea

The same site, with a smoother and warmer miniature world, less of the look that AI-made portfolios share, and later a full-screen journey through four cities.

## What v4.0 replaces

| Before | v4.0 |
| --- | --- |
| Neutral ink, cream sections, near-black dark mode | Sea-indigo ink, quiet tints per section, sea-night dark mode with faint stars |
| Familjen Grotesk | Bricolage Grotesque for headings, Figtree for text |
| Newsreader italic asides in terracotta | The lines stay, upright in Figtree. Newsreader only for the text of notes |
| Mono labels above every heading, mono for most small text | Mono for real data only. Channel numbers move onto the thread |
| Tags in boxes | `React · React Native · Swift` |
| Sections that blend into each other | Hill silhouettes between the sections |
| Faceted city (phase B) | Smooth matte clay |

## Decisions where the spec and the code or earlier decisions disagree

1. **First-load JavaScript stays at 145 KB** (143.4 KB today). The spec repeats 120 KB, but Bogdan agreed to 145 in v2.3, because Next.js and React alone take most of it.
2. **Small text uses darker shades of some colours.** On the new tints `--alert` `#D43A2F` reaches 4.1 to 4.4:1, the roof colour 3.7 and the sea colour 4.4, and text needs 4.5. The spec's values are for shapes and large text.
3. **Colours are named by role, not by city** (`--roof`, `--sea`, `--hill`, `--gold`), because the home city can change.
4. **The "§9" that holds the phases is section 7** of the spec.
5. **Drones:** no copy or art mentions them. Three published notes are about drones; their URLs stay, as every note does.
6. **Emphasis in notes is a heavier weight**, since Newsreader is upright only.
7. **The skyline in Contact comes in phase C**, as the spec's phase list says. Phase A brings the night colour and the hills above it.
8. **The city in the hero stays as it is until phase B.** Its posters are rendered again in phase A, only because the sky behind them changes colour.
9. **Nothing is pushed** until Bogdan says so. One local commit per phase.
10. **Planes are real planes**, not paper planes. Bogdan asked for this.
11. **Bricolage keeps one width.** The adjustable version adds about 28 KB to every page for a barely visible effect.
12. **Photo cards start with placeholders** (phase C) that are replaced by swapping the files.

## Phases

Each phase ends with a commit, screenshots at 1440 and 390 px in both themes, a Lighthouse mobile report, and a stop until Bogdan says go.

### Phase A: surface and fixes

- [x] Colours for both themes, a tint per section, faint stars in the dark margins
- [x] Bricolage Grotesque, Figtree, Newsreader upright in notes, far less mono
- [x] No labels above headings, no boxed tags, no italics; new buttons and links
- [x] Hill dividers, channel numbers on the thread, light grain on the whole site
- [x] First drawings: products, case studies, note categories, coffee, running
- [x] `/blog` category names in full and filters on one row, footer baseline, Turnstile in print and when blocked, warm portrait placeholder

Done on 20 Dec 2026, results in `docs/redesign/v4-phase-a/`.

### Phase B: smooth clay city in the hero

- [x] Smooth hills, rounded blocks, soft water, clay light, people, runner, cable car, boats
- [x] Coast that melts into the sky, landmarks that lift, posters again
- Gate: Lighthouse mobile 95 or higher, scene at most 220 KB gzipped, no text overlaps, the page still scrolls under a thumb
- [x] Asked for on the way: port, airport, red cable car from the beach, people on the sand, a larger Columbus, better buildings

Done on 20 Dec 2026, results in `docs/redesign/v4-phase-b/`. "Explore world" moves to phase C, which gives it a destination.

### Phase C: full-screen home city and scroll

- [x] Full-screen world with its own address, photo pins, time slider, discoveries, Journey Route
- [x] Journey strip on the home page, scroll-driven demos, clay case studies, About details, night skyline
- Gate: keyboard, touch, reduced motion, all Easter eggs, budgets

Done on 20 Dec 2026, results in `docs/redesign/v4-phase-c/`. Photos are placeholders.

### Phase D: Oradea, Bangkok, Bali

- [x] Flight between cities and three city packs, each switched on when its photos arrive
- Gate: the spec's section 9

Done on 20 Dec 2026, results in `docs/redesign/v4-phase-d/`. All four cities are open with placeholder photos, at Bogdan's request.

## Needed from Bogdan

Portrait, current CV, 4 to 8 photos per city with one line each (home city first, for phase C), and cleared text for the two case studies.

---

# Part 2: v3.0 (20 Dec 2026, built)

A review of the v2.3 build asked for a continuous, warmer and more human home page. The reviewer's full text is in `docs/redesign/UPGRADE_SPEC_V3.md` ("the review"). Order of precedence: this part, then the review, then Part 2 (v2.3), which still holds wherever the first two are silent.

## Idea

Scrolling the home page is one ISS pass over the home city: pre-dawn at the hero, daylight through the sections, dusk at Contact. Three things carry it: an orbit thread down the margin, a background that changes colour without seams, and far fewer lines.

## What v3.0 replaces in v2.3

| v2.3 | v3.0 |
| --- | --- |
| One flat page colour | A tone per section, blended into the next |
| One accent, "no other colours appear" | Blue and red for live data, the thread, focus and blocked states only. Terracotta, pine, sea and limestone as warm colours |
| 1 px rules between all rows and sections | Rules only inside dense lists. At most 30% of the old ones stay |
| Every section has the same grid | Each section has its own scale and layout |
| Two typefaces | A third voice, Newsreader italic, 6 to 8 times on the home page |
| White paper city | A sunlit, coloured model with the real time of day |
| Portrait only on About | Portrait on the home page too |

## What stays

All URLs, the CMS, the dashboard, sign-in, the automation API, likes, comments, view counts, Tag Manager behind consent, the city swap, the ISS data and its caching, SEO, and the poster fallback.

## Decisions where the review and the code disagree

1. **The background is painted into the page, not driven by scroll code.** Every section blends from the previous tone to its own. It looks the same, works without JavaScript and costs nothing while scrolling.
2. **Dusk arrives in an empty band above Contact.** Between the About tone and `#101623` there is a stretch where neither dark nor light text reaches 4.5:1, so no text may sit there.
3. **First-load JavaScript stays at 145 KB**, as agreed in phase 1 of v2.3. The review says 120 KB, but Next.js and React alone take most of that.
4. **The four Easter eggs do not exist yet.** The review says to preserve them; they are built in phase 3.
5. **Small text in terracotta or red uses a darker shade in light mode.** `#C4622D` reaches 3.6 to 3.9:1 on the new tones and `#D43A2F` 4.2 to 4.5:1. The originals are for shapes and large text.
6. **Links are ink with an underline**, because blue is now for live things. Work and telemetry links draw a blue underline on hover, personal links a terracotta one.
7. **City colours and quips live with the city** in `src/scenes/`, so a move never leaves Barcelona behind.
8. **Nothing is pushed and no pull request is opened** until Bogdan says so. One local commit per phase.
9. **"§12 acceptance checks"** in the review means its section 11.
10. **Numbers in the review's copy are claims about Bogdan** (hill repeats, sunrise runs). They ship as written only after Bogdan confirms them.

## Tones

| Section | Light | Dark |
| --- | --- | --- |
| Hero | `#F2F4F8` to `#F8F8F6` | `#0B0E14` |
| CH-01 Products | `#F8F7F3` | `#0D1015` |
| CH-02 Case studies | `#F9F9F8` | `#0F1217` |
| CH-03 Writing | `#F4F3EE` | `#0D0F13` |
| CH-04 About | `#F6F1E9` | `#121216` |
| CH-05 Contact and footer | `#101623`, ink `#EDEBE4` | `#141923` |

## Phases

Each phase ends with a commit, screenshots at 1440 and 390 px in both themes, a Lighthouse mobile report, and a stop until Bogdan says go.

### Phase 1: continuity, light and rhythm

- [x] Colour tokens, tones per section, dusk Contact and footer
- [x] Orbit thread with a node per section, a travelling ISS dot and a receiver node at Contact. Drawn in full without JavaScript and with reduced motion
- [x] At most 30% of the horizontal rules on the home page left
- [x] Newsreader italic as the third voice
- [x] Layouts: sticky CH-01 header with unequal demos, mirrored second case study, lead note in CH-03, unboxed facts in CH-04, large email in CH-05
- [x] Case studies say "Copy pending clearance" instead of filler text
- [x] Footer baseline, the More pill on `/blog`, compact `/about` with the new personal copy

Done on 20 Dec 2026. Results: `docs/redesign/v3-phase-1/`.

### Phase 2: sunlit city and living demos

- [x] Coloured city: limestone and terracotta Eixample, terraced hills, moving sea, the five landmarks, a coast that fades into the page, paper grain
- [x] Light from the real local time, with a Live, Day, Golden, Night switch
- [x] Landmark quips, ISS beam and a live countdown, rocket ripple and counter, barrel rolls by real-looking aircraft instead of paper planes (Bogdan, 20 Dec 2026), camera hand-off to the thread
- [x] Posters rendered again
- [x] Demos that play once on view and stop at the first touch; numbers that count up; masked headings; lenis on desktop only
- Gate: Lighthouse mobile 95 or higher, budgets met, no label over text

Done on 20 Dec 2026. Results: `docs/redesign/v3-phase-2/`.

### Phase 3: human layer, subpages and hardening

- [x] Portrait frame on home and About (photo still needed), About statement that brightens with scroll, distance arc between the cities, timeline spine
- [x] Reading polish on notes: progress, code blocks, standfirst, next note
- [x] The four Easter eggs (Part 2, section 7), with `⌘K` working as a key
- [x] Full check: reduced motion, no JavaScript, contrast on every tone, 360 and 390 px, city swap
- Gate: the review's section 11

Done on 20 Dec 2026. Results: `docs/redesign/v3-phase-3/`.

Launch (v2.3 phase 6) follows.

## Needed from Bogdan

- Portrait photo and the current CV as a PDF
- A yes or a better line for: the five landmark quips, the WealthDash and PlanFlip asides, the hero's "currently" line
- Cleared text for the two case studies

---

# Part 3: v2.3

This file is the build spec for the redesign. It is complete on its own. Appendix A keeps the audit of the current site as background; every technical fix from it is restated in section 8. Source of truth while the plan is still changing: https://claude.ai/artifact/4jbbenJ9TwhKc1GUgDBZ1h

**v2.1 changes (19 Dec 2026):** Obsidian mocks and a nav theme toggle, a tighter phone hero, a quieter pass card, real product colours in the demos, a new hero line, curated notes, the ISS orbit data stored in Postgres, and a scoped city check.

**v2.2 changes (19 Dec 2026):** the globe is replaced by an interactive 3D paper model of Barcelona with landmarks, paper planes, rocket launches and the live ISS (section 5). Product colours now come from the live sites. Blog categories follow the top-five rule (section 8).

**v2.3 changes (19 Dec 2026):** the scene sits fully below the CTA row, so the orbit never crosses text. Hotel W is a sail on the waterfront. Landmark labels show on hover or tap only. One auto-launch after load, then every 40 s. Obsidian gets rim light and fine edges. Stale globe references are removed, the theme toggle is in the nav on both breakpoints, and home notes use the featured flag only. Posters come from a committed script, not CI, and the mobile WebGL guardrails are tighter. Phase 2 gets a check that the two green product panels stay distinct.

**Mock references** in `docs/redesign/mockups/`. Hero, v2.3: `ground-station-3d-chalk-desktop.png`, `ground-station-3d-chalk-mobile.png`, `ground-station-3d-obsidian-desktop.png`, `ground-station-3d-obsidian-mobile.png`, `ground-station-3d-chalk-desktop-hover.png` (a landmark label on hover), the matching interactive `.html` files and the scene prototype `ground-station-3d-scene.js`. The rest of the page is as in the v2.1 files.

## 1. Positioning and voice

- **Who:** Bogdan Mihalca, full-stack and frontend product engineer and indie builder, based in Barcelona. Fintech in production work; WealthDash and PlanFlip as his own shipped products.
- **Readers:** senior hiring managers and B2B clients. Both must understand who he is and what he ships within 15 seconds on any screen.
- **Voice:** confident, direct, engineering-first, with dry wit. First person. No hype words, no “passionate”, no “crafting digital experiences”.
- **Hero copy:** “I build products people trust with their money. Production fintech for clients, my own apps on the side. Currently in orbit: WealthDash and PlanFlip.”
- **Theme:** a bright ground station. Space shows up as live data and precise graphics, never as neon, stars or sci-fi type.

## 2. The home city is one config entry

Every mention of the city comes from one file, so a move means one edit and a rebuild.

```ts
// site.config.ts
export const home = {
  city: "Barcelona",
  code: "BCN",            // status bar label: GS-BCN
  country: "ES",
  lat: 41.3874,
  lon: 2.1686,
  timeZone: "Europe/Madrid",
  previousCities: ["Oradea"], // used once, on About
};
```

These all read from it: the status bar, coordinates, local time, sunrise and sunset, ISS pass predictions, the city scene’s landmark pack and camera, page titles and meta descriptions, JSON-LD `address`, the footer and the About facts.

**Acceptance test:** CI greps only `src/app` and `src/components` for the city name and its coordinates, and fails if it finds any. It skips `site.config.ts`, tests, docs, `content/` and blog posts, so a case study or article can mention the city freely. A second test switches the config to Lisbon (38.7223, -9.1393, Europe/Lisbon) with no landmark pack, builds, and checks that the home page renders “GS-LIS”, that the generic city scene (street grid, hills, coast, pad) renders, and that no Barcelona landmark label appears (section 5).

## 3. Design system

### Colour tokens

| Token | Light: chalk | Dark: obsidian | Use |
| --- | --- | --- | --- |
| `page` | `#F9F9F8` | `#0D0F12` | Background |
| `surface` | `#FFFFFF` | `#14171B` | Status bar, cards, demo panels |
| `line` | `#D9DBDD` | `#262A30` | Rules, borders, graticule |
| `ink` | `#111214` | `#EEF0F2` | Text, scene outlines |
| `muted` | `#5C6166` | `#8A9097` | Labels, meta |
| `accent` | `#2346FF` cobalt | `#6F86FF` | Orbit line, live dots, links, the one highlighted value per block |
| `accent-soft` | `rgba(35,70,255,.08)` | `rgba(111,134,255,.12)` | Highlight fills |

The default theme follows the system setting, so many visitors see Obsidian first; both themes are signed off from the v2.1 mocks. A theme toggle button sits in the nav next to ⌘K on desktop and phone, and the palette also has a toggle command. No other colours appear, except inside product demos (section 6).

### Typography

- **Text and headings:** [Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk), weights 400, 500, 600 and 700.
- **Data and labels:** [Martian Mono](https://fonts.google.com/specimen/Martian+Mono), width axis at about 87.5, uppercase, letter-spacing 0.03em, for coordinates, times, channel IDs and numbers only. Never for paragraphs.
- Self-host both as subset WOFF2 with size-adjusted fallbacks.

| Role | Desktop | Phone |
| --- | --- | --- |
| Name (h1) | 128 px, weight 600, tracking -0.045em | 58 px |
| Channel title (h2) | 56 px, weight 600, tracking -0.035em | 38 px |
| Row title (h3) | 34 px | 28 px |
| Lede | 22 px | 18 px |
| Body | 17 px, line height 1.55 | 16 px |
| Mono label | 11 px | 11 px |

### Layout

- 12-column grid, 24 px gutters, max width 1312 px, 48 px side padding (20 px on phones).
- Sections are **channels**: a mono ID on the left (`CH-01 · PRODUCTS`), the title from column 4, and a live or count value on the right.
- Content inside a channel is **rows** separated by 1 px rules: meta in columns 1 to 3, text in columns 4 to 7, demo in columns 8 to 12. There are no card grids.
- Phone: everything stacks in that order (meta, text, demo). Nothing is hidden except the right-hand channel values.

### Components

Status bar, nav with numbered links, `⌘K` button, mobile menu sheet, pass card, numbers strip, channel header, row, demo panel, tag, button (primary, outline, text), notes table row, facts grid, footer status line.

### Motion

- Numbers roll on change (tabular figures, 300 ms).
- Channel headers and rows fade up 8 px once, 200 ms, staggered by 40 ms.
- The orbit line draws in once when the hero loads.
- Native scrolling only. With `prefers-reduced-motion`, all of the above is instant.

## 4. Pages (v1 sitemap)

| URL | Page | Notes |
| --- | --- | --- |
| `/` | Home | Sections below |
| `/work` | Work index | Products, then case studies, as channel rows |
| `/work/[slug]` | Product or case study | Templates below |
| `/blog`, `/blog/[slug]` | Notes | Existing CMS and URLs, restyled |
| `/about` | About | Bio, portrait, timeline, education, languages, CV |
| `/contact` | Contact | Email, form (the only page that loads Turnstile), socials |
| `/legal/*` | Legal | The four existing pages, restyled |
| `/404` | Signal lost | “We lost contact with this page.” Shows the ISS’s current position and links home |

Not in v1: `/photos`, `/now`, `/uses`.

### Home, top to bottom

1. **Status bar.** `GS-BCN` with a live dot, coordinates, local time, sunset, next ISS pass, and “All systems nominal” on the right. On phones: code, coordinates and next pass only.
2. **Nav.** Wordmark “Bogdan Mihalca · Ground Station”, links `01 Work`, `02 Notes`, `03 About`, `04 Contact`, a `⌘K Search` button, and the theme toggle (an icon button that switches Chalk and Obsidian) right next to it. On phones: wordmark, `⌘K`, the theme toggle and `Menu`. The toggle sits next to `⌘K` on both breakpoints, as in section 3 and the mocks.
3. **Hero.** Mono eyebrow with role and city, the name, the lede, three actions (See the work, Download CV, Work with me), and the pass card on the right. The card stays quiet (time at 28 px, weight 500, body colour) so the name reads first. On phones it becomes a two-line strip under the actions: the time on line one, then duration, elevation and direction. Below the CTA row is the 3D city scene (section 5). It starts under the actions, so no part of the scene, the orbit or the labels ever overlaps readable text.
4. **Numbers strip.** Shipping since 2021, products live 2, notes written (live count from the CMS), languages EN · RO · ES. On phones it is a 2×2 grid. On a 390×844 phone the CH-01 heading must start within the first 1.5 screens.
5. **CH-01 Products.** WealthDash and PlanFlip rows with live demos.
6. **CH-02 Case studies.** The Mapbox migration and the fintech platform rows, marked “Client confidential”.
7. **CH-03 Notes.** The four newest published posts with the database’s `featured` flag: date, category, title, read time. The featured flag is the only filter. Bogdan sets it by hand, and no category filter is applied, because categories come from the post automation and change over time. Right value: “100 notes · ⌘K to search”.
8. **CH-04 About.** One large paragraph and a four-cell facts grid.
9. **CH-05 Contact.** The email at display size, with Copy email, Send a message, LinkedIn and GitHub.
10. **Footer.** Copyright and a status line.

### Product page template

Header (channel ID, status, platforms, live and App Store links), the full-size demo, the problem, what he built, an architecture diagram in the site’s line style, decisions and trade-offs, outcome, stack.

### Case study template

The same as the product page, plus a “Client confidential” note. Use the industry and constraints only, never company names, logos or screenshots of client UI. Diagrams are redrawn, not captured.

## 5. The 3D city scene and live ISS data

### City scene

- **What it is:** a folded-paper model of Barcelona on a cut slab, seen from the sea. The Eixample grid of chamfered blocks with the Diagonal cutting through it, Sagrada Família, Torre Glòries, Montjuïc with the castle, Columbus at the port, and the Collserola ridge with Tibidabo and the Collserola tower. Hotel W stands on the breakwater at the harbour mouth, on the waterfront edge, as a tall sail with a straight back edge and a curved front. Everything is matte paper in the theme’s neutrals. Cobalt is used only for trajectories, the ISS solar panels and interactive labels. Obsidian adds a scatter of lit windows, a cool rim light from behind, and fine edge lines on blocks, landmarks and hills, so the grid stays crisp on dim screens.
- **What moves:** three or four paper planes fly slow loops with dashed contrails. A rocket launches from pad LC-01 on the Fòrum waterfront once, about 3 s after the scene appears, then every 40 s (anything from 35 to 45 s is fine), and any time someone taps LC-01. Each launch has a puff of exhaust and a cobalt trail that arcs over the sea. The ISS crosses the sky on its dashed orbit, labelled “ISS · 418 km · live”. Its direction and progress come from the real live position, so it is in the right part of the sky. The orbit arc is drawn inside the canvas, which starts below the CTA row, so it never crosses the hero copy or buttons.
- **Interaction and labels:** only two labels show by default, `ISS · 418 km · live` and `LC-01 · tap to launch`. Landmark labels (Sagrada Família, Torre Glòries, Tibidabo, Montjuïc, Hotel W) appear one at a time on hover with a mouse, or on tap on touch screens, so pills and planes never pile up. Tapping the same spot again hides the label. Drag to look around, with yaw limited to about ±50° and pitch limited so the slab never flips. On phones a vertical swipe still scrolls the page (`touch-action: pan-y`), and only a sideways drag rotates. Labels are HTML on top of the canvas, so they stay crisp. Keyboard users get the same labels as a visually hidden list beside the canvas.
- **Phone:** the same scene with a closer camera, fewer blocks and three planes. Pixel ratio is capped at 1.5 and frame rate at 30 fps. three.js is not imported until the browser is idle (`requestIdleCallback`, with a 1.5 s timeout after first paint) or the first touch or scroll, whichever comes first, so parsing and shader compilation never land in Total Blocking Time. Until then the poster shows. The scene renders only while the hero is on screen (IntersectionObserver) and stops when the tab is hidden.
- **Loading and fallback:** the HTML ships a pre-rendered poster of the exact same framing for each theme and breakpoint: four files (Chalk and Obsidian, desktop and phone) as AVIF with a WebP fallback, about 40 KB on desktop and 20 KB on phones. The poster is the LCP candidate. On desktop, three.js loads with a dynamic import after first paint, once the hero is in view, then crossfades over the poster. With `prefers-reduced-motion` it shows one still frame, launches only on tap, and the planes stay parked. Without WebGL, with Save-Data, or with `navigator.deviceMemory` under 4, the poster stays and nothing else loads. **Posters are not rendered in CI**, because WebGL on GPU-less runners is slow and flaky. A committed script, `npm run render-posters`, renders them locally with Puppeteer and saves them to `public/hero/`. Run it whenever the scene or a landmark pack changes, and commit the posters with that change.
- **Budget:** the prototype bundle (tree-shaken three.js plus the scene) measures about 150 KB gzipped. Keep it under 200 KB, outside first-load JS. Geometry is procedural, so there are no model files. If a landmark is later modelled by hand, it ships as a Draco-compressed glTF under 30 KB.
- **City swap:** the scene is data, not code. `home.scene` in `site.config.ts` names a landmark pack such as `scenes/barcelona.ts`, which exports the coastline, the landmark list (name, kind, position, size), the grid style and the pad position. A city without a pack gets the generic scene: street grid, hills, coast and pad, with no named landmarks. The Lisbon swap test checks that the generic scene renders and that no Barcelona label appears.
- **Prototype:** `ground-station-3d-scene.js` is a working reference for the look, framing and motion. It is not production code. Rebuild it as a client component in plain three.js; React Three Fiber is not needed and adds weight.

### ISS data

- The latest ISS orbit data (TLE, NORAD ID 25544) is stored in Postgres, in an OrbitData table with satellite ID, the two TLE lines and the fetch time. A fallback TLE is bundled in the repo for first boot. The server route serves the stored TLE at once and refreshes it from CelesTrak in the background only when it is older than 6 hours (stale-while-revalidate), with a lock so only one refresh runs at a time. Deploys, restarts and preview builds never call CelesTrak; previews use the bundled TLE. Cloudflare caches the route’s response for an hour.
- The browser computes the live position every second from that orbit data with [satellite.js](https://github.com/shashwatak/satellite-js). There is no polling.
- The next visible pass for the home city (satellite in sunlight, sky dark at the city) is computed on the server every hour with satellite.js and [SunCalc](https://github.com/mourner/suncalc). The output is start time, duration, maximum elevation and direction.
- If the data is missing, the card says “ISS data is resting. Back soon.” and the ISS model holds its last known position.

## 6. Product micro-demos

Each demo is self-contained, uses fixed demo data with a visible “demo data” label, makes no network calls, and works by touch and keyboard.

Each demo panel uses its product’s real brand colours as tokens (`--wd-*` for WealthDash, `--pf-*` for PlanFlip, each with light and dark values), taken from the product’s own codebase or design files. The site’s cobalt never appears inside a product panel. Values taken from the live sites’ theme colours, to be checked against the codebases: WealthDash emerald `#10B981` (dark `#34D399`) and PlanFlip forest green `#1D6B53` (dark `#4FBF97`).

| Demo | Interaction | Done when |
| --- | --- | --- |
| WealthDash | EUR / RON / USD switch re-computes net worth and four pocket balances with rolling digits; bars re-scale | Switching is instant and figures stay tabular; screen readers announce the new total |
| PlanFlip | Pick an estimate card; three teammates’ votes flip in; the outlier is flagged; one AI explanation line appears | Works with arrow keys and Enter; a reset button deals again |
| Mapbox case | Press Optimise: a dashed unordered route redraws as the optimised path; distance before and after shown | SVG only, no map tiles |
| Fintech case | Press Inject script: the request is blocked and a CSP violation line appears in a log | Purely simulated; text explains what CSP did |

## 7. Easter eggs (hidden)

Only the `⌘K` button is visible. Everything else is found.

1. **Terminal 0.** Press `~`, or click the dot in the footer status line, to open the ported 1,961-line `terminal.tsx` (Snake, Pong, Tetris, Matrix and the rest). The `legacy` command glitches the page back to the old neon site for ten seconds.
2. **Command palette.** `⌘K` or `Ctrl K`: search all blog posts, go to any page, copy email, download CV, toggle theme, and “Copy site as Markdown” for AI agents. Hidden commands: `sudo hire` (prints a mock permission request ending in the email), `coffee` (“Brewing… this is a static site.”), and `zero-g`.
3. **Zero-G.** From the palette only. Tags, buttons and labels detach and float with 2D physics; you can throw them. Press Escape or run it again to restore the page. The physics library loads only when triggered.
4. **Console greeting.** In DevTools: a small ASCII ISS, “Hello, Bună, Hola”, a line about the stack, and the email.

All eggs load on demand and never block the page. Each has a keyboard path, and the terminal and palette are proper dialogs with focus trapping.

## 8. Technical requirements

### Repo fixes (from the audit)

- [ ] Rename `midleware.ts` so it actually runs (`proxy.ts` on current Next.js), and confirm dashboard and API routes check auth themselves too.
- [ ] Add revalidation to `app/sitemap.ts` (`revalidate` plus `revalidatePath` on publish) so new posts appear.
- [ ] Remove the global Radix `ScrollArea`, `EnergyMouseField` and `AnimatedStars` from `app/layout.tsx`.
- [ ] Scope `SessionProvider` to `/blog/dashboard` and Cloudflare Turnstile to the contact form.
- [ ] Replace Audiowide and Orbitron in `app/fonts.ts` with the new fonts.
- [ ] Replace Google Tag Manager with cookieless analytics (Plausible or Umami).

### Stack and hosting

Rebuild the front end only, on the latest stable Next.js, React and Tailwind. Keep Prisma and Postgres, the CMS and dashboard, Auth.js, and the automation API. Hosting stays on the Hetzner server with Cloudflare in front, caching static pages and assets. Every existing `/blog/[slug]` URL must keep working.

### Blog cleanup

- Categories are created by the post automation, so do not merge or rename them. The blog shows the five categories with the most published posts as filters and folds the rest under “More”. Every existing category URL keeps working.
- Replace AI cover images with generated typographic covers, also used as Open Graph images.
- Hide likes, comments and view counts until they are meaningful.
- Posts created through the automation API default to `draft`.
- Use the existing `featured` flag for the home page list.

### SEO

- Titles: `Bogdan Mihalca · Full-stack Product Engineer in {city}` on home, `{Page} · Bogdan Mihalca` elsewhere, with the city from the config.
- Written meta description per page; canonical, Open Graph and Twitter tags everywhere; a generated 1200×630 image per page and post.
- JSON-LD: `Person` (with `sameAs`) and `WebSite` on home, `BlogPosting` on posts, `CreativeWork` on work pages, `BreadcrumbList` below the root.
- `robots.txt` allows all crawlers, including AI crawlers, and disallows only `/api/` and `/blog/dashboard/`. `llms.txt` becomes a short bio with links to key pages.
- RSS at `/blog/rss.xml`. One `h1` per page.

### Performance budget (mid-range Android, 4G)

| Metric | Target |
| --- | --- |
| Largest Contentful Paint | under 2.0 s |
| Interaction to Next Paint | under 200 ms |
| Cumulative Layout Shift | under 0.05 |
| First-load JavaScript, gzipped, excluding lazy chunks | under 120 KB |
| 3D city scene (lazy, after first paint) | under 200 KB |
| Lighthouse mobile, all four categories | 95 or higher |

### Accessibility

WCAG 2.2 AA contrast in both themes (check cobalt on chalk and on obsidian). Full keyboard support with visible focus. The 3D canvas is `aria-hidden` with a text summary beside it. All content is in the server-rendered HTML and readable with JavaScript off.

## 9. Build phases

1. **Baseline.** Lighthouse and Search Console baseline, crawl all current URLs. Gate: baseline report.
2. **Design system and home in code.** Tokens, type, components, and the home page with the city scene poster images, on desktop and phone. Gate: Bogdan signs off on screenshots at 1440 px and 390 px, in both Chalk and Obsidian. Include a check that the WealthDash (`#10B981`) and PlanFlip (`#1D6B53`) demo panels stay clearly distinct when stacked in CH-01. Both are green, so each panel needs its own layout and its own secondary tones: WealthDash bright emerald on a cool neutral, PlanFlip deep forest on a warmer neutral. Neither may borrow the other’s accent.
3. **All pages and repo fixes.** Work templates, blog restyle on the same URLs, About, Contact, 404, every repo fix, SEO, city config and its CI test. Gate: Lighthouse 95+ on mobile; every old URL resolves.
4. **Live layer.** ISS data, the interactive 3D city scene, the four demos. Gate: budgets still met.
5. **Easter eggs.** Terminal 0, palette, Zero-G, console greeting. Gate: all work by keyboard and touch, and none loads before it is used.
6. **Launch.** Redirects, sitemap, Search Console, analytics; check real-user vitals after two weeks.

One pull request per phase, with desktop and 390 px screenshots and, from phase 3, a Lighthouse mobile report.

## 10. Inputs from Bogdan (status)

- **WealthDash** (https://wealthdash.app): brand colour taken from the site (`#10B981`). Read the stack, App Store link and publishable facts from the WealthDash codebase or site; ask Bogdan before publishing any number.
- **PlanFlip** (https://planflip.app): brand colour taken from the site (`#1D6B53`). AI feature: EstimatorBot suggests story points, challenges bias and syncs summaries back to Jira. Confirm stack and wording with Bogdan.
- **Case studies** (Mapbox migration, fintech platform): Bogdan supplies them later. Build the template with clearly marked placeholder copy; never invent client names or outcomes.
- **Portrait and CV PDF:** Bogdan supplies them later. Use a neutral placeholder and keep the "Download CV" link pointing at `/cv.pdf`.
- **Blog categories:** generated by the post automation. Show the five with the most published posts; collapse the rest under "More". Do not merge or rename them.

---

# Appendix A: audit of the current site (19 Dec 2026)

Background only. Where it disagrees with the spec above, the spec wins.


The site is well built but it is styled for gamers, not hiring managers. The cyberpunk skin hides a solid engineer with real map, AI and teaching experience. Findings come from the live pages, `robots.txt`, `sitemap.xml` and the seven screenshots, checked on 19 Dec 2026.

## What works and should survive

- The interactive terminal (“NEURAL\_TERMINAL”) is genuinely fun. It should become the main easter egg, not the front door.
- Download CV button, a working contact form, and GitHub, LinkedIn and Instagram links.
- A real blog with a CMS, categories, tags, search and per-post pages.
- Legal pages (terms, privacy, cookies, data deletion) and a deliberate `robots.txt`.
- The two projects are strong material: an in-browser Romanian fake-news detector (transformers.js and ONNX) and MediConnect, a hackathon build.

## Visual and UX problems

| Area | What is there now | Why it hurts | Fix |
| --- | --- | --- | --- |
| Palette | Black background, cyan, magenta, lime and yellow glows | Four neon accents compete; long text on black tires the eye | One ink, one paper, one accent |
| Typography | Wide sci-fi display font in all caps plus monospace body text | Monospace paragraphs read slowly; the display font says “game” | A readable sans for body, a characterful display face for headings |
| Hero | “MBC\_v1.0” badge, terminal window, spinning lime cube | The cube is not tied to anything about Bogdan | One 3D scene that means something (his city, his paper plane) |
| Floating UI | Theme buttons pinned to the right edge and a glowing orb bottom right | Covers content and reads as clutter on every page | Theme toggle in the nav; orb removed |
| Section labels | `WORK_HISTORY`, `[ PERSONAL_MATRIC ]`, `About.ME`, `[ MESSAGE_PROTOCOL ]` | Code-styled labels slow scanning; “MATRIC” is a typo | Plain headings: Work, About, Contact |
| Tech stack | Skill cards with dot ratings | Self-rated dots mean nothing to a reader | A plain list of tools, tied to projects |
| Footer | Four columns repeating nav, legal and stack | Busy; repeats the nav | One line of links plus the coordinates easter egg |

## Content and copy problems

- Hero copy says “Specialized in reality distortion and quantum interfaces” and “Disrupting digital boundaries since 2018”. A recruiter cannot tell what he actually does.
- The bio (“Passionate about technology and its potential to transform lives…”) is the generic paragraph every AI portfolio has.
- The Lateral Group entry is one dense paragraph listing five projects with no outcome, scale or role. Each of those is a case study waiting to be written.
- Only two projects are shown, both side projects. Four years of client work (Mapbox route navigation, geo-drawing tools, a microfrontend platform for a UK lender) is invisible.
- The Matt Mullenweg quote on the contact page adds nothing about Bogdan.

## Blog problems

- The sitemap lists 97 posts with the newest `lastmod` on 25 Oct 2026, while the blog says it shows 100 posts and has posts dated 22 Nov. New posts are missing from the sitemap.
- Every post uses a glossy AI-generated cover image. Next to a portfolio, that reads as a content farm, which is the opposite of the “not AI-generated” goal.
- Topics are broad tech news commentary (AI compute, iPhone hinges, cyberattacks) across 17 categories. It dilutes what Bogdan is an expert in.
- Public counters show 77 to 114 views, 0 likes and 0 comments. Low social proof shown openly works against him.

## SEO and metadata problems

- The meta description is “Cyberpunk-themed portfolio showcasing my work and skills in web development”. It describes the theme, not the person, and is what Google shows under his name.
- The page title is “Bogdan Mihalca | Personal Website”, which wastes the space where a role and location should go.
- Home, About, Projects and Contact appear to be sections of one page. There are no standalone, indexable pages for work or about.
- `robots.txt` blocks GPTBot, Google-Extended and other AI crawlers. That is a valid choice, but it lowers his chance of being cited by AI search. Decided: allow them in the rebuild.
- Not measured: Core Web Vitals. PageSpeed could not be run from here, so the factory measures them first (Phase 0).

## What the source code shows

Read from the repository on 19 Dec 2026 (last commit 25 Oct 2026). Read only; nothing was changed.

| Finding | Where | Impact | Fix in the rebuild |
| --- | --- | --- | --- |
| Sitemap is built once at deploy time. It queries the database but has no `revalidate`, so it froze at the 25 Oct build | `app/sitemap.ts` | Every post since then is missing from Google’s sitemap | `export const revalidate = 3600` plus `revalidatePath('/sitemap.xml')` on publish |
| Home has only a title and the “Cyberpunk-themed” description. No Open Graph, canonical or JSON-LD. Blog posts already have all three | `app/layout.tsx`, `app/blog/[slug]/page.tsx` | Shared links to the homepage show no preview card | Reuse the blog’s metadata pattern for every page |
| The whole site sits inside a Radix `ScrollArea`, with `EnergyMouseField` and `AnimatedStars` running on every page, the blog included | `app/layout.tsx` | Replaces native scrolling, which hurts scroll performance, scroll-driven animation and mobile feel | Native scroll; effects only where a page asks for them |
| `SessionProvider`, Google Tag Manager and the Cloudflare Turnstile script load on every page | `app/layout.tsx` | Extra JavaScript before anything is interactive; Turnstile is only needed on the contact form | Load auth only under `/blog/dashboard`, Turnstile only on the form |
| The middleware file is named `midleware.ts`, so Next.js never runs it | project root | Any auth protection meant to run there is not running. Check the dashboard and API routes guard themselves | Rename to `proxy.ts` (Next.js 16’s name) or remove it |
| `three` is installed but nothing imports it; the cube is CSS | `package.json` | No cost today; fine to reuse for the new hero | Keep, add React Three Fiber |
| The terminal is 1,961 lines with Snake, Pong, Tetris, Matrix rain, moon phase, weather and more | `components/custom/terminal.tsx` | This is the best easter egg material on the site | Port it into the `~` terminal almost as is |
| Display fonts are Audiowide and Orbitron | `app/fonts.ts` | The source of the “game” look | Replace with the type in the design system |
| Blog posts can be created through an authenticated automation API with a default automated author | `app/api/automation/*` | Fine as tooling, but automated posts under his name are what makes the blog read like a feed | Keep the API; put automated posts in draft for a personal edit before publishing |
| `llms.txt` exists but is a list of prohibitions for AI agents | `app/llms.txt/route.ts` | Does not help AI search describe him | Add a short bio and key links above the rules |
| Stack already includes Next.js 16, React 19, Tailwind 4, Framer Motion, Prisma with Postgres (reached over an SSH tunnel to a Hetzner host), Cloudinary images, and Auth.js | `package.json` | The rebuild can reuse almost all of it | Front-end rebuild; keep the data layer |

