import { Scene, OrthographicCamera, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, HemisphereLight, DirectionalLight, Color, Vector3 } from 'three';
import { mount, css } from './lib.js';
// Four strands arrive apart, one beside each label, and wind into a single rope.
const items = [...document.querySelectorAll('[data-area]')];
const api = mount(document.querySelector('canvas'), () => {
  const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, -50, 50), N = 260, M = 14, hemi = new HemisphereLight(0xffffff, 0x8d8aa0, 1.9), sun = new DirectionalLight(0xffffff, 2.6); sun.position.set(-4, 9, 8); scene.add(hemi, sun);
  const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const rope = [0, 1, 2, 3].map(() => { const g = new BufferGeometry(), n = (N + 1) * (M + 1) * 3; g.setAttribute('position', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setIndex(idx); const m = new Mesh(g, new MeshStandardMaterial({ roughness: .5, transparent: true })); m.frustumCulled = false; scene.add(m); return { m, o: 1, w: 1 } });
  let W = 10, H = 6, tall = false, ends = [0, 0, 0, 0], sel = -1; const c = new Vector3(), e = new Vector3(), tan = new Vector3(), up = new Vector3(0, 0, 1), nx = new Vector3(), ny = new Vector3();
  const R = () => tall ? .34 : .5;
  const centre = (i, u, t, v) => { // u: 0 at the labels, 1 at the far end of the rope
    const s = Math.min(1, Math.max(0, (u - .05) / .42)), k = s * s * (3 - 2 * s), a = i * Math.PI / 2 + u * 15 - t * .35, r = R() * .74 * k, drift = Math.sin(u * 5 + t * .5 + i) * .1 * (1 - k) * Math.min(1, u * 12);
    const along = u * (tall ? H : W), across = ends[i] * (1 - k) + Math.cos(a) * r + drift + Math.sin(u * 4.2 + t * .22) * .34 * k;
    return tall ? v.set(across, H / 2 - along, Math.sin(a) * r) : v.set(-W / 2 + along, across, Math.sin(a) * r) };
  return { scene, camera, select(i) { sel = i },
    resize(w, h) { tall = matchMedia('(max-width:800px)').matches; if (tall) { W = 5; H = 5 * h / w } else { H = 8; W = 8 * w / h } camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2; camera.updateProjectionMatrix(); const b = camera && document.querySelector('canvas').getBoundingClientRect(); ends = items.map((x, n) => { const q = x.getBoundingClientRect(); return tall ? (n - 1.5) * W * .25 : (.5 - (q.top + 24 - b.top) / b.height) * H }) },
    theme(d) { rope.forEach((r, i) => r.m.material.color.set(css('--c' + i))); hemi.intensity = d ? 2.4 : 3.1; hemi.groundColor = new Color(d ? '#2a2733' : '#8d8aa0'); sun.intensity = d ? 2.4 : 2.7 },
    frame(t, k) { rope.forEach((r, i) => { const on = sel < 0 || sel === i; r.o += ((on ? 1 : .2) - r.o) * k; r.w += ((sel === i ? 1.18 : 1) - r.w) * k; r.m.material.opacity = r.o; r.m.material.depthWrite = r.o > .6; const P = r.m.geometry.attributes.position, Q = r.m.geometry.attributes.normal; let q = 0;
      for (let a = 0; a <= N; a++) { const u = a / N * 1.04 - .0; centre(i, u, t, c); centre(i, u + .004, t, e); tan.subVectors(e, c).normalize(); nx.crossVectors(tan, up).normalize(); ny.crossVectors(nx, tan); const s = Math.min(1, Math.max(0, u / .4)), rad = R() * mixr(.34, .56, s) * r.w;
        for (let b = 0; b <= M; b++, q += 3) { const f = b / M * Math.PI * 2, x = Math.cos(f), y = Math.sin(f), X = nx.x * x + ny.x * y, Y = nx.y * x + ny.y * y, Z = nx.z * x + ny.z * y; P.array[q] = c.x + X * rad; P.array[q + 1] = c.y + Y * rad; P.array[q + 2] = c.z + Z * rad; Q.array[q] = X; Q.array[q + 1] = Y; Q.array[q + 2] = Z } }
      P.needsUpdate = Q.needsUpdate = true }) } };
  function mixr(a, b, t) { return a + (b - a) * t }
});
const set = i => { items.forEach(e => e.setAttribute('aria-pressed', +e.dataset.area === i)); api.select(i) }; let held = -1;
items.forEach(e => { const i = +e.dataset.area; e.onclick = () => { held = held === i ? -1 : i; set(held) }; e.onpointerenter = v => v.pointerType === 'mouse' && set(i); e.onpointerleave = v => v.pointerType === 'mouse' && set(held) });
