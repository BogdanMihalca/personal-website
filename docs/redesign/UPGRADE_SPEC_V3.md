<!-- The reviewer's spec as Bogdan sent it on 20 Dec 2026, unedited. Where it differs from REDESIGN_PLAN.md, the plan wins: it records what was decided and why. -->

# bogdanmihalca.com — Master Upgrade Spec v3.0 ("Ground Station: One Pass")

**For:** Coding agent / agent factory working on the existing v2.3 Ground Station codebase.
**Goal:** Evolve the clean, readable Ground Station build into a continuous, warm, kinetic, unmistakably human experience—without rebuilding from scratch, losing professional credibility, or regressing into either cyberpunk neon or warm-beige scrapbook clichés.

## 0. Non-Negotiable Ground Rules
1. **Layer on top; do not start over.** Preserve all existing routes, `/blog/[slug]` URLs, Prisma/Postgres CMS, `site.config.ts` city-swap architecture, Postgres `OrbitData` TLE caching, SEO/JSON-LD, `⌘K` search, and all four Easter eggs.
2. **Content first, motion enhances.** Every element must be server-rendered and readable with JS disabled or before hydration. Respect `prefers-reduced-motion` everywhere (content renders immediately in its final state).
3. **Ship in 3 gated phases (§10).** Open one PR per phase with desktop (`1440px`) and mobile (`390px`) screenshots in both Light and Dark modes, plus mobile Lighthouse reports.
4. **Never block on missing assets (§11).** Use clean, honest placeholders where noted so implementation proceeds smoothly.

---

## 1. North Star: One Continuous Pass
Scrolling the homepage is **one ISS pass over the home city**—beginning in crisp pre-dawn light, shifting naturally through daylight as you tune across channels, and landing in calm dusk when you open a channel to get in touch.

Three persistent systems replace the repetitive full-width horizontal rules:

### 1.1 The Continuous Orbit Thread
* A single dashed trajectory line hands off from the hero's 3D ISS arc and runs vertically down the homepage along the left label rail (on mobile: a subtle slim edge rail behind channel labels).
* Drawn progressively with scroll (`SVG stroke-dashoffset` linked to scroll progress). A small glowing `--nasa-blue` ISS dot travels along the thread, acting as the sole scroll-progress indicator.
* At each section (`CH-01` through `CH-05`), the thread passes through a channel node. The active section's node fills `--nasa-blue`; passed nodes remain filled at `0.35` opacity.
* Terminates in `CH-05 Contact` as a ground-station receiver node with a slow `3s` pulsing ring (paused under reduced motion).
* Strictly `aria-hidden="true"`, `pointer-events: none`, and constrained to the margin rail so it never overlaps body text.

### 1.2 Scroll-Interpolated Light Journey (No Hard Seams)
Replace uniform flat backgrounds and full-width `1px` section borders with a single smooth background gradient interpolated by scroll progress (via `rAF`-throttled CSS custom property or fixed cross-fading layer—zero hard seams):

| Scroll Zone | Light Mode (Architectural Chalk → Dusk) | Dark Mode (Obsidian) |
| :--- | :--- | :--- |
| **Hero** | Pre-dawn cool chalk `#F2F4F8` → `#F8F8F6` | Deep orbital `#0B0E14` |
| **CH-01 Products** | Clean morning chalk `#F8F7F3` (+ `≤7%` radial product-color bleed behind each demo) | `#0D1015` (+ subtle `≤8%` radial demo glow) |
| **CH-02 Case Studies** | Neutral midday paper `#F9F9F8` | `#0F1217` |
| **CH-03 Writing** | Soft afternoon stone `#F4F3EE` | `#0D0F13` |
| **CH-04 About** | Warm golden-hour tint `#F6F1E9` | `#121216` (faint warm undertone) |
| **CH-05 Contact** | **Deep Dusk** `#101623` (light ink `#EDEBE4`) | Elevated signal slate `#141923` with brighter cobalt/signal accents |

* Keep the light-mode tones crisp, clean, and architectural—avoid heavy yellow/beige parchment.
* Remove ~70% of horizontal hairlines. Retain thin `1px` rules **only** inside dense scannable lists (`CH-03 Writing`, `/blog` index, and `/about` timeline).

---

## 2. Color & Typography System

### 2.1 Semantic Color Tokens
Every color has a strict job—nothing is colored "just for pop":

