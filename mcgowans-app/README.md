# McGowans — website + admin panel

The McGowans prototype rebuilt as two apps:

| Folder | What it is | Port |
| --- | --- | --- |
| `backend/` | **Node.js API** (Express + MongoDB via Mongoose). Stores properties, blog posts, enquiries, subscribers and admin users; handles image uploads and sign-in. | 4000 |
| `frontend/` | **Next.js 16** (App Router). The public website plus the admin panel at `/admin`. Proxies `/api/*` and `/uploads/*` to the backend. | 3000 |

## Quick start

Requires **MongoDB** — either local (`brew tap mongodb/brew && brew install mongodb-community && brew services start mongodb-community`) or a MongoDB Atlas connection string.

```bash
npm run install:all          # install both apps
cp backend/.env.example backend/.env   # then edit it: MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run setup                # seed MongoDB with the admin user + prototype listings
npm run dev                  # start API (4000) and website (3000) together
```

Open http://localhost:3000. For the admin panel, go to http://localhost:3000/admin and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`.

## Website pages

- `/` home: hero slider, search bar, featured available homes and latest journal posts
- `/rentals`: filters (area, type, beds, availability, sort) kept in the URL
- `/rentals/[slug]`: gallery with lightbox, key facts, map, and a viewing-request form
- `/blog` and `/blog/[slug]`: the journal, with tag filters
- `/about`, `/contact`: the contact form and newsletter sign-up save to the database

## Admin panel (`/admin`)

- **Dashboard**: counts, plus the latest enquiries
- **Properties**: add, edit and delete listings; upload and reorder photos (the first photo is the cover); publish or unpublish; mark as let; feature on the home page
- **Journal**: write posts in Markdown with a toolbar and preview; add a cover image and tags; save drafts; publish now or schedule for a future date
- **Enquiries**: an inbox of contact and viewing requests, with read, archive and delete
- **Subscribers**: the newsletter list, with CSV export
- **Settings**: change your password and add or remove admin users

## API overview

Public: `GET /api/properties`, `GET /api/properties/:slug`, `GET /api/posts`, `GET /api/posts/:slug`, `POST /api/enquiries`, `POST /api/subscribers`

Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`. The session is a JWT in an httpOnly cookie, valid for 7 days.

Admin (requires sign-in): `/api/admin/{stats,properties,posts,enquiries,subscribers,users,uploads,password}`

## Going to production

- **Database**: set `MONGODB_URI` to your production MongoDB (e.g. Atlas). Collections and indexes are created automatically on start-up; models live in `backend/src/models.js`.
- **Uploads**: these are saved to `backend/uploads/` (or `UPLOAD_DIR`). Use a persistent disk, or swap the multer storage for S3 or R2.
- **Env**: set a long random `JWT_SECRET` and `NODE_ENV=production` (this makes cookies `Secure`). On the frontend, set `BACKEND_URL` to the API's internal URL.
- **Build**: in `frontend`, run `npm run build && npm start`. In `backend`, run `npm start`.
