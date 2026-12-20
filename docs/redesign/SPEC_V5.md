# bogdanmihalca.com — Master Spec v5.0: Personal Website First, World as Discovery

**For:** Coding agents working on the current Next.js 16 / React 19 / Tailwind 4 codebase.
**Status:** Governing consolidated spec. Supersedes all prior visual/UX specs where they conflict. Keep existing routes, Prisma/Postgres CMS, all 100 `/blog/[slug]` URLs, form backend, SEO/JSON-LD/RSS/llms.txt, `⌘K` search, Postgres ISS TLE caching, `site.config.ts` city-swap config, all 4 Easter eggs, and the working fullscreen 3D engine unless this spec explicitly changes them.

---

## 0. Governing Principle: Personal Website First, World as Discovery
This is **Bogdan Mihalca's personal website** — a senior-leaning full-stack & frontend product engineer and indie builder in Barcelona who builds fintech systems, ships his own apps (**WealthDash**, **PlanFlip**), writes technical notes, and can be hired. The 3D diorama world is a **discoverable secret layer inside it**, never the product being marketed.

### Non-Negotiable Discovery Rules
* **Zero world showcase anywhere:** Delete the entire homepage `"The route so far"` section (4 city cards + 17 `"Photo and story to follow."` cards). No world gallery, no city preview grids, no photo previews outside the world, no nav link to the world, and no marketing copy advertising it.
* **Exactly 4 quiet, earned entry points:**
  1. Hero 3D diorama + crisp `Explore world ↗` button (plus clicking/tapping the diorama itself).
  2. The `Oradea → Barcelona` arc on `/about` (quietly clickable into the world on hover, no loud banner).
  3. A discreet `GS-BCN · enter` link inside the global footer telemetry bar.
  4. `⌘K` Command Palette (`Explore 3D world`).
* **Photos & Easter eggs live inside the world** (with clean `sr-only` / plain-text accessibility equivalents on `/about` or attached to the canvas so nothing essential is trapped in WebGL).
* **Homepage flow returns strictly to:** Hero + 3D Barcelona → Products → Case Studies → Writing → About → Contact. Freed vertical space becomes breathing room, not a replacement feature.
* **Zero drone references:** Do not include drone copy, drone spot art, or drone Easter eggs anywhere. Personal themes are strictly: software/indie products, specialty coffee, hybrid strength & running training, space/ISS, exploring Barcelona, and photography.

---

## 1. Unified Design System (Applied Across Every Page)
Every subpage (`/contact`, `/about`, `/blog`, `/blog/[slug]`, `/work`, `/work/[slug]`, `/404`, `⌘K`) must share the homepage's exact visual grammar. No page may ship as a flat white/cream slab with generic inputs or mismatched icon-pack SVGs.

### 1.1 Tinted Palette & Dark-Mode Tonal Blocking
* **Light Mode:** Tinted architectural chapters (`--sky-pale` Hero → `--paper-sand` Products → `--sea-tint` Case Studies → `--paper-clean` Writing → `--gold-tint` About → `--night` Contact). Never use flat cream `#f7f6f2` wall-to-wall.
* **Dark Mode (Fix Flat Navy):** Preserve chapter identity using subtle **tinted dark variants** (deep sea-night `#071521` → deep slate-teal `#081B26` → subtle pine-slate `#0A1A1E` → deep warm slate `#101724` → deep midnight `#06111B`), with subtle star/contour texture in open dark areas—never one uniform navy everywhere.
* **DELETE Fixed Side-Gradient Vignette Pillars:** Remove the fixed edge-gradient overlay completely so pale grey vertical bars never appear on screenshots, dark mode, or print/PDF exports. Subtle site-wide grain (`≤ 3%`) may remain.

