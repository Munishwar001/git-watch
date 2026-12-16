// REPOSITORY for the `users` table. Only SQL lives here.
import { query } from './pool.js';

export const usersRepo = {
  // Insert the user on their first login; on later logins update their username/avatar
  // (they may have changed them on GitHub) and the last login time. Returns the saved row.
  async upsert({ githubId, username, avatarUrl }) {
    const { rows } = await query(
      `INSERT INTO users (github_id, username, avatar_url)
       VALUES ($1, $2, $3)
       ON CONFLICT (github_id) DO UPDATE
         SET username = EXCLUDED.username,
             avatar_url = EXCLUDED.avatar_url,
             last_login_at = now()
       RETURNING id, github_id, username, avatar_url, created_at, last_login_at`,
      [githubId, username, avatarUrl],
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ?? null;
  },
};
