// DATABASE (Postgres): one shared connection pool for the whole server.
// A pool keeps a few connections open and reuses them, so every query doesn't reconnect.
import pg from 'pg';
import { config } from '../config/env.js';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  ssl: config.databaseSsl ? { rejectUnauthorized: false } : undefined, // hosted DBs (Neon, Supabase...) need SSL
  max: 10,
});

// An idle connection can break (e.g. DB restarted). Log it instead of crashing the server.
pool.on('error', (err) => console.error('[git-watch] database pool error:', err.message));

// Run a query. Always pass values separately, never glue them into the SQL string:
//   query('SELECT * FROM things WHERE name = $1', [name])
export const query = (text, params) => pool.query(text, params);

// Called once at startup so you immediately see if the database is reachable.
export async function checkConnection() {
  try {
    await pool.query('SELECT 1');
    console.log('[git-watch] database connected');
    return true;
  } catch (err) {
    console.warn(`[git-watch] database NOT reachable: ${err.message || err.code}`);
    return false;
  }
}
