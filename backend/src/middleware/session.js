import { parseCookies } from '../utils/cookies.js';
import { SESSION_COOKIE, readSessionValue } from '../utils/session.js';
import { HttpError } from '../utils/HttpError.js';

// Runs on every request: if there is a valid login cookie, puts the user on req.user (else null).
export function loadSession(req, _res, next) {
  req.user = readSessionValue(parseCookies(req.headers.cookie)[SESSION_COOKIE]);
  next();
}

// Put this on any route that needs a logged-in user.
export function requireLogin(req, _res, next) {
  if (!req.user) throw new HttpError(401, 'Log in with GitHub first.');
  next();
}
