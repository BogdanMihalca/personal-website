# bogdanmihalca.com

Personal site, notes and the small CMS behind them. Next.js (App Router), Tailwind, Prisma with Postgres, Auth.js.

## Run it

You need Node 22 and a database. `npm run dev:tunnel` opens the SSH tunnel to the
server's Postgres on port 5432 and starts the site. **That is the live database**, so
never run Prisma migrations through it. `npm run dev` alone needs a database that is
already reachable.

```bash
npm install
npx prisma generate
npm run dev:tunnel
```

The home page and the notes read from the database, so they show the "Interference" page while the database is unreachable.

## Where things are

| Path | What |
| --- | --- |
| `src/site.config.ts` | City, coordinates, contact details, the Tag Manager ID and the number of views a note needs before they are shown. Change the city here and nowhere else. |
| `src/content/` | Text for the products, case studies and fixed pages |
| `src/styles/design.css` | Design tokens and shared styles, used by the site and the dashboard |
| `src/app/(site)/` | Every public page |
| `src/components/site/home/scene/` | The 3D city (three.js). Loads after first paint on top of a poster. |
| `src/components/site/secrets/` | Command palette (Cmd or Ctrl + K), Zero-G, console greeting. Each loads on first use. |
| `src/components/terminal/` | Terminal 0 from the old site. Opens with `~` or the dot in the footer. |
| `src/scenes/` | Cities for the 3D scene: coast, blocks, landmarks |
| `src/lib/iss.ts`, `src/lib/orbit.ts` | ISS orbit data, live position and next visible pass |
| `src/components/site/demos/` | The four product demos |
| `src/components/site/consent/` | The cookie card. Nothing from Google loads before a visitor allows it. |
| `src/components/site/discussion/` | Likes, shares and comments under a note |
| `src/app/(dashboard)/`, `src/components/dashboard/` | The CMS, for signed-in authors and admins |
| `src/app/api/automation/` | API used to create and share posts |
| `REDESIGN_PLAN.md` | The spec for the redesign |

## Environment variables

| Name | Needed for |
| --- | --- |
| `DATABASE_URL` | Everything |
| `AUTH_SECRET`, plus the Google and GitHub keys Auth.js expects | Signing in |
| `NEXT_PUBLIC_BASE_URL` | Absolute links |
| `AUTOMATION_API_KEY`, `AUTOMATED_AUTHOR_ID` | The automation API |
| `SHARE_HOOK_URL` | Sharing posts |
| `CONTACT_HOOK_URL`, `CONTACT_AUTHENTICATION` | The contact and data deletion forms |
| `ORBIT_REFRESH` | Set to `1` in production only. Fetches a new ISS orbit from CelesTrak, at most every 6 hours. Without it the site uses the bundled orbit, which is good for two weeks. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Bot check on the forms |

## Scripts

- `npm run check-city`: no city facts are hard-coded outside the config
- `npm run test-city`: builds the site for another city and checks the result. Needs a database.
- `npm run render-posters`: renders the hero posters from the 3D scene. Run it after changing the scene or a city, and commit the result. Needs Chrome.

`npm run test-city` also checks the 3D scene when Chrome is installed.

`satellite.js` stays on version 6: version 7 makes `next build` hang.

Posts sent to the automation API without a `status` are saved as drafts.
