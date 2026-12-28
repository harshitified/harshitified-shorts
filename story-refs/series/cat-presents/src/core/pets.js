// PETS + PRESENTS (2026-12-28, "My Cat Brings Me What I'll Need"): an original blocky cat in the Block Town look,
// plus the everyday props the cats leave on doormats.
//   const c = new Cat({ fur, stripe, socks, eye, bells }); c.at(x, y, z).turn(deg).set({ pose, mood, phase, tail, headYaw, headTilt, meow, bells })
//     pose: stand│walk│sit│loaf (lying, paws tucked)   mood: open│happy│closed│sad│shock│sly
//     bells: how many of the 9 collar bells still glow (the rest are dull grey)
//   props: doormat(), umbrella(open), tire(), ladder(len), pencil(), bandage(), sandwich(), glasses(), raincoat(), sleepingBag(),
//          flashlight(on), fishBag(), giftBox(col), bench(), sprinkler(), bike(), bed(), pines(scene, x0, x1)
import * as THREE from 'three';
import { mat, canvasTex } from './world.js';
import { roundedBox } from './blocky.js';

const R = Math.PI / 180;
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(roundedBox(w, h, d, r, 3), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x = 0, y = 0, z = 0, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const plastic = (o) => new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, ...o });
const glow = (col, k = 2) => new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k });
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

let CAT_ID = 0;
function furTex(fur, stripe, key) {
  return canvasTex('fur' + key + fur + stripe, 128, 128, (g) => {
    g.fillStyle = fur; g.fillRect(0, 0, 128, 128);
    if (stripe) { g.fillStyle = stripe; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(0, 8 + i * 26); g.quadraticCurveTo(64, 20 + i * 26, 128, 6 + i * 26); g.lineTo(128, 16 + i * 26); g.quadraticCurveTo(64, 30 + i * 26, 0, 18 + i * 26); g.fill(); } }
  });
}

/** draw the cat face on a 256 canvas */
function drawCatFace(g, st, L) {
  const S = 256; g.clearRect(0, 0, S, S);
  g.fillStyle = L.fur; g.fillRect(0, 0, S, S);
  if (L.stripe) { g.fillStyle = L.stripe; [[-26, 0], [0, -4], [26, 0]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(128 + dx - 7, 10 + dy); g.lineTo(128 + dx + 7, 10 + dy); g.lineTo(128 + dx + 3, 52 + dy); g.lineTo(128 + dx - 3, 52 + dy); g.fill(); }); }
  // white muzzle
  g.fillStyle = L.muzzle; g.beginPath(); g.ellipse(128, 196, 70, 52, 0, 0, 7); g.fill();
  const ey = 118, ex = 62, mood = st.mood || 'open', blink = st.blink > 0.5;
  const eye = (x, side) => {
    g.save(); g.translate(x, ey);
    if (mood === 'closed' || blink) { g.strokeStyle = '#1B1622'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(0, -8, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.restore(); return; }
    if (mood === 'happy') { g.strokeStyle = '#1B1622'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(0, 10, 22, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); g.restore(); return; }
    const rx = mood === 'shock' ? 30 : mood === 'sad' ? 30 : 27, ry = mood === 'shock' ? 34 : mood === 'sly' ? 16 : 31;
    g.fillStyle = '#1B1622'; g.beginPath(); g.ellipse(0, 0, rx + 5, ry + 5, 0, 0, 7); g.fill();
    g.fillStyle = L.eye; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill();
    const lx = (st.look?.[0] || 0) * 8, ly = (st.look?.[1] || 0) * 8;
    g.fillStyle = '#120E16'; g.beginPath(); if (mood === 'shock' || mood === 'sad') g.ellipse(lx, ly, 17, 21, 0, 0, 7); else g.ellipse(lx, ly, 7, ry - 6, 0, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(lx - 9, ly - 12, 7, 0, 7); g.fill(); g.beginPath(); g.arc(lx + 8, ly + 9, 3.5, 0, 7); g.fill();
    if (mood === 'sad') { g.fillStyle = L.fur; g.beginPath(); g.moveTo(-40, -42); g.lineTo(40, -42); g.lineTo(side > 0 ? 40 : -40, -10); g.lineTo(side > 0 ? -40 : 40, -34); g.fill(); }
    if (mood === 'sly') { g.fillStyle = L.fur; g.fillRect(-40, -44, 80, 26); }
    g.restore();
  };
  eye(128 - ex, -1); eye(128 + ex, 1);
  // nose + mouth
  g.fillStyle = '#F08AA0'; g.beginPath(); g.moveTo(112, 162); g.lineTo(144, 162); g.lineTo(128, 180); g.fill();
  g.strokeStyle = '#1B1622'; g.lineWidth = 5; g.lineCap = 'round';
  if (st.meow > 0.05) { const h = 14 + 22 * st.meow; g.fillStyle = '#3A1A22'; g.beginPath(); g.ellipse(128, 196 + h / 2, 16, h / 2, 0, 0, 7); g.fill(); g.fillStyle = '#F07A8C'; g.beginPath(); g.ellipse(128, 198 + h * 0.75, 10, h / 4, 0, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(128, 180); g.quadraticCurveTo(116, 198, 102, 188); g.moveTo(128, 180); g.quadraticCurveTo(140, 198, 154, 188); g.stroke(); }
  // whiskers
  g.strokeStyle = 'rgba(40,30,40,0.75)'; g.lineWidth = 3;
  [-1, 1].forEach((s) => [-10, 2, 14].forEach((dy) => { g.beginPath(); g.moveTo(128 + s * 52, 184 + dy * 0.6); g.lineTo(128 + s * 124, 172 + dy * 1.6); g.stroke(); }));
  if (st.tears) { g.fillStyle = '#7FD3FF'; [[128 - ex + 18, ey + 36], [128 + ex - 18, ey + 36]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 10, 0, 0, 7); g.fill(); }); }
}

