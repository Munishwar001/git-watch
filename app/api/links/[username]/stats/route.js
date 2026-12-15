import { getLink, stats } from '../../../../../lib/db.js';
import { USERNAME_RE, safeEqual, sha256 } from '../../../../../lib/util.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Owner-only stats: Authorization: Bearer <token>
export async function GET(req, { params }) {
  const { username } = await params;
  const link = USERNAME_RE.test(username) && getLink(username);
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!link || !token || !safeEqual(sha256(token), link.token_hash)) {
    return Response.json({ error: 'Invalid username or token.' }, { status: 401 });
  }
  return Response.json(stats(link.username), { headers: { 'Cache-Control': 'no-store' } });
}
