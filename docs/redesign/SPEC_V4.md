# bogdanmihalca.com — Master Redesign Spec v4.0: "Ground Station · Living Diorama"

**For:** Coding agent / agent factory working on the existing Next.js 16 / React 19 / Tailwind 4 codebase.
**Goal:** Evolve the existing Ground Station build into a smooth, warm, art-directed miniature world with a fullscreen multi-city explorer, immersive scroll choreography, and subtle blending micro-arts—while maintaining senior fintech/B2B engineering credibility, fast mobile load times, and full SEO/accessibility parity.

---

## 0. Ground Rules & Preserved Architecture
1. **Layer on top; do not rebuild the backend.** Keep existing routes, Prisma/Postgres CMS, all 100 `/blog/[slug]` URLs, Auth.js dashboard, automation API (`draft` by default), `site.config.ts` single-source config, Postgres `OrbitData` ISS TLE caching (with bundled fallback and 6h SWR lock), SEO/JSON-LD/RSS/llms.txt, and all 4 Easter eggs (§7).
2. **De-Claude strictly.** Remove the AI-portfolio uniform completely: no warm cream + pure black + terracotta serif-italic asides, no uppercase mono eyebrow above every heading, no pill-shaped tech tags, no black pill buttons, no neutral `#0d0f12` black void, no fake handwriting fonts, and no tilted taped-polaroid scrapbook tropes.
3. **No drone references.** Do not add drone spot art, drone easter eggs, or drone copy anywhere. Personal details are grounded in: software/indie products, specialty coffee, running/hybrid training, space/ISS, photography, and the cities lived in or travelled to.
4. **Content first, motion enhances.** All essential text, case studies, city stories, and photo captions must render in server HTML and remain readable with JS disabled. Respect `prefers-reduced-motion` everywhere.
5. **Ship in 4 gated phases (§9).** Do not batch everything into one giant PR. Verify desktop (`1440px`), mobile (`390px`), Light & Dark modes, and Lighthouse mobile after each phase.

---

## 1. Visual Identity: Art-Directed Color, Typography & Surface

### 1.1 Tinted Ink & Night Palette (Zero Neutral Black/Grey Voids)
Ink is deep sea-indigo; dark mode is deep sea-night—never generic `#000` or `#0d0f12`. Light mode uses subtle, architectural tonal shifts (never loud rainbow blocks) so the 3D diorama and real product UIs provide the richest color.

