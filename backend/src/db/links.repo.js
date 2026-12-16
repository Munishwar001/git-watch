// REPOSITORY for the `links` table. Only SQL lives here.
import { query } from './pool.js';

export const linksRepo = {
  async findByUserId(userId) {
    const { rows } = await query('SELECT * FROM links WHERE user_id = $1', [userId]);
    return rows[0] ?? null;
  },

  async findBySlug(slug) {
    const { rows } = await query('SELECT * FROM links WHERE slug = $1', [slug]);
    return rows[0] ?? null;
  },

  // Creates the user's link. If they already have one (e.g. two clicks at the same time),
  // nothing is inserted and their existing link is returned instead.
  async create({ userId, slug }) {
    const { rows } = await query(
      `INSERT INTO links (user_id, slug) VALUES ($1, $2)
       ON CONFLICT (user_id) DO UPDATE SET user_id = EXCLUDED.user_id
       RETURNING *`,
      [userId, slug],
    );
    return rows[0];
  },
};