export class Cat {
  constructor(look = {}, { scale = 1.55 } = {}) {
    const L = this.look = { fur: '#F08A2E', stripe: '#C8601A', muzzle: '#FFF4E6', socks: '#FFFFFF', eye: '#8FE06A', collar: '#D8343F', bells: 9, ...look };
    this.id = CAT_ID++;
    this.group = new THREE.Group(); this.root = new THREE.Group(); this.group.add(this.root); this.group.scale.setScalar(scale);
    const fm = plastic({ map: furTex(L.fur, L.stripe, this.id % 3), roughness: 0.75 }), plain = plastic({ color: L.fur, roughness: 0.75 });
    const sock = plastic({ color: L.socks, roughness: 0.75 }), belly = plastic({ color: L.muzzle, roughness: 0.75 });
    // hip pivot near the rump
    this.hip = new THREE.Group(); this.hip.position.set(0, 0.24, -0.2); this.root.add(this.hip);
    rbox(0.34, 0.28, 0.62, 0.09, [plain, plain, fm, belly, plain, plain], 0, 0.08, 0.2, this.hip);
    // legs: pivot at the top
    const leg = (x, z, parent, py) => { const p = new THREE.Group(); p.position.set(x, py, z); parent.add(p); rbox(0.1, 0.16, 0.11, 0.03, plain, 0, -0.07, 0, p); rbox(0.11, 0.1, 0.13, 0.035, sock, 0, -0.18, 0.01, p); return p; };
    this.front = [-0.1, 0.1].map((x) => leg(x, 0.4, this.hip, 0.0));
    this.rear = [-0.1, 0.1].map((x) => leg(x, -0.16, this.root, 0.22));
    // neck + head
    this.neck = new THREE.Group(); this.neck.position.set(0, 0.2, 0.46); this.hip.add(this.neck);
    this.head = new THREE.Group(); this.head.position.set(0, 0.12, 0.06); this.neck.add(this.head);
    rbox(0.36, 0.31, 0.3, 0.09, plain, 0, 0, 0, this.head);
    this.faceCanvas = document.createElement('canvas'); this.faceCanvas.width = this.faceCanvas.height = 256; this.faceCtx = this.faceCanvas.getContext('2d');
    this.faceTex = new THREE.CanvasTexture(this.faceCanvas); this.faceTex.colorSpace = THREE.SRGBColorSpace; this.faceTex.anisotropy = 4;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.29), new THREE.MeshStandardMaterial({ map: this.faceTex, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); face.position.z = 0.151; this.head.add(face);
    // ears
    const inner = plastic({ color: '#F4A6B6' });
    [-1, 1].forEach((s) => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 4), plain); e.position.set(s * 0.11, 0.2, -0.02); e.rotation.set(0, Math.PI / 4, s * -0.22); e.castShadow = true; this.head.add(e); const ei = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 4), inner); ei.position.set(s * 0.11, 0.19, 0.012); ei.rotation.set(0, Math.PI / 4, s * -0.22); this.head.add(ei); });
    // collar + nine bells
    const col = cyl(0.165, 0.165, 0.045, plastic({ color: L.collar, roughness: 0.4 }), 0, -0.13, -0.02, this.head, 20);
    this.bellOn = new THREE.MeshStandardMaterial({ color: '#FFD23A', emissive: '#FFB020', emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.25 });
    this.bellOff = new THREE.MeshStandardMaterial({ color: '#8E8A86', metalness: 0.3, roughness: 0.7 });
    this.bells = [];
    for (let i = 0; i < 9; i++) { const a = (-60 + i * 15) * R; const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), this.bellOn); b.position.set(Math.sin(a) * 0.175, -0.165, Math.cos(a) * 0.175 - 0.02); this.head.add(b); this.bells.push(b); }
    // tail: 6 segments chained from the rump
    this.tail = []; let parent = this.hip; const seg0 = new THREE.Group(); seg0.position.set(0, 0.14, -0.1); this.hip.add(seg0); parent = seg0;
    for (let i = 0; i < 6; i++) { const s = new THREE.Group(); if (i) s.position.y = 0.09; parent.add(s); rbox(0.075 - i * 0.004, 0.11, 0.075 - i * 0.004, 0.03, i === 5 && L.tailTip ? plastic({ color: L.tailTip }) : plain, 0, 0.045, 0, s); this.tail.push(s); parent = s; }
    this.faceKey = ''; this.baseTurn = 0; this.set({});
  }
  at(x, y = 0, z = 0) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.baseTurn = deg; this.group.rotation.y = deg * R; return this; }
  faceTo(x, z) { const p = this.group.position; return this.turn(Math.atan2(x - p.x, z - p.z) / R); }
  set(st = {}) {
    const S = { pose: 'sit', mood: 'open', look: [0, 0], blink: 0, meow: 0, phase: 0, tail: 0, headYaw: 0, headTilt: 0, headPitch: 0, bells: this.look.bells, t: 0, ...st };
    const key = [S.mood, S.look.map((v) => v.toFixed(1)).join(','), S.blink > 0.5 ? 1 : 0, (S.meow || 0).toFixed(1), S.tears ? 1 : 0].join('|');
    if (key !== this.faceKey) { this.faceKey = key; drawCatFace(this.faceCtx, S, this.look); this.faceTex.needsUpdate = true; }
    this.bells.forEach((b, i) => { b.material = Math.abs(i - 4) <= (S.bells - 1) / 2 + 0.01 || (S.bells >= 9) ? this.bellOn : this.bellOff; });
    if (S.bells < 9) this.bells.forEach((b, i) => { b.material = i < S.bells ? this.bellOn : this.bellOff; });
    const sit = S.pose === 'sit', loaf = S.pose === 'loaf', walk = S.pose === 'walk', sw = Math.sin(S.phase);
    this.root.position.y = loaf ? -0.12 : sit ? -0.08 : (walk ? Math.abs(Math.cos(S.phase)) * 0.015 : 0);
    this.hip.rotation.x = sit ? -38 * R : 0;
    this.front.forEach((l, i) => { l.rotation.x = sit ? 38 * R : loaf ? -88 * R : walk ? (i ? sw : -sw) * 28 * R : 0; l.scale.y = sit ? 2.25 : 1; });
    this.rear.forEach((l, i) => { l.rotation.x = sit ? -86 * R : loaf ? 88 * R : walk ? (i ? -sw : sw) * 28 * R : 0; });
    this.neck.rotation.x = (sit ? 38 * R : 0) + (loaf ? 14 * R : 0) + S.headPitch * R;
    this.head.rotation.y = S.headYaw * R; this.head.rotation.z = -S.headTilt * R;
    const tw = S.tail;
    this.tail.forEach((s, i) => { s.rotation.x = (i === 0 ? (loaf ? -80 : sit ? -95 : -25) : (loaf ? -12 : 14)) * R; s.rotation.z = Math.sin(S.t * 2.2 + i * 0.6) * (6 + 14 * tw) * R; });
    this.group.rotation.y = this.baseTurn * R;
    return this;
  }
}

