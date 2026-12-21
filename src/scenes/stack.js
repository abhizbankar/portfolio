import { Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, SphereGeometry, CanvasTexture, SRGBColorSpace, Vector3, HemisphereLight, DirectionalLight } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mount, still } from './lib.js';
// One app, opened up. Top to bottom: the screen, app support, the servers, the business it rests on. Built from the bottom up.
// Loaded by site.js on devices that can afford it. It draws over the still picture in .pic3d, rendered from this scene (see docs/DEVELOPMENT.md).
const W = 5.6, D = 3.5, GAP = 2.25, stage = document.querySelector('.stage'), wide = matchMedia('(min-width:62.5625em)');
const sheet = draw => { const c = document.createElement('canvas'); c.width = 1280; c.height = 800; const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; const go = () => { draw(c.getContext('2d')); t.needsUpdate = true; t.onready?.() }; go(); document.fonts?.ready.then(go); return t };
const box = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill() };
const say = (g, s, x, y, px, c, a = 'left') => { g.font = `600 ${px}px Geist,sans-serif`; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y) };
// The top layer shows the Helpdesk screen from the page. One picture, so a redraw when fonts arrive never blanks it.
const pic = new Image(); const page = document.querySelector('[data-screen]'); pic.src = page.currentSrc || page.src; const shot = pic.decode().catch(() => {});
const screen = g => { box(g, 0, 0, 1280, 800, 0, '#eef0ff'); shot.then(() => { if (pic.naturalWidth) g.drawImage(pic, 0, 0, pic.width, pic.width * .625, 0, 0, 1280, 800); tex[0].needsUpdate = true; tex[0].onready?.() }) };
const business = g => { box(g, 0, 0, 1280, 800, 0, '#ffd56b'); g.strokeStyle = '#8a5b00'; g.lineWidth = 10; g.beginPath(); g.moveTo(200, 560); g.lineTo(1080, 560); g.stroke();
  [['Enquiry', 60], ['Quote', 460], ['Paid', 860]].forEach(([s, x], i) => { box(g, x, 400, 360, 320, 34, i === 2 ? '#8a5b00' : '#fffaf0'); const c = i === 2 ? '#fffaf0' : '#5c3d00'; say(g, s, x + 180, 665, 66, c, 'center'); g.strokeStyle = c; g.lineWidth = 16; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (i === 0) { g.rect(x + 105, 450, 150, 106); g.moveTo(x + 105, 455); g.lineTo(x + 180, 515); g.lineTo(x + 255, 455) } if (i === 1) { g.moveTo(x + 100, 460); g.lineTo(x + 260, 460); g.moveTo(x + 100, 505); g.lineTo(x + 260, 505); g.moveTo(x + 100, 550); g.lineTo(x + 190, 550) } if (i === 2) { g.moveTo(x + 110, 510); g.lineTo(x + 160, 558); g.lineTo(x + 255, 455) } g.stroke() }) };
