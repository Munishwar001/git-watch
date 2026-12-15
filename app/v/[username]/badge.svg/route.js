import { viewCount } from '../../../../lib/db.js';
import { track } from '../../../../lib/track.js';
import { USERNAME_RE, badge } from '../../../../lib/util.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// README badge: each load counts as a view. No-cache headers make GitHub's proxy refetch it.
export async function GET(req, { params }) {
  const { username } = await params;
  if (!USERNAME_RE.test(username)) return new Response(null, { status: 404 });
  const tracked = track(req, username, 'view');
  return new Response(badge('profile views', tracked ? viewCount(username) : 'not set up'), {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
      Pragma: 'no-cache',
    },
  });
}
