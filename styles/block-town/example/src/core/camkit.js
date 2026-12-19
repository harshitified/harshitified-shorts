// CAMERA KIT (2026-12-13): the camera grammar of the big Roblox-story Shorts, as reusable moves.
// Learned from Harshit's reference reel: a cut on almost every word (~1 s shots), wide lenses up close, a handheld
// float on every shot, tilted (dutch) horizons, god's-eye top-down shots that spin, a crane from a face straight up to
// the sky, ground-level lenses in the grass, over-the-shoulder shots, orbits, follow shots, snap zooms and whip pans.
//
//   import { rigShooter, M, alive } from './core/camkit.js';
//   const R = rigShooter(E, cam);                      // once, in buildShots
//   R(set, M.orbit({ center: V3(0, 1.5, -4), r: 2.4, h: 1.6, a0: -30, a1: 40 }, eio(k)), look, t, blit, { lt, d });
//
// A rig is { pos, tgt, roll (deg), fov, up? }. Every M.* move returns one; R() renders it. The last argument of R adds
// the finishing touches: handheld (default 1, 0 = locked off), dutch (deg), punch ({ at, amt } snap zoom, s in shot
// time), whipIn / whipOut (+1 = pan right, -1 = pan left), with a horizontal motion smear on the whip frames.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const D2R = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const eo = (k) => 1 - Math.pow(1 - k, 3);
const ei = (k) => k * k * k;
const mixV = (a, b, k) => a.clone().lerp(b, k);

// ── moves: each returns { pos, tgt, roll, fov } for progress k (0..1, already eased by the caller) ──
export const M = {
  /** plain dolly from → to, looking from at → at2 */
  dolly({ from, to, at, at2 = null, fov = 50, roll = 0 }, k) {
    return { pos: mixV(from, to, k), tgt: at2 ? mixV(at, at2, k) : at.clone(), fov, roll };
  },
  /** the OPENER: starts tight on a face with a wide lens and rockets back (and down/up) to reveal the place.
   *  subject = the point to look at (face height), dir = [x, z] direction the camera retreats along,
   *  d0 → d1 distances, h0 → h1 camera heights. Use eo(k) so the speed is all at the start. */
  pullBack({ subject, dir = [0, 1], d0 = 1.0, d1 = 7, h0 = null, h1 = null, fov0 = 62, fov1 = 48, lookDrop = 0.4, roll = 0 }, k) {
    const n = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / n, uz = dir[1] / n, dd = lerp(d0, d1, k);
    const pos = V(subject.x + ux * dd, lerp(h0 ?? subject.y, h1 ?? subject.y, k), subject.z + uz * dd);
    return { pos, tgt: V(subject.x, subject.y - lookDrop * k, subject.z), fov: lerp(fov0, fov1, k), roll };
  },
  /** arc around a subject: angles in degrees (0 = camera on +z of the subject), r radius, h camera height */
  orbit({ center, r = 2.5, r1 = null, h = 1.7, h1 = null, a0 = -30, a1 = 30, lookH = null, fov = 50, roll = 0 }, k) {
    const a = lerp(a0, a1, k) * D2R, rr = lerp(r, r1 ?? r, k);
    return { pos: V(center.x + Math.sin(a) * rr, lerp(h, h1 ?? h, k), center.z + Math.cos(a) * rr), tgt: V(center.x, lookH ?? center.y, center.z), fov, roll };
  },
  /** GOD'S EYE: straight down over a point, height h0 → h1, the frame spinning spin0 → spin1 degrees */
  topDown({ center, h0 = 14, h1 = 10, spin0 = 0, spin1 = 25, fov = 50 }, k) {
    const s = lerp(spin0, spin1, k) * D2R;
    return { pos: V(center.x + 0.001, lerp(h0, h1, k), center.z), tgt: V(center.x, 0, center.z), up: V(Math.sin(s), 0, -Math.cos(s)), fov, roll: 0 };
  },
  /** from a face up into the sky looking straight down at them ("the only one for miles") */
  craneToTop({ subject, dir = [0, 1], d0 = 1.6, h1 = 14, spin = 30, fov0 = 55, fov1 = 50 }, k) {
    const n = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / n, uz = dir[1] / n;
    const dd = lerp(d0, 0.02, eo(k)), hh = lerp(subject.y + 0.1, h1, k);
    // image-up swings from world-up to the old viewing direction (-dir), so it reads as one tilt down; then spins
    const fwd = V(-ux, 0, -uz).applyAxisAngle(V(0, 1, 0), spin * k * D2R);
    const up = V(0, 1, 0).multiplyScalar(1 - k).add(fwd.multiplyScalar(k + 0.001)).normalize();
    return { pos: V(subject.x + ux * dd, hh, subject.z + uz * dd), tgt: V(subject.x, lerp(subject.y, 0, k), subject.z), up, fov: lerp(fov0, fov1, k), roll: 0 };
  },
  /** ground level: the lens in the grass / on the cobbles looking up at people (y is kept 0.2-0.6) */
  ground({ from, to, at, at2 = null, fov = 62, roll = 0 }, k) {
    const p = mixV(from, to, k); p.y = clamp(p.y, 0.2, 0.6);
    return { pos: p, tgt: at2 ? mixV(at, at2, k) : at.clone(), fov, roll };
  },
  /** over the shoulder: camera just behind and beside person A's head, looking at B. a/b = positions (feet) */
  ots({ a, b, side = 1, back = 0.9, out = 0.55, h = 2.05, lookH = 1.85, drift = 0.25, fov = 48, roll = 0 }, k) {
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, fx = dx / n, fz = dz / n, sx = -fz * side, sz = fx * side;
    const bb = back - drift * k;
    return { pos: V(a.x - fx * bb + sx * out, h, a.z - fz * bb + sz * out), tgt: V(b.x, lookH, b.z), fov, roll };
  },
  /** leading follow shot: the camera backs away in front of a walking person (pos = their feet, heading in degrees) */
  follow({ pos, heading = 0, dist = 2.6, h = 1.8, side = 0.6, lookH = 1.5, fov = 55, roll = 0 }) {
    const a = heading * D2R, fx = Math.sin(a), fz = Math.cos(a);
    return { pos: V(pos.x + fx * dist + fz * side, h, pos.z + fz * dist - fx * side), tgt: V(pos.x, lookH, pos.z), fov, roll };
  },
};