```css
:root {
  /* Architectural neutral canvas */
  --ink:           #111214;
  --ink-soft:      #525760;
  --surface:       #FFFFFF;
  --line:          #DDDFE2;

  /* Barcelona / 3D & warm human accents */
  --limestone:     #ECE8DF;
  --sandstone:     #DFCBB2;
  --terracotta:    #C4622D;  /* 3D roofs, human pull-asides, personal link hover */
  --mediterranean: #2E6E8E;  /* 3D sea */
  --pine:          #526E5B;  /* 3D Collserola & Montjuïc hills */

  /* NASA / Live Telemetry ONLY */
  --nasa-blue:     #2346FF;  /* Dark: #6F86FF — ISS, orbit thread, LIVE states, focus rings */
  --nasa-red:      #D43A2F;  /* Dark: #F05246 — sparingly: LIVE alert, blocked CSP packet */

  /* Real Product Palettes (isolated inside demo panels) */
  --wd-accent:     #10B981;  /* Dark: #34D399 */
  --pf-accent:     #1D6B53;  /* Dark: #4FBF97 */
  --pf-cream:      #FAF5EA;

  /* Closing Dusk Section */
  --dusk:          #101623;
  --dusk-ink:      #EDEBE4;
}
```

Telemetry Discipline: --nasa-blue and --nasa-red appear only on live/telemetry data, the orbit thread, active focus rings, and blocked security states. If everything is blue, nothing feels live.

Contrast: Body text ≥ 4.5:1 across every scroll-light stop; large display text ≥ 3:1. Terracotta is used for accents, hover underlines, and short annotations—never long body paragraphs.

Theme Toggle: Visible in the navbar next to ⌘K on desktop and mobile, plus inside ⌘K.

2.2 Three Typographic Voices (Restrained & Intentional)
Primary UI & Display (Familjen Grotesk): Headings, body copy (max-width: 62ch), buttons, UI.

Telemetry Mono (Martian Mono, uppercase, tight width): Strictly for live data, coordinates, channel IDs, timestamps, stats, and code blocks. Never for prose or long descriptions.

Human Accent Voice (Editorial Serif Italic — e.g. Newsreader italic, self-hosted subset): Used sparingly (6–8 moments max on the homepage) for short personal pull-asides, landmark tooltip quips, and photo captions. No fake handwriting fonts, no tilted Scotch-tape polaroids.

3. 3D City Diorama Upgrade (Sunlit Architectural Maquette)
Upgrade the monochrome grey procedural blocks in ground-station-3d-scene into a colorful, sunlit architectural miniature of the configured city (site.config.ts → home.scene), keeping plain tree-shaken three.js under the 200 KB gzipped lazy budget.

3.1 Look, Palette & Framing
Seamless integration: Soften/fade the hard rectangular base slab edges into the hero background so the city sits organically inside the page rather than floating on a grey brick. Add a subtle ≤2.5% paper-grain overlay on the hero to remove sterile vector flatness.

Authentic Barcelona Geometry (scenes/barcelona.ts):

