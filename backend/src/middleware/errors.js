import { HttpError } from '../utils/HttpError.js';

export const notFound = (_req, res) => res.status(404).json({ error: 'Not found.' });

// Every error thrown anywhere ends up here and becomes a JSON response.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  console.error('[git-watch]', err);
  res.status(500).json({ error: 'Something went wrong.' });
}
