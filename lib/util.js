import { createHash, timingSafeEqual } from 'node:crypto';

export const USERNAME_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
export const sha256 = (s) => createHash('sha256').update(s).digest('hex');
export const SALT = process.env.HASH_SALT || 'change-me';

export function safeEqual(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const BOT_RE = /bot|crawler|spider|curl|wget|headless|python-requests|scrapy|monitor|uptime/i;

export function classify(ua = '') {
  // GitHub fetches README images through its "camo" proxy: no real visitor details are available.
  if (/camo/i.test(ua)) return { device: 'github-camo', isBot: false };
  if (BOT_RE.test(ua)) return { device: 'bot', isBot: true };
  if (/ipad|tablet/i.test(ua)) return { device: 'tablet', isBot: false };
  if (/mobi|android|iphone/i.test(ua)) return { device: 'mobile', isBot: false };
  return { device: ua ? 'desktop' : 'unknown', isBot: false };
}

export const clientIp = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';

export function countryOf(req) {
  const c = req.headers.get('cf-ipcountry') || req.headers.get('x-vercel-ip-country') || req.headers.get('cloudfront-viewer-country');
  return c && /^[A-Za-z]{2}$/.test(c) ? c.toUpperCase() : null;
}

export function referrerOf(req) {
  const ref = req.headers.get('referer');
  if (!ref) return null;
  try { return new URL(ref).hostname.slice(0, 100); } catch { return null; }
}

// Raw IPs are never stored; the id rotates daily so visitors can't be followed across days.
export function visitorHash(req) {
  const day = new Date().toISOString().slice(0, 10);
  return sha256(`${SALT}|${day}|${clientIp(req)}|${req.headers.get('user-agent') || ''}`).slice(0, 24);
}

export function publicUrl(req) {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, '');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (host?.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export function badge(label, value) {
  const lw = 6.2 * label.length + 14, vw = 7 * String(value).length + 14, w = lw + vw;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${label}: ${value}">
<title>${label}: ${value}</title>
<rect width="${lw}" height="20" fill="#555"/><rect x="${lw}" width="${vw}" height="20" fill="#1B48E8"/>
<g fill="#fff" font-family="Verdana,Geneva,sans-serif" font-size="11" text-anchor="middle">
<text x="${lw / 2}" y="14">${label}</text><text x="${lw + vw / 2}" y="14">${value}</text></g></svg>`;
}
