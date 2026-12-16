'use client';

import { useEffect, useState } from 'react';

// Address of the Express backend. Set NEXT_PUBLIC_API_URL when deploying.
export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const LOGIN_URL = `${API}/api/auth/github`;

// One shared login state for the whole page, so the nav and the generator always agree.
//   user === undefined  -> still checking
//   user === null       -> logged out
//   user === { ... }    -> logged in
let currentUser;
let request = null;
const listeners = new Set();

function setUser(user) {
  currentUser = user;
  listeners.forEach((fn) => fn(user));
}

function loadUser() {
  if (!request) {
    // credentials: 'include' makes the browser send the login cookie to the backend.
    request = fetch(`${API}/api/auth/me`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null));
  }
  return request;
}

export async function logout() {
  await fetch(`${API}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
  setUser(null);
}

export function useAuth() {
  const [user, setLocalUser] = useState(currentUser);
  useEffect(() => {
    listeners.add(setLocalUser);
    if (currentUser === undefined) loadUser();
    else setLocalUser(currentUser);
    return () => listeners.delete(setLocalUser);
  }, []);
  return user;
}

// Message for ?auth_error=... (set by the backend when a login fails).
export function authErrorMessage() {
  const code = new URLSearchParams(location.search).get('auth_error');
  if (!code) return '';
  if (code === 'not_configured') return 'GitHub login is not set up on the backend yet (GITHUB_CLIENT_ID is missing).';
  return 'GitHub login failed. Please try again.';
}
