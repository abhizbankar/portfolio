import { WebGLRenderer, Timer } from 'three';
// Runs a scene only while it is on screen. With no WebGL the page simply shows without it.
export const still = matchMedia('(prefers-reduced-motion:reduce)');
export const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches };
export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export function mount(canvas, make) {
  let r; try { r = new WebGLRenderer({ canvas, antialias: true, alpha: true }) } catch { document.documentElement.classList.add('no3d'); return { select() {} } }
  r.setPixelRatio(Math.min(devicePixelRatio * (parseFloat(css("--z")) || 1), Math.max(1.5, parseFloat(css("--z")) || 1)));
  const ptr = { x: 0, y: 0 }, s = make(r); let w = 0, h = 0, t0 = performance.now(), time = 0, on = true;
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
  run(); document.documentElement.classList.add('drawn'); if (s.rest) ['pointermove', 'pointerdown', 'focusin'].forEach(n => canvas.parentNode.addEventListener(n, wake, { passive: true })); return { select(i) { s.select(i); wake(); if (still.matches) draw(true) } };
}
