# git-watch

Generate a link for your GitHub profile README and see who views it.

```
frontend/   Next.js: landing page + the "Get your README link" form
backend/    Express: small base (CORS, health check, validation + errors, privacy helpers)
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

Note: the frontend's generator form still calls `POST /api/links`, which the backend does not have yet.
