// Block Town people v2 (2026-12-12, "character model quality" upgrade): chunky blocky 3D toy people with a big, expressive
// drawn face wrapped onto the head, sculpted hair, mitten hands, a soft toon outline and satin (not glassy) materials.
// The API is unchanged from v1, so every shot written for v1 still works.
//   const p = new Blocky(look, { scale })   ·  scene.add(p.group)  ·  p.at(x, y, z)  ·  p.turn(deg) / p.faceTo(x, z)
//   p.set(state)  (call every frame; cheap — the face redraws only when the expression changes)
// look  = { skin, shirt, outfit: tee│hoodie│shirt│jacket│uniform│coat│dress, accent, pattern: none│stripes│plaid│star│number,
//           pants, shoes, sleeves: long│short, hair: none│buzz│spiky│swoop│bob│long│curly│bun, hairCol, eyeCol,
//           hat: none│cap│beanie│ranger│top│helmet│hood, hatCol, face: [glasses, mustache, beard, freckles, blush, bandage],
//           outline: true }
// state = { mood: neutral│happy│grin│laugh│shock│scared│worried│angry│sad│smug│sly│tired│dizzy, look: [dx, dy], blink, talk,
//           armL / armR: [raise°, out°] (0 = hanging, 90 = forward, 180 = straight up; out = sideways),
//           legs: stand│walk│run│sit, phase, lean°, turn° (adds to .turn), headYaw°, headTilt°, bob (m), jump (m), sweat, tears }
import * as THREE from 'three';

const R = Math.PI / 180;
export const INK = '#1B1622';
export const SKINS = ['#F3CFA6', '#E7B58A', '#C98C5E', '#9A6440', '#6E4630', '#F6DCC2'];
const EYES = ['#5A3A22', '#3E6FA8', '#4E7A3A', '#6A4A2A', '#3A2A1E', '#7A5A9A'];

/** a box with rounded edges (r = corner radius) */
export function roundedBox(w, h, d, r = 0.08, seg = 5) {
  const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), inner = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = new THREE.Vector3(THREE.MathUtils.clamp(v.x, -inner.x, inner.x), THREE.MathUtils.clamp(v.y, -inner.y, inner.y), THREE.MathUtils.clamp(v.z, -inner.z, inner.z));
    const n = v.clone().sub(c); if (n.lengthSq() > 1e-9) n.normalize().multiplyScalar(r); v.copy(c).add(n); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
// satin toy plastic: soft highlight, no glassy shine (v2). Skin is a touch smoother than cloth.
const plastic = (o = {}) => new THREE.MeshStandardMaterial({ metalness: 0, envMapIntensity: 1.1, ...o, roughness: o.roughness ?? 0.55 });
const skinMat = (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.48, metalness: 0, envMapIntensity: 1.0 });
const hairMat = (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.62, metalness: 0, envMapIntensity: 0.9 });
// creatures stay matte and dark: no toy shine on the scary things
const matte = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mesh(geo, m, x = 0, y = 0, z = 0, parent) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; if (parent) parent.add(o); return o; }

// soft toon outline: the mesh drawn again from the back, pushed out along its normals (rounded boxes have smooth normals)
const OUTLINE = new THREE.ShaderMaterial({
  uniforms: { uCol: { value: new THREE.Color('#1B1622') }, uW: { value: 0.014 } }, side: THREE.BackSide,
  vertexShader: 'uniform float uW; void main(){ vec3 p = position + normal * uW; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 1.0); }',
});
function addOutlines(root) {
  const list = []; root.traverse((o) => { if (o.isMesh && !o.userData.noOutline) list.push(o); });
  list.forEach((o) => { const ol = new THREE.Mesh(o.geometry, OUTLINE); ol.castShadow = false; ol.receiveShadow = false; ol.userData.noOutline = true; o.add(ol); });
}