Eixample Grid: Chamfered octagonal blocks in warm limestone (#ECE8DF) with muted terracotta inner rooftops (#C4622D), slightly darker interior courtyards, and natural height variation (never a uniform waffle grid).

Hills (Collserola & Montjuïc): Stepped/terraced topographic contour layers in muted Mediterranean pine (#526E5B) instead of lumpy grey boulders.

Mediterranean Sea: Translucent cobalt-to-turquoise gradient with a gentle animated coastal shimmer.

4–5 Crisp, Recognizable Landmarks (silhouette-first):

Sagrada Família: Warm sandstone central spire + flanking bell towers.

Torre Glòries: Tapered bullet silhouette with frosted blue/crimson tint (soft illuminated rings at night).

Hotel W: Crisp silver-white sail silhouette positioned accurately on the seafront/port edge (never inland).

Tibidabo + Collserola Tower: Seated cleanly on the back ridge (subtle blinking red aviation beacon at night).

Montjuïc: Terraced hill + fortress silhouette on the left.

No text overlap: Constrain the canvas and ISS orbital trajectory cleanly below the hero copy and CTA buttons at all viewports (1440px, 1280px, 768px, 390px).

3.2 Live Time-of-Day Lighting & Preview Control
Default scene lighting computes automatically from real local time in home.timeZone (Dawn / Day / Golden Hour / Night — night lights up Eixample windows, darkens the sea, and illuminates Torre Glòries & Sagrada Família uplighting).

Add a tiny, non-intrusive lighting preview pill in the canvas corner (Live · Day · Golden · Night) so any visitor can watch sunlight sweep across the city on demand.

Directional DirectionalLight with soft PCFSoftShadowMap shadows + subtle HemisphereLight bounce.

3.3 Interactivity & Payoff
Default Labels: Only ISS · {alt} KM · LIVE and LC-01 · TAP TO LAUNCH show by default—zero overlapping label clutter.

Clickable Landmarks: Hovering/tapping lifts the landmark slightly, outlines/highlights it in --nasa-blue, gently nudges the camera focus, and displays a crisp HTML tooltip with a short personal quip (stored in scenes/barcelona.ts so city swaps stay clean; accessible as a visually hidden list for keyboard/screen-reader/SEO parity):

Sagrada Família: "Still in beta since 1882."

Montjuïc: "10K hill repeats — legs still negotiating."

Hotel W / Barceloneta: "Sunrise runs & specialty coffee."

Torre Glòries: "Better night mode than most apps."

Tibidabo: "Highest viewport in town."

ISS + Ground Station Link: Hovering/tapping the ISS casts a faint translucent telemetry cone/beam down to the city and highlights the hero pass card (which includes a live T-hh:mm:ss countdown in mono). If pass data fails, hide the card gracefully—never display stale data marked LIVE.

LC-01 Rocket Pad & Paper Planes:

LC-01 fires once shortly after load, then every ~40s (and immediately on tap), launching a miniature rocket with an expanding water ripple ring and incrementing a tiny LAUNCHES: n mono counter.

2–3 looping paper planes fly slow arcs; clicking/tapping one triggers a smooth 360° barrel roll.

Camera & Scroll Handoff: Constrained drag-to-rotate (±40° yaw, spring-damped inertia, touch-action: pan-y on mobile so vertical scroll always wins). As the user scrolls past the hero, the camera pulls back slightly while the 3D ISS arc hands off visually into the vertical Orbit Thread (§1.1).

4. Breaking Layout Monotony & Section-by-Section Choreography
Vary heading scales, vertical breathing room (clamp(96px, 14vh, 160px)), and alignment so no two consecutive chapters look identical:

Hero
Keep telemetry bar, name (h1), concise positioning copy, CTAs, and quiet ISS pass card with live T-hh:mm:ss countdown.

Add one restrained editorial-italic line below the intro (— currently: shipping WealthDash, looking up when it passes.).

Numbers strip below hero: 4 tabular stats (2×2 grid on mobile) that count up once on view.

CH-01 · Products ("Things I built and run")
Sticky left channel header (position: sticky; top: 96px; on desktop) while the two product rows scroll past.

Break the grid: Make WealthDash's demo panel slightly wider/dominant; offset PlanFlip's panel subtly so the two products feel distinct in shape and color (--wd-accent emerald vs. --pf-accent forest green + --pf-cream).

Wake-on-scroll choreography (plays once at ~35% visibility; cancels immediately on first user click/touch so animation never fights interaction):

WealthDash: Net-worth rolls up, pocket bars stagger-fill, and the currency toggle performs one smooth showcase switch (EUR → RON → EUR) recomputing totals live.

PlanFlip: Estimation cards (1, 2, 3, 5, 8, 13) fan/deal in with spring stagger, teammates' votes flip open, outlier flags, and the AI explanation line resolves last.

Add one short editorial-italic aside per product (e.g., WealthDash: "Built because spreadsheets lied to me.").

CH-02 · Case Studies ("Production work, names withheld")
Break the repetition: Mirror the second case study (demo on left, copy on right on desktop) so the page doesn't repeat text-left / demo-right four times in a row.

Honest pending state: Until cleared client copy is supplied, display clean mono COPY PENDING CLEARANCE status lines rather than fake "Placeholder. The problem..." filler paragraphs.

Wake-on-scroll choreography (once on view; manual buttons stay fully functional):

Mapbox migration: Unordered dashed route draws itself (stroke-dashoffset), then triggers an optimization beat redrawing the shorter path as the km counter ticks down.

Fintech platform: Simulated script packet travels toward the Shell boundary and is intercepted with a --nasa-red flash and BLOCKED · CSP VIOLATION log line.

CH-03 · Writing
Quieter heading scale than Products. Retain thin horizontal rules between rows.

Pull out 1 featured note at the top of the homepage Writing block with a short editorial-italic standfirst (default: "A practical social contract for an AI-intensive world"), followed by 3–4 compact table rows with category color dots, smooth row hover shift + sliding arrow, and fast 30ms scroll stagger.

Query pulls strictly from hand-curated featured posts (matching existing DB categories; never thin news/gadget commentary).

CH-04 · About (Homepage Block)
Scroll-scrubbed statement: Scrub word/phrase opacity from 0.25 → 1.0 continuously with vertical scroll progress.

Human presence on the homepage: Pair the statement with a clean, framed real candid portrait (natural Barcelona light—no corporate headshot, no tilted tape gimmick) and the unboxed 4-item facts row (Based / Experience / Speaks / Studied).

CH-05 · Contact ("Open a channel")
Full-bleed Dusk section (#101623 background, #EDEBE4 ink) where the Orbit Thread terminates in a pulsing ground-station node.

Large display email (wraps cleanly at 360px/390px as contact@ / bogdanmihalca.com).

Clicking Copy email updates the button/inline confirmation in human voice: "Copied — talk soon."

Footer telemetry bar (GS-BCN · 41.39°N 2.17°E · SIGNAL OK) sits cleanly at the bottom of the Dusk canvas.

5. Subpage Refinements (/about, /blog, /work/[slug])
/about:

Consolidate Languages, Places, and Education into a tight metadata grid beside/under the portrait & bio—eliminate giant empty full-width horizontal bands.

Update personal interests copy to reflect authentic current life: specialty coffee, hybrid strength/running training, exploring Barcelona, and space/future tech (remove outdated "travel, photography and drones").

Apply a subtle vertical orbit-thread spine with year nodes to the Timeline, setting each role's punchline (e.g., "Nothing tests an explanation like a room of ten-year-olds.") in the editorial-italic accent voice.

Add a clean abstract Oradea → Barcelona dotted trajectory arc (driven by home.previousCities → home.city in site.config.ts, with straight-line distance in mono).

/blog (Notes) & /blog/[slug]:

Fix the broken wrapping More filter pill: Keep the top 5 automation categories + inline + More toggle + search bar cleanly aligned on desktop (horizontal scroll strip on mobile).

Article pages: Generous 65ch measure, editorial-italic standfirst, category dot + mono metadata, top mini orbit-thread reading progress bar, dark telemetry-styled code blocks, and a "Next transmission" link at the end.

6. Motion Physics & Reduced-Motion Rules
One cohesive tactile motion language (springy and physical—never generic corporate fade-ups):

CSS
:root {
  --spring:   cubic-bezier(0.34, 1.35, 0.64, 1);
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 180ms;
  --dur-med:  450ms;
  --dur-slow: 800ms;
}
Scroll-linked (continuous): Orbit thread draw, background light interpolation, hero camera pull-back, About word-opacity scrub.

Scroll-triggered (once, IntersectionObserver): Masked h2 kinetic line reveals (translateY(100%) → 0), demo wake-on-scroll sequences, Writing row stagger (30ms).

Hover physics: Cards/buttons lift 2px with --spring; personal links draw a --terracotta underline, telemetry/work links draw a --nasa-blue underline. No magnetic buttons, no cursor trails.

Smooth wheel inertia: Optional lightweight lenis dynamically loaded on desktop fine pointers only (pointer: fine) and disabled when prefers-reduced-motion: reduce. Never alter native mobile touch scroll.

Reduced Motion: Pre-drawn orbit thread, static light stop, static 3D poster/single frame, instant final states for all demos and headings.

7. Preserved Easter Eggs & UI Bug Fixes (Mandatory)
Keep all 4 Easter eggs dynamically imported (zero upfront bundle cost):

Terminal 0 (~ or footer status dot): Ported 1,961-line terminal.tsx + legacy command glitching to the old neon site for 10s.

Command Palette (⌘K): Search 100 notes, navigate, copy email, download CV, toggle theme, "Copy site as Markdown", plus hidden sudo hire, coffee, zero-g.

Zero-G (zero-g in ⌘K): Lazy-loaded 2D physics detaching pills/tags/cards so visitors can toss them (Esc restores).

DevTools Console Greeting: ASCII ISS + "Hello, Bună, Hola" + stack note + email.

Specific UI Bugs to Fix:

Align COOKIE SETTINGS cleanly onto the exact same baseline as PRIVACY, COOKIES, TERMS, DATA DELETION, and RSS in the footer.

Fix the orphaned second-row More pill on /blog.

8. Preserved Engineering, SEO & Performance Guardrails
site.config.ts: Single source of truth for city, code, lat, lon, timeZone, previousCities, and scene (scenes/barcelona.ts with generic fallback for unknown cities). Scoped CI grep checks src/app and src/components only; Lisbon swap test checks "GS-LIS", generic scene, and zero Barcelona labels.

ISS Data: TLE stored in Postgres OrbitData table with bundled repo fallback and 6-hour SWR lock (never calling CelesTrak from deploys/previews). Browser computes live position with satellite.js; next visible pass computed hourly on server with SunCalc.

Poster Script: Local npm run render-posters commits pre-rendered desktop/mobile Chalk + Obsidian AVIF/WebP posters (no flaky headless WebGL in CI).

Mobile WebGL Hydration: Cap mobile devicePixelRatio at 1.5, cap at 30fps, pause when hero is off-screen or tab is hidden, hydrate Three.js via requestIdleCallback / ~1.5s post-first-paint (or first interaction), and stay on static poster if Save-Data, no WebGL, or deviceMemory < 4.

Budgets (Mid-range Android, 4G):

First-load JS (excluding lazy 3D/eggs): < 120 KB gzipped

Lazy 3D city chunk: < 200 KB gzipped

LCP < 2.0s (hero text/poster), INP < 200ms, CLS < 0.05

Lighthouse Mobile: ≥ 95 across Performance, Accessibility, Best Practices, SEO

Anti-Patterns Forbidden: Gradient blobs, glassmorphism, cursor trails, fake handwriting fonts, tilted tape/pin polaroids, AI stock art, generic fade-ups, emoji UI chrome, or blocking content on JS.

9. Phased Delivery Plan
Phase 1 — Continuity, Light & Rhythm (Biggest Visual Shift)
Implement semantic color tokens (§2.1), scroll-interpolated light journey (§1.2), and Dusk CH-05 Contact section.

Remove ~70% of hairlines and wire the continuous scroll-drawn Orbit Thread + traveling ISS dot + channel nodes (§1.1).

Add the editorial-italic third voice (§2.2) and fix layout monotony (sticky CH-01 header, varied heading scales, mirrored CH-02 row, featured note in CH-03).

Fix footer COOKIE SETTINGS alignment, /blog More filter pill, and /about compact layout + updated personal copy.

Gate: Desktop (1440px) + Mobile (390px) screenshots in Chalk & Obsidian.

Phase 2 — Sunlit 3D Barcelona & Living Demos
Upgrade ground-station-3d-scene: Eixample terracotta/limestone blocks, terraced pine hills, animated Mediterranean sea, accurate waterfront Hotel W sail + Sagrada Família + Torre Glòries + Tibidabo, seamless fading coastline, paper grain, and real-time Barcelona lighting + preview pill (§3).

Wire clickable landmarks + witty tooltips, ISS hover beam + live T-hh:mm:ss countdown, LC-01 rocket + ripple + counter, barrel-roll paper planes, and hero → Orbit Thread scroll handoff.

Regenerate and commit posters via npm run render-posters.

Implement wake-on-scroll choreography for WealthDash, PlanFlip, Mapbox, and Fintech demos (canceling immediately on user input), masked h2 reveals, and desktop-only lenis (§4, §6).

Gate: Lighthouse Mobile ≥ 95, bundle budgets intact, zero text/label collisions.

Phase 3 — Human Layer, Subpages & Hardening
Integrate real candid portrait on homepage CH-04 and /about + scroll-scrubbed About statement + Oradea → Barcelona dotted trajectory arc + /about timeline orbit spine.

Apply /blog/[slug] reading polish (mini orbit-thread progress, telemetry code blocks, standfirst).

Full verification pass: all 4 Easter eggs (keyboard + touch), prefers-reduced-motion, no-JS readability, WCAG 2.2 AA contrast across every scroll-light stop, 360px & 390px mobile checks, and site.config.ts Lisbon CI swap test.

Gate: All §12 acceptance checks pass.

10. Assets Needed From Bogdan (Non-Blocking)
[ ] Environmental portrait photo (natural light) + updated CV PDF.

[ ] Confirm or tweak the 5 Barcelona landmark tooltip quips, product pull-asides, and hero "currently" line.

[ ] Cleared anonymized copy for the Mapbox and Fintech case studies (use honest COPY PENDING CLEARANCE until supplied).

[ ] Optional: confirm featured homepage note (default: "A practical social contract for an AI-intensive world").

11. Definition of Done
Scrolling top → bottom reads as one seamless pass: light shifts smoothly without seams, the orbit thread travels from the hero ISS arc down to the Dusk contact node, and ≤ 30% of original hairlines remain.

A stranger recognizes Barcelona within 3 seconds in the 3D hero, can tap any landmark for a witty note, and sees visibly different lighting at 9am vs. 9pm local time.

All 4 demos wake up with content-specific choreography on scroll-in and immediately yield to manual clicks/taps.

A real human voice and portrait anchor the page without resorting to fake handwriting, scrapbook tape, or neon clichés.

All 4 Easter eggs, site.config.ts city-swap CI checks, Postgres ISS caching, SEO/JSON-LD/RSS, and Mobile Lighthouse ≥ 95 budgets pass.
