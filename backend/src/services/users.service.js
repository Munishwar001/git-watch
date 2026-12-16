// SERVICE: what happens to a user record when they log in.
import { usersRepo } from '../db/users.repo.js';

// Saves (or updates) the GitHub user and returns what goes into the login cookie.
export async function saveLogin(githubUser) {
  const row = await usersRepo.upsert({
    githubId: githubUser.id,
    username: githubUser.login,
    avatarUrl: githubUser.avatar,
  });
  return { userId: Number(row.id), id: Number(row.github_id), login: row.username, avatar: row.avatar_url };
}
