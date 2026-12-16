// A GitHub username: letters, numbers, hyphens, max 39 characters.
export const USERNAME_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
export const isValidUsername = (value) => typeof value === 'string' && USERNAME_RE.test(value);