const support = g => { box(g, 0, 0, 1280, 800, 0, '#ff9c79'); box(g, 60, 330, 1160, 410, 34, '#3a150a'); g.lineWidth = 18; g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#ff9c79'; g.beginPath(); [[110, 470], [270, 470], [310, 390], [370, 560], [420, 470], [470, 470]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([4, 36]); g.beginPath(); g.moveTo(510, 470); g.lineTo(760, 470); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#7ff0b2'; g.beginPath(); [[800, 470], [900, 470], [940, 390], [1000, 560], [1050, 470], [1170, 470]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); say(g, 'Stopped', 110, 680, 62, '#ffc2a8'); say(g, 'Cause found', 640, 680, 62, '#fff', 'center'); say(g, 'Running', 1170, 680, 62, '#7ff0b2', 'right') };
const tex = [];
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); stage.querySelector('.pic3d').append(canvas);
const api = mount(canvas, r => {
  r.shadowMap.enabled = true; tex.push(sheet(screen), sheet(business), sheet(support));
  const scene = new Scene(), camera = new OrthographicCamera(-5, 5, 5, -5, .1, 80), all = new Group(); scene.add(all); camera.position.set(8.5, 12.5, 14); camera.lookAt(0, 0, 0);
  const hemi = new HemisphereLight(0xffffff, 0xb9c2cc, 2.1), sun = new DirectionalLight(0xffffff, 2.2); sun.position.set(4, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -8 }); scene.add(hemi, sun);
  const leds = [], layers = ['#344fb8', '#d8633d', '#2b8c9e', '#d99a1c'].map((c, i) => { const g = new Group(), m = []; const std = x => { const q = new MeshStandardMaterial({ color: x, roughness: .6, transparent: true }); m.push(q); return q };
    const add = (geo, q, x, y, z) => { const o = new Mesh(geo, q); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o };
    add(new RoundedBoxGeometry(W + .16, .2, D + .16, 4, .09), std(c), 0, 0, 0);
    if (i !== 2) { const q = new MeshBasicMaterial({ map: tex[[0, 2, , 1][i]], transparent: true }); m.push(q); const p = add(new PlaneGeometry(W, D), q, 0, .106, 0); p.rotation.x = -Math.PI / 2; p.castShadow = p.receiveShadow = false }
    else { const body = std('#123f4b'), face = std('#e4f6f8'); [-1.75, 0, 1.75].forEach((x, n) => { add(new RoundedBoxGeometry(1.4, .78, 1.9, 3, .06), body, x, .49, .35); for (let s = 0; s < 3; s++) { add(new RoundedBoxGeometry(.72, .09, .03, 1, .01), face, x - .2, .28 + s * .22, 1.31); const l = new MeshBasicMaterial({ color: '#7ff0b2', transparent: true }); m.push(l); leds.push([l, n * 1.7 + s]); const o = add(new SphereGeometry(.055, 12, 8), l, x + .48, .28 + s * .22, 1.31); o.castShadow = false } }) }
    all.add(g); return { g, m, o: 1, y: 0 } });
  const dot = new Mesh(new SphereGeometry(.13, 20, 14), new MeshBasicMaterial({ color: '#2d48b8' })); all.add(dot);
  let sel = -1, spin = 0; const at = (i, open) => (1.5 - i) * (.24 + (GAP - .24) * open);
  const pins = (w, h) => stage.querySelectorAll('[data-area]').forEach(e => { const i = +e.dataset.area; if (!wide.matches) { e.parentNode.style.top = ''; return } const p = new Vector3(W / 2, at(i, 1), -D / 2).project(camera); e.parentNode.style.top = (1 - p.y) / 2 * h + 'px' });
  const s = { rest: 14, start: 3.2, ready: Promise.all([shot, document.fonts?.ready]), scene, camera, select(i) { sel = i },
    resize(w, h) { const v = Math.max(9.6, (wide.matches ? 10.6 : 7) * h / w), a = v * w / h, off = wide.matches ? a * .5 - 3.5 : 0; camera.left = -a / 2 + off; camera.right = a / 2 + off; camera.top = v / 2; camera.bottom = -v / 2; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); pins(w, h) },
    theme(d) { hemi.intensity = d ? 1.3 : 2.1; sun.intensity = d ? 1.7 : 2.2; dot.material.color.set(d ? '#ffffff' : '#2d48b8') },
    frame(t, k, p) { const still1 = k === 1, ease = u => 1 - (1 - u) ** 3, drop = i => still1 ? 1 : ease(Math.min(1, Math.max(0, (t - .5 - (3 - i) * .3) / .9))); // bottom layer lands first
      r.shadowMap.autoUpdate = still1 || t < 3.6 || layers.some((f, i) => Math.abs(f.o - (sel < 0 || sel === i ? 1 : .25)) > .01);
      layers.forEach((f, i) => { const e = drop(i); f.y = at(i, 1) + (1 - e) * 3.2 + (sel === i ? .16 : 0); f.g.position.y += still1 ? f.y - f.g.position.y : (f.y - f.g.position.y) * .25; const o = sel < 0 || sel === i ? 1 : .25; f.o += (o - f.o) * k; f.m.forEach(q => { q.opacity = f.o * e; q.depthWrite = f.o * e > .6 }); f.g.children.forEach(c => { if (c.geometry.type !== 'PlaneGeometry') c.castShadow = f.o > .6 }) });
      layers[2].g.children.slice(1).forEach(c => { c.userData.y ??= c.position.y; const q = Math.min(1, Math.max(0, drop(2) * 2 - 1)); c.visible = q > .02; c.scale.y = Math.max(q, .02); c.position.y = .1 + (c.userData.y - .1) * q });
      leds.forEach(([l, n]) => { l.opacity *= still1 || Math.sin(t * 3 + n * 2.1) > -.6 ? 1 : .2 });
      const c = (t - 3.2) / 5 % 1, go = !still1 && t > 3.2 && sel < 0, z = c < .5 ? c * 2 : 2 - c * 2; dot.visible = go; dot.position.set(-W / 2 - .32, at(0, 1) + (at(3, 1) - at(0, 1)) * (z * z * (3 - 2 * z)), D / 2 + .1); spin += (p.x * .1 - spin) * k * .6; all.rotation.y = spin } };
  // A still scene has to redraw when a picture arrives.
  tex.forEach(x => x.onready = () => still.matches && requestAnimationFrame(() => { s.frame(0, 1, { x: 0 }); r.render(scene, camera) })); return s;
});
// The labels are plain boxes until the scene can answer them; now they act as buttons that pick a layer. Swapping in real
// button elements would count as a layout shift, so the boxes take the button role and keys instead.
// Under 601px the canvas hides and the scene stops answering, so the labels go back to plain boxes, and come back as buttons when wide again.
const items = api ? [...stage.querySelectorAll('[data-area]')] : [], roomy = matchMedia('(min-width:37.5625em)');
const set = i => { items.forEach(e => roomy.matches && e.setAttribute('aria-pressed', +e.dataset.area === i)); api.select(i) }; let held = -1;
const buttons = () => { held = -1; items.forEach(e => { if (roomy.matches) { e.setAttribute('role', 'button'); e.tabIndex = 0 } else ['role', 'tabindex', 'aria-pressed'].forEach(a => e.removeAttribute(a)) }); if (api) set(-1) };
buttons(); roomy.addEventListener('change', buttons);
items.forEach(e => { const i = +e.dataset.area, live = f => v => roomy.matches && f(v);
  e.onkeydown = live(v => { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); e.click() } });
  e.onclick = live(() => { held = held === i ? -1 : i; set(held) }); e.onpointerenter = live(v => v.pointerType === 'mouse' && set(i)); e.onpointerleave = live(v => v.pointerType === 'mouse' && set(held)) });