// ---------------------------------------------------------------- the face (drawn, 512 x 512, transparent; wrapped on the head front)
const EX = [168, 344], EY = 228, MX = 256, MY = 372;
function brows(g, m, look) {
  const tilt = { neutral: [0, 0], happy: [-5, -5], grin: [-4, -4], laugh: [-10, -10], shock: [-22, -22], scared: [-14, -14], worried: [16, -16], angry: [-18, 18], sad: [18, -18], smug: [-12, 6], sly: [8, -10], tired: [10, 10], dizzy: [6, -6] }[m] || [0, 0];
  const lift = m === 'shock' ? -30 : m === 'scared' ? -22 : m === 'angry' ? 8 : 0;
  g.fillStyle = look.hair && look.hair !== 'none' ? shade(look.hairCol || '#3B2A20', 0.62) : INK;
  EX.forEach((x, i) => {
    const s = i ? 1 : -1, t = tilt[i], y0 = EY - 92 + lift;
    // inner end (toward the nose) is thick, the outer end tapers
    const ix = x - s * 50, ox = x + s * 52, iy = y0 + (i ? -t : t) * -0.5 * s * s, oy = y0 - (i ? -t : t) * -0.5;
    const innerY = y0 + (s < 0 ? -t : t) * 0.6 * s, outerY = y0 - (s < 0 ? -t : t) * 0.6 * s;
    g.beginPath(); g.moveTo(ix, innerY - 13); g.quadraticCurveTo(x, Math.min(innerY, outerY) - 22, ox, outerY - 4); g.quadraticCurveTo(ox + s * 4, outerY + 4, ox - s * 6, outerY + 5);
    g.quadraticCurveTo(x, Math.min(innerY, outerY) - 2, ix, innerY + 11); g.closePath(); g.fill();
  });
}
function eye(g, x, m, st, look, i) {
  const [lx, ly] = st.look || [0, 0], blink = st.blink || 0;
  g.strokeStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
  if (m === 'dizzy') { g.lineWidth = 10; g.beginPath(); for (let a = 0; a < 15; a += 0.3) g.lineTo(x + Math.cos(a + i) * a * 3.1, EY + Math.sin(a + i) * a * 3.1); g.stroke(); return; }
  if (m === 'laugh' || (m === 'happy' && blink < 0.5) || (m === 'grin' && blink > 0.5)) { g.lineWidth = 17; g.beginPath(); g.arc(x, EY + 22, 40, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); return; }
  if (blink > 0.5) { g.lineWidth = 15; g.beginPath(); g.moveTo(x - 40, EY + 6); g.quadraticCurveTo(x, EY + 26, x + 40, EY + 6); g.stroke(); return; }
  const big = m === 'shock' ? 1.22 : m === 'scared' ? 1.16 : 1, rx = 46 * big, ry = 56 * big;
  // white of the eye with a soft lower shadow
  g.save(); g.beginPath(); g.ellipse(x, EY, rx, ry, 0, 0, 7); g.clip();
  g.fillStyle = '#FFFFFF'; g.fillRect(x - rx, EY - ry, rx * 2, ry * 2);
  g.fillStyle = 'rgba(120,130,170,0.18)'; g.beginPath(); g.ellipse(x, EY - ry * 0.9, rx * 1.1, ry * 0.55, 0, 0, 7); g.fill();
  // iris + pupil + catchlights
  const ir = m === 'scared' ? 24 : m === 'shock' ? 27 : 33, px = x + lx * 18, py = EY + 6 + ly * 18;
  const col = look.eyeCol || EYES[(look.skin ? look.skin.charCodeAt(2) : 0) % EYES.length];
  const gr = g.createRadialGradient(px, py - ir * 0.3, ir * 0.2, px, py, ir); gr.addColorStop(0, shade(col, 1.55)); gr.addColorStop(1, shade(col, 0.8));
  g.fillStyle = gr; g.beginPath(); g.arc(px, py, ir, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(px, py, ir * (m === 'scared' ? 0.42 : 0.52), 0, 7); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(px + ir * 0.34, py - ir * 0.36, ir * 0.3, 0, 7); g.fill(); g.beginPath(); g.arc(px - ir * 0.3, py + ir * 0.34, ir * 0.13, 0, 7); g.fill();
  // half-closed lids (tired, smug, sly, angry)
  const lid = { tired: 0.55, smug: 0.42, sly: 0.42, angry: 0.28 }[m] || 0;
  if (lid) { g.fillStyle = look.skin || SKINS[0]; g.fillRect(x - rx - 2, EY - ry - 2, rx * 2 + 4, ry * 2 * lid + 2); }
  g.restore();
  // outline: thin all round, a thick upper lid line
  g.lineWidth = 7; g.beginPath(); g.ellipse(x, EY, rx, ry, 0, 0, 7); g.stroke();
  g.lineWidth = 13; g.beginPath();
  if (lid) { const yl = EY - ry + ry * 2 * lid; g.moveTo(x - rx, yl); g.lineTo(x + rx, yl); }
  else g.ellipse(x, EY, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92);
  g.stroke();
}
function mouth(g, m, st) {
  const talk = st.talk || 0, open = Math.max(talk, m === 'shock' ? 1 : m === 'laugh' ? 0.9 : m === 'grin' ? 0.55 : m === 'scared' ? 0.55 : 0);
  g.strokeStyle = INK; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round';
  const inside = (path) => { g.save(); path(); g.fillStyle = '#5A1C2C'; g.fill(); g.clip(); g.fillStyle = '#E86A7E'; g.beginPath(); g.ellipse(MX, MY + 70, 60, 34, 0, 0, 7); g.fill(); g.restore(); path(); g.stroke(); };
  if (m === 'grin' || m === 'laugh') {
    const d = 46 + open * 30, P = () => { g.beginPath(); g.moveTo(MX - 92, MY - 18); g.quadraticCurveTo(MX, MY - 4, MX + 92, MY - 18); g.quadraticCurveTo(MX + 74, MY + d, MX, MY + d + 6); g.quadraticCurveTo(MX - 74, MY + d, MX - 92, MY - 18); g.closePath(); };
    inside(P); g.save(); P(); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(MX - 100, MY - 30, 200, 32); g.restore(); P(); g.stroke();
  } else if (m === 'scared' || m === 'worried' && talk > 0.3) {
    const P = () => { g.beginPath(); g.moveTo(MX - 50, MY + 18); g.quadraticCurveTo(MX, MY - 14, MX + 50, MY + 18); g.quadraticCurveTo(MX + 40, MY + 30 + open * 26, MX, MY + 32 + open * 28); g.quadraticCurveTo(MX - 40, MY + 30 + open * 26, MX - 50, MY + 18); g.closePath(); };
    inside(P); g.save(); P(); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(MX - 60, MY - 20, 120, 34); g.restore(); P(); g.stroke();
  } else if (open > 0.05) {
    const P = () => { g.beginPath(); g.ellipse(MX, MY + 12, 26 + open * 16, 10 + open * 38, 0, 0, 7); };
    inside(P);
  } else if (m === 'happy' || m === 'smug' || m === 'sly') {
    g.beginPath(); if (m === 'happy') { g.moveTo(MX - 62, MY - 4); g.quadraticCurveTo(MX, MY + 52, MX + 62, MY - 4); } else { g.moveTo(MX - 50, MY + 16); g.quadraticCurveTo(MX + 10, MY + 34, MX + 60, MY - 10); } g.stroke();
    g.lineWidth = 7; [[-66, -8], [66, -8]].forEach(([dx, dy], k) => { if (m !== 'happy' && k === 0) return; g.beginPath(); g.arc(MX + dx, MY + dy, 8, k ? Math.PI * 0.6 : Math.PI * 1.4, k ? Math.PI * 1.4 : Math.PI * 2.6, k === 0); g.stroke(); });
  } else if (m === 'sad' || m === 'worried') {
    g.beginPath(); if (m === 'sad') { g.moveTo(MX - 48, MY + 28); g.quadraticCurveTo(MX, MY - 12, MX + 48, MY + 28); } else { g.moveTo(MX - 46, MY + 18); g.bezierCurveTo(MX - 20, MY - 4, MX + 10, MY + 30, MX + 46, MY + 8); } g.stroke();
  } else if (m === 'angry') {
    const P = () => { g.beginPath(); g.roundRect(MX - 56, MY - 6, 112, 40, 14); };
    g.fillStyle = '#FFFFFF'; P(); g.fill(); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(MX - 52, MY + 14); g.lineTo(MX + 52, MY + 14); g.stroke();
  } else if (m === 'tired' || m === 'dizzy') { g.beginPath(); g.moveTo(MX - 34, MY + 14); g.quadraticCurveTo(MX, MY + 4, MX + 34, MY + 16); g.stroke(); }
  else { g.beginPath(); g.moveTo(MX - 38, MY + 8); g.quadraticCurveTo(MX, MY + 22, MX + 38, MY + 8); g.stroke(); }
}
/** draw a Block Town face (512 x 512). Also used flat on the style sheet (it scales to any canvas via g.scale). */
export function drawFace(g, st = {}, look = {}, size = 512) {
  const m = st.mood || 'neutral', F = look.face || [], skin = look.skin || SKINS[0];
  g.save(); if (size !== 512) g.scale(size / 512, size / 512);
  g.lineCap = 'round'; g.lineJoin = 'round';
  // cheeks: always a soft warm flush (stronger for blush / laugh)
  const bl = F.includes('blush') || m === 'laugh' ? 0.5 : m === 'angry' ? 0.35 : 0.2;
  [MX - 150, MX + 150].forEach((x) => { const gr = g.createRadialGradient(x, 318, 4, x, 318, 58); gr.addColorStop(0, `rgba(235,95,105,${bl})`); gr.addColorStop(1, 'rgba(235,95,105,0)'); g.fillStyle = gr; g.fillRect(x - 60, 258, 120, 120); });
  brows(g, m, look);
  EX.forEach((x, i) => eye(g, x, m, st, look, i));
  // a small soft nose
  g.strokeStyle = shade(skin, 0.68); g.lineWidth = 8; g.beginPath(); g.moveTo(MX - 14, 312); g.quadraticCurveTo(MX, 324, MX + 14, 312); g.stroke();
  mouth(g, m, st);
  if (F.includes('freckles')) { g.fillStyle = shade(skin, 0.66); [[-128, 300], [-104, 318], [-140, 326], [-112, 290], [104, 318], [128, 300], [140, 326], [112, 290]].forEach(([x, y]) => { g.beginPath(); g.arc(MX + x, y, 6, 0, 7); g.fill(); }); }
  if (F.includes('mustache')) { g.fillStyle = look.hairCol || '#3B2A20'; g.beginPath(); g.moveTo(MX - 88, MY - 6); g.quadraticCurveTo(MX - 40, MY - 66, MX, MY - 34); g.quadraticCurveTo(MX + 40, MY - 66, MX + 88, MY - 6); g.quadraticCurveTo(MX + 40, MY - 30, MX, MY - 20); g.quadraticCurveTo(MX - 40, MY - 30, MX - 88, MY - 6); g.fill(); }
  if (F.includes('beard')) { g.fillStyle = look.hairCol || '#3B2A20'; g.globalAlpha = 0.95; g.beginPath(); g.moveTo(40, 290); g.quadraticCurveTo(70, 500, 256, 512); g.quadraticCurveTo(442, 500, 472, 290); g.quadraticCurveTo(420, 470, 256, 452); g.quadraticCurveTo(92, 470, 40, 290); g.fill(); g.globalAlpha = 1; }
  if (F.includes('glasses')) { g.strokeStyle = INK; g.lineWidth = 12; EX.forEach((x) => { g.beginPath(); g.roundRect(x - 68, EY - 62, 136, 120, 26); g.stroke(); }); g.beginPath(); g.moveTo(236, EY - 8); g.lineTo(276, EY - 8); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.18)'; EX.forEach((x) => { g.beginPath(); g.moveTo(x - 50, EY + 30); g.lineTo(x - 10, EY - 50); g.lineTo(x + 10, EY - 50); g.lineTo(x - 30, EY + 30); g.fill(); }); }
  if (F.includes('bandage')) { g.save(); g.translate(392, 300); g.rotate(-0.5); g.fillStyle = '#F2E6CF'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(-60, -20, 120, 40, 16); g.fill(); g.stroke(); g.restore(); }
  if (st.sweat) { g.fillStyle = '#8FDBF8'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(452, 70); g.quadraticCurveTo(486, 122, 470, 142); g.quadraticCurveTo(440, 156, 434, 126); g.quadraticCurveTo(438, 100, 452, 70); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(452, 124, 6, 0, 7); g.fill(); }
  if (st.tears) { g.fillStyle = '#8FDBF8'; EX.forEach((x) => { g.beginPath(); g.ellipse(x - 20, EY + 84, 12, 26, 0, 0, 7); g.fill(); }); }
  g.restore();
}

// ---------------------------------------------------------------- clothes textures
function torsoTex(look) {
  const c = canvas(256, 256), g = c.getContext('2d'), sh = look.shirt, ac = look.accent || shade(sh, 0.7), o = look.outfit || 'tee';
  g.fillStyle = sh; g.fillRect(0, 0, 256, 256);
  // soft fabric shading: lighter chest, darker hem
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const pat = look.pattern || 'none';
  if (pat === 'stripes') { g.fillStyle = ac; for (let y = 10; y < 256; y += 44) g.fillRect(0, y, 256, 18); }
  if (pat === 'plaid') { g.globalAlpha = 0.45; g.fillStyle = ac; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 24, 256); for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 24); g.globalAlpha = 1; g.strokeStyle = shade(ac, 0.6); g.lineWidth = 3; for (let x = 12; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } }
  if (o === 'hoodie') { g.fillStyle = shade(sh, 0.84); g.beginPath(); g.roundRect(54, 150, 148, 70, 14); g.fill(); g.strokeStyle = shade(sh, 0.62); g.lineWidth = 4; g.stroke(); g.strokeStyle = '#F2EEE6'; g.lineWidth = 5; [110, 146].forEach((x) => { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 70); g.stroke(); g.fillStyle = '#F2EEE6'; g.beginPath(); g.arc(x, 72, 5, 0, 7); g.fill(); }); g.strokeStyle = shade(sh, 0.7); g.lineWidth = 6; g.beginPath(); g.arc(128, -10, 58, 0.15, Math.PI - 0.15); g.stroke(); g.fillStyle = shade(sh, 0.78); g.fillRect(0, 238, 256, 18); }
  if (o === 'shirt' || o === 'jacket' || o === 'coat') {
    const inner = o === 'shirt' ? sh : (look.under || '#F2EEE6');
    if (o !== 'shirt') { g.fillStyle = inner; g.beginPath(); g.moveTo(90, 0); g.lineTo(166, 0); g.lineTo(150, 170); g.lineTo(106, 170); g.closePath(); g.fill(); }
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(92, 0); g.lineTo(128, 34); g.lineTo(108, 52); g.closePath(); g.fill(); g.beginPath(); g.moveTo(164, 0); g.lineTo(128, 34); g.lineTo(148, 52); g.closePath(); g.fill();
    if (look.tie !== false && o !== 'coat') { g.fillStyle = look.tieCol || '#B8283A'; g.beginPath(); g.moveTo(120, 34); g.lineTo(136, 34); g.lineTo(142, 150); g.lineTo(128, 168); g.lineTo(114, 150); g.closePath(); g.fill(); }
    if (o !== 'shirt') { g.strokeStyle = shade(sh, 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(90, 0); g.lineTo(108, 120); g.moveTo(166, 0); g.lineTo(148, 120); g.stroke(); }
    if (o === 'shirt') { g.fillStyle = shade(sh, 0.7); [80, 120, 160, 200].forEach((y) => { g.beginPath(); g.arc(128, y, 4, 0, 7); g.fill(); }); }
    if (o === 'coat') { g.fillStyle = shade(sh, 0.86); g.fillRect(30, 170, 50, 40); g.fillRect(176, 170, 50, 40); }
  }
  if (o === 'uniform') { g.fillStyle = shade(sh, 0.84); [[34, 60], [158, 60]].forEach(([x, y]) => { g.fillRect(x, y, 64, 52); g.strokeStyle = shade(sh, 0.6); g.lineWidth = 4; g.strokeRect(x, y, 64, 52); }); g.fillStyle = '#E8C060'; g.beginPath(); g.moveTo(60, 30); g.lineTo(72, 44); g.lineTo(60, 58); g.lineTo(48, 44); g.closePath(); g.fill(); g.fillStyle = '#3A2A20'; g.fillRect(0, 226, 256, 30); g.fillStyle = '#C9A24A'; g.fillRect(112, 226, 32, 30); }
  if (o === 'dress') { g.fillStyle = ac; g.fillRect(0, 200, 256, 56); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(128, 0, 40, 0, Math.PI); g.fill(); }
  if (pat === 'star') { g.save(); g.translate(128, 110); g.fillStyle = ac; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 18 : 42, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore(); }
  if (pat === 'number') { g.fillStyle = ac; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(look.number ?? 7), 128, 124); }
  if (o === 'tee' || o === 'dress') { g.fillStyle = shade(sh, 0.7); g.beginPath(); g.arc(128, 0, 34, 0, Math.PI); g.fill(); g.fillStyle = shade(sh, 0.85); g.fillRect(0, 244, 256, 12); }
  return tex(c);
}
function legTex(look) {
  const c = canvas(64, 128), g = c.getContext('2d');
  g.fillStyle = look.pants || '#2E3A55'; g.fillRect(0, 0, 64, 128);
  if (look.outfit === 'dress') { g.fillStyle = look.skin || SKINS[0]; g.fillRect(0, 0, 64, 128); }
  g.fillStyle = shade(look.pants || '#2E3A55', 0.8); g.fillRect(0, 0, 64, 8);
  g.fillStyle = look.shoes || '#1E1E24'; g.fillRect(0, 104, 64, 24); g.fillStyle = '#F2F2EE'; g.fillRect(0, 122, 64, 6); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, 104, 64, 4);
  return tex(c);
}

