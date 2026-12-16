// SERVICE: talks to GitHub for the OAuth login. No Express in here.
//
// The flow:
//   1. We send the visitor to GitHub's login page (authorizeUrl).
//   2. They approve, GitHub sends them back to us with a one-time ?code.
//   3. We swap that code for an access token, use it once to read their public profile,
//      and throw the token away. We only keep who they are (id, login, avatar).
import { config } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

export const callbackUrl = () => `${config.backendUrl}/api/auth/github/callback`;

export function authorizeUrl(state) {
  const url = new URL('https://github.com/login/oauth/authorize');
  url.searchParams.set('client_id', config.githubClientId);
  url.searchParams.set('redirect_uri', callbackUrl());
  url.searchParams.set('state', state); // random value; protects against forged callbacks (CSRF)
  return url.toString();                // no scopes asked: only the public profile
}

export async function userFromCode(code) {
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: config.githubClientId,
      client_secret: config.githubClientSecret,
      code,
      redirect_uri: callbackUrl(),
    }),
  });
  const { access_token: token } = await tokenRes.json();
  if (!token) throw new HttpError(401, 'GitHub did not accept the login code.');

  const userRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'git-watch' },
  });
  const profile = await userRes.json();
  if (!profile?.login) throw new HttpError(502, 'Could not read the GitHub profile.');

  return { id: profile.id, login: profile.login, avatar: profile.avatar_url };
}
