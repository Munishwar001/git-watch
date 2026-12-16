import { config } from '../config/env.js';

// Lets the frontend (a different address) call /api from the browser.
// The badge and redirect routes don't need this: browsers and GitHub load them directly.
export function cors(req, res, next) {
  res.set({
    'Access-Control-Allow-Origin': config.frontendOrigin,
    'Access-Control-Allow-Credentials': 'true', // lets the browser send the login cookie
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204); // the browser's "may I?" pre-check
  next();
}
