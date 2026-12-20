import { WebGLRenderer } from 'three';
// Runs a scene only while it is on screen. site.js checks WebGL before loading this, so a failure here just keeps the still picture.
export const still = matchMedia('(prefers-reduced-motion:reduce)');
export const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches };
export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export function mount(canvas, make) {
  let r; try { r = new WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { canvas.remove(); return null }
  r.setPixelRatio(Math.min(devicePixelRatio * (parseFloat(css("--z")) || 1), Math.max(1.5, parseFloat(css("--z")) || 1)));
  // The scene starts settled at s.start, the moment the still picture shows, so swapping it in changes nothing on screen.
  const ptr = { x: 0, y: 0 }, s = make(r); let w = 0, h = 0, t0 = performance.now(), time = s.start || 0, on = true;
  const draw = snap => { s.frame(time, snap ? 1 : .07, ptr); r.render(s.scene, s.camera); s.after?.(w, h) };
  let idle = 0; const wake = () => { if (idle > s.rest) { idle = 0; run() } else idle = 0 };
  const tick = now => { if (s.rest && (idle += Math.min(.05, (now - t0) / 1000)) > s.rest) { r.setAnimationLoop(null); return } time += Math.min(.05, (now - t0) / 1000); t0 = now; draw(false) };
  const run = () => { t0 = performance.now(); r.setAnimationLoop(on && !still.matches ? tick : null); if (still.matches) draw(true) };
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); s.resize(w, h); draw(still.matches) };
  const theme = () => { s.theme(isDark()); draw(still.matches) };
  new ResizeObserver(size).observe(canvas); size(); theme();
  new IntersectionObserver(e => { on = e[0].isIntersecting; run() }).observe(canvas);
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme); still.addEventListener('change', run);
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1 }, { passive: true });
  run();
  // Shown only once its pictures and fonts are drawn, so it fades in over an identical still picture.
  (s.ready || Promise.resolve()).then(() => requestAnimationFrame(() => { draw(true); document.documentElement.classList.add('drawn') }));
  if (s.rest) ['pointermove', 'pointerdown', 'focusin'].forEach(n => canvas.parentNode.addEventListener(n, wake, { passive: true }));
  return { select(i) { s.select(i); wake(); if (still.matches) draw(true) } };
}
