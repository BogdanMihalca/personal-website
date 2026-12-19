# bogdanmihalca.com

Personal site, notes and the small CMS behind them. Next.js (App Router), Tailwind, Prisma with Postgres, Auth.js.

## Run it

You need Node 22 and a running Postgres.

```bash
npm install
npx prisma generate
npm run dev
```

The home page and the notes read from the database, so they show the "Interference" page while Postgres is down.

## Where things are

| Path | What |
| --- | --- |
| `src/site.config.ts` | City, coordinates, contact details. Change the city here and nowhere else. |
| `src/content/` | Text for the products, case studies and fixed pages |
| `src/app/(site)/` | Every public page, and the design tokens in `site.css` |
| `src/app/(dashboard)/` | The CMS, for signed-in authors and admins |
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
| `NEXT_PUBLIC_UMAMI_SRC`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Analytics. Off unless both are set. |

## Scripts

- `npm run check-city`: no city facts are hard-coded outside the config
- `npm run test-city`: builds the site for another city and checks the result. Needs a database.
- `npm run render-posters`: renders the hero posters again

Posts sent to the automation API without a `status` are saved as drafts.
