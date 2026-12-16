// CONFIG: every setting the server reads from the environment, in one place.
export const config = {
  port: Number(process.env.PORT) || 4000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000', // allowed to call /api (CORS)
  hashSalt: process.env.HASH_SALT || 'change-me',                         // secret mixed into every hash
  isProd: process.env.NODE_ENV === 'production',
  backendUrl: (process.env.BACKEND_URL || `http://localhost:${Number(process.env.PORT) || 4000}`).replace(/\/$/, ''), // this server's public address (OAuth callback)
  githubClientId: process.env.GITHUB_CLIENT_ID || '',
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-session-secret',                // signs the login cookie
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/gitwatch',
  databaseSsl: process.env.DATABASE_SSL === '1',                          // set to 1 for hosted databases
  trustProxy: process.env.TRUST_PROXY === '1',                            // behind a proxy/CDN?
};

if (config.hashSalt === 'change-me') console.warn('[git-watch] HASH_SALT is the default. Set a random value in .env');
if (config.isProd && config.sessionSecret === 'dev-only-session-secret') throw new Error('SESSION_SECRET is required in production');
