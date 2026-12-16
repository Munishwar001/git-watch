// CONTROLLER for GitHub login. Reads the request, calls the service, sets/clears cookies, redirects.
import { randomBytes } from 'node:crypto';
import { config } from '../config/env.js';
import { authorizeUrl, userFromCode } from '../services/auth.service.js';
import { saveLogin } from '../services/users.service.js';
import { parseCookies } from '../utils/cookies.js';
import { SESSION_COOKIE, SESSION_MAX_AGE, STATE_COOKIE, cookieOptions, createSessionValue } from '../utils/session.js';

const backToFrontend = (res, query = '') => res.redirect(`${config.frontendOrigin}/${query}`);

// GET /api/auth/github   -> sends the visitor to GitHub's login page
export function login(_req, res) {
  if (!config.githubClientId) return backToFrontend(res, '?auth_error=not_configured');
  const state = randomBytes(16).toString('hex');
  res.cookie(STATE_COOKIE, state, cookieOptions(10 * 60 * 1000)); // remember it for 10 minutes
  res.redirect(authorizeUrl(state));
}

// GET /api/auth/github/callback?code=...&state=...   <- GitHub sends the visitor back here
export async function callback(req, res) {
  const { code, state } = req.query;
  const savedState = parseCookies(req.headers.cookie)[STATE_COOKIE];
  res.clearCookie(STATE_COOKIE, { path: '/' });

  // The state must match the one we made in login(), otherwise this callback is not ours.
  if (!code || !state || state !== savedState) return backToFrontend(res, '?auth_error=bad_state');

  try {
    const githubUser = await userFromCode(String(code)); // who you are, according to GitHub
    const user = await saveLogin(githubUser);            // save/update the row in the users table
    res.cookie(SESSION_COOKIE, createSessionValue(user), cookieOptions(SESSION_MAX_AGE));
    backToFrontend(res);
  } catch (err) {
    console.error('[git-watch] login failed:', err.message);
    backToFrontend(res, '?auth_error=failed');
  }
}

// GET /api/auth/me   -> who is logged in right now ({ user: null } if nobody)
export function me(req, res) {
  res.set('Cache-Control', 'no-store').json({ user: req.user });
}

// POST /api/auth/logout
export function logout(_req, res) {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ ok: true });
}
