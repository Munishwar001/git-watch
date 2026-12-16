// SERVICE: README links. No Express in here.
import { randomBytes } from 'node:crypto';
import { config } from '../config/env.js';
import { linksRepo } from '../db/links.repo.js';
import { HttpError } from '../utils/HttpError.js';

// Random, URL-safe, ~10 chars, e.g. "k3J9xQ2mPa". 8 random bytes -> 11 chars, cut to 10.
const newSlug = () => randomBytes(8).toString('base64url').slice(0, 10);

export const badgeUrl = (slug) => `${config.backendUrl}/b/${slug}.svg`;

// What the frontend shows: the image URL and the markdown to paste into the README.
const toPublic = (link) => ({
  slug: link.slug,
  url: badgeUrl(link.slug),
  markdown: `![Profile views](${badgeUrl(link.slug)})`,
  createdAt: link.created_at,
});

// Returns the user's link, creating it the first time. Calling it again returns the same link.
export async function getOrCreateLink(userId) {
  if (!userId) throw new HttpError(401, 'Your login is out of date. Log out and log in again.');
  const link = (await linksRepo.findByUserId(userId)) ?? (await linksRepo.create({ userId, slug: newSlug() }));
  return toPublic(link);
}
