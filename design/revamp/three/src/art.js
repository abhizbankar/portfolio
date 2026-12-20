import { WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, HemisphereLight, DirectionalLight } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
// Still pictures in the same style as the hero, rendered once and saved as images.
const C = { teal: '#2b8c9e', deep: '#175766', coral: '#f08c68', rust: '#b9502d', blue: '#6f8af0', navy: '#344fb8', white: '#f5f7ff', gold: '#f6c244', ochre: '#c98a12' };
window.art = (name, w, h, view, cy) => {
  const r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(w, h); r.shadowMap.enabled = true;
  const s = new Scene(), g = new Group(), a = view * w / h, cam = new OrthographicCamera(-a / 2, a / 2, view / 2, -view / 2, .1, 60); cam.position.set(12, 8 + cy, 12); cam.lookAt(0, cy, 0); s.add(g);
  const sun = new DirectionalLight(0xffffff, 2.3); sun.position.set(3, 12, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); s.add(new HemisphereLight(0xffffff, 0xb9c2cc, 2.1), sun);
  const add = (geo, c, x, y, z, rot) => { const o = new Mesh(geo, new MeshStandardMaterial({ color: C[c], roughness: .62 })); o.position.set(x, y, z); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; g.add(o); return o };
  const rb = (x, y, z, rad = .06) => new RoundedBoxGeometry(x, y, z, 4, rad), bx = (x, y, z) => new BoxGeometry(x, y, z), tile = (c, y = 0) => add(rb(4.6, .3, 4.6, .14), c, 0, y, 0);
  const lines = (n, w, c, x, y, z) => { for (let i = 0; i < n; i++) { const l = w * [1, .72, .88, .55][i % 4]; add(bx(l, .08, .03), c, x - (w - l) / 2, y - i * .24, z) } };
  if (name === 'automation') { tile('gold'); add(rb(4, .34, 1.5, .16), 'navy', 0, .5, .1); [-1.5, -.5, .5, 1.5].forEach(x => add(new CylinderGeometry(.11, .11, .06, 24), 'white', x, .5, .87, [Math.PI / 2, 0, 0]));
    [-1.35, -.2].forEach((x, i) => { add(rb(.85, .05, 1, .02), 'white', x, .71 + .01 * i, .1, [0, i ? 0 : .25, 0]); });
    add(rb(.9, 1.3, 1.05), 'coral', 1.15, 1.33, .1); lines(3, .56, 'white', 1.15, 1.62, .64);
    add(rb(.3, 1.9, .3), 'deep', .35, 1.1, -1.25); add(rb(.3, .3, 1.5), 'deep', .35, 2.1, -.65); add(new CylinderGeometry(.2, .28, .34, 32), 'coral', .35, 1.8, -.05) }
  if (name === 'agents') { tile('coral'); add(rb(1.9, 2.3, .16), 'white', -1, 1.35, -.9); lines(6, 1.3, 'navy', -1, 2.1, -.8); add(rb(1.9, 2.3, .16), 'gold', -.55, 1.35, -1.35);
    add(rb(2.1, 1.15, .42, .2), 'blue', .75, 1.15, .75); add(new ConeGeometry(.24, .5, 4), 'blue', .2, .47, .75, [Math.PI, 0, 0]); [-.5, 0, .5].forEach(x => add(new SphereGeometry(.13, 24, 16), 'white', .75 + x, 1.15, 1)) }
  if (name === 'apps') { tile('teal'); add(rb(3, 2.1, .16), 'white', -.4, 1.25, -.9); add(bx(2.94, .24, .04), 'navy', -.4, 2.14, -.8); add(bx(1.2, .8, .03), 'gold', -1.1, 1.35, -.8); lines(4, 1, 'blue', .3, 1.7, -.8);
    add(rb(1, 1.85, .2, .12), 'deep', 1.15, 1.1, .95); add(rb(.84, 1.6, .03, .01), 'white', 1.15, 1.1, 1.05); add(bx(.62, .5, .03), 'coral', 1.15, 1.5, 1.08); lines(3, .58, 'teal', 1.15, 1.06, 1.08) }
  if (name === 'whole') { ['teal', 'coral', 'blue', 'gold'].forEach((c, i) => tile(c, i * .56)); [.35, .62, .9, 1.25].forEach((q, k) => add(rb(.56, q, .56), k === 3 ? 'ochre' : 'white', -1.2 + k * .8, 1.83 + q / 2, 0)) }
  r.render(s, cam); return r.domElement.toDataURL('image/webp', .9);
};
