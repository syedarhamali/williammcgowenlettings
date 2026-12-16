# McGowans — website + admin panel

Website for William McGowan Lettings Limited, with an admin panel where staff edit every page, publish properties and write blog posts.

Live: https://williammcgowanlettings.vercel.app (admin at `/admin`)

## Folder structure

```
.
├── frontend/            Next.js 16 (App Router): the public website and the admin panel
│   ├── src/app/(site)/      website pages: home, about, rentals, blog, contact, tenant fees, privacy, terms
│   ├── src/app/admin/       admin panel
│   ├── src/components/      shared UI (admin/ holds the admin editors and live preview)
│   ├── src/lib/             content schema and defaults (content.ts), API client, hours, reCAPTCHA
│   └── public/              images (img/) and certificate PDFs (docs/)
├── backend/             Node.js API: Express + MongoDB (Mongoose)
│   ├── src/                 app.js (Express app), server.js (local entry), models.js, routes/
│   ├── scripts/seed.js      creates the admin user and sample listings
│   └── seed-images/         photos used by the seed script
├── vercel.json          deploys both apps as one Vercel project (Vercel Services)
└── package.json         scripts that run both apps together
```

| App | Port (local) | What it does |
| --- | --- | --- |
| `backend/` | 4000 | Properties, blog posts, page content, enquiries, subscribers and admin users; image/PDF uploads and sign-in |
| `frontend/` | 3000 | The website and `/admin`. Locally it proxies `/api/*` and `/uploads/*` to the backend |

## Quick start

Requires **MongoDB**, either local (`brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`) or a MongoDB Atlas connection string.

```bash
npm run install:all                     # install both apps
cp backend/.env.example backend/.env    # then edit: MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run setup                           # seed MongoDB with the admin user and sample listings
npm run dev                             # start API (4000) and website (3000) together
```

Open http://localhost:3000. For the admin panel go to http://localhost:3000/admin and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`.

## Admin panel (`/admin`)

- **Website content**: edit the text, photos and documents on every page, with a live side-by-side preview. Changes stay private until **Save & publish**.
- **Properties**: add, edit and delete listings; upload and reorder photos; publish, unpublish, mark as let, feature on the home page.
- **Blog**: Markdown posts with cover image and tags; drafts and scheduled publishing.
- **Enquiries** and **Subscribers** (CSV export).
- **Settings**: change password, add or remove admin users.

## Deployment (Vercel)

Pushing to `main` on GitHub deploys automatically. The Vercel project's root directory is the repository root, and `vercel.json` routes `/api/*` to the backend and everything else to the frontend.

Environment variables (set in Vercel, never committed): `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `BLOB_READ_WRITE_TOKEN` (Vercel Blob, for uploads), `RECAPTCHA_SECRET_KEY` and `NEXT_PUBLIC_RECAPTCHA_SITE_KEY`.
