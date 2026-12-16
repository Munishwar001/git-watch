// ENTRY POINT: start the server. Everything else is in app.js and the folders next to it.
import { createApp } from './app.js';
import { config } from './config/env.js';
import { checkConnection } from './db/pool.js';
import { migrate } from './db/migrate.js';

createApp().listen(config.port, () => console.log(`[git-watch] backend running at http://localhost:${config.port}`));

// Check Postgres, then create any missing tables. The server keeps running even if the DB is down.
checkConnection().then(async (ok) => {
  if (!ok) return;
  try { await migrate(); } catch (err) { console.error('[git-watch] could not create tables:', err.message); }
});