/** a lively idle for a cat (breath, blink, tail sway) */
export function catAlive(c, t, seed = 0, extra = {}) {
  const s = t + seed * 1.7;
  return c.set({ t: s, blink: ((s + 1.8) % 3.6) < 0.13 ? 1 : 0, headTilt: Math.sin(s * 0.9) * 6, headYaw: Math.sin(s * 0.6) * 8, tail: 0.5, ...extra });
}

// ---------------------------------------------------------------- props (base at y 0, facing +z)
export function doormat(col = '#9A5A2E') {
  const t = canvasTex('mat' + col, 256, 128, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 128); g.strokeStyle = shade(col, 0.6); g.lineWidth = 8; g.strokeRect(10, 10, 236, 108); g.fillStyle = shade(col, 0.55); g.font = 'bold 44px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('WELCOME', 128, 80); });
  const g = new THREE.Group(); box(1.1, 0.04, 0.62, [mat({ color: col }), mat({ color: col }), mat({ map: t }), mat({ color: col }), mat({ color: col }), mat({ color: col })], 0, 0.02, 0, g); return g;
}
export function umbrella(open = false, col = '#F2C230') {
  const g = new THREE.Group(), m = plastic({ color: col });
  cyl(0.02, 0.02, 1.0, plastic({ color: '#2A2A33' }), 0, 0.5, 0, g, 8);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, Math.PI), plastic({ color: '#6A3A1E' })); hk.position.y = 0.0; hk.rotation.z = Math.PI; g.add(hk);
  if (open) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.32, 8, 1, true), new THREE.MeshStandardMaterial({ color: col, side: THREE.DoubleSide, roughness: 0.5 })); c.position.y = 1.08; c.castShadow = true; g.add(c); }
  else cyl(0.03, 0.09, 0.7, m, 0, 0.6, 0, g, 8);
  return g;
}
export function tire() { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.14, 10, 20), plastic({ color: '#22232A', roughness: 0.9 })); t.position.y = 0.48; t.castShadow = true; g.add(t); cyl(0.22, 0.22, 0.14, plastic({ color: '#B8BCC6', metalness: 0.5, roughness: 0.3 }), 0, 0.48, 0, g, 16).rotation.x = Math.PI / 2; return g; }
export function ladder(len = 3.2, col = '#C8C8CC') { const g = new THREE.Group(), m = plastic({ color: col, metalness: 0.4, roughness: 0.4 }); [-0.25, 0.25].forEach((x) => box(0.06, len, 0.08, m, x, len / 2, 0, g)); for (let y = 0.3; y < len; y += 0.35) box(0.5, 0.05, 0.06, m, 0, y, 0, g); return g; }
export function pencil() { const g = new THREE.Group(); const p = cyl(0.035, 0.035, 0.5, plastic({ color: '#F2C230' }), 0, 0.04, 0, g, 6); p.rotation.z = Math.PI / 2; const tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 6), plastic({ color: '#E8C89A' })); tip.rotation.z = -Math.PI / 2; tip.position.set(0.295, 0.04, 0); g.add(tip); const er = cyl(0.036, 0.036, 0.06, plastic({ color: '#F08AA0' }), -0.27, 0.04, 0, g, 6); er.rotation.z = Math.PI / 2; return g; }
export function bandage() { const g = new THREE.Group(); box(0.36, 0.02, 0.12, plastic({ color: '#E8B48A' }), 0, 0.01, 0, g); box(0.12, 0.024, 0.1, plastic({ color: '#FFF4E6' }), 0, 0.012, 0, g); return g; }
export function sandwich() { const g = new THREE.Group(); box(0.4, 0.06, 0.2, plastic({ color: '#E8C07A' }), 0, 0.03, 0, g); box(0.38, 0.04, 0.19, plastic({ color: '#F2E6CF' }), 0, 0.08, 0, g); box(0.42, 0.02, 0.21, plastic({ color: '#6CC84A' }), 0, 0.11, 0, g); box(0.4, 0.06, 0.2, plastic({ color: '#E8C07A' }), 0, 0.15, 0, g); return g; }
export function glasses() { const g = new THREE.Group(), m = plastic({ color: '#7A3A8A' }); [-0.09, 0.09].forEach((x) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 6, 16), m); r.position.set(x, 0.07, 0); g.add(r); }); box(0.05, 0.015, 0.015, m, 0, 0.08, 0, g); return g; }
export function raincoat() { const g = new THREE.Group(); rbox(0.75, 0.16, 0.55, 0.05, plastic({ color: '#F2C230' }), 0, 0.08, 0, g); box(0.2, 0.04, 0.1, plastic({ color: '#2A2A33' }), 0, 0.17, 0.12, g); return g; }
export function sleepingBag() { const g = new THREE.Group(); const c = cyl(0.26, 0.26, 0.9, plastic({ color: '#2FB06A' }), 0, 0.26, 0, g, 16); c.rotation.z = Math.PI / 2; [-0.25, 0.25].forEach((x) => { const s = cyl(0.265, 0.265, 0.05, plastic({ color: '#1E222C' }), x, 0.26, 0, g, 16); s.rotation.z = Math.PI / 2; }); return g; }
export function flashlight(on = false) { const g = new THREE.Group(); const b = cyl(0.06, 0.06, 0.4, plastic({ color: '#2E7BEA' }), 0, 0.07, 0, g, 12); b.rotation.z = Math.PI / 2; const h = cyl(0.1, 0.07, 0.12, plastic({ color: '#1E222C' }), 0.25, 0.07, 0, g, 12); h.rotation.z = Math.PI / 2; const lens = cyl(0.09, 0.09, 0.01, on ? glow('#FFF6C8', 3) : plastic({ color: '#CFE6FF' }), 0.315, 0.07, 0, g, 12); lens.rotation.z = Math.PI / 2; g.lens = lens; return g; }
export function fishBag() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshStandardMaterial({ color: '#9CD8FF', transparent: true, opacity: 0.5, roughness: 0.05 })); b.position.y = 0.16; g.add(b); const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), plastic({ color: '#F28C1A' })); f.scale.set(1.4, 1, 0.7); f.position.y = 0.15; g.add(f); box(0.04, 0.08, 0.04, plastic({ color: '#F2F2EE' }), 0, 0.34, 0, g); return g; }
export function giftBox(col = '#D8343F') { const g = new THREE.Group(); box(0.4, 0.32, 0.4, plastic({ color: col }), 0, 0.16, 0, g); box(0.42, 0.33, 0.07, plastic({ color: '#F2C230' }), 0, 0.165, 0, g); box(0.07, 0.33, 0.42, plastic({ color: '#F2C230' }), 0, 0.165, 0, g); return g; }
export function bench() { const g = new THREE.Group(), w = plastic({ color: '#B5703A' }), m = plastic({ color: '#2A2C32' }); box(2.0, 0.08, 0.5, w, 0, 0.55, 0, g); box(2.0, 0.4, 0.06, w, 0, 0.9, -0.24, g); [-0.9, 0.9].forEach((x) => { box(0.06, 0.55, 0.5, m, x, 0.27, 0, g); }); return g; }
/** sprinkler with animated water arcs: g.update(t, on) */
export function sprinkler() {
  const g = new THREE.Group(); cyl(0.06, 0.08, 0.15, plastic({ color: '#2A2C32' }), 0, 0.07, 0, g, 8);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshStandardMaterial({ color: '#BFE8FF', emissive: '#6FC8FF', emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }), 160);
  g.add(drops); const m4 = new THREE.Matrix4();
  g.update = (t, on = 1) => { for (let i = 0; i < 160; i++) { const a = (i % 16) / 16 * Math.PI * 2 + t * 0.6, f = ((t * 1.1 + i * 0.137) % 1), r = f * 2.6 * on, y = 0.15 + (2.2 * f - 2.4 * f * f) * 1.6 * on; m4.makeTranslation(Math.cos(a) * r, Math.max(0, y), Math.sin(a) * r); drops.setMatrixAt(i, m4); } drops.instanceMatrix.needsUpdate = true; drops.visible = on > 0.01; };
  return g;
}
export function bike(col = '#E0463A') { const g = new THREE.Group(), m = plastic({ color: col }), tm = plastic({ color: '#1E222C' }); [-0.55, 0.55].forEach((z) => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.04, 6, 20), tm); w.position.set(0, 0.35, z); w.rotation.y = Math.PI / 2; w.castShadow = true; g.add(w); }); const f1 = box(0.05, 0.05, 1.1, m, 0, 0.62, 0, g); const p = box(0.05, 0.5, 0.05, m, 0, 0.6, -0.3, g); box(0.18, 0.05, 0.3, tm, 0, 0.88, -0.32, g); box(0.5, 0.05, 0.05, tm, 0, 0.98, 0.45, g); box(0.05, 0.4, 0.05, m, 0, 0.78, 0.45, g); return g; }
export function bed(col = '#6A8AE8') { const g = new THREE.Group(); box(1.6, 0.4, 2.4, plastic({ color: '#B5703A' }), 0, 0.2, 0, g); box(1.5, 0.2, 2.3, plastic({ color: '#F4F0E8' }), 0, 0.5, 0, g); box(1.52, 0.12, 1.6, plastic({ color: col }), 0, 0.62, 0.35, g); box(0.9, 0.18, 0.45, plastic({ color: '#FFFFFF' }), 0, 0.68, -0.85, g); box(1.6, 1.0, 0.12, plastic({ color: '#B5703A' }), 0, 0.7, -1.2, g); return g; }
/** a dark wall of pines across the road at the end of the street (x0..x1) */
export function pines(scene, x0 = 40, x1 = 62, zs = [-16, 16]) {
  const g = new THREE.Group(), tr = plastic({ color: '#3A2618' }), lf = [plastic({ color: '#1F4A2E', roughness: 0.9 }), plastic({ color: '#2A5A34', roughness: 0.9 }), plastic({ color: '#173A26', roughness: 0.9 })];
  let i = 0; for (let x = x0; x < x1; x += 2.2) for (let z = zs[0]; z <= zs[1]; z += 2.4) { i++; const j = Math.sin(i * 12.9898) * 43758.5; const r = j - Math.floor(j); const s = 1.2 + r * 1.1; const px = x + (r - 0.5) * 1.6, pz = z + (r * 7 % 1 - 0.5) * 1.6; cyl(0.15 * s, 0.22 * s, 1.4 * s, tr, px, 0.7 * s, pz, g, 6); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.3 - k * 0.3) * s, 1.6 * s, 7), lf[(i + k) % 3]); c.position.set(px, (1.6 + k * 1.0) * s, pz); c.castShadow = true; g.add(c); } }
  scene.add(g); return g;
}