// ── finishing touches ──
/** smooth pseudo-random handheld float (no jitter between frames): ~3 cm of drift and ~0.7° of roll at amt 1 */
export function handheld(rig, t, amt = 1, seed = 0) {
  if (!amt) return rig;
  const n = (f, p) => Math.sin(t * f + p + seed) * 0.6 + Math.sin(t * f * 2.13 + p * 1.7 + seed) * 0.4;
  rig.pos = rig.pos.clone().add(V(n(1.3, 0.2), n(1.1, 2.1) * 0.7, n(0.9, 4.4)).multiplyScalar(0.03 * amt));
  rig.tgt = rig.tgt.clone().add(V(n(1.7, 1.3), n(1.5, 3.7), 0).multiplyScalar(0.025 * amt));
  rig.roll = (rig.roll || 0) + n(0.8, 5.1) * 0.7 * amt;
  return rig;
}

/** the moving-camera renderer. Returns R(set, rig, look, t, blit, fx) */
export function rigShooter(E, cam) {
  const GL = typeof document !== 'undefined' ? document.getElementById('gl') : null;
  return function R(set, rig, look, t, blit, fx = {}) {
    const { lt = 0, d = 1, handheld: hh = 1, dutch = 0, punch = null, whipIn = 0, whipOut = 0, whipDur = 0.16, seed = 0 } = fx;
    rig = handheld({ ...rig }, t, rig.up ? hh * 0.5 : hh, seed);
    let fov = rig.fov || 50, smear = 0, yaw = 0;
    // snap zoom: the lens punches in fast (0.14 s) and holds
    if (punch) { const p = eo(clamp((lt - punch.at) / 0.14)); fov = fov / lerp(1, punch.amt || 1.35, p); }
    // whip pans: the camera swings ~75° in the last/first frames of the shot, with motion smear
    if (whipOut) { const p = clamp((lt - (d - whipDur)) / whipDur); yaw += whipOut * 75 * ei(p); smear = Math.max(smear, p); }
    if (whipIn) { const p = clamp(lt / whipDur); yaw -= whipIn * 75 * (1 - eo(p)); smear = Math.max(smear, 1 - p); }
    let tgt = rig.tgt;
    if (yaw) { const dir = tgt.clone().sub(rig.pos).applyAxisAngle(V(0, 1, 0), -yaw * D2R); tgt = rig.pos.clone().add(dir); }
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.position.copy(rig.pos); cam.up.copy(rig.up || V(0, 1, 0)); cam.lookAt(tgt);
    const roll = (rig.roll || 0) + dutch; if (roll) cam.rotateZ(roll * D2R);
    set.update(t);
    E.render(set.scene, cam, { ...look, focus: look.focusAt ?? cam.position.distanceTo(rig.tgt) });
    blit();
    // horizontal smear: re-draw the frame shifted, faded (cheap motion blur for whips)
    if (smear > 0.05 && GL) {
      const c = document.getElementById('cv').getContext('2d'), sign = Math.sign(whipOut || -whipIn) || 1;
      c.save(); for (let i = 1; i <= 6; i++) { c.globalAlpha = 0.22; c.drawImage(GL, -sign * i * 22 * smear, 0, 1080, 1920); } c.restore();
    }
  };
}

// ── animation: nobody ever stands still ──
/** idle life for a Blocky: breathing bob, a slow sway, little arm drift, blinks. Pass extra state to override. */
export function alive(p, t, seed = 0, extra = {}) {
  const s = t + seed * 1.37;
  return p.set({
    bob: Math.abs(Math.sin(s * 2.4)) * 0.025, headTilt: Math.sin(s * 1.1) * 5, headYaw: Math.sin(s * 0.7) * 6, lean: Math.sin(s * 0.9) * 2,
    armL: [6 + 5 * Math.sin(s * 1.6), 6 + 3 * Math.sin(s * 1.3)], armR: [6 + 5 * Math.sin(s * 1.6 + 1), 6 + 3 * Math.sin(s * 1.2 + 2)],
    blink: ((s % 3.3) < 0.12) ? 1 : 0, ...extra,
  });
}
/** gesture presets for the talking beats (blend with alive): wave, shrug, point, handsUp, chin, armsOut */
export function gesture(name, t, seed = 0) {
  const w = Math.sin((t + seed) * 9);
  return ({
    wave: { armR: [165, 20 + 25 * w] },
    shrug: { armL: [45, 55], armR: [45, 55], headTilt: 12 },
    point: { armR: [95, -5] },
    handsUp: { armL: [170, 25], armR: [170, 25] },
    chin: { armR: [130, -20], headTilt: 8 },
    armsOut: { armL: [80, 70], armR: [80, 70] },
  })[name] || {};
}
