export const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const reduce = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Shared pointer position, 0..1 of the viewport.
export const P = { x: 0.5, y: 0.5 };
if (typeof window !== 'undefined') {
  addEventListener('pointermove', (e) => { P.x = e.clientX / innerWidth; P.y = e.clientY / innerHeight; }, { passive: true });
}
