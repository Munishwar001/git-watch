// PRIVACY: rules for what we are allowed to keep about a visitor.
//   1. The real IP address is never stored: only a scrambled id.
//   2. That id changes every day, so one person can't be followed across days.
//   3. Of a referrer URL we keep only the website name, not the full address.
import { config } from '../config/env.js';
import { sha256 } from './hash.js';

// A scrambled, daily-changing id for a visitor. Same person + same day = same id.
export function visitorId({ ip, userAgent }) {
  const today = new Date().toISOString().slice(0, 10); // e.g. "2026-12-16"
  return sha256(`${config.hashSalt}|${today}|${ip}|${userAgent}`).slice(0, 24);
}

// "https://news.example.com/some/page?x=1"  ->  "news.example.com"
export function referrerHost(url) {
  if (!url) return null;
  try { return new URL(url).hostname.slice(0, 100); } catch { return null; }
}