// ---------------------------------------------------------------- hair + hats (3D, sculpted to hug the head)
function buildHair(head, look, hw, hh) {
  const col = look.hairCol || '#4A2E1E', m = hairMat(col), dk = hairMat(shade(col, 0.82)), top = hh / 2, k = look.hair || 'none', g = new THREE.Group(); head.add(g);
  if (k === 'none') return g;
  // the shell: a rounded cap that wraps the top, the upper sides and the back of the head
  const shell = (th = 0.16, backLen = 0.62) => {
    mesh(roundedBox(hw + 0.03, th, hw + 0.02, Math.min(0.13, th / 2 - 0.004), 5), m, 0, top - th / 2 + 0.06, -0.015, g);
    mesh(roundedBox(hw + 0.05, hh * backLen, 0.12, 0.05, 3), m, 0, top - hh * backLen / 2 + 0.04, -hw / 2 + 0.035, g);
    [-1, 1].forEach((s) => mesh(roundedBox(0.07, hh * 0.32, hw * 0.78, 0.03, 3), m, s * (hw / 2 + 0.012), top - hh * 0.14, -0.05, g));
  };
  if (k === 'buzz') { mesh(roundedBox(hw + 0.03, 0.08, hw + 0.03, 0.035, 3), m, 0, top + 0.01, 0, g); mesh(roundedBox(hw + 0.03, hh * 0.45, 0.06, 0.025, 2), m, 0, top - hh * 0.2, -hw / 2 + 0.02, g); }
  if (k === 'swoop') { shell(0.17); const f = mesh(roundedBox(hw * 0.92, 0.12, 0.22, 0.055, 3), m, 0.05, top + 0.02, hw / 2 - 0.03, g); f.rotation.z = -0.22; f.rotation.x = 0.4; const t = mesh(roundedBox(0.2, 0.1, 0.3, 0.05, 3), dk, 0.16, top + 0.1, 0.1, g); t.rotation.z = -0.35; }
  if (k === 'spiky') { shell(0.14); for (let i = 0; i < 6; i++) { const t = mesh(roundedBox(0.13, 0.22, 0.2, 0.05, 3), i % 2 ? dk : m, -0.2 + i * 0.08, top + 0.1, 0.12 - (i % 3) * 0.12, g); t.rotation.x = -0.55; t.rotation.z = (i - 2.5) * 0.18; } }
  if (k === 'bob' || k === 'long') {
    shell(0.17, k === 'long' ? 1.0 : 0.75); const len = k === 'long' ? hh * 1.45 : hh * 0.82;
    [-1, 1].forEach((s) => mesh(roundedBox(0.11, len, hw * 0.86, 0.05, 3), m, s * (hw / 2 + 0.035), top - len / 2 + 0.03, -0.04, g));
    mesh(roundedBox(hw + 0.1, len, 0.14, 0.06, 3), m, 0, top - len / 2 + 0.03, -hw / 2 - 0.01, g);
    mesh(roundedBox(hw * 0.9, 0.08, 0.05, 0.022, 3), m, 0, top - 0.035, hw / 2 - 0.005, g);
  }
  if (k === 'curly') {
    // a cohesive rounded afro mass; curls only slightly break the surface
    mesh(roundedBox(hw + 0.15, 0.3, hw + 0.15, 0.13, 5), m, 0, top + 0.08, -0.02, g);
    mesh(roundedBox(hw + 0.12, hh * 0.6, 0.16, 0.07, 3), m, 0, top - hh * 0.22, -hw / 2 - 0.0, g);
    [-1, 1].forEach((s) => mesh(roundedBox(0.12, hh * 0.42, hw * 0.8, 0.05, 3), m, s * (hw / 2 + 0.04), top - hh * 0.12, -0.04, g));
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = (hw + 0.14) / 2; const b = mesh(new THREE.SphereGeometry(0.075, 10, 8), i % 2 ? dk : m, Math.cos(a) * rr * 0.95, top + 0.1 + (i % 3) * 0.035, Math.sin(a) * rr * 0.95 - 0.02, g); b.userData.noOutline = true; }
    for (let i = 0; i < 7; i++) { const b = mesh(new THREE.SphereGeometry(0.08, 10, 8), i % 2 ? dk : m, -0.2 + i * 0.066, top + 0.225, -0.12 + (i % 3) * 0.1, g); b.userData.noOutline = true; }
  }
  if (k === 'bun') { shell(0.16); const b = mesh(new THREE.SphereGeometry(0.14, 18, 12), m, 0, top + 0.13, -hw / 2 + 0.1, g); b.scale.set(1, 0.85, 1); const band = mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 18), plastic({ color: '#E0463A' }), 0, top + 0.05, -hw / 2 + 0.1, g); band.rotation.x = Math.PI / 2; band.userData.noOutline = true; mesh(roundedBox(hw * 0.9, 0.07, 0.05, 0.02, 3), m, 0, top - 0.03, hw / 2 - 0.005, g); }
  return g;
}
function buildHat(head, look, hw, hh) {
  const k = look.hat || 'none', col = look.hatCol || '#3A4A38', m = plastic({ color: col, roughness: 0.6 }), top = hh / 2, g = new THREE.Group(); head.add(g);
  if (k === 'cap') { mesh(roundedBox(hw + 0.07, 0.2, hw + 0.07, 0.09, 4), m, 0, top + 0.03, -0.005, g); const v = mesh(roundedBox(hw * 0.86, 0.035, 0.26, 0.015, 2), m, 0, top - 0.04, hw / 2 + 0.12, g); v.rotation.x = 0.12; const btn = mesh(new THREE.SphereGeometry(0.035, 10, 6), m, 0, top + 0.13, 0, g); btn.userData.noOutline = true; }
  if (k === 'beanie') { mesh(roundedBox(hw + 0.07, 0.26, hw + 0.07, 0.11, 4), m, 0, top + 0.05, 0, g); mesh(roundedBox(hw + 0.09, 0.09, hw + 0.09, 0.035, 2), plastic({ color: shade(col, 0.8) }), 0, top - 0.05, 0, g); }
  if (k === 'ranger') { mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 24), m, 0, top + 0.02, 0, g); const cr = mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.24, 4), m, 0, top + 0.15, 0, g); cr.rotation.y = Math.PI / 4; mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 24), plastic({ color: '#2A2218' }), 0, top + 0.06, 0, g); }
  if (k === 'top') { mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 24), m, 0, top + 0.02, 0, g); mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 24), m, 0, top + 0.24, 0, g); mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.06, 24), plastic({ color: '#B8283A' }), 0, top + 0.08, 0, g); }
  if (k === 'helmet') { const h = mesh(new THREE.SphereGeometry(0.36, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, top - 0.06, 0, g); h.scale.set(1, 0.8, 1); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 24), m, 0, top - 0.05, 0.02, g); }
  if (k === 'hood') { mesh(roundedBox(hw + 0.12, hh + 0.12, 0.2, 0.08, 3), m, 0, 0.02, -hw / 2 - 0.06, g); mesh(roundedBox(hw + 0.12, 0.12, hw + 0.08, 0.05, 3), m, 0, top + 0.03, -0.04, g); [-1, 1].forEach((s) => mesh(roundedBox(0.07, hh + 0.06, hw * 0.8, 0.03, 3), m, s * (hw / 2 + 0.06), 0, -0.02, g)); }
  return g;
}

