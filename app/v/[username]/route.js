import { track } from '../../../lib/track.js';
import { USERNAME_RE } from '../../../lib/util.js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Tracked link: logs a click, then sends the visitor to the GitHub profile.
export async function GET(req, { params }) {
  const { username } = await params;
  if (!USERNAME_RE.test(username)) return new Response(null, { status: 404 });
  track(req, username, 'click');
  return Response.redirect(`https://github.com/${encodeURIComponent(username)}`, 302);
}
