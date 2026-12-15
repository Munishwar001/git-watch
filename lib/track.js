import { addVisit, getLink } from './db.js';
import { classify, countryOf, referrerOf, visitorHash } from './util.js';

// Records a visit if the username has a registered link. Returns whether it was tracked.
export function track(req, username, kind) {
  if (!getLink(username)) return false;
  const { device, isBot } = classify(req.headers.get('user-agent') || '');
  addVisit({ username, kind, visitorHash: visitorHash(req), country: countryOf(req), referrer: referrerOf(req), device, isBot });
  return true;
}
