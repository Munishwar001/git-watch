// PRIVACY helper: hashing. A hash is a one-way scramble: you can check a value against it,
// but you can never get the original value back.
import { createHash, timingSafeEqual } from 'node:crypto';

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

// Compare two strings without leaking timing information (use it when checking secrets).
export function safeEqual(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