// ---------------------------------------------------------------- the person
export class Blocky {
  constructor(look = {}, { scale = 1 } = {}) {
    this.look = { skin: SKINS[0], shirt: '#3A7BD5', pants: '#2E3A55', shoes: '#1E1E24', outfit: 'tee', sleeves: 'long', hair: 'swoop', hairCol: '#4A2E1E', hat: 'none', face: [], outline: true, ...look };
    const L = this.look;
    this.group = new THREE.Group(); this.root = new THREE.Group(); this.group.add(this.root); this.group.scale.setScalar(scale);
    this.baseTurn = 0;
    const skin = skinMat(L.skin);
    // legs (pivot at the hips, y 0.82)
    const legM = plastic({ map: legTex(L), roughness: 0.62 }), legEnd = plastic({ color: L.pants, roughness: 0.62 });
    this.legs = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.165, 0.82, 0); this.root.add(p); mesh(roundedBox(0.31, 0.82, 0.32, 0.06, 3), [legM, legM, legEnd, plastic({ color: L.shoes }), legM, legM], 0, -0.41, 0, p); return p; });
    // torso (y 0.82 .. 1.58)
    const tT = torsoTex(L), side = plastic({ color: L.shirt, roughness: 0.6 }), back = plastic({ color: shade(L.shirt, 0.95), roughness: 0.6 });
    this.torso = mesh(roundedBox(0.66, 0.76, 0.34, 0.07, 4), [side, side, side, side, plastic({ map: tT, roughness: 0.6 }), back], 0, 1.2, 0, this.root);
    if (L.outfit === 'dress') { const sk = mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.42, 4, 1), plastic({ color: L.accent || shade(L.shirt, 0.8) }), 0, 0.72, 0, this.root); sk.rotation.y = Math.PI / 4; }
    if (L.outfit === 'coat') mesh(roundedBox(0.68, 0.38, 0.36, 0.05, 3), plastic({ color: L.shirt }), 0, 0.66, 0, this.root);
    if (L.outfit === 'hoodie') { const hd = mesh(roundedBox(0.5, 0.16, 0.2, 0.07, 3), plastic({ color: shade(L.shirt, 0.88), roughness: 0.62 }), 0, 1.58, -0.12, this.root); }
    // arms (pivot at the shoulders) with mitten hands: a rounded palm and a thumb
    const slv = plastic({ color: L.shirt, roughness: 0.6 });
    this.arms = [-1, 1].map((s) => {
      const p = new THREE.Group(); p.position.set(s * 0.47, 1.5, 0); this.root.add(p);
      if (L.sleeves === 'short') { mesh(roundedBox(0.28, 0.27, 0.3, 0.06, 3), slv, 0, -0.1, 0, p); mesh(roundedBox(0.23, 0.42, 0.25, 0.07, 3), skin, 0, -0.42, 0, p); }
      else { mesh(roundedBox(0.26, 0.56, 0.28, 0.07, 3), slv, 0, -0.26, 0, p); mesh(roundedBox(0.27, 0.06, 0.29, 0.025, 2), plastic({ color: shade(L.shirt, 0.82) }), 0, -0.55, 0, p); }
      mesh(roundedBox(0.22, 0.2, 0.24, 0.08, 3), skin, 0, -0.68, 0.0, p);
      const th = mesh(roundedBox(0.08, 0.12, 0.09, 0.035, 2), skin, -s * 0.11, -0.64, 0.07, p); th.rotation.z = s * 0.35;
      return p;
    });
    // head (pivot at the neck)
    this.neck = new THREE.Group(); this.neck.position.set(0, 1.6, 0); this.root.add(this.neck);
    mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 14), skin, 0, 0.02, 0, this.neck).userData.noOutline = true;
    const hw = 0.56, hh = 0.52; this.head = new THREE.Group(); this.head.position.y = hh / 2 + 0.04; this.neck.add(this.head);
    const headGeo = roundedBox(hw, hh, hw, 0.11, 6); mesh(headGeo, skin, 0, 0, 0, this.head);
    // the face is wrapped onto the head's front (a hair-thin shell whose +z side carries the face texture), so it follows the rounded edges
    this.faceCanvas = canvas(512, 512); this.faceCtx = this.faceCanvas.getContext('2d'); this.faceTex = tex(this.faceCanvas);
    const fm = new THREE.MeshStandardMaterial({ map: this.faceTex, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    const none = new THREE.MeshBasicMaterial({ visible: false });
    const shellGeo = roundedBox(hw + 0.004, hh + 0.004, hw + 0.004, 0.112, 6);
    const face = new THREE.Mesh(shellGeo, [none, none, none, none, fm, none]); face.userData.noOutline = true; face.castShadow = false; this.head.add(face);
    // ears: small rounded nubs on the sides
    [-1, 1].forEach((s) => { const e = mesh(roundedBox(0.035, 0.1, 0.08, 0.016, 2), skin, s * (hw / 2 + 0.008), -0.03, -0.02, this.head); e.userData.noOutline = true; });
    this.hair = buildHair(this.head, L, hw, hh); this.hat = buildHat(this.head, L, hw, hh);
    if (L.hat === 'helmet' || L.hat === 'top' || L.hat === 'ranger' || L.hat === 'beanie' || L.hat === 'cap' || L.hat === 'hood') { this.hair.children.forEach((c) => { if (c.position.y > hh / 2 - 0.12) c.visible = false; }); }
    if (L.outline !== false) addOutlines(this.root);
    this.faceKey = ''; this.set({});
  }
  at(x, y = 0, z = 0) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.baseTurn = deg; this.group.rotation.y = deg * R; return this; }
  /** turn to face a point (x, z) on the ground */
  faceTo(x, z) { const p = this.group.position; return this.turn(Math.atan2(x - p.x, z - p.z) / R); }
  set(st = {}) {
    const S = { mood: 'neutral', look: [0, 0], blink: 0, talk: 0, armL: [4, 4], armR: [4, 4], legs: 'stand', phase: 0, lean: 0, turn: 0, headYaw: 0, headTilt: 0, bob: 0, jump: 0, ...st };
    const key = [S.mood, S.look.map((v) => v.toFixed(1)).join(','), S.blink > 0.5 ? 1 : 0, (S.talk || 0).toFixed(1), S.sweat ? 1 : 0, S.tears ? 1 : 0].join('|');
    if (key !== this.faceKey) { this.faceKey = key; const g = this.faceCtx; g.clearRect(0, 0, 512, 512); drawFace(g, S, this.look); this.faceTex.needsUpdate = true; }
    const walk = S.legs === 'walk', run = S.legs === 'run', sit = S.legs === 'sit', amp = run ? 55 : walk ? 30 : 0, sw = Math.sin(S.phase);
    this.legs[0].rotation.x = sit ? -90 * R : sw * amp * R; this.legs[1].rotation.x = sit ? -90 * R : -sw * amp * R;
    const armSwing = (walk || run) ? sw * amp * 0.8 : 0;
    // arms never swing into the body: a small minimum outward angle
    [[this.arms[0], S.armL, -1, armSwing], [this.arms[1], S.armR, 1, -armSwing]].forEach(([a, [raise, out], s, swing]) => { a.rotation.order = 'ZXY'; a.rotation.x = -(raise + swing) * R; a.rotation.z = s * Math.max(out, 3) * R; });
    this.root.position.y = (sit ? -0.38 : 0) + S.bob + S.jump + ((walk || run) ? Math.abs(Math.cos(S.phase)) * (run ? 0.08 : 0.03) : 0);
    this.root.rotation.x = (S.lean + (run ? 12 : 0)) * R;
    this.group.rotation.y = (this.baseTurn + S.turn) * R;
    this.neck.rotation.y = S.headYaw * R; this.neck.rotation.z = -S.headTilt * R;
    return this;
  }
}

