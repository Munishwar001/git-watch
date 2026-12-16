// ENTRY POINT: start the server. Everything else is in app.js and the folders next to it.
import { createApp } from './app.js';
import { config } from './config/env.js';
import { checkConnection } from './db/pool.js';

createApp().listen(config.port, () => console.log(`[git-watch] backend running at http://localhost:${config.port}`));

checkConnection(); // just logs whether Postgres is reachable; the server starts either way
