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
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Bot check on the forms |

## Scripts

- `npm run check-city`: no city facts are hard-coded outside the config
- `npm run test-city`: builds the site for another city and checks the result. Needs a database.
- `npm run render-posters`: renders the hero posters again

Posts sent to the automation API without a `status` are saved as drafts.
