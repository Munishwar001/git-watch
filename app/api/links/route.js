import { randomBytes } from 'node:crypto';
import { addLink, getLink } from '../../../lib/db.js';
import { USERNAME_RE, clientIp, publicUrl, sha256 } from '../../../lib/util.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Tiny in-memory rate limit for link creation (per server instance).
const created = new Map();
const limited = (ip) => {
  const now = Date.now(), hits = (created.get(ip) || []).filter((t) => now - t < 3600000);
  hits.push(now); created.set(ip, hits);
  return hits.length > 10;
};

// Create a tracked link. The token is shown once and is required to read stats.
export async function POST(req) {
  if (limited(clientIp(req))) return Response.json({ error: 'Too many links created, try again later.' }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const username = String(body?.username ?? '').trim();
  if (!USERNAME_RE.test(username)) return Response.json({ error: 'Invalid GitHub username.' }, { status: 400 });
  if (getLink(username)) return Response.json({ error: 'A link for this username already exists.' }, { status: 409 });

  const token = randomBytes(24).toString('hex');
  addLink(username, sha256(token));
  const link = `${publicUrl(req)}/v/${username}`;
  return Response.json({
    username, token, link,
    badge: `${link}/badge.svg`,
    markdown: `[![Profile views](${link}/badge.svg)](${link})`,
  }, { status: 201 });
}
