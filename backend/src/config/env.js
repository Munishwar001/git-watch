// CONFIG: every setting the server reads from the environment, in one place.
export const config = {
  port: Number(process.env.PORT) || 4000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000', // allowed to call /api (CORS)
  hashSalt: process.env.HASH_SALT || 'change-me',                         // secret mixed into every hash
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/gitwatch',
  databaseSsl: process.env.DATABASE_SSL === '1',                          // set to 1 for hosted databases
  trustProxy: process.env.TRUST_PROXY === '1',                            // behind a proxy/CDN?
};

if (config.hashSalt === 'change-me') console.warn('[git-watch] HASH_SALT is the default. Set a random value in .env');