/** a ready-made cast (original looks). Pick by name or build your own. */
export const CAST = {
  hero: { skin: SKINS[1], shirt: '#E8603C', outfit: 'hoodie', pants: '#2E3A55', hair: 'swoop', hairCol: '#5A3420' },
  friend: { skin: SKINS[3], shirt: '#3FA7D6', outfit: 'tee', pattern: 'star', accent: '#F2C230', pants: '#22314A', hair: 'curly', hairCol: '#1E1712' },
  ranger: { skin: SKINS[0], shirt: '#6E7A44', outfit: 'uniform', pants: '#2F3A2A', shoes: '#3A2A20', hat: 'ranger', hatCol: '#4E5236', hair: 'buzz', hairCol: '#3B2A20', face: ['mustache'] },
  boss: { skin: SKINS[2], shirt: '#2A2F3E', outfit: 'jacket', pants: '#1E222C', hair: 'buzz', hairCol: '#1E1712', tieCol: '#C8283A', face: ['glasses'] },
  kid: { skin: SKINS[5], shirt: '#F2C230', outfit: 'tee', pattern: 'number', number: 3, accent: '#C8283A', pants: '#3A7BD5', hair: 'spiky', hairCol: '#C8642E', face: ['freckles'] },
  scientist: { skin: SKINS[4], shirt: '#F2F2EE', outfit: 'coat', under: '#4FB3A9', pants: '#3A3F4A', hair: 'bun', hairCol: '#2A1E16', face: ['glasses'] },
  neighbor: { skin: SKINS[0], shirt: '#B98ACF', outfit: 'dress', accent: '#8C5FB0', hair: 'long', hairCol: '#E0B060', face: ['blush'] },
  nervous: { skin: SKINS[5], shirt: '#F2EEE6', outfit: 'shirt', tieCol: '#9A2A3A', pattern: 'none', pants: '#9C9C9C', hair: 'curly', hairCol: '#E2662A' },
};

