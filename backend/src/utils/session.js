// LOGIN SESSION: a small signed value kept in a cookie.
// Format:  base64(JSON) + "." + signature.   The signature uses SESSION_SECRET, so nobody can
// change the username inside the cookie without us noticing. It holds no secrets, only who you are:
//   userId = our users.id,  id = GitHub id,  login = GitHub username,  avatar = picture URL.
import { createHmac } from 'node:crypto';
import { config } from '../config/env.js';
import { safeEqual } from './hash.js';

export const SESSION_COOKIE = 'gw_session';
export const STATE_COOKIE = 'gw_oauth_state';
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

const sign = (body) => createHmac('sha256', config.sessionSecret).update(body).digest('base64url');

export function createSessionValue(user) {
  const body = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + SEVEN_DAYS })).toString('base64url');
  return `${body}.${sign(body)}`;
}

// Returns the user object, or null if the cookie is missing, tampered with, or expired.
export function readSessionValue(value) {
  if (!value) return null;
  const [body, signature] = value.split('.');
  if (!body || !signature || !safeEqual(sign(body), signature)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString());
    return data.exp > Date.now() ? { userId: data.userId, id: data.id, login: data.login, avatar: data.avatar } : null;
  } catch {
    return null;
  }
}

export const cookieOptions = (maxAge) => ({
  httpOnly: true,                 // JavaScript in the page can't read it
  sameSite: 'lax',
  secure: config.isProd,          // HTTPS only in production
  path: '/',
  maxAge,
});
export const SESSION_MAX_AGE = SEVEN_DAYS;
