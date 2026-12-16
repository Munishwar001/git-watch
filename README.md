# git-watch

Generate a link for your GitHub profile README and see who views it.

```
frontend/   Next.js: landing page + the "Get your README link" form
backend/    Express: CORS, health check, validation + errors, privacy helpers, GitHub login, Postgres pool
```

The backend is a deliberately small base. The tracking features (create link, badge, click, stats)
are meant to be added on top of it.

## Backend structure

```
backend/src/
├── index.js                 starts the server
├── app.js                   wires middleware + routes together
├── config/env.js            every setting, read from the environment
├── routes/health.routes.js  GET /api/health
├── middleware/cors.js       lets the frontend call /api from the browser
├── middleware/errors.js     404 + one place that turns errors into JSON responses
└── utils/
    ├── HttpError.js         an error with an HTTP status (throw new HttpError(400, '...'))
    ├── validators.js        isValidUsername()
    ├── hash.js              sha256(), safeEqual()
    └── privacy.js           visitorId() (hashed, changes daily), referrerHost()
```

What is in place:

| | |
|---|---|
| **CORS** | `middleware/cors.js` allows `FRONTEND_ORIGIN` to call `/api`. |
| **Health check** | `GET /api/health` returns `{ "ok": true }`. |
| **Validation + errors** | `validators.js` checks usernames. Throw `HttpError` anywhere and `errors.js` returns `{ "error": "..." }` with the right status. Unknown URLs give 404, bad JSON gives 400. |
| **Privacy** | `privacy.js` never keeps a real IP: only a salted hash that changes every day, and only the website name of a referrer. |

## GitHub login

1. github.com/settings/developers -> **New OAuth App**
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `http://localhost:4000/api/auth/github/callback`
2. Put the Client ID and a new Client Secret in `backend/.env` (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`).
3. Restart the backend and click **Login with GitHub** on the page.

| Route | What |
|---|---|
| `GET /api/auth/github` | Sends you to GitHub's login page |
| `GET /api/auth/github/callback` | GitHub sends you back here; sets the login cookie |
| `GET /api/auth/me` | `{ user }` if logged in, `{ user: null }` if not |
| `POST /api/auth/logout` | Clears the login cookie |

The login cookie is signed with `SESSION_SECRET` and holds only your GitHub id, username and avatar.
The GitHub access token is used once and never stored. Use `requireLogin` (middleware/session.js) on routes that need a user.

## Run (two terminals)

```bash
# 1) backend  ->  http://localhost:4000
cd backend
cp .env.example .env        # set HASH_SALT
npm install
npm run dev

# 2) frontend ->  http://localhost:3000
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Note: `POST /api/links` (logged in) returns your README snippet. The badge URL it points to (`GET /b/<slug>.svg`) is not built yet.
