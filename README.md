# git-watch

Generate a link for your GitHub profile README and see who views it. One Next.js project: landing page, link generator and tracking API.

```
app/         pages and API routes (App Router)
components/  React components (dashboard, grass hills, card scenes, generator)
lib/         SQLite access and request helpers
```

## Run

```bash
cp .env.example .env.local     # set HASH_SALT
npm install
npm run dev                    # http://localhost:3000
```

Needs Node 22.5+ (uses the built-in `node:sqlite`).

## Routes

| Route | What |
|---|---|
| `POST /api/links` `{username}` | Create a link. Returns the README markdown and a private token (shown once). |
| `GET /v/:username/badge.svg` | The README image. Each load is counted as a view. |
| `GET /v/:username` | Tracked link. Logs a click, redirects to the GitHub profile. |
| `GET /api/links/:username/stats` | Owner stats. Needs `Authorization: Bearer <token>`. |

## Privacy and limits

- Raw IPs are never stored; visitors are a daily-rotating salted hash.
- GitHub serves README images through its camo proxy, so image views carry no visitor details; only clicks on the tracked link carry referrer, country (from CDN headers) and device.
- Usernames are not verified at sign-up (no login yet).
- SQLite needs a persistent disk (VPS, Railway, Fly.io, Render). On Vercel, swap `lib/db.js` for a hosted Postgres.