```css
:root {
  /* Light Tinted Surfaces & Ink */
  --ink:           #16233B;  /* deep sea-indigo text */
  --ink-soft:      #43536E;
  --sky-pale:      #E6F0F4;  /* Hero / morning */
  --paper-sand:    #F4EFE4;  /* Products */
  --sea-tint:      #E2ECEE;  /* Case Studies / Notes hero */
  --paper-clean:   #F6F5F0;  /* Writing / reading surface */
  --gold-tint:     #F3E9D4;  /* About */
  --surface:       #FFFFFF;
  --line:          rgba(22, 35, 59, 0.11);

  /* Dark Tinted Surfaces */
  --night:         #071521;  /* Base / Contact */
  --night-teal:    #091C28;  /* Tinted dark section B */
  --night-slate:   #0D1B2A;  /* Tinted dark section C */
  --night-warm:    #121A26;  /* Tinted dark About */
  --night-elev:    #0F2335;  /* Cards / frosted panels */
  --night-text:    #EAE7DE;
  --night-soft:    #8FA3B8;

  /* Place & Telemetry Accents */
  --bcn-sea:       #1F7A8C;
  --bcn-roof:      #C65D3B;
  --bcn-hill:      #5C7A52;
  --oradea:        #D9A441;
  --bangkok:       #E4572E;
  --bali:          #2E7D5B;
  --live:          #2456E6;  /* Dark: #6F93FF — live telemetry & focus rings ONLY */
  --alert:         #D43A2F;  /* Dark: #F05246 — blocked CSP / alerts ONLY */

  /* Real Product Palettes (strictly isolated inside product demos) */
  --wd-accent:     #10B981;  /* Dark: #34D399 */
  --pf-accent:     #1D6B53;  /* Dark: #4FBF97 */
  --pf-dark-bg:    #0D1D1A;  /* Deep pine charcoal — replaces muddy brown-black */
}
1.2 Typography Discipline
Display (Bricolage Grotesque variable): Use its full weight/width range — hero heaviest/widest, section h2 medium-semibold (600), smaller subheadings lighter (500). Stop shouting in ExtraBold everywhere. Verify Romanian (ș, ț, ă, â, î) and Spanish diacritics.

Body & UI (Figtree): Enforce a strict 400 weight floor for all body copy, demo labels, tags, buttons, and footer links (300 Light allowed only at ≥ 20px display ledes).

Telemetry (Martian Mono): Ration strictly to real live data — coordinates, countdowns, local times, dates, distances, channel codes in footer/HUD, and code blocks.

Article Body (Newsreader, upright only): Set /blog/[slug] body copy at ≥ 19px, line-height 1.7, full --ink / --night-text contrast.

Human Asides (No Orange Clichés & No Fake Handwriting Fonts): Delete all terracotta/orange text asides ("Built because spreadsheets lied to me"). Render short human one-liners in clean --ink-soft / --night-soft with a subtle --bcn-sea or --oradea left accent bar or underline. Never use cursive/handwriting fallback fonts or rotated Scotch-tape polaroids (keep the aesthetic sharp, adult, and engineering-led).

1.3 Shared Reusable Components (Build Once, Use Everywhere)
Page Hero Band: Every subpage opens on its tinted band (About = --gold-tint / --night-warm, Notes = --sea-tint / --night-teal, Contact = --night, Article = subtle category tint, Work = --sky-pale / --night) with a Bricolage title, concise standfirst, one custom matte-clay SVG spot art, and a single clean wavy horizon bottom edge.

Single Wavy Horizon Divider (≤ 64px): Exactly one smooth hill-silhouette wave transitioning cleanly into the next section's tint—never multi-layer "cake" stacks. Visible in both Light and Dark modes.

Tactile Modern Buttons & Cards: Crisp tinted surface + subtle 1px border + --spring lift (2px) and refined shadow depth on hover (no generic black pills, no flat white unstyled boxes, no goofy cartoon sticker borders). Tech stacks and tags remain clean dot-separated lists (React · TypeScript · NestJS), never pill clouds.

Unified Matte-Clay Spot-Art Set: Replace all mismatched icon-pack symbols (lock, cloud, wallet, cards, mountain, network, coffee) with one cohesive set of soft, rounded, matte-clay SVG illustrations matching the 3D diorama palette: paper plane, ISS, ground-station dish, coffee cup (with hover steam), running shoe/elevation wave, cable car, shield/lock (Security), satellite/cloud (Cloud), neural orbit (AI), code terminal (Web), transit rail (Transportation). Fewer, slightly larger, consistent stroke/shading.

Continuous Route Thread: One thin dashed line language across the site (orbit arc, timeline spine, Oradea → Barcelona flight path, and article reading progress placed cleanly directly under the sticky header, never floating across the top viewport edge).

Global Barcelona Night Skyline Footer: Promote the homepage's dark #071521 Barcelona skyline silhouette (lit windows + subtle stars) to be the global closing footer across every page, with aligned baseline links (COOKIE SETTINGS strictly on baseline with PRIVACY, COOKIES, TERMS, DATA DELETION, RSS) and the discreet GS-BCN · enter world link.

2. Homepage Polish & Fixes
Delete "The route so far" section completely (§0).

Delete the abstract sunset gradient placeholder card (both homepage About and /about). Until Bogdan's candid portrait photo is supplied, render a clean architectural matte frame or subtle framed Barcelona diorama crop—never generic sunset stock art.

Hero 3D Lighting & Scene Polish:

Default hero lighting to Golden Hour / Daylight (keep LIVE as an opt-in button in the enlarged time toggle) so light-mode visitors at night never see a dark night city floating on pale sky.

Refine Barcelona miniature craft: Reduce building density slightly for cleaner Eixample value separation (so blocks don't read as repetitive dark donuts); dial down Torre Glòries' pink/blue emissive saturation to blend naturally with the scene; add fuller soft tree clusters and subtle trail lines on the green hills; soften aircraft geometry/scale to match the matte-clay style; verify Hotel W's sail sits accurately on the seafront and km units are correct everywhere.

Keep the ISS orbit line clear of hero copy/CTAs and ensure EN · RO · ES has clean mid-dot spacing.

Product & Case-Study Polish:

PlanFlip Dark Mode: Switch card surface to --pf-dark-bg (#0D1D1A)—never muddy brown-black.

Featured Note Card (Writing): Fill the featured note card with its category's matte-clay spot art + 2-line standfirst so it never looks like an empty box.

Keep the colored, stateful clay Mapbox route demo and CSP packet-block demo (both work well) and keep honest COPY PENDING CLEARANCE status until case-study copy is cleared.

3. Fullscreen 3D World Refinements
Keep the working engine, FLIP dolly transition, #world/[city] deep links, and Esc/Back scroll restoration. Fix these specific UX flaws:

Adaptive Frosted In-World HUD (Zero White SaaS Cards): Style top-left city card, top-right controls, and bottom route bar with theme/time-adaptive translucent frosted glass (rgba(7, 21, 33, 0.74) + backdrop-filter: blur(12px) + warm off-white ink during Dusk/Night; soft frosted chalk during Day/Golden).

No Thumbnail Previews on Photo Pins: Replace thumbnail preview pins with clean minimalist camera/pin markers so the photo is an actual reward for tapping. Clicking opens a crisp framed photo card (next/image lazy AVIF/WebP, place + date in mono, Bogdan's 1-line memory).

Discoveries & First-Time Controls Hint: Label the counter clearly (✦ 3 of 10 found) and show a single subtle, fading onboarding hint on first entry ("Drag to look around · Tap landmarks & pins") that disappears automatically after first interaction.

Sun-Path Arc Time Scrubber: Replace the generic range slider in the top-right HUD with a sleek curved sun-path arc scrubber alongside the Live toggle.

Sharp ISS & Quiet Unlaunched Cities: Exclude the upper sky/ISS from tilt-shift depth-of-field blur so the ISS and its label stay razor-sharp (clicking ISS opens the live next-pass card). In the bottom route bar, render only active cities as clickable; render unlaunched cities (Oradea, Bangkok, Bali) as faint, unlabelled dotted route nodes (or hide until their real photos are supplied)—never display "Coming soon" marketing text or fake renders.

4. Subpage Overhauls (Match Homepage Craft)
4.1 /contact — Full Dusk "Ground Station Comms Desk" (Highest Priority)
Rebuild /contact completely so it feels like the natural atmospheric home of the homepage's Open a channel band:

Full-Bleed Deep Sea-Night Canvas (--night): Works seamlessly in both Light and Dark themes (with subtle stars, faint contour lines, and the global Barcelona night skyline anchoring the bottom).

2-Column Asymmetric Layout (stacks cleanly on mobile):

Left — Interactive Transmission Form:

4 clickable Intent Chips (B2B / Contract, Product Engineering Role, WealthDash / PlanFlip, Just saying hi) that smoothly highlight and dynamically tune the message placeholder prompt.

Clean tinted underline/surface fields (Name, Email, Message) with crisp --live focus states, mono labels, and a tactile "Send transmission" button that triggers a smooth paper-plane / signal-pulse confirmation animation ("Transmission received — I'll reply from Barcelona within 24h.").

Keep existing backend/validation/anti-spam and wrap Cloudflare Turnstile cleanly so it never renders broken "Troubleshoot" chrome in print/PDF or before hydration.

Right — Live Barcelona Station Card:

Giant display contact@bogdanmihalca.com (wraps cleanly at 360px/390px) + tactile Copy button ("Copied — talk soon.").

Live Barcelona local time + curved sun/moon indicator + witty time-aware status note (morning coffee / working hours / evening training or offline) + "Usually replies within 24h".

Smooth matte-clay ground-station dish + signal waveform SVG that gently pulses as the user types in the form.

Elsewhere links (LinkedIn, GitHub, Instagram) styled as clean channel frequencies (CH-01 · LinkedIn, etc.) with animated underlines.

4.2 /about — Cohesive Personal Narrative (Gold-Mist / Dark-Warm Band)
Tinted Hero Band + Wavy Horizon: About + intro statement flowing across a single horizon into the bio + clean portrait frame (no sunset stock art).

Compact Facts Grid: Clean architectural metadata block (Based, Before, Speaks: EN · RO · ES, Studied) without giant empty horizontal bands or cartoon speech bubbles.

"Away From the Desk" Interactive Micro-Art Strip (3–4 tiles): Matching the unified matte-clay SVG set (zero drones): Specialty Coffee (animated rising steam on hover), Hybrid Training & Running (animated cadence/elevation wave), Space & Future Tech (tiny orbiting ISS dot), Barcelona (live local time/sun arc).

Animated Oradea → Barcelona Flight Arc: Clean tinted card with a subtle plane/dot gliding along the curved arc on scroll (1,689 km in a straight line)—quietly clickable into /#world/barcelona on hover (§0).

Route-Spine Timeline: Continuous vertical dashed route line with active scroll-filled year nodes (2021, 2020), clean role blocks, and highlighted personal punchlines ("Nothing tests an explanation like a room of ten-year-olds.").

4.3 /blog (Notes) — Curated Technical Publication (Sea-Tint / Dark-Teal Band)
Tinted Hero Band + Wavy Horizon: Notes + "Software, AI and security — 100 transmissions so far." paired with a matte-clay dish/tower spot art.

"Start Here" Curated Strip (Page 1, unfiltered): Top 2–3 hand-curated featured engineering/AI/security posts rendered as crisp editorial cards with category matte-clay art and 2-line standfirsts above the archive list.

Unified Filter Bar & Archive Rows: Sticky filter bar with category color dots, fixed inline + More expansion (never wrapping awkwardly onto a lone second row), and ⌘K-hinted search input. Replace row category dots with unified 16px matte-clay glyphs; on desktop hover, smoothly lift the row and slide in the arrow.

Route-Node Pagination: Style Page 1 of 5 as subtle dotted route nodes with clean Newer / Older buttons.

4.4 /blog/[slug] — Editorial Article Overhaul (Critical Bug Fixes)
FIX Duplicate Title Bug: Strip any leading # Heading (<h1>) from the markdown/HTML body if it matches the post title so the headline never renders twice.

FIX Vanity & Admin Clutter: Remove 80 views publicly, and remove the public Like, empty Comments box, and "Writing as Bogdan Mihalca. Sign out" from public article pages (keep author management strictly under /blog/dashboard). Keep a clean Share / Copy link button.

FIX Broken Top Dashed Line: Move the orbit-thread reading progress bar cleanly directly beneath the sticky navbar (2px height, --live fill + tiny leading dot) so it never looks like a stray dashed artifact at the top edge of the viewport.

Editorial Layout: Tinted category hero band + unified clay category spot art (replacing lock/cloud emoji circles) + wavy horizon → 65ch centered reading column in upright Newsreader (≥ 19px) + quiet sticky desktop TOC (>= 1280px) → styled checklists/callouts & dark #071521 telemetry code blocks with copy buttons → dot-separated tag links → compact Author mini-card → dark dusk "Next transmission" card with category clay art.

4.5 /work, /work/[slug], ⌘K Overlay & /404
Apply the shared tinted hero band + single wavy horizon + clay diagrams across /work and all product/case-study pages.

Style ⌘K Search Overlay as a frosted sea-night command panel with category color dots and full keyboard focus trapping.

Style /404 ("Signal lost") with matte-clay lost paper plane spot art, live ISS position, a clear route home, and a discreet link into the 3D world.

5. Preserved Easter Eggs, Engineering & Performance Guardrails
All 4 Lazy-Loaded Easter Eggs Stay Intact:

~ (or footer status dot) → ported 1,961-line terminal.tsx + legacy 10s neon throwback (safe timer cleanup).

⌘K → search 100 notes, navigate, jump to 3D world, copy email, download CV, toggle theme, "Copy site as Markdown", plus hidden sudo hire, coffee, zero-g.

zero-g (from ⌘K) → lazy 2D physics tossing UI elements (Esc restores cleanly).

DevTools console greeting (ASCII ISS + "Hello, Bună, Hola" + email).

Technical Integrity: Keep site.config.ts single-source config + scoped CI grep + Lisbon swap test, Postgres OrbitData TLE single-flight caching (no CelesTrak calls in deploys/previews), proxy.ts middleware + route auth checks, sitemap.ts revalidation, committed npm run render-posters posters, and React Strict Mode WebGL disposal.

Budgets (Mid-range Android, 4G): First-load JS < 120 KB gz, lazy hero 3D ≤ 220 KB gz, mobile DPR ≤ 1.5, hero FPS ≤ 30fps on mobile, pause WebGL off-screen/hidden tab, LCP < 2.0s (hero text/poster), INP < 200ms, CLS < 0.05, Mobile Lighthouse ≥ 95 across all 4 categories.

Print Stylesheet (@media print): Hide fixed overlays, theme/search chrome, world HUD, and Turnstile widgets; ensure crisp ink-on-white typography with zero grey pillars or empty trailing pages.

6. Phased Implementation Batches (Stop & Verify After Each Batch)
Batch 1 — Subtraction, Bug Fixes & /contact Rebuild
Delete homepage "The route so far" section, delete sunset stock art card, and delete the fixed side-gradient grey pillars.

Rebuild /contact as the full sea-night Comms Desk (§4.1) and promote the Barcelona night skyline footer globally (§1.3).

Fix footer COOKIE SETTINGS alignment, PlanFlip dark #0D1D1A surface, EN · RO · ES spacing, and remove all orange asides and drone copy.

Gate: Desktop (1440px) + Mobile (390px) screenshots in Light & Dark modes.

Batch 2 — Shared Design System, /about & /blog (Notes)
Implement tinted dark-mode section variants (§1.1), single ≤ 64px wavy horizon dividers, Figtree 400 floor + Bricolage weight hierarchy (§1.2), and the unified matte-clay SVG spot-art set (§1.3).

Overhaul /about (§4.2) and /blog index (§4.3) with tinted hero bands, "Start here" curated cards, micro-arts, fixed + More filter bar, and route-node pagination.

Gate: Desktop + Mobile screenshots in Light & Dark modes.

Batch 3 — /blog/[slug] Fixes & Remaining Subpages
Fix duplicate H1, hide public views / empty comments / author sign-out, move reading-progress route thread beneath sticky header, upgrade Newsreader ≥ 19px + sticky TOC + telemetry code blocks + author card + dusk "Next transmission" (§4.4).

Unify /work, /work/[slug], frosted ⌘K overlay, /404, and @media print stylesheet (§4.5, §5).

Gate: Verify /blog/[slug] cleanly in Light, Dark, Mobile, and Print/PDF preview.

Batch 4 — Homepage Hero & Fullscreen World Polish
Switch hero default lighting to Golden Hour/Daylight (LIVE opt-in), refine Eixample density, Torre Glòries saturation, hill trees, and clay planes; regenerate committed posters via npm run render-posters (§2).

Polish fullscreen world: adaptive frosted HUD, clean marker-only photo pins (no thumbnails), labelled ✦ X of 10 found + one-time hint toast, sun-path arc scrubber, sharp ISS, and quiet unlaunched city nodes (§3).

Gate: Full tsc, lint, build, site.config.ts CI check, all 4 Easter eggs, reduced-motion, keyboard/touch QA, and Mobile Lighthouse ≥ 95.

Batch 5 — Future Cities (Gated on Real Photos Only)
Activate Oradea → Bangkok → Bali modular city packs and the 2.2s cloud/flight-arc transition only as Bogdan supplies each city's real photos + 1-line captions.

7. Definition of Done
Zero world showcase anywhere on regular pages; discovery happens purely through the 4 quiet entry points.

/contact, /about, /blog, /blog/[slug], and /work feel unmistakably part of the same art-directed world as the homepage—zero flat cream slabs, zero white-box forms, zero grey side pillars, zero sunset stock art, zero orange asides, zero mismatched emoji/icon-pack symbols, zero drone references.

Dark mode preserves distinct tonal section chapters and never turns PlanFlip muddy brown.

Fullscreen world uses adaptive frosted HUD panels, marker-only photo pins (no spoilers), sharp ISS, sun-path arc scrubber, and clear discovery feedback.

/blog/[slug] renders one H1, clean Newsreader typography, under-header reading progress, and zero public vanity/admin clutter.

All 4 Easter eggs, reduced motion, print CSS, SEO/JSON-LD/RSS, site.config.ts tests, and Mobile Lighthouse ≥ 95 budgets pass.