// ---------------------------------------------------------------- creatures (original designs, giant scale)
/** a tall thin creature: long jointed limbs, small head, glowing eyes, optional wide grin. height in metres.
 *  .set({ phase, walk (0..1), reach (0..1 arm reach forward), grin (0..1), sway }) */
export class Lanky {
  constructor({ height = 7, col = '#2B2733', eye = '#FFF3B0', grin = true } = {}) {
    this.group = new THREE.Group(); const s = height / 7, m = matte({ color: col, roughness: 0.75 });
    this.s = s; this.root = new THREE.Group(); this.group.add(this.root);
    const limb = (len, r) => { const p = new THREE.Group(); mesh(new THREE.CylinderGeometry(r * 0.8, r, len, 8), m, 0, -len / 2, 0, p); return p; };
    // legs: thigh + shin
    this.legs = [-1, 1].map((k) => { const hip = new THREE.Group(); hip.position.set(k * 0.35 * s, 3.6 * s, 0); this.root.add(hip); const th = limb(1.9 * s, 0.13 * s); hip.add(th); const kn = new THREE.Group(); kn.position.y = -1.9 * s; th.add(kn); kn.add(limb(1.8 * s, 0.1 * s)); return { hip, th, kn }; });
    // body: a thin ribbed torso
    const torso = new THREE.Group(); torso.position.y = 3.6 * s; this.root.add(torso); this.torso = torso;
    mesh(new THREE.CylinderGeometry(0.32 * s, 0.22 * s, 2.1 * s, 8), m, 0, 1.05 * s, 0, torso);
    for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(0.3 * s, 0.025 * s, 6, 16), matte({ color: shade(col, 1.25), roughness: 0.8 }), 0, (1.2 + i * 0.16) * s, 0, torso).rotation.x = Math.PI / 2;
    // arms: very long
    this.arms = [-1, 1].map((k) => { const sh = new THREE.Group(); sh.position.set(k * 0.42 * s, 2.0 * s, 0); torso.add(sh); const up = limb(1.8 * s, 0.09 * s); sh.add(up); const el = new THREE.Group(); el.position.y = -1.8 * s; up.add(el); el.add(limb(1.9 * s, 0.07 * s)); return { sh, el }; });
    // head on a thin neck
    this.neck = new THREE.Group(); this.neck.position.y = 2.2 * s; torso.add(this.neck);
    mesh(new THREE.CylinderGeometry(0.07 * s, 0.09 * s, 0.5 * s, 8), m, 0, 0.2 * s, 0, this.neck);
    const head = mesh(new THREE.SphereGeometry(0.42 * s, 20, 16), m, 0, 0.75 * s, 0.05 * s, this.neck); head.scale.set(0.85, 1.15, 0.9); this.head = head;
    const em = new THREE.MeshStandardMaterial({ color: eye, emissive: eye, emissiveIntensity: 2.2 });
    this.eyes = [-1, 1].map((k) => mesh(new THREE.SphereGeometry(0.07 * s, 12, 8), em, k * 0.15 * s, 0.82 * s, 0.4 * s, this.neck));
    if (grin) { const c = canvas(256, 128), g = c.getContext('2d'); g.fillStyle = '#F4EEDC'; g.strokeStyle = '#140F14'; g.lineWidth = 8; g.beginPath(); g.moveTo(14, 30); g.quadraticCurveTo(128, 70, 242, 30); g.quadraticCurveTo(200, 120, 128, 118); g.quadraticCurveTo(56, 120, 14, 30); g.fill(); g.stroke(); g.lineWidth = 5; for (let x = 40; x < 230; x += 22) { g.beginPath(); g.moveTo(x, 40 + Math.abs(x - 128) * -0.12 + 10); g.lineTo(x, 112 - Math.abs(x - 128) * 0.3); g.stroke(); } g.beginPath(); g.moveTo(20, 74); g.quadraticCurveTo(128, 104, 236, 74); g.stroke();
      this.grinMat = new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: 0.5 }); this.mouth = mesh(new THREE.PlaneGeometry(0.62 * s, 0.31 * s), this.grinMat, 0, 0.6 * s, 0.4 * s, this.neck); this.mouth.castShadow = false; }
    this.set({});
  }
  at(x, y = 0, z = 0) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.group.rotation.y = deg * R; return this; }
  set({ phase = 0, walk = 0, reach = 0, grin = 1, sway = 0, headTilt = 0 } = {}) {
    const sw = Math.sin(phase) * walk;
    this.legs[0].hip.rotation.x = sw * 0.5; this.legs[1].hip.rotation.x = -sw * 0.5;
    this.legs[0].kn.rotation.x = Math.max(0, -Math.cos(phase)) * walk * 0.9; this.legs[1].kn.rotation.x = Math.max(0, Math.cos(phase)) * walk * 0.9;
    this.root.position.y = -Math.abs(sw) * 0.25 * this.s;
    this.torso.rotation.z = Math.sin(phase * 0.5) * 0.06 * (walk + sway); this.torso.rotation.x = 0.18 + reach * 0.25;
    this.arms.forEach(({ sh, el }, i) => { const k = i ? -1 : 1; sh.rotation.x = -(reach * 1.4) + (i ? sw : -sw) * 0.4; sh.rotation.z = k * (0.25 - reach * 0.1); el.rotation.x = -0.5 - reach * 0.3; });
    this.neck.rotation.z = headTilt * R; this.neck.rotation.x = -0.2 - reach * 0.2;
    if (this.mouth) this.mouth.scale.set(1, 0.2 + grin * 0.8, 1);
    return this;
  }
}