```css
:root {
  /* Tinted Ink & Subtle Tonal Surfaces (Light Mode) */
  --ink:           #16233B;  /* deep sea-indigo body/heading ink */
  --ink-soft:      #475873;  /* secondary text */
  --sky-pale:      #EBF2F6;  /* Hero: crisp pale Mediterranean sky */
  --paper-warm:    #F6F3EC;  /* Products: clean warm alabaster */
  --sea-mist:      #EFF4F5;  /* Case Studies: cool pale sea tint */
  --paper-clean:   #F7F6F2;  /* Writing: crisp reading paper */
  --gold-mist:     #F5EFE4;  /* About: soft golden-hour tint */
  --surface:       #FFFFFF;  /* clean elevated cards / demo shells */
  --line:          rgba(22, 35, 59, 0.10);

  /* Sea-Night (Dark Mode & Closing Contact Section) */
  --night:         #071521;  /* deep sea-night base */
  --night-elev:    #0D2031;  /* elevated dark cards */
  --night-ink:     #EAE7DE;  /* warm off-white text on dark */
  --night-soft:    #8FA3B8;

  /* Place Palettes (used in 3D scenes, route nodes & subtle accents) */
  --bcn-sea:       #1F7A8C;
  --bcn-roof:      #C65D3B;
  --bcn-hill:      #5C7A52;
  --oradea:        #D9A441;  /* Art Nouveau gold */
  --bangkok:       #E4572E;  /* temple / skytrain accent */
  --bali:          #2E7D5B;  /* terraced emerald */

  /* Live Telemetry ONLY (never decorative) */
  --live:          #2456E6;  /* Dark: #6F93FF — ISS, live dots, focus rings */
  --alert:         #D43A2F;  /* Dark: #F05246 — blocked CSP / alerts */

  /* Real Product Palettes (strictly isolated inside demo stages) */
  --wd-accent:     #10B981;  /* Dark: #34D399 */
  --pf-accent:     #1D6B53;  /* Dark: #4FBF97 */
  --pf-cream:      #FAF5EA;
}
Dark Mode ("Ground Station at Night"): Deep sea-night (--night) with subtle atmospheric sky gradients, faint starfield/contour texture in empty margins (never a flat black void), warm window-light accents, and soft tinted radial glows behind product demos.

Contrast: Body text ≥ 4.5:1 across every tinted surface in both themes; large headings ≥ 3:1.

Theme Toggle: Clearly visible in the top nav next to ⌘K on both desktop and mobile, plus inside ⌘K.

1.2 Typography (Break the AI Recipe)
Self-host all fonts as subset WOFF2 with size-adjusted fallbacks:

Role    Font    Rules
Display & Headings    Bricolage Grotesque (variable, optical + width axes)    Warm, sculptural, human curves matching the smooth diorama. Verify full Romanian (ș, ț, ă, â, î) and Spanish glyph coverage. Subtle weight/width response on hero/section scale.
Body & UI    Figtree (weights 400, 500, 600)    Clean, modern, effortlessly scannable (17px desktop / 16px mobile, max-width: 62ch).
Telemetry Mono    Martian Mono (rationed by ~70%)    Used strictly for real data: coordinates, live ISS countdowns, local times, distances, dates, and code blocks. Never for prose or decorative eyebrow spam.
Long-Form Reading    Newsreader (upright only, --ink)    Used strictly for /blog/[slug] article body copy so 10-minute reads feel like a calm publication. Zero terracotta/orange serif italics anywhere.
Anti-Template UI Rules:

Sentence case headings with varied scale and alignment per section. Drop repetitive CH-01 · PRODUCTS eyebrow labels above every heading (channel IDs live quietly on the orbit/route thread nodes and footer telemetry only).

Tech stacks as clean typographic lists: React · React Native · Swift · NestJS · GraphQL · Postgres — no rows of rounded pill tags.

Modern tactile buttons: Solid --ink primary button and crisp tinted outline secondary button with subtle spring press/lift (2px) and micro-shadow shift—no generic black pills and no goofy tilted cartoon stickers.

Links: Subtle animated underline drawing left-to-right (--live for work/telemetry, --bcn-sea or --oradea for personal/story links).

Subtle tactile grain: Site-wide ≤ 2.5% noise/paper texture overlay to remove sterile vector flatness.

2. Smooth Matte-Clay 3D Diorama Engine
Rebuild the hero 3D scene using plain tree-shaken three.js (no React Three Fiber overhead) with a smooth, matte-clay architectural miniature art direction—soft curves, bevelled edges, warm directional light, and ambient motion.

2.1 Smooth Form Language (Zero Jagged Low-Poly Rocks)
Terrain: Smooth subdivided meshes with soft elevation interpolation and flatShading: false (computeVertexNormals()). Collserola and Montjuïc are rolling, sculpted green hills dotted with soft rounded tree clusters—never crumpled faceted boulders or hard stacked pancakes.

Seamless Coastline & Water: Curve the coastline organically so it blends smoothly into the hero --sky-pale / --night background (no hard grey rectangular brick slab). Custom lightweight water shader with gentle wave shimmer, soft shoreline foam band, and tiny boat wakes; rivers (Oradea, Bangkok) rendered as smooth ribbons with subtle flow lines.

Architecture: Bevelled rounded-edge buildings (ExtrudeGeometry with bevels or custom rounded box geometry) with subtle per-building tone variation and soft inset/emissive warm windows at dusk/night. Eixample blocks feature soft chamfered corners, muted terracotta roofs, and green inner courtyards.

Vegetation: Smooth lollipop trees (soft sphere/cluster canopies + curved trunks), rounded pines on hills, and bending palm fronds (Bali/Bangkok) with gentle vertex-shader wind sway.

Lighting & Materials: Matte clay feel (MeshStandardMaterial with roughness: 0.92, metalness: 0.04). HemisphereLight (sky/ground tint) + warm directional sun casting soft PCFSoftShadowMap shadows + gentle horizon fog.

Fullscreen High-Tier Polish Only: Subtle tilt-shift depth-of-field and soft night window bloom enabled only in fullscreen mode on capable desktop GPUs; disabled in embedded hero and on mobile/low-power devices.

Sky & Live Local Time: Smooth sky dome gradient + drifting soft clouds. Default lighting reflects real local time of the active city (Dawn / Day / Golden Hour / Night), paired with a compact Live · Day · Golden · Night control (or draggable sun scrubber in fullscreen).

2.2 Instanced Ambient Life Kit (Shared Across Cities)
All ambient movement uses InstancedMesh along smooth CatmullRomCurve3 splines (cheap draw calls, paused off-screen/hidden tab):

Bobbing miniature people along promenades + an animated runner along Barcelona's seafront (clickable Easter egg).

Smooth vehicles: cars with headlights turning on at dusk, trams, boats with wakes, scooters (Bali), tuk-tuks (Bangkok), elevated BTS Skytrain (Bangkok), Montjuïc/Tibidabo cable car, drifting clouds/birds.

ISS Overhead: Smooth 3D ISS crossing its dashed trajectory arc based on live satellite.js data from Postgres OrbitData, casting a faint translucent receiver beam down to the city on hover/tap. Keep orbit arc strictly clear of hero text/CTAs.

LC-01 Launch Pad: Fires a smooth miniature rocket once shortly after load (then every ~40s, plus on tap) with an expanding water ripple ring and tiny LAUNCHES: n mono counter. Looping paper planes perform a 360° barrel roll when tapped.

2.3 Embedded Hero Behavior
Barcelona diorama bleeds smoothly into the hero's --sky-pale / --night backdrop.

Idle subtle camera drift + tiny pointer parallax (±2°, desktop) + constrained horizontal drag (±35°, touch-action: pan-y on mobile so vertical scroll never traps users).

Landmarks lift smoothly with a clean tooltip on hover/tap so visitors immediately realize the diorama is alive.

Clear invitation pill pinned neatly on the scene corner: Explore world ↗ (prefetches the fullscreen engine chunk on hover/focus).

3. Fullscreen Multi-City World Explorer ("The Journey")
3.1 Seamless Entry, Exit & HUD
Clicking Explore world ↗ expands the hero diorama smoothly into a 100vw × 100dvh fullscreen canvas via a continuous FLIP/camera-dolly transition (no abrupt modal pop). Pressing Esc, clicking Close, or hitting browser Back returns smoothly to the exact scroll position.

Deep-linkable: #world/barcelona, #world/oradea, #world/bangkok, #world/bali (synced via History API so Back exits the world, not the site).

Minimal In-World HUD:

Top-left: City name (Bricolage), live local time + coordinates (Martian Mono), and one concise personal memory line.

Top-right: Draggable Sun / Time-of-Day Scrubber, Photo Pins toggle, Discoveries counter (✦ 3/10), and Close (Esc) button.

Bottom: Interactive Journey Route — a clean dotted arc with city nodes in life order (Oradea → Barcelona → Bangkok → Bali), current city highlighted, visited cities subtly stamped.

Mobile Fullscreen: One-finger orbit, pinch-to-zoom, tap targets ≥ 44px, reduced instanced-agent density, photo cards open as a crisp bottom sheet.

3.2 Signature City-to-City Flight Transition
Switching cities in the HUD triggers a ~2.2s choreographed transition (skippable on click; instant under prefers-reduced-motion):

Camera pulls up and out until the current city becomes a small floating island.

Soft stylized clouds sweep across the lens while a clean dashed flight arc + tiny plane animates across the sky and the HUD coordinates/local time roll over to the destination.

Camera descends smoothly into the newly loaded city pack.

3.3 Modular Data-Driven City Packs (scenes/cities/*.ts)
Adding a new city must require only a new config/data module and optional lightweight procedural/Draco landmark geometry—never engine rewrites. Each pack declares: id, name, coords, timeZone, relationship, storyLine, palette, terrain, water, landmarks, lifeSystems, photoPins, and easterEggs.

City Pack    Relationship    Smooth Terrain & Water    Recognizable Landmarks    Ambient Life    Interactive Photo Pins & Easter Eggs
Barcelona (Ships first)    Home now    Smooth Collserola & Montjuïc hills, curved beach, shimmering Mediterranean    Sagrada Família (warm sandstone spires), Torre Glòries (glowing night rings), Hotel W sail on the waterfront, Tibidabo + tower, Eixample chamfered blocks    Cars on Diagonal, beachfront runner, Montjuïc cable car, boats, looping paper planes, live ISS    Bogdan's BCN photos on floating clean photo pins; click runner for 10K pace quip; click specialty café pin for rising coffee steam; click LC-01 to launch; hover ISS for ground-station beam
Oradea (2nd)    Origin (grew up, studied, taught)    Smooth winding Crișul Repede river + arched bridges, gentle hills    Black Eagle Palace dome, pastel Art Nouveau facades, City Hall clock tower, star-shaped Oradea Fortress    Smooth tram crossing bridge, cyclists, river ripples, optional winter snow toggle    Bogdan's Oradea photos; classroom/Logiscool pin with playful Scratch-block Easter egg
Bangkok (3rd)    Travel chapter    Chao Phraya river bend + canals, lush riverside    Golden temple spires/chedi, sleek glass skyline, curved elevated BTS viaduct    BTS Skytrain looping elevated track, tuk-tuks, longtail boats with wakes, warm night-market glow    Bogdan's Bangkok photos; click Skytrain to chime/boost speed; click tuk-tuk to honk & dash; toggle brief tropical rain shower
Bali (4th)    Travel chapter    Sculpted emerald curved rice terraces, volcanic Mount Agung silhouette, surf coast    Split temple gate (Candi Bentar), terraced curves, coastal pavilion    Scooters winding along hills, animated ocean surf + tiny surfers, swaying palms    Bogdan's Bali photos; click coffee/nasi goreng spot pin; mischievous monkey pin that playfully bounces the HUD discovery icon
3.4 Real Photography Cards (The Emotional Core)
Floating, clean minimalist photo markers sit over real locations in each diorama (and are also reachable via keyboard/HUD list for accessibility).

Clicking a marker smoothly focuses the camera and slides in a crisp framed photo card displaying Bogdan's actual photo (next/image, AVIF/WebP, lazy-loaded), location + date in mono, and a short human memory caption (clean typography—no cheesy Scotch tape).

Shipping rule: Cities without real photos display gracefully as "Coming soon" nodes on the Journey Route rather than launching with fake stock photos. Only Barcelona uses clean placeholders until Bogdan drops his photo folder in.

4. Scroll Choreography, Continuity & Blending Micro-Arts
Replace flat 1px dividers with wavy hill-silhouette horizon dividers (2–3 subtle reusable SVG contour curves bridging tonal background shifts) and a quiet, continuous Route / Orbit Thread running down the left margin (same visual line language as the ISS arc, flight paths, and /about timeline). Hairlines stay strictly inside dense lists (Writing rows and /about timeline).

4.1 Smooth Scroll & Physics Language
Install lightweight lenis dynamically on desktop fine pointers only ((pointer: fine), disabled under prefers-reduced-motion, cleanly torn down on unmount, never interfering with modal/fullscreen scroll or native mobile touch).

Motion physics: --spring: cubic-bezier(0.34, 1.35, 0.64, 1) and --ease-out: cubic-bezier(0.22, 1, 0.36, 1). Stick strictly to GPU-composited transform, opacity, clip-path, and SVG stroke-dashoffset.

4.2 Section-by-Section Flow & Micro-Arts
Hero → Stats Handoff: Scrolling out of the hero smoothly pulls the 3D camera upward/back while handing off the ISS arc into the vertical Route Thread. Stats strip (2021, 2, 100, EN · RO · ES, 2×2 grid on mobile) sits cleanly along the first hill horizon edge and rolls up once on view.

Products ("Things I built and run"):

Sticky left intro on desktop (position: sticky; top: 96px — audit all ancestors to ensure overflow-x: clip, never overflow: hidden).

Scroll-driven living demos (auto-play on scroll-in, canceling instantly on first user click/touch):

WealthDash (wider panel, soft emerald radial backdrop glow): net-worth counts up, pocket bars fill staggered, currency pill cycles EUR → RON → EUR live.

PlanFlip (offset panel, soft forest-green + cream stage): Fibonacci cards deal in with 3D spring flip, team votes reveal, outlier flags, and the AI explanation resolves last.

Include a subtle diorama-style micro-art icon next to each product header (rounded soft clay SVG coins/pockets for WealthDash, stacked cards for PlanFlip).

Case Studies ("Production work, names withheld"):

Mirror the second case study (demo left / copy right on desktop) to break layout repetition.

Upgrade wireframes to soft diorama-matched mini UIs:

Mapbox migration: Soft clay-toned mini-map canvas (not a sterile grey grid); unordered route draws along scroll, then optimizes smoothly as the km counter ticks down (manual Optimise button stays active).

Fintech platform: Softly shaded architectural shell; simulated script packet travels toward the boundary and gets intercepted with a --alert flash and BLOCKED · CSP VIOLATION log (manual Inject script button stays active).

Display honest mono COPY PENDING CLEARANCE status until finalized anonymized case-study copy is supplied.

Interactive Journey Strip (Advertising the World):

A compact, visually rich horizontal chapter band showing the dotted route Oradea → Barcelona → Bangkok → Bali with small clean photo previews and city mini-stamps. Clicking any city launches the Fullscreen World directly at #world/[city]. Also ensures all city stories & captions exist in real indexable HTML for SEO.

Writing (Notes):

Pull out 1 featured note at the top as a clean editorial card with a subtle category spot-art glyph, followed by 4 compact rows with category color dots, smooth spring row lift + sliding arrow on hover, and fast 30ms scroll stagger.

Bug fixes on /blog: Fix ARTIFICIAL INTELLIGEN... column truncation (widen category column or map clean short display badges while preserving slugs) and fix the wrapping orphaned More filter pill so all top-5 filters + + More + Search align cleanly on one row on desktop (horizontal scroll strip on mobile).

Article pages (/blog/[slug]): Calm 65ch column set in upright Newsreader, top mini orbit-thread reading progress bar, custom category glyph, dark sea-night telemetry code blocks, and a "Next transmission" footer card.

About (Homepage + /about):

Scroll-scrubbed lead statement (opacity resolves word-by-word with vertical scroll).

Real environmental portrait directly on the homepage (remove PORTRAIT TO FOLLOW as soon as supplied; until then use a clean warm-tinted editorial placeholder—never a dead grey box).

Tasteful interactive small arts blending with the personal paragraph: a minimalist rounded espresso cup with gentle animated steam curves on hover, a subtle running elevation/cadence wave, and an interactive Oradea → Barcelona flight-path arc (linking to the fullscreen world).

On /about: compact metadata grid (Based, Before, Speaks, Studied — no giant empty full-width rows), updated interests copy (coffee, running, Barcelona, space/tech — no drones), and vertical Route Thread timeline spine.

Contact ("Open a channel"):

Full-bleed Deep Sea-Night (#071521) closing section revealed smoothly by a curved horizon transition, featuring a subtle minimalist silhouette of the Barcelona diorama skyline at night with tiny warm lit windows and stars along the bottom edge.

Route Thread terminates here in a soft pulsing ground-station dish/node (3s slow pulse).

Display email wraps cleanly at 360px/390px (contact@ / bogdanmihalca.com); Copy button responds warmly ("Copied — talk soon.").

Fixes: Style /contact inputs cleanly to match the tinted system, fix the Turnstile widget print/PDF fallback styling, and align COOKIE SETTINGS cleanly onto the exact same footer baseline as PRIVACY, COOKIES, TERMS, DATA DELETION, and RSS.

5. Preserved Easter Eggs (All 4 Mandatory, Strictly Lazy-Loaded)
Zero upfront JS cost—each dynamically imports on first trigger and supports keyboard + touch:

Terminal 0 (~ or footer status dot): Ported 1,961-line terminal.tsx + legacy command glitching back to the old neon site for 10s (cleans up safely even if closed/navigated mid-timer).

Command Palette (⌘K / Ctrl K): Search 100 notes, navigate pages, jump straight to #world/barcelona (or other unlocked cities), copy email, download CV, toggle theme, "Copy site as Markdown", plus hidden sudo hire, coffee, and zero-g.

Zero-G (zero-g in ⌘K): Lazy 2D physics detaching UI tags/buttons/cards so visitors can toss them (Esc cleanly restores exact DOM state).

DevTools Console Greeting: Clean ASCII ISS + "Hello, Bună, Hola" + stack note + email.

6. Performance, SEO & Engineering Guardrails
Two-Tier 3D Lazy Split:

Tier 1 (Hero): Static pre-rendered AVIF/WebP poster (npm run render-posters, committed to repo—never headless WebGL in CI) renders immediately as LCP. Hero vanilla three.js Barcelona chunk (≤ 220 KB gzipped) hydrates lazily after first paint (requestIdleCallback / ~1.5s or first interaction on mobile).

Tier 2 (Fullscreen World & Extra Cities): Fullscreen HUD, photo lightbox, and oradea/bangkok/bali scene packs live in separate dynamic chunks (≤ 450 KB per city pack, photos responsive AVIF/WebP lazy-loaded) and never download until user hovers/clicks Explore world or clicks a Journey Strip city.

Budgets (Mid-range Android, 4G):

First-load JS (excluding lazy 3D/eggs): < 120 KB gzipped

LCP < 2.0s, INP < 200ms, CLS < 0.05

Mobile Lighthouse: ≥ 95 across Performance, Accessibility, Best Practices, SEO

Mobile DPR capped at 1.5, hero FPS capped at 30fps on mobile, rendering paused when hero is off-screen (IntersectionObserver) or tab hidden (visibilitychange), full WebGLRenderer/geometry/material disposal on unmount (React Strict Mode safe).

Graceful Degradation: No WebGL, Save-Data, deviceMemory < 4, or prefers-reduced-motion stays on static posters and renders all page content, city stories, and photo galleries cleanly in HTML.

site.config.ts & CI: Keep scoped CI grep (src/app, src/components) and Lisbon swap test intact, alongside Postgres OrbitData TLE single-flight locking, proxy.ts auth verification, and sitemap.ts revalidation.

7. Phased Execution Plan
Phase A — De-Claude the Surface & Fix UI Bugs
Apply tinted sea-indigo / sea-night color tokens (§1.1) and subtle tonal section backgrounds.

Swap typography to Bricolage Grotesque + Figtree + rationed Martian Mono + upright Newsreader (articles only); delete all terracotta serif italics, pill tech tags, and repetitive eyebrow headers (§1.2).

Replace full-width hairlines with wavy hill-silhouette dividers + quiet Route/Orbit Thread + subtle grain + initial spot-art SVG kit (§4).

Fix /blog category truncation (ARTIFICIAL INTELLIGEN...), orphaned More pill, footer COOKIE SETTINGS baseline alignment, /contact Turnstile print/fallback styling, and remove any drone copy.

Gate: Desktop (1440px) + Mobile (390px) screenshots in Light & Dark modes.

Phase B — Smooth Matte-Clay Barcelona Hero
Rebuild hero Barcelona diorama in vanilla three.js: smooth subdivided hills, rounded beveled Eixample blocks with terracotta roofs & green courtyards, accurate waterfront Hotel W sail, Sagrada Família, Torre Glòries, animated sea shader, matte-clay lighting, live local time-of-day, and instanced ambient life (cars, runner, cable car, boats, ISS beam, LC-01 rocket, barrel-roll paper planes) (§2).

Seamless edge-bleed into hero sky, hoverable landmarks, Explore world ↗ pill, hero→thread scroll camera handoff, and updated committed posters (npm run render-posters).

Gate: Mobile Lighthouse ≥ 95, hero 3D chunk ≤ 220 KB gz, zero text overlaps, smooth pan-y mobile scroll.

Phase C — Fullscreen Barcelona World + Living Scroll Choreography
Build fullscreen FLIP expand/collapse, #world/[city] deep links, HUD (time scrubber, photo pins toggle, discoveries counter, Journey Route), clickable photo pins with crisp photo cards, and 3 Barcelona Easter eggs (§3.1, §3.4).

Add the Journey Strip linking into the world (§4.2 #4).

Upgrade scroll choreography: desktop-only lenis, sticky CH-01 header, scroll-advancing WealthDash & PlanFlip demos (canceling immediately on click), mirrored & clay-styled Mapbox/Fintech Case Studies, featured Writing card + hover thumbs, About scroll-scrubbed statement + portrait + micro-arts, and Dusk Barcelona night-skyline Contact (§4).

Gate: Full interactive QA (keyboard, touch, reduced motion, all 4 Easter eggs, bundle budgets).

Phase D — Multi-City Packs (Oradea → Bangkok → Bali) & Final Hardening
Build the 2.2s cloud/flight-arc city transition (§3.2).

Ship modular city packs in order—Oradea (river, tram, Art Nouveau, fortress), Bangkok (elevated BTS Skytrain, Chao Phraya longtail boats, golden temples, tuk-tuks), Bali (smooth emerald rice terraces, volcano, scooters, surf)—activating each as Bogdan's real photos are supplied (§3.3).

Final cross-device audit: 360px/390px/1440px, WCAG 2.2 AA contrast across all tonal zones, React Strict Mode WebGL cleanup check, no-JS HTML check, site.config.ts CI check, and Mobile Lighthouse ≥ 95.

8. Assets Needed From Bogdan (Non-Blocking)
[ ] Natural-light environmental portrait photo + updated CV PDF.

[ ] 4–8 personal photos per city (Barcelona first; then Oradea, Bangkok, Bali) with a 1-line memory caption each.

[ ] Optional personal specifics for Easter eggs (favorite Barcelona café spot, 10K pace/route quip, Oradea/Bali/Bangkok memories).

[ ] Cleared anonymized copy for the Mapbox and Fintech case studies (use honest COPY PENDING CLEARANCE until ready).

9. Definition of Done
Zero AI-portfolio clichés remain: tinted sea-indigo ink & sea-night dark mode, Bricolage Grotesque + Figtree, dot-separated tech lists, no cream+black+orange-serif recipe, no neutral black voids, no scrapbook tape/fake handwriting.

Hero Barcelona diorama is visibly smooth, matte-clay, sunlit, alive with instanced movement, and recognizable within 3 seconds.

Explore world ↗ expands seamlessly to fullscreen with working photo pins, time-of-day scrubber, discoveries, and smooth flight-arc transitions between modular city packs (Esc/Back restores exact scroll position).

Scrolling feels continuous and cohesive—wavy horizon shifts, unified route thread, scroll-driven product/case-study stages, blending micro-arts, and night-skyline Contact.

All 4 Easter eggs, site.config.ts swap tests, Postgres ISS TLE caching, SEO/JSON-LD/RSS, reduced motion, keyboard navigation, and Mobile Lighthouse ≥ 95 budgets pass.
