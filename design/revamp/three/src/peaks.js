import { Scene, PerspectiveCamera, Mesh, PlaneGeometry, ShaderMaterial, Color, Vector3 } from 'three';
import { mount, css } from './lib.js';
// A contour map of four hills, one per kind of work, with its labels pinned to the tops.
const labels = [...document.querySelectorAll('[data-peak]')], view = document.querySelector('.view');
mount(document.querySelector('canvas'), () => {
  const scene = new Scene(), camera = new PerspectiveCamera(34, 1, .1, 120), at = new Vector3();
  const u = { low: { value: new Color() }, high: { value: new Color() }, line: { value: new Color() }, fog: { value: new Color() }, far: { value: 40 } };
  const mat = new ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 p;varying vec3 n;varying float d;void main(){p=position;n=normal;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 low,high,line,fog;uniform float far;varying vec3 p;varying vec3 n;varying float d;void main(){float h=clamp(p.y/4.6,0.,1.);float l=.8+.32*dot(normalize(n),normalize(vec3(.55,.7,.35)));vec3 c=mix(low,high,smoothstep(0.,1.,h))*l;float g=p.y*3.1;float w=fwidth(g);float k=1.-smoothstep(w*.7,w*1.7,abs(fract(g-.5)-.5));c=mix(c,line,k*.55*(1.-smoothstep(.25,.6,w)));float f=smoothstep(far*.34,far,d);gl_FragColor=vec4(mix(c,fog,f),1.-smoothstep(far*.8,far,d));\n#include <colorspace_fragment>\n}', transparent: true });
  let land, peaks = [], narrow, sway = 0, lift = 0;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) }, mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = ease(x - i), b = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b) };
  const height = (x, z) => { let y = noise(x * .16 + 5, z * .16) * 1.25 + noise(x * .42, z * .42 + 9) * .42 + noise(x * 1.1, z * 1.1) * .1; const wob = (noise(x * .55 + 3, z * .55) - .5) * 1.5; for (const p of peaks) { const d = Math.hypot((x - p.x), (z - p.z) * 1.15) + wob, t = Math.min(1, Math.max(0, 1 - (d - p.r * .22) / (p.r * 1.5))); y += p.h * ease(t) * (.82 + .18 * t) } return y };
  const build = n => { narrow = n; peaks = n ? [{ x: -1.9, z: 2.6, h: 1.7, r: 1.3 }, { x: 1.9, z: .4, h: 2.1, r: 1.4 }, { x: -1.9, z: -3.6, h: 2.9, r: 1.7 }, { x: 2.3, z: -8, h: 3.7, r: 2 }] : [{ x: -7.6, z: 1, h: 2.1, r: 2.3 }, { x: -1.9, z: -.6, h: 2.6, r: 2.2 }, { x: 4.1, z: -2.5, h: 3.7, r: 2.5 }, { x: 9.4, z: -5, h: 4.5, r: 2.7 }];
    const g = new PlaneGeometry(64, 44, 300, 206); g.rotateX(-Math.PI / 2); g.translate(0, 0, -9); const v = g.attributes.position; for (let i = 0; i < v.count; i++) v.setY(i, height(v.getX(i), v.getZ(i))); g.computeVertexNormals(); peaks.forEach(p => p.y = height(p.x, p.z));
    if (land) { scene.remove(land); land.geometry.dispose() } land = new Mesh(g, mat); scene.add(land) };
  return { scene, camera, select() {},
    resize(w, h) { const n = w / h < .95; if (n !== narrow) build(n); camera.aspect = w / h; camera.fov = n ? 40 : Math.min(40, 34 * Math.max(1, 1.5 / (w / h))); camera.updateProjectionMatrix() },
    theme() { ['low', 'high', 'line', 'fog'].forEach(k => u[k].value.set(css('--t-' + k))) },
    frame(t, k, p) { sway += (p.x * .9 + Math.sin(t * .16) * .55 - sway) * k * .5; lift += (-p.y * .35 - lift) * k * .5; camera.position.set(sway, (narrow ? 8.6 : 7.4) + lift, narrow ? 17 : 18.5); camera.lookAt(sway * .25, narrow ? 6.1 : 4.15, -4) },
    after(w, h) { labels.forEach((e, i) => { const p = peaks[i], half = e.firstElementChild.offsetWidth / 2 + 8; at.set(p.x, p.y, p.z).project(camera); e.style.transform = `translate(${Math.min(w - half, Math.max(half, (at.x + 1) / 2 * w)).toFixed(1)}px,${((1 - at.y) / 2 * h).toFixed(1)}px)` }); view.classList.add('ready') } };
});