/** a hulking block giant made of boxes, with glowing eyes and a jaw that opens. .set({ phase, walk, jaw 0..1, arms 0..1 raised }) */
export class Brute {
  constructor({ height = 5, col = '#5A5E66', eye = '#FF4A3A' } = {}) {
    this.group = new THREE.Group(); const s = height / 5, m = matte({ color: col, roughness: 0.8 }), dk = matte({ color: shade(col, 0.6), roughness: 0.8 }); this.s = s;
    this.root = new THREE.Group(); this.group.add(this.root);
    this.legs = [-1, 1].map((k) => { const p = new THREE.Group(); p.position.set(k * 0.6 * s, 1.6 * s, 0); this.root.add(p); mesh(roundedBox(0.8 * s, 1.6 * s, 0.9 * s, 0.1 * s), dk, 0, -0.8 * s, 0, p); return p; });
    this.body = new THREE.Group(); this.body.position.y = 1.6 * s; this.root.add(this.body);
    mesh(roundedBox(2.2 * s, 1.9 * s, 1.4 * s, 0.18 * s), m, 0, 1.0 * s, 0, this.body);
    for (let i = 0; i < 4; i++) mesh(roundedBox(0.18 * s, 0.5 * s, 0.18 * s, 0.05 * s), dk, (-0.75 + i * 0.5) * s, 2.1 * s, -0.4 * s, this.body).rotation.x = -0.4;
    this.arms = [-1, 1].map((k) => { const p = new THREE.Group(); p.position.set(k * 1.3 * s, 1.7 * s, 0); this.body.add(p); mesh(roundedBox(0.6 * s, 2.2 * s, 0.6 * s, 0.1 * s), m, 0, -1.0 * s, 0, p); mesh(roundedBox(0.75 * s, 0.6 * s, 0.75 * s, 0.12 * s), dk, 0, -2.2 * s, 0, p); return p; });
    this.headG = new THREE.Group(); this.headG.position.set(0, 2.0 * s, 0.35 * s); this.body.add(this.headG);
    mesh(roundedBox(1.1 * s, 0.6 * s, 0.9 * s, 0.12 * s), m, 0, 0.3 * s, 0, this.headG);
    this.jaw = new THREE.Group(); this.jaw.position.set(0, 0.02 * s, -0.4 * s); this.headG.add(this.jaw);
    mesh(roundedBox(1.0 * s, 0.32 * s, 0.85 * s, 0.1 * s), dk, 0, -0.16 * s, 0.42 * s, this.jaw);
    const tm = plastic({ color: '#EDE6D2' }); for (let i = 0; i < 6; i++) { mesh(new THREE.ConeGeometry(0.05 * s, 0.14 * s, 4), tm, (-0.36 + i * 0.145) * s, 0.04 * s, 0.82 * s, this.jaw); const u = mesh(new THREE.ConeGeometry(0.05 * s, 0.14 * s, 4), tm, (-0.36 + i * 0.145) * s, 0.0, 0.78 * s, this.headG); u.rotation.z = Math.PI; }
    const em = new THREE.MeshStandardMaterial({ color: eye, emissive: eye, emissiveIntensity: 2.5 });
    [-1, 1].forEach((k) => mesh(roundedBox(0.2 * s, 0.1 * s, 0.05 * s, 0.03 * s), em, k * 0.28 * s, 0.4 * s, 0.46 * s, this.headG));
    this.set({});
  }
  at(x, y = 0, z = 0) { this.group.position.set(x, y, z); return this; }
  turn(deg) { this.group.rotation.y = deg * R; return this; }
  set({ phase = 0, walk = 0, jaw = 0, arms = 0 } = {}) {
    const sw = Math.sin(phase) * walk; this.legs[0].rotation.x = sw * 0.45; this.legs[1].rotation.x = -sw * 0.45;
    this.root.position.y = -Math.abs(Math.cos(phase)) * walk * 0.1 * this.s; this.body.rotation.z = Math.sin(phase) * walk * 0.05; this.body.rotation.x = 0.12;
    this.arms.forEach((a, i) => { a.rotation.x = -arms * 2.4 + (i ? sw : -sw) * 0.35; a.rotation.z = (i ? -1 : 1) * (0.12 + arms * 0.3); });
    this.jaw.rotation.x = jaw * 0.6;
    return this;
  }
}
