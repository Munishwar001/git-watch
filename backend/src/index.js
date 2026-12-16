// ENTRY POINT: start the server. Everything else is in app.js and the folders next to it.
import { createApp } from './app.js';
import { config } from './config/env.js';

createApp().listen(config.port, () => console.log(`[git-watch] backend running at http://localhost:${config.port}`));
