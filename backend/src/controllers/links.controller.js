// CONTROLLER for README links. Reads the request, calls the service, sends the response.
import { getOrCreateLink } from '../services/links.service.js';

// POST /api/links   (logged in)  ->  { slug, url, markdown, createdAt }
export async function create(req, res, next) {
  try {
    const link = await getOrCreateLink(req.user.userId);
    res.set('Cache-Control', 'no-store').json(link);
  } catch (err) {
    next(err); // Express 4 does not catch errors from async functions by itself
  }
}
