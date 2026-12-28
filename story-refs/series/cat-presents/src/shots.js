// MY CAT BRINGS ME WHAT I'LL NEED (Part 1/3): original fiction by HarShitified, Block Town 3D.
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i.
import * as THREE from 'three';
import { clamp, lerp, eo, eio } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { rigShooter, M, alive, gesture } from './core/camkit.js';
import * as ST from './core/sets.js';
import { meadow, interior, car } from './core/world.js';
import { Blocky, SKINS } from './core/blocky.js';
import * as P from './core/pets.js';
import { Cat, catAlive } from './core/pets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ── cast (original looks) ──
const OPAL = { skin: SKINS[2], shirt: '#8A4AD0', outfit: 'hoodie', pants: '#2E3A55', shoes: '#F2F2EE', hair: 'bob', hairCol: '#2A1810', eyeCol: '#6A3A1E', face: ['freckles'] };
const MOM = { skin: SKINS[2], shirt: '#2FB06A', outfit: 'shirt', tieCol: '#2FB06A', pants: '#3A3F4A', hair: 'bun', hairCol: '#2A1810' };
const DAD = { skin: SKINS[3], shirt: '#2E7BEA', outfit: 'tee', pants: '#4A4A52', hair: 'buzz', hairCol: '#1E1712', face: ['beard'] };
const QUILL = { skin: SKINS[0], shirt: '#C9A86A', outfit: 'jacket', pants: '#5A4A3A', tieCol: '#8A2A2A', hat: 'top', hatCol: '#2A2A33', hair: 'buzz', hairCol: '#D8D8D8', face: ['mustache', 'glasses'] };
const DOBBINS = { skin: SKINS[4], shirt: '#E0463A', outfit: 'dress', accent: '#B8283A', hair: 'bun', hairCol: '#C8C8C8', face: ['glasses'] };
const KETTLE = { skin: SKINS[1], shirt: '#3A7B4A', outfit: 'shirt', pattern: 'plaid', accent: '#2A4A2E', tieCol: '#3A7B4A', pants: '#2E3A55', hat: 'cap', hatCol: '#E8862E', hair: 'buzz', hairCol: '#6A4A2A', face: ['beard'] };
const SHOPLADY = { skin: SKINS[5], shirt: '#F2C230', outfit: 'shirt', tieCol: '#2E7BEA', pants: '#3A3F4A', hair: 'curly', hairCol: '#C8642E', face: ['glasses'] };
const TEACH = { skin: SKINS[3], shirt: '#F2EEE6', outfit: 'shirt', tieCol: '#2A4A8A', pants: '#2E3A55', hair: 'swoop', hairCol: '#1E1712', face: ['glasses'] };
const KIDS = [
  { skin: SKINS[0], shirt: '#E0463A', outfit: 'tee', hair: 'spiky', hairCol: '#C8642E' }, { skin: SKINS[4], shirt: '#F2C230', outfit: 'hoodie', hair: 'curly', hairCol: '#1E1712' },
  { skin: SKINS[1], shirt: '#2FB06A', outfit: 'tee', pattern: 'star', accent: '#FFE07A', hair: 'long', hairCol: '#6A3A1E' }, { skin: SKINS[5], shirt: '#3A6FD8', outfit: 'tee', hair: 'swoop', hairCol: '#E0B060' },
];
export const NOODLE = { fur: '#F08A2E', stripe: '#C8601A', socks: '#FFFFFF', eye: '#8FE06A', collar: '#D8343F' };
const CATS = [
  { fur: '#8E9098', stripe: '#5E6068', socks: '#8E9098', eye: '#F2C230', collar: '#2E7BEA' }, // Quill: grey tabby
  { fur: '#2A2630', stripe: null, socks: '#2A2630', muzzle: '#3A3440', eye: '#F2D23A', collar: '#F2C230' }, // Dobbins: black
  { fur: '#F4F0E8', stripe: null, socks: '#F4F0E8', eye: '#6FB8FF', collar: '#2FB06A' }, // Kettle: white
  { fur: '#B07A48', stripe: '#7A4A28', socks: '#FFFFFF', eye: '#8FE06A', collar: '#8A4AD0' },
  { fur: '#D9D2C4', stripe: '#8A7A6A', socks: '#FFFFFF', eye: '#6FB8FF', collar: '#E0463A' },
  { fur: '#5A4A40', stripe: '#3A2A22', socks: '#5A4A40', eye: '#F2C230', collar: '#2FB06A' },
];
const HX = [0, -11, 11, 22, -22, 33, -33]; // house x for Noodle, Quill, Dobbins, Kettle, +3 more
const MATZ = -8.9, PY = 0.25; // doormat z, porch top

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const fr = (i, f) => cut(i) + (Le(i) - cut(i)) * f;
  const Wf = (w, i, f) => { try { return Wd(w, i) - 0.05; } catch (e) { return fr(i, f); } };
  const cam = camera(40);
  const DAY = { bloom: 0.28, bloomThreshold: 0.85, aperture: 0.0006, maxblur: 0.005, sat: 1.18 };
  const DUSK = { bloom: 0.45, bloomThreshold: 0.75, aperture: 0.0006, maxblur: 0.005, sat: 1.2, warm: 0.05 };
  const NIGHT = { bloom: 0.55, bloomThreshold: 0.72, aperture: 0.0005, maxblur: 0.006, sat: 1.12 };
  const IN = { bloom: 0.35, bloomThreshold: 0.8, aperture: 0.0006, maxblur: 0.005, sat: 1.15 };
  const R = rigShooter(E, cam);
  const fx = (lt, d, o = {}) => ({ lt, d, ...o });
  const vis = (list, on) => list.forEach((o) => { if (o) (o.group || o).visible = on; });

  // ── STREET (day + sunset) with woods at the end ──
  const SD = ST.suburbDay(E); P.pines(SD.scene, 41, 64);
  const SS = ST.suburbDay(E, { time: 'sunset' }); P.pines(SS.scene, 41, 64);
  const mkStreet = (set) => {
    const cats = HX.map((x, i) => { const c = new Cat(i === 0 ? NOODLE : CATS[(i - 1) % CATS.length]); c.at(x + (i ? 0.25 : 0), PY, MATZ + 0.15).turn(0); set.scene.add(c.group); return c; });
    HX.forEach((x) => { const m = P.doormat(); m.position.set(x, PY, MATZ); set.scene.add(m); });
    return cats;
  };
  // open yards: drop the picket fences in front of the porches (they blocked every low camera)
  const noFence = (set) => set.scene.children.filter((o) => o.isGroup && Math.abs(o.position.z + 6.6) < 0.01).forEach((o) => (o.visible = false));
  noFence(SD); noFence(SS);
  const headOf = (c) => { c.group.updateMatrixWorld(true); return c.head.getWorldPosition(new THREE.Vector3()); };
  const sdCats = mkStreet(SD), ssCats = mkStreet(SS);
  const noodle = sdCats[0];
  const gift = P.giftBox(); SD.scene.add(gift);
  const giftHome = () => gift.position.set(0.55, PY + 0.02, MATZ);
  giftHome();
  const streetItems = [null, P.umbrella(false), P.tire(), P.ladder(2.4), P.sandwich(), P.raincoat(), P.flashlight()];
  streetItems.forEach((it, i) => { if (!it) return; it.position.set(HX[i] - 0.45, PY + 0.03, MATZ);
    if (i === 1) { it.rotation.z = Math.PI / 2; it.position.y = PY + 0.1; }
    if (i === 2) { it.rotation.x = -Math.PI / 2; it.position.y = PY - 0.34; }
    if (i === 3) { it.rotation.x = -Math.PI / 2; it.position.set(HX[i] - 0.2, PY + 0.06, MATZ - 0.5); }
    SD.scene.add(it); });
  const opal = new Blocky(OPAL), mom = new Blocky(MOM), dad = new Blocky(DAD), quill = new Blocky(QUILL), dob = new Blocky(DOBBINS), ket = new Blocky(KETTLE);
  SD.scene.add(opal.group, mom.group, dad.group, quill.group, dob.group, ket.group);
  const opalS = new Blocky(OPAL); SS.scene.add(opalS.group);
  const ppl = [opal, mom, dad, quill, dob, ket];
  const pUmb = P.umbrella(false), pTire = P.tire(), pLadder = P.ladder(3.4), pSand = P.sandwich(), pGlass = P.glasses(), pCoat = P.raincoat(), pBag = P.sleepingBag(), pPencil = P.pencil(), pBike = P.bike(), pBand = P.bandage();
  const props = [pUmb, pTire, pLadder, pSand, pGlass, pCoat, pBag, pPencil, pBike, pBand];
  props.forEach((p) => { p.visible = false; SD.scene.add(p); });
  const roofCat = new Cat(CATS[2]); SD.scene.add(roofCat.group);
  const streetReset = (o = {}) => { vis(ppl, false); vis(props, false); roofCat.group.visible = false; pCoat.scale.set(1, 1, 1); gift.visible = !!o.gift; giftHome();
    streetItems.forEach((it) => it && (it.visible = !!o.items));
    sdCats.forEach((c, i) => { c.group.visible = i === 0 || !!o.cats; c.at(HX[i] + (i ? 0.25 : 0), PY, MATZ + 0.15).turn(0); }); };

  // ── PARK (sprinklers) ──
  const PK = meadow(E, { fenceOn: false }); const pkBench = P.bench(); pkBench.position.set(0, 0, -4); PK.scene.add(pkBench);
  const sprs = [[-3.5, -2.5], [3.5, -3], [0, 0.5]].map(([x, z]) => { const s = P.sprinkler(); s.position.set(x, 0, z); PK.scene.add(s); return s; });
  const quillP = new Blocky(QUILL); PK.scene.add(quillP.group); const pkUmb = P.umbrella(true); PK.scene.add(pkUmb);
  const runners = [0, 1, 2, 3].map((i) => { const b = new Blocky(KIDS[i]); PK.scene.add(b.group); return b; });
  PK.update = () => {};
  // ── ROAD (flat tire, nowhere) ──
  const RD = meadow(E, { fenceOn: false });
  const rdRoad = new THREE.Mesh(new THREE.PlaneGeometry(6, 200), new THREE.MeshStandardMaterial({ color: '#4A4A52', roughness: 0.9 })); rdRoad.rotation.x = -Math.PI / 2; rdRoad.position.y = 0.03; rdRoad.receiveShadow = true; RD.scene.add(rdRoad);
  const rdCar = car('#E0463A'); rdCar.position.set(0.8, 0, -3); rdCar.rotation.set(0, 0.2, 0.07); RD.scene.add(rdCar);
  const dobR = new Blocky(DOBBINS); RD.scene.add(dobR.group); const rdTire = P.tire(); rdTire.position.set(-1.0, 0, -1.6); rdTire.rotation.y = 0.6; RD.scene.add(rdTire);
  RD.update = () => {};
  // ── PET SHOP ──
  const PS = interior(E, { wall: '#3A8AC8', motif: '#4E9ED8', floor: '#C89A5A', ceiling: '#2E5A8A', signText: 'PET SHOP · NO RETURNS', litter: false });
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.6), new THREE.MeshStandardMaterial({ color: '#6FD0FF', emissive: '#2A9AD8', emissiveIntensity: 0.6, transparent: true, opacity: 0.7 })); tank.position.set(-2.6, 1.6, -5.2); PS.scene.add(tank);
  const lady = new Blocky(SHOPLADY), opalPS = new Blocky(OPAL); PS.scene.add(lady.group, opalPS.group); const psFish = P.fishBag(); PS.scene.add(psFish);
  PS.update = () => {};
  // ── CLASSROOM ──
  const CL = interior(E, { wall: '#F2C230', motif: '#F6D45A', floor: '#B5703A', ceiling: '#E8E0C8', signText: 'POP QUIZ TODAY', litter: false, counterOn: false });
  const teach = new Blocky(TEACH), opalC = new Blocky(OPAL), kidsC = KIDS.map((k) => new Blocky(k)); CL.scene.add(teach.group, opalC.group, ...kidsC.map((k) => k.group));
  const clPencil = P.pencil(); CL.scene.add(clPencil);
  [[-1.6, -1.5], [1.6, -1.5], [-1.6, -3.6], [1.6, -3.6], [0, -1.4]].forEach(([x, z]) => { const dsk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.6), new THREE.MeshStandardMaterial({ color: '#C89A5A' })); dsk.position.set(x, 0.8, z + 0.55); dsk.castShadow = true; CL.scene.add(dsk); });
  CL.update = () => {};
  // ── LIVING ROOM (night, heater broken) ──
  const LR = interior(E, { wall: '#5A6AA8', motif: '#6A7AB8', floor: '#8A5A3A', ceiling: '#2A3048', signText: null, litter: false, counterOn: false, bulbs: false });
  LR.scene.environmentIntensity = 0.15; LR.window.material.color.set('#1A2448');
  const opalL = new Blocky(OPAL), momL = new Blocky(MOM), dadL = new Blocky(DAD); LR.scene.add(opalL.group, momL.group, dadL.group);
  const lrBag = P.sleepingBag(); LR.scene.add(lrBag); const lrLamp = new THREE.PointLight('#9AB8FF', 6, 9, 1.4); lrLamp.position.set(0, 2.6, 0.5); LR.scene.add(lrLamp);
  const noodleL = new Cat(NOODLE); LR.scene.add(noodleL.group);
  LR.update = () => {};
  // ── BEDROOM (night) ──
  const BR = interior(E, { wall: '#8A4AD0', motif: '#9A5AE0', floor: '#8A5A3A', ceiling: '#2A2048', signText: null, litter: false, counterOn: false, bulbs: false, picture: false });
  BR.scene.environmentIntensity = 0.18; BR.window.material.color.set('#24306A');
  const brBed = P.bed(); brBed.position.set(0, 0, -3.6); BR.scene.add(brBed);
  const opalB = new Blocky(OPAL), noodleB = new Cat(NOODLE); BR.scene.add(opalB.group, noodleB.group);
  const moon = new THREE.SpotLight('#CFE0FF', 26, 14, 0.7, 0.6); moon.position.set(1.5, 3.6, -1.0); moon.target.position.set(0, 0.6, -3.4); BR.scene.add(moon, moon.target);
  const lamp2 = new THREE.PointLight('#FFC870', 5, 6, 1.5); lamp2.position.set(-1.4, 1.8, -2.2); BR.scene.add(lamp2);
  BR.update = () => {};
  // ── NIGHT STREET (blackout) ──
  const SN = ST.suburbNight(E); P.pines(SN.scene, 41, 64); noFence(SN);
  SN.scene.traverse((o) => { if (o.material && o.material.emissiveIntensity > 1 && o.material.emissiveIntensity < 1.5) o.material.emissiveIntensity = 0.02; });
  const opalN = new Blocky(OPAL), noodleN = new Cat(NOODLE); SN.scene.add(opalN.group, noodleN.group); const snFl = P.flashlight(true); SN.scene.add(snFl);
  const doormatN = P.doormat(); doormatN.position.set(0, PY, MATZ); SN.scene.add(doormatN);
  const beam = new THREE.SpotLight('#FFF2C8', 60, 22, 0.3, 0.5); SN.scene.add(beam, beam.target);
  const beamCone = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#FFF2C8', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); SN.scene.add(beamCone);
  const faceFill = new THREE.PointLight('#FFE8C0', 4, 4, 1.5); faceFill.position.set(0.6, PY + 1.6, MATZ + 0.8); SN.scene.add(faceFill);

  // ══════════════ 0 · rule ══════════════
  { const st = cut(0), w2 = Wf('before', 0, 0.5);
    add({ id: 'S01', at: st, note: 'OPENER: tight on Noodle + present on the doormat, rockets back to the whole street of cats with presents', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ gift: true, items: true, cats: true });
      sdCats.forEach((c, i) => catAlive(c, t, i, { pose: 'sit', mood: i ? 'open' : 'happy' }));
      R(SD, M.pullBack({ subject: V3(0.2, 1.05, MATZ + 0.1), dir: [0.45, 1], d0: 1.9, d1: 13, h0: 1.25, h1: 4.2, fov0: 50, fov1: 56, lookDrop: -0.2 }, eo(k)), DAY, t, blit, fx(lt, d, { dutch: lerp(-6, -2, k) }));
    } });
    add({ id: 'S02', at: w2, note: 'HIGH WIDE down the street: a cat and a present on every porch', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ gift: true, items: true, cats: true }); sdCats.forEach((c, i) => catAlive(c, t, i, { pose: 'sit' }));
      R(SD, M.dolly({ from: V3(-14, 3.6, -1.5), to: V3(-10, 3.2, -2.5), at: V3(6, 0.6, MATZ), at2: V3(9, 0.6, MATZ), fov: 52 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6, punch: { at: Wf('pays', 0, 0.85) - w2, amt: 1.2 } }));
    } });
    cue(st, 'whoosh'); cue(Wf('pays', 0, 0.85), 'ding', { gain: 0.6 }); }

  // ══════════════ 1 · every morning ══════════════
  { const st = cut(1), w2 = Wf('need', 1, 0.6);
    add({ id: 'S03', at: st, note: 'ORBIT: Opal on the porch, the present on the mat, Noodle proud', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ gift: true }); opal.group.visible = true;
      opal.at(-0.4, PY, MATZ - 0.55).turn(20); alive(opal, t, 1, { mood: 'happy', look: [0.4, 0.6], lean: 10, armR: [50, 10] });
      catAlive(noodle, t, 0, { mood: 'happy', headYaw: -20 });
      R(SD, M.orbit({ center: V3(0, 1.1, MATZ), r: 3.0, h: 1.7, a0: -30, a1: 15, fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 5, whipOut: 1 }));
    } });
    add({ id: 'S04', at: w2, note: 'whip lands: ground lens at the mat, Opal lifts the present over Noodle', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ gift: true }); opal.group.visible = true;
      opal.at(0, PY, MATZ - 0.5).turn(0); alive(opal, t, 1, { mood: 'grin', armL: [100, 10], armR: [100, 10] }); gift.position.set(0, PY + 1.25, MATZ - 0.05);
      catAlive(noodle, t, 0, { mood: 'happy', headPitch: -15 });
      R(SD, M.ground({ from: V3(0.5, 0.55, MATZ + 3.4), to: V3(0.35, 0.5, MATZ + 3.0), at: V3(0, 1.5, MATZ - 0.3), fov: 58 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: 1, dutch: -7 }));
    } });
    cue(st, 'whoosh'); cue(w2, 'zip', { gain: 0.5 }); }

  // ══════════════ 2 · Quill umbrella ══════════════
  { const st = cut(2), w2 = Wf('sunniest', 2, 0.55), qx = HX[1];
    add({ id: 'S05', at: st, note: 'Quill on his porch, grey cat beside a closed umbrella; slow orbit', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); quill.group.visible = true; pUmb.visible = true;
      pUmb.position.set(qx - 0.6, PY + 0.08, MATZ + 0.1); pUmb.rotation.set(0, 0, Math.PI / 2);
      quill.at(qx + 0.3, PY, MATZ - 0.5).turn(-15); alive(quill, t, 3, { mood: 'worried', look: [-0.5, 0.6] });
      catAlive(sdCats[1], t, 1, { mood: 'happy' });
      R(SD, M.orbit({ center: V3(qx, 1.2, MATZ), r: 3.3, h: 2.0, a0: 25, a1: -5, fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -5 }));
    } });
    add({ id: 'S06', at: w2, note: 'ground lens up at Quill holding the umbrella under a blazing sky, snap zoom', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); quill.group.visible = true; pUmb.visible = true;
      sdCats[1].group.visible = false; quill.at(qx + 0.3, PY, MATZ - 0.5).turn(10); alive(quill, t, 3, { mood: 'shock', look: [0, -0.8], armR: [150, 10], headTilt: -10 }); pUmb.position.set(qx + 0.85, PY + 1.9, MATZ - 0.4); pUmb.rotation.set(0, 0, 0);
      R(SD, M.ground({ from: V3(qx + 0.6, 0.5, MATZ + 3.2), to: V3(qx + 0.5, 0.45, MATZ + 2.8), at: V3(qx + 0.4, 2.3, MATZ - 0.5), fov: 62 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 9, punch: { at: 0.15, amt: 1.15 } }));
    } });
    cue(st, 'whoosh'); cue(w2, 'pop', { gain: 0.5 }); }

  // ══════════════ 3 · park sprinklers ══════════════
  { const st = cut(3), w2 = Wf('only', 3, 0.55);
    const park = (t, on) => sprs.forEach((s) => s.update(t, on));
    const run = (t) => runners.forEach((b, i) => { const a = i * 1.6 + t * 1.2; b.at(Math.cos(a) * (4.2 + i * 0.4), 0, -2.5 + Math.sin(a) * 3.2).turn(-a * 57.3 + 180).set({ legs: 'run', phase: t * 12 + i, mood: 'shock', armL: [160, 20], armR: [160, 20] }); });
    add({ id: 'S07', at: st, note: "GOD'S EYE over the park: sprinklers burst, people run", draw(lt, d, t, blit) {
      const k = clamp(lt / d); park(t, eo(clamp(lt / 0.5)));
      quillP.at(0, 0, -3.75).turn(0).set({ legs: 'sit', mood: 'happy', armR: [120, 10] }); pkUmb.position.set(0.4, 0.2, -3.75); run(t);
      R(PK, M.topDown({ center: V3(0, 0, -2.5), h0: 14, h1: 10, spin0: 15, spin1: -15, fov: 60 }, eio(k)), { ...DAY, aperture: 0 }, t, blit, fx(lt, d));
    } });
    add({ id: 'S08', at: w2, note: 'orbit: Quill dry and smug under his umbrella while everyone gets soaked', draw(lt, d, t, blit) {
      const k = clamp(lt / d); park(t, 1);
      quillP.at(0, 0, -3.75).turn(0).set({ legs: 'sit', mood: 'smug', armR: [120, 10], blink: (t % 3) < 0.1 ? 1 : 0 }); pkUmb.position.set(0.4, 0.2, -3.75); run(t);
      R(PK, M.orbit({ center: V3(0, 1.3, -3.7), r: 4.0, h: 1.9, a0: -25, a1: 20, fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6 }));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'zip', { gain: 0.4 }); cue(w2, 'ding', { gain: 0.5 }); }

  // ══════════════ 4 · Dobbins tire ══════════════
  { const st = cut(4), w2 = Wf('spare', 4, 0.5), dx = HX[2];
    add({ id: 'S09', at: st, note: 'low dolly: the black cat drags a whole spare tire across the lawn', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); const c = sdCats[2]; pTire.visible = true;
      const x = lerp(dx - 3.0, dx - 1.4, k); c.at(x, 0.12, -5.0).turn(90); c.set({ pose: 'walk', phase: t * 10, mood: 'sly', t, tail: 1 });
      pTire.position.set(x - 1.0, 0.12, -5.0); pTire.rotation.set(0, Math.PI / 2, 0);
      R(SD, M.dolly({ from: V3(dx - 0.6, 0.9, -1.8), to: V3(dx - 0.9, 0.85, -2.2), at: V3(x - 0.4, 0.6, -5.0), fov: 54 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -8 }));
    } });
    add({ id: 'S10', at: w2, note: 'Missus Dobbins at her door, staring at the tire on her porch; snap zoom', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); dob.group.visible = true; pTire.visible = true;
      pTire.position.set(dx - 0.6, PY, MATZ + 0.2); pTire.rotation.set(0, 0.3, 0); dob.at(dx, PY, MATZ - 0.6).turn(-10); alive(dob, t, 4, { mood: 'shock', look: [-0.4, 0.8], ...gesture('handsUp', t) });
      catAlive(sdCats[2], t, 2, { mood: 'happy' });
      R(SD, M.dolly({ from: V3(dx + 1.4, 1.9, MATZ + 3.4), to: V3(dx + 1.0, 1.8, MATZ + 2.7), at: V3(dx - 0.1, 1.2, MATZ - 0.2), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 7, punch: { at: 0.2, amt: 1.15 } }));
    } });
    cue(st, 'whoosh'); [0.3, 0.8, 1.3].forEach((o) => cue(st + o, 'thud', { gain: 0.25 })); }

  // ══════════════ 5 · flat tire ══════════════
  { const st = cut(5), w2 = Wf('two', 5, 0.55);
    add({ id: 'S11', at: st, note: 'orbit round the tilted car, Dobbins hands on head, the spare tire right there', draw(lt, d, t, blit) {
      const k = clamp(lt / d); dobR.at(-0.6, 0, -1.2).turn(30); alive(dobR, t, 4, { mood: 'shock', armL: [160, 30], armR: [160, 30] });
      R(RD, M.orbit({ center: V3(0, 1.0, -2.2), r: 5.0, h: 1.8, a0: 40, a1: 10, fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -6 }));
    } });
    add({ id: 'S12', at: w2, note: 'CRANE TO TOP: up and up, one red car alone on an empty road', draw(lt, d, t, blit) {
      const k = clamp(lt / d); dobR.at(-0.6, 0, -1.2).turn(30); alive(dobR, t, 4, { mood: 'tired', armL: [60, 30], armR: [60, 30] });
      R(RD, M.craneToTop({ subject: V3(-0.3, 1.6, -1.8), dir: [0.3, 1], d0: 3.0, h1: 30, spin: 35, fov0: 50, fov1: 55 }, eio(k)), { ...DAY, aperture: 0 }, t, blit, fx(lt, d));
    } });
    cue(st, 'whoosh'); cue(Wf('flat', 5, 0.35), 'thud', { gain: 0.7 }); cue(w2, 'whoosh', { gain: 0.4 }); }

  // ══════════════ 6 · Kettle kicks the ladder ══════════════
  { const st = cut(6), w2 = Wf('because', 6, 0.65), kx = HX[3];
    add({ id: 'S13', at: st, note: 'past the white cat onto Mister Kettle, angry, pointing at the ladder', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); ket.group.visible = true;
      const c = sdCats[3]; c.at(kx + 0.75, PY, MATZ + 0.1).turn(-60); catAlive(c, t, 3, { mood: 'open' }); pLadder.visible = true; pLadder.position.set(kx - 0.1, PY + 0.06, MATZ + 0.35); pLadder.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
      ket.at(kx - 0.2, PY, MATZ - 0.6).turn(20); alive(ket, t, 5, { mood: 'angry', look: [0.3, 0.6], ...gesture('point', t) });
      R(SD, M.dolly({ from: V3(kx + 0.3, 1.8, MATZ + 4.2), to: V3(kx + 0.2, 1.75, MATZ + 3.5), at: V3(kx + 0.1, 1.3, MATZ - 0.3), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6, whipOut: -1 }));
    } });
    add({ id: 'S14', at: w2, note: 'whip lands: the ladder flies off the porch, Kettle mid-kick; cat shocked', draw(lt, d, t, blit) {
      const k = clamp(lt / d), f = eo(clamp(lt / 0.8)); streetReset({ cats: true }); ket.group.visible = true; pLadder.visible = true;
      ket.at(kx - 0.2, PY, MATZ - 0.6).turn(10); ket.set({ mood: 'angry', legs: 'walk', phase: 1.2, armL: [60, 20], armR: [60, 20], lean: -8 });
      pLadder.position.set(kx + lerp(0.2, 1.8, f), PY + 0.3 + Math.sin(f * Math.PI) * 1.4, MATZ + lerp(0, 3.2, f)); pLadder.rotation.set(-Math.PI / 2 + f * 2.5, 0.3, f * 1.2);
      catAlive(sdCats[3], t, 3, { mood: 'shock' });
      R(SD, M.dolly({ from: V3(kx + 3.6, 2.2, MATZ + 4.6), to: V3(kx + 3.2, 2.0, MATZ + 4.2), at: V3(kx + 0.5, 1.0, MATZ + 0.6), fov: 52 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: -1, dutch: -9, punch: { at: Wf('ladder', 6, 0.9) - w2, amt: 1.15 } }));
    } });
    cue(st, 'whoosh'); cue(w2 + 0.1, 'boing', { gain: 0.6 }); cue(w2 + 0.8, 'thud', { gain: 0.6 }); }

  // ══════════════ 7 · cat stuck on the roof ══════════════
  { const st = cut(7), kx = HX[3];
    add({ id: 'S15', at: st, note: 'ground lens up the house: the white cat stuck on the roof ridge, meowing; Kettle below', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); sdCats[3].group.visible = false; roofCat.group.visible = true; ket.group.visible = true;
      roofCat.at(kx + 0.5, 2.95, -7.6).turn(15); roofCat.set({ pose: 'stand', mood: 'shock', meow: 0.5 + 0.5 * Math.sin(t * 6), t, tail: 1 });
      ket.at(kx - 0.7, 0, -6.2).turn(10); alive(ket, t, 5, { mood: 'worried', look: [0.4, -0.9], armL: [150, 25], armR: [150, 25], headTilt: -8 });
      R(SD, M.ground({ from: V3(kx - 0.9, 0.5, -2.4), to: V3(kx - 0.7, 0.45, -2.8), at: V3(kx - 0.1, 2.5, -7.0), fov: 62 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 10 }));
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'chirp', { gain: 0.5 }); }

  // ══════════════ 8 · borrowed the fire station ladder ══════════════
  { const st = cut(8), kx = HX[3];
    add({ id: 'S16', at: st, note: 'FOLLOW: Kettle trudges back down the sidewalk carrying a borrowed red ladder', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); ket.group.visible = true; pLadder.visible = true;
      const x = lerp(kx + 9, kx + 5, k); ket.at(x, 0.12, -4.6).turn(-90).set({ legs: 'walk', phase: t * 8, mood: 'tired', armL: [80, 10], armR: [80, 10], sweat: 1 });
      pLadder.position.set(x - 0.2, 1.55, -4.6); pLadder.rotation.set(0, 0, Math.PI / 2); pLadder.children.forEach((m) => m.material.color && m.material.color.set('#E0463A'));
      R(SD, M.follow({ pos: V3(x, 0, -4.6), heading: -90, dist: 3.4, h: 1.9, side: -1.2, lookH: 1.5, fov: 54 }, k), DAY, t, blit, fx(lt, d, { dutch: -5, handheld: 1.5 }));
      pLadder.children.forEach((m) => m.material.color && m.material.color.set('#C8C8CC'));
    } });
    cue(st, 'whoosh'); [0.2, 0.7, 1.2].forEach((o) => cue(st + o, 'tock', { gain: 0.2 })); }

  // ══════════════ 9 · thank you / nobody asks ══════════════
  { const st = cut(9), w2 = Wf('nobody', 9, 0.5), qx = HX[1];
    add({ id: 'S17', at: st, note: 'orbit: Quill bows deeply to his cat', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); quill.group.visible = true;
      quill.at(qx - 0.1, PY, MATZ - 0.6).turn(30); alive(quill, t, 3, { mood: 'happy', lean: 25 * Math.min(1, lt * 2), armR: [70, 10] });
      catAlive(sdCats[1], t, 1, { mood: 'happy', headPitch: -10 });
      R(SD, M.dolly({ from: V3(qx + 0.2, 1.7, MATZ + 4.0), to: V3(qx + 0.1, 1.6, MATZ + 3.2), at: V3(qx, 1.1, MATZ - 0.3), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 4 }));
    } });
    add({ id: 'S18', at: w2, note: "GOD'S EYE: a ladder, a tire and a sandwich on the doormats; nobody asks", draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true, items: true }); sdCats.forEach((c, i) => catAlive(c, t, i, { pose: 'sit', mood: 'sly' }));
      R(SD, M.dolly({ from: V3(4, 2.5, -6.0), to: V3(9, 2.3, -6.0), at: V3(10, 0.5, MATZ), at2: V3(23, 0.5, MATZ), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d));
    } });
    cue(st, 'whoosh'); cue(Wf('where', 9, 0.75), 'ding', { gain: 0.4 }); }

  // ══════════════ 10 · pet shop ══════════════
  { const st = cut(10), w2 = Wf('pale', 10, 0.55), w3 = Wf('goldfish', 10, 0.85);
    const shop = (t, mood, fish) => { lady.at(2.75, 0, -3.6); lady.faceTo(1.0, -3.0); alive(lady, t, 7, { mood }); opalPS.at(1.0, 0, -3.0).faceTo(2.75, -3.6); alive(opalPS, t, 1, { mood: 'happy', ...gesture('point', t) }); psFish.visible = fish; psFish.position.set(2.05, 1.18, -3.2); };
    add({ id: 'S19', at: st, note: 'OVER THE SHOULDER of Opal onto the pet shop lady at the counter', draw(lt, d, t, blit) {
      const k = clamp(lt / d); shop(t, 'happy', false);
      R(PS, M.ots({ a: V3(1.0, 0, -3.0), b: V3(2.75, 0, -3.6), side: -1, back: 1.2, out: 0.75, h: 2.3, lookH: 1.9, fov: 48 }, eio(k)), IN, t, blit, fx(lt, d, { whipOut: 1 }));
    } });
    add({ id: 'S20', at: w2, note: 'whip lands on the lady going pale: snap zoom', draw(lt, d, t, blit) {
      const k = clamp(lt / d); shop(t, 'scared', false); lady.set({ mood: 'scared', sweat: 1, armL: [40, 50], armR: [40, 50] });
      R(PS, M.dolly({ from: V3(1.0, 2.0, -1.4), to: V3(1.3, 2.0, -1.8), at: V3(2.75, 1.8, -3.6), fov: 46 }, eio(k)), IN, t, blit, fx(lt, d, { whipIn: 1, dutch: -9, punch: { at: 0.12, amt: 1.15 } }));
    } });
    add({ id: 'S21', at: w3, note: 'orbit: a goldfish bag on the counter, Opal confused', draw(lt, d, t, blit) {
      const k = clamp(lt / d); shop(t, 'worried', true); opalPS.set({ mood: 'worried', armL: [10, 10], armR: [10, 10], headTilt: 12 });
      R(PS, M.dolly({ from: V3(1.3, 1.6, -0.6), to: V3(1.5, 1.55, -1.1), at: V3(1.9, 1.35, -3.3), fov: 50 }, eio(k)), IN, t, blit, fx(lt, d, { dutch: 6 }));
    } });
    cue(st, 'whoosh'); cue(w2, 'zip', { gain: 0.5 }); cue(w3, 'pop', { gain: 0.6 }); }

  // ══════════════ 11 · I'm Opal ══════════════
  { const st = cut(11), w2 = Wf('cat', 11, 0.6);
    add({ id: 'S22', at: st, note: 'Opal waves from her porch: wide-lens push in', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true;
      opal.at(-0.5, PY, MATZ - 0.4).turn(0); alive(opal, t, 1, { mood: 'grin', ...gesture('wave', t) }); catAlive(noodle, t, 0, { mood: 'happy' });
      R(SD, M.dolly({ from: V3(-0.2, 1.9, MATZ + 4.4), to: V3(-0.3, 1.8, MATZ + 3.0), at: V3(-0.3, 1.5, MATZ - 0.3), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -4, whipOut: -1 }));
    } });
    add({ id: 'S23', at: w2, note: 'whip lands: ground lens on Noodle\'s face, Opal behind, snap zoom on "Noodle"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true;
      opal.at(-0.5, PY, MATZ - 0.4).turn(0); alive(opal, t, 1, { mood: 'happy' }); catAlive(noodle, t, 0, { mood: 'happy' });
      R(SD, M.ground({ from: V3(0.3, 0.6, MATZ + 3.4), to: V3(0.2, 0.6, MATZ + 3.0), at: V3(-0.2, 1.25, MATZ), fov: 54 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: -1, dutch: 8, punch: { at: Wf('noodle', 11, 0.85) - w2, amt: 1.18 } }));
    } });
    cue(st, 'whoosh'); cue(Wf('noodle', 11, 0.85), 'chirp', { gain: 0.6 }); }

  // ══════════════ 12 · orange, socks, lazy ══════════════
  { const st = cut(12), w2 = Wf('lazy', 12, 0.5), w3 = Wf('except', 12, 0.75);
    add({ id: 'S24', at: st, note: 'slow orbit: Noodle stretching on the porch, four white socks', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.at(0.2, PY, MATZ + 0.2).turn(60); noodle.set({ pose: 'stand', mood: 'happy', t, tail: 0.8, headYaw: -40 });
      R(SD, M.dolly({ from: V3(-0.4, 1.0, MATZ + 3.6), to: V3(0.3, 0.95, MATZ + 3.2), at: V3(0.2, 0.8, MATZ + 0.2), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -6 }));
    } });
    add({ id: 'S25', at: w2, note: "GOD'S EYE: Noodle flopped flat on the doormat, fast asleep", draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.at(0, PY, MATZ + 0.05).turn(30); noodle.set({ pose: 'loaf', mood: 'closed', t, tail: 0 });
      R(SD, M.dolly({ from: V3(0.4, 2.5, MATZ + 2.6), to: V3(0.2, 2.3, MATZ + 2.0), at: V3(0, 0.35, MATZ), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d));
    } });
    add({ id: 'S26', at: w3, note: 'one eye opens: sly look, snap zoom', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.at(0, PY, MATZ + 0.05).turn(0); noodle.set({ pose: 'loaf', mood: lt > 0.25 ? 'sly' : 'closed', t, tail: 0.3 });
      R(SD, M.dolly({ from: V3(0.3, 0.9, MATZ + 3.2), to: V3(0.2, 0.85, MATZ + 2.8), at: V3(0, 0.6, MATZ + 0.4), fov: 44 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 7, punch: { at: 0.25, amt: 1.15 } }));
    } });
    cue(st, 'whoosh'); cue(w3 + 0.25, 'ding', { gain: 0.5 }); }

  // ══════════════ 13 · nine bells ══════════════
  { const st = cut(13), w2 = Wf('jingles', 13, 0.5);
    add({ id: 'S27', at: st, note: 'close on the collar: nine tiny gold bells glinting', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.at(0, PY, MATZ + 0.15).turn(0); catAlive(noodle, t, 0, { pose: 'sit', mood: 'happy', headPitch: -12, bells: 9 });
      const H = headOf(noodle); R(SD, M.dolly({ from: V3(H.x - 0.6, H.y + 0.1, H.z + 1.7), to: V3(H.x + 0.4, H.y + 0.05, H.z + 1.5), at: V3(H.x, H.y - 0.12, H.z), fov: 40 }, eio(k)), { ...DAY, bloom: 0.4 }, t, blit, fx(lt, d, { dutch: 5 }));
    } });
    add({ id: 'S28', at: w2, note: 'FOLLOW: Noodle trots along the sidewalk, jingling', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); const x = lerp(-3, 1.5, k); noodle.at(x, 0.12, -5).turn(90); noodle.set({ pose: 'walk', phase: t * 12, mood: 'happy', t, tail: 1, bells: 9 });
      R(SD, M.follow({ pos: V3(x, 0.12, -5), heading: 90, dist: 2.0, h: 0.9, side: -0.6, lookH: 0.7, fov: 52 }, k), DAY, t, blit, fx(lt, d, { dutch: -6, handheld: 1.5 }));
    } });
    cue(st, 'whoosh'); [0, 0.25, 0.5, 0.75].forEach((o) => cue(w2 + o, 'ding', { gain: 0.2 })); }

  // ══════════════ 14 · weirdest presents ══════════════
  { const st = cut(14);
    add({ id: 'S29', at: st, note: 'high crane down the street of doormats to Noodle on his porch', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true, items: true, gift: true }); sdCats.forEach((c, i) => catAlive(c, t, i, { pose: 'sit' }));
      R(SD, M.dolly({ from: V3(14, 7, -1), to: V3(3, 3.2, -3.4), at: V3(6, 0.8, MATZ), at2: V3(0, 1.0, MATZ), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -10 }));
    } });
    cue(st, 'whoosh'); }

  // ══════════════ 15 · pencil, pop quiz ══════════════
  { const st = cut(15), w2 = Wf('pop', 15, 0.5);
    const room = (t, mood) => { teach.at(0, 0, -5.4).turn(0); kidsC.forEach((c, i) => { const [x, z] = [[-1.6, -1.5], [1.6, -1.5], [-1.6, -3.6], [1.6, -3.6]][i]; c.at(x, 0, z + 1.1).turn(180); alive(c, t, i, { legs: 'sit', mood }); }); opalC.at(0, 0, -0.85).turn(180); };
    add({ id: 'S30', at: st, note: 'from Opal\'s desk: her pencil in front, the teacher slaps down the quiz', draw(lt, d, t, blit) {
      const k = clamp(lt / d); room(t, 'neutral'); opalC.group.visible = false; alive(teach, t, 8, { mood: 'smug', ...gesture('handsUp', t) });
      clPencil.position.set(-0.25, 0.86, -0.75); clPencil.rotation.set(0, 0.4, 0);
      R(CL, M.dolly({ from: V3(-0.45, 1.2, 0.1), to: V3(-0.35, 1.2, -0.15), at: V3(0, 1.6, -5.4), fov: 60 }, eio(k)), IN, t, blit, fx(lt, d, { dutch: -7 }));
    } });
    add({ id: 'S31', at: w2, note: 'reverse: the class shocked, Opal grins and holds up her pencil', draw(lt, d, t, blit) {
      const k = clamp(lt / d); room(t, 'shock'); opalC.group.visible = true; alive(teach, t, 8, { mood: 'smug' }); opalC.turn(0); alive(opalC, t, 1, { legs: 'sit', mood: 'grin', armR: [165, 10] }); kidsC.forEach((c) => c.turn(0));
      clPencil.position.set(0.47, 2.05, -0.85); clPencil.rotation.set(0, 0, Math.PI / 2);
      R(CL, M.orbit({ center: V3(0, 1.2, -2.0), r: 4.6, h: 2.4, a0: -15, a1: 15, fov: 52 }, eio(k)), IN, t, blit, fx(lt, d, { dutch: 6, punch: { at: 0.3, amt: 1.12 } }));
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.5 }); cue(w2 + 0.3, 'ding', { gain: 0.5 }); }

  // ══════════════ 16 · bandage, bike ══════════════
  { const st = cut(16), w2 = Wf('fell', 16, 0.6);
    add({ id: 'S32', at: st, note: 'FOLLOW: Opal rides her bike down the sidewalk', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true; pBike.visible = true; const x = lerp(-14, -10, k);
      pBike.position.set(x, 0.12, -5); pBike.rotation.set(0, Math.PI / 2, 0); opal.at(x - 0.15, 0.55, -5).turn(90).set({ legs: 'sit', mood: 'grin', armL: [80, 10], armR: [80, 10] });
      R(SD, M.follow({ pos: V3(x, 0, -5), heading: 90, dist: 3.4, h: 1.7, side: -0.8, lookH: 1.2, fov: 54 }, k), DAY, t, blit, fx(lt, d, { dutch: 5, whipOut: 1 }));
    } });
    add({ id: 'S33', at: w2, note: 'whip lands: CRASH, bike on its side, Opal dizzy on the grass, the bandage', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true; pBike.visible = true; pBand.visible = true;
      pBike.position.set(-9.6, 0.15, -5.0); pBike.rotation.set(0, Math.PI / 2, Math.PI / 2 - 0.1);
      opal.at(-8.6, 0, -6.0).turn(-20).set({ legs: 'sit', mood: 'dizzy', armL: [120, 30], armR: [40, 30], headTilt: 12 }); pBand.position.set(-8.25, 1.05, -5.75); pBand.rotation.set(1.2, 0.3, 0);
      R(SD, M.dolly({ from: V3(-7.0, 1.5, -2.8), to: V3(-7.4, 1.4, -3.4), at: V3(-8.6, 0.9, -5.8), fov: 52 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: 1, dutch: -11, handheld: 2.5 }));
    } });
    cue(st, 'whoosh'); cue(w2 + 0.05, 'thud', { gain: 0.9 }); }

  // ══════════════ 17 · tuna sandwich ══════════════
  { const st = cut(17), w2 = Wf('licked', 17, 0.75);
    add({ id: 'S34', at: st, note: 'past Noodle onto Opal holding half a sandwich, delighted', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true; pSand.visible = true;
      opal.at(0, PY, MATZ - 0.6).turn(0); alive(opal, t, 1, { mood: 'happy', armR: [95, 5] }); pSand.position.set(0.47, PY + 1.15, MATZ - 0.05); pSand.rotation.set(0, 0, 0);
      noodle.at(0.1, PY, MATZ + 0.55).turn(180); catAlive(noodle, t, 0, { mood: 'happy' });
      R(SD, M.dolly({ from: V3(0.7, 2.1, MATZ + 3.0), to: V3(0.55, 2.0, MATZ + 2.6), at: V3(0.1, 1.4, MATZ - 0.4), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 5 }));
    } });
    add({ id: 'S35', at: w2, note: 'snap: Opal disgusted, Noodle licks his lips, proud', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true; pSand.visible = true;
      opal.at(0, PY, MATZ - 0.6).turn(0); alive(opal, t, 1, { mood: 'angry', armR: [80, 25], lean: -8, look: [0.6, 0.5] }); pSand.position.set(0.6, PY + 0.95, MATZ - 0.1);
      noodle.at(-0.5, PY, MATZ + 0.25).turn(25); catAlive(noodle, t, 0, { mood: 'happy', meow: 0.6 * Math.abs(Math.sin(t * 7)) });
      R(SD, M.dolly({ from: V3(-0.6, 1.4, MATZ + 2.8), to: V3(-0.5, 1.35, MATZ + 2.3), at: V3(-0.1, 1.1, MATZ - 0.2), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -8, punch: { at: 0.1, amt: 1.15 } }));
    } });
    cue(st, 'whoosh'); cue(w2, 'boing', { gain: 0.6 }); }

  // ══════════════ 18 · glasses ══════════════
  { const st = cut(18), w2 = Wf('needed', 18, 0.7);
    add({ id: 'S36', at: st, note: 'orbit: Mom on the porch squinting at the reading glasses Noodle brought', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); mom.group.visible = true; pGlass.visible = true;
      mom.at(-0.2, PY, MATZ - 0.6).turn(10); alive(mom, t, 2, { mood: 'worried', armR: [95, 0], look: [0.3, 0.5] }); pGlass.position.set(0.3, PY + 1.25, MATZ - 0.1); pGlass.rotation.set(0, 0, 0);
      catAlive(noodle, t, 0, { mood: 'happy' });
      R(SD, M.orbit({ center: V3(0, 1.4, MATZ - 0.3), r: 2.8, h: 1.8, a0: -25, a1: 5, fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 4 }));
    } });
    add({ id: 'S37', at: w2, note: 'push-in: glasses on, Mom shocked she can see, snap zoom', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); mom.group.visible = true; pGlass.visible = true;
      mom.at(-0.2, PY, MATZ - 0.6).turn(0); alive(mom, t, 2, { mood: 'shock', armL: [140, 30], armR: [140, -10], headTilt: 0, headYaw: 0 }); pGlass.position.set(-0.2, PY + 2.02, MATZ - 0.25);
      R(SD, M.dolly({ from: V3(-0.1, 2.25, MATZ + 2.4), to: V3(-0.15, 2.2, MATZ + 1.9), at: V3(-0.2, 2.0, MATZ - 0.6), fov: 46 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -6, punch: { at: 0.15, amt: 1.12 } }));
    } });
    cue(st, 'whoosh'); cue(w2 + 0.1, 'ding', { gain: 0.6 }); }

  // ══════════════ 19 · bigger ══════════════
  { const st = cut(19), w2 = Wf('bigger', 19, 0.8);
    add({ id: 'S38', at: st, note: "GOD'S EYE spin on the porch: the present on the mat grows: pencil, sandwich, raincoat", draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); catAlive(noodle, t, 0, { pose: 'sit', mood: 'happy' });
      const n = Math.min(2, Math.floor(k * 3)); [pPencil, pSand, pCoat].forEach((p, i) => { p.visible = i === n; p.position.set(0.6, PY + 0.03, MATZ); p.rotation.set(0, 0, 0); });
      R(SD, M.orbit({ center: V3(0.3, 0.5, MATZ), r: 2.4, r1: 2.8, h: 2.4, a0: -25, a1: 25, lookH: 0.4, fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d));
    } });
    add({ id: 'S39', at: w2, note: 'ground lens: Noodle dwarfed by a heap of presents, snap zoom on BIGGER', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); [pCoat, pBag, pTire].forEach((p) => (p.visible = true)); pCoat.position.set(-0.6, PY, MATZ - 0.2); pCoat.rotation.set(0, 0, 0); pBag.position.set(0.7, PY, MATZ - 0.3); pBag.rotation.set(0, 0.4, 0); pTire.position.set(0.05, PY - 0.2, MATZ - 0.7); pTire.rotation.set(-Math.PI / 2, 0, 0);
      noodle.at(0, PY, MATZ + 0.4); catAlive(noodle, t, 0, { pose: 'sit', mood: 'shock' });
      R(SD, M.ground({ from: V3(0.4, 0.5, MATZ + 2.3), to: V3(0.3, 0.45, MATZ + 2.0), at: V3(0, 0.9, MATZ), fov: 58 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 9, punch: { at: 0.1, amt: 1.2 } }));
    } });
    cue(st, 'whoosh'); cue(w2, 'boing', { gain: 0.7 }); }

  // ══════════════ 20 · raincoat ══════════════
  { const st = cut(20), w2 = Wf('folded', 20, 0.55);
    add({ id: 'S40', at: st, note: 'ground lens: Dad holds up an enormous yellow raincoat, taller than him', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); dad.group.visible = true; pCoat.visible = true;
      dad.at(0, PY, MATZ - 0.75).turn(0); alive(dad, t, 6, { mood: 'shock', armL: [170, 15], armR: [170, 15] }); pCoat.position.set(0, PY + 0.35, MATZ - 0.35); pCoat.rotation.set(-Math.PI / 2, 0, 0); pCoat.scale.set(2.3, 1, 4.0);
      noodle.at(0.9, PY, MATZ + 0.3); catAlive(noodle, t, 0, { mood: 'happy' });
      R(SD, M.ground({ from: V3(-0.8, 0.5, MATZ + 3.4), to: V3(-0.6, 0.5, MATZ + 3.0), at: V3(0, 2.0, MATZ - 0.4), fov: 60 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -8 }));
      pCoat.scale.set(1, 1, 1);
    } });
    add({ id: 'S41', at: w2, note: 'close: the raincoat folded into a perfect square on the mat, Noodle smug', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); pCoat.visible = true; pCoat.position.set(0.55, PY, MATZ); pCoat.rotation.set(0, 0, 0);
      noodle.at(-0.2, PY, MATZ + 0.2); catAlive(noodle, t, 0, { mood: 'sly' });
      R(SD, M.orbit({ center: V3(0.2, 0.7, MATZ), r: 3.2, h: 1.7, a0: 10, a1: -15, fov: 46 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6 }));
    } });
    cue(st, 'whoosh'); cue(w2, 'pop', { gain: 0.5 }); }

  // ══════════════ 21 · sleeping bag up the steps ══════════════
  { const st = cut(21), w2 = Wf('per', 21, 0.7);
    add({ id: 'S42', at: st, note: 'low dolly: Noodle tugs a sleeping bag across the yard, tiny steps', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); pBag.visible = true; const z = lerp(-7.0, -7.5, k);
      noodle.at(0, 0, z - 0.4).turn(180); noodle.set({ pose: 'walk', phase: t * 5, mood: 'sad', t, tail: 0.2, headPitch: 20 }); pBag.position.set(0, 0, z + 0.35); pBag.rotation.set(0, Math.PI / 2, 0);
      R(SD, M.dolly({ from: V3(2.0, 0.85, -6.9), to: V3(1.8, 0.9, -7.1), at: V3(0, 0.4, z), fov: 54 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -6, whipOut: -1 }));
    } });
    add({ id: 'S43', at: w2, note: 'whip lands: high time-lapse orbit into sunset, Noodle barely moved, exhausted', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); opalS.group.visible = false;
      c.at(0, 0, -7.6).turn(180); c.set({ pose: 'loaf', mood: 'tired', t, tail: 0 });
      R(SS, M.orbit({ center: V3(0, 0.4, -7.4), r: 4.2, h: 3.4, a0: -30, a1: 90, fov: 50 }, eio(k)), DUSK, t, blit, fx(lt, d, { whipIn: -1, dutch: 5 }));
    } });
    cue(st, 'whoosh'); cue(w2, 'zip', { gain: 0.5 }); }

  // ══════════════ 22 · heater broke ══════════════
  { const st = cut(22), w2 = Wf('only', 22, 0.5);
    const lr = (t, om) => { momL.at(-1.2, 0, -3.4).turn(10); alive(momL, t, 2, { mood: 'worried', armL: [60, 50], armR: [60, 50], bob: Math.abs(Math.sin(t * 20)) * 0.015 }); dadL.at(1.2, 0, -3.4).turn(-10); alive(dadL, t, 6, { mood: 'tired', armL: [60, 50], armR: [60, 50], bob: Math.abs(Math.sin(t * 22)) * 0.015 });
      opalL.at(0, -0.1, -2.2).turn(0).set({ legs: 'sit', mood: om, armL: [10, 10], armR: [10, 10] }); lrBag.position.set(0, 0.0, -2.15); lrBag.rotation.set(0, Math.PI / 2, Math.PI / 2); lrBag.scale.set(1.5, 1.25, 1.35); noodleL.at(0.75, 0, -1.6).turn(-20); catAlive(noodleL, t, 0, { pose: 'loaf', mood: 'closed' }); };
    add({ id: 'S44', at: st, note: 'cold blue living room at night: Mom and Dad shiver, Opal snug in the sleeping bag', draw(lt, d, t, blit) {
      const k = clamp(lt / d); lr(t, 'happy');
      R(LR, M.dolly({ from: V3(0, 2.6, 1.6), to: V3(0, 2.2, 0.6), at: V3(0, 1.3, -2.8), fov: 54 }, eio(k)), NIGHT, t, blit, fx(lt, d, { dutch: -5 }));
    } });
    add({ id: 'S45', at: w2, note: 'close orbit on Opal smiling, warm, the only one', draw(lt, d, t, blit) {
      const k = clamp(lt / d); lr(t, 'grin');
      R(LR, M.orbit({ center: V3(0, 1.2, -2.2), r: 2.0, h: 1.5, a0: -20, a1: 15, fov: 48 }, eio(k)), NIGHT, t, blit, fx(lt, d, { dutch: 6, punch: { at: 0.2, amt: 1.1 } }));
    } });
    cue(st, 'whoosh'); cue(w2, 'ding', { gain: 0.4 }); }

  // ══════════════ 23 · flashlight, blackout ══════════════
  { const st = cut(23), w2 = Wf('whole', 23, 0.45);
    const night = (t) => { opalN.at(0, PY, MATZ - 0.3).turn(25); alive(opalN, t, 1, { mood: 'shock', armR: [90, 0] }); noodleN.at(-0.55, PY, MATZ + 0.2).turn(20); catAlive(noodleN, t, 0, { mood: 'open' });
      snFl.position.set(0.55, PY + 1.15, MATZ + 0.05); snFl.rotation.set(0, -Math.PI / 2 + 0.45, 0);
      beam.position.set(0.6, PY + 1.2, MATZ + 0.2); beam.target.position.set(4, 0, -2 + Math.sin(t * 0.8) * 2);
      beamCone.position.copy(beam.position).lerp(beam.target.position, 0.5); beamCone.lookAt(beam.target.position); beamCone.rotateX(Math.PI / 2); };
    add({ id: 'S46', at: st, note: 'blackout street at night: Opal clicks on the flashlight, the beam cuts the dark', draw(lt, d, t, blit) {
      const k = clamp(lt / d); night(t);
      R(SN, M.dolly({ from: V3(-0.3, 1.7, MATZ + 3.6), to: V3(-0.2, 1.6, MATZ + 3.0), at: V3(0.1, 1.3, MATZ - 0.2), fov: 50 }, eio(k)), NIGHT, t, blit, fx(lt, d, { dutch: 6 }));
    } });
    add({ id: 'S47', at: w2, note: "GOD'S EYE: the whole town dark, one flashlight beam", draw(lt, d, t, blit) {
      const k = clamp(lt / d); night(t);
      R(SN, M.dolly({ from: V3(9, 6, 4), to: V3(11, 7.5, 6), at: V3(0, 0.5, -8), fov: 56 }, eio(k)), NIGHT, t, blit, fx(lt, d));
    } });
    cue(st, 'tock', { gain: 0.6 }); cue(w2, 'whoosh', { gain: 0.5 }); }

  // ══════════════ 24 · came home slower ══════════════
  { const st = cut(24);
    add({ id: 'S48', at: st, note: 'sunset FOLLOW: Noodle plods home along the sidewalk, slow, head low', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); const x = lerp(5, 3, k);
      c.at(x, 0.12, -5).turn(-90); c.set({ pose: 'walk', phase: t * 4, mood: 'sad', t, tail: 0, headPitch: 18, bells: 1 }); opalS.group.visible = false;
      R(SS, M.follow({ pos: V3(x, 0.12, -5), heading: -90, dist: 2.2, h: 0.8, side: 0.5, lookH: 0.6, fov: 52 }, k), DUSK, t, blit, fx(lt, d, { dutch: 5, handheld: 0.8 }));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ══════════════ 25 · flop, tail still ══════════════
  { const st = cut(25), w2 = Wf('tail', 25, 0.65);
    add({ id: 'S49', at: st, note: "GOD'S EYE: Noodle flopped on the doormat at sunset, Opal kneeling beside him", draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); c.at(0, PY, MATZ + 0.05).turn(40); c.set({ pose: 'loaf', mood: 'closed', t: 0, tail: 0, bells: 1 });
      opalS.group.visible = true; opalS.at(-0.8, PY, MATZ - 0.4).turn(70).set({ legs: 'sit', mood: 'worried', armR: [70, 0], headTilt: 10 });
      R(SS, M.dolly({ from: V3(0.3, 2.6, MATZ + 3.8), to: V3(0.1, 2.45, MATZ + 3.2), at: V3(-0.3, 0.6, MATZ - 0.2), fov: 50 }, eio(k)), DUSK, t, blit, fx(lt, d));
    } });
    add({ id: 'S50', at: w2, note: 'ground lens on the motionless cat; Opal worried behind', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; c.at(0, PY, MATZ + 0.05).turn(40); c.set({ pose: 'loaf', mood: 'closed', t: 0, tail: 0, bells: 1 });
      opalS.at(-0.8, PY, MATZ - 0.4).turn(60).set({ legs: 'sit', mood: 'sad', armR: [70, 0] });
      R(SS, M.ground({ from: V3(-0.2, 0.55, MATZ + 1.9), to: V3(-0.1, 0.55, MATZ + 1.7), at: V3(-0.4, 0.9, MATZ - 0.2), fov: 54 }, eio(k)), DUSK, t, blit, fx(lt, d, { dutch: -7, handheld: 0.6 }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ══════════════ 26 · collar quiet ══════════════
  { const st = cut(26);
    add({ id: 'S51', at: st, note: 'slow push to the collar at sunset: the bells dull and grey', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); opalS.group.visible = false;
      c.at(0, PY, MATZ + 0.15).turn(0); catAlive(c, t, 0, { pose: 'sit', mood: 'sad', headPitch: -12, bells: 1 });
      const H = headOf(c); R(SS, M.dolly({ from: V3(H.x + 0.5, H.y + 0.1, H.z + 1.9), to: V3(H.x + 0.2, H.y + 0.05, H.z + 1.6), at: V3(H.x, H.y - 0.12, H.z), fov: 40 }, eio(k)), DUSK, t, blit, fx(lt, d, { dutch: 4, handheld: 0.5 }));
    } });
    cue(st, 'tock', { gain: 0.3 }); }

  // ══════════════ 27 · counting bells, bedroom ══════════════
  { const st = cut(27), w2 = Wf('counted', 27, 0.65);
    const room = (t, o = {}) => { opalB.at(0, 0.32, -4.4).turn(0).set({ legs: 'sit', mood: 'worried', look: [0, 0.6], armR: [70, 0], armL: [20, 10], headTilt: 6, blink: (t % 3.2) < 0.1 ? 1 : 0, ...o }); noodleB.at(0.1, 0.68, -3.0).turn(-30); noodleB.set({ pose: 'loaf', mood: 'closed', t, tail: 0, bells: 1 }); };
    add({ id: 'S52', at: st, note: 'moonlit bedroom: Opal sitting up in bed, Noodle asleep on her feet; crane down', draw(lt, d, t, blit) {
      const k = clamp(lt / d); room(t);
      R(BR, M.dolly({ from: V3(1.6, 3.2, -0.4), to: V3(1.2, 2.4, -1.0), at: V3(0, 1.0, -3.6), fov: 52 }, eio(k)), NIGHT, t, blit, fx(lt, d, { dutch: -6 }));
    } });
    add({ id: 'S53', at: w2, note: 'over Opal\'s shoulder onto the sleeping cat, her finger counting', draw(lt, d, t, blit) {
      const k = clamp(lt / d); room(t, { look: [0, 0.8], armR: [100, -10 + 10 * Math.sin(t * 4)], headTilt: 8 });
      R(BR, M.dolly({ from: V3(-0.9, 1.9, -4.5), to: V3(-0.8, 1.85, -4.3), at: V3(0.1, 0.9, -2.8), fov: 52 }, eio(k)), NIGHT, t, blit, fx(lt, d, { dutch: 5 }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); [0, 0.3, 0.6].forEach((o) => cue(w2 + 0.2 + o, 'tock', { gain: 0.15 })); }

  // ══════════════ 28 · only one rang ══════════════
  { const st = cut(28), w2 = Wf('one', 28, 0.5);
    add({ id: 'S54', at: st, note: 'close on the collar in the moonlight: nine bells, slow slide along them', draw(lt, d, t, blit) {
      const k = clamp(lt / d); noodleB.at(0.1, 0.68, -3.0).turn(0); noodleB.set({ pose: 'loaf', mood: 'closed', t, tail: 0, bells: 1 });
      const H = headOf(noodleB); R(BR, M.dolly({ from: V3(H.x - 0.6, H.y + 0.15, H.z + 1.6), to: V3(H.x + 0.5, H.y + 0.1, H.z + 1.5), at: V3(H.x, H.y - 0.1, H.z), fov: 38 }, eio(k)), { ...NIGHT, bloom: 0.4, bloomThreshold: 0.85 }, t, blit, fx(lt, d, { dutch: 4, handheld: 0.4 }));
    } });
    add({ id: 'S55', at: w2, note: 'snap zoom on the ONE bell still glowing gold', draw(lt, d, t, blit) {
      const k = clamp(lt / d); noodleB.at(0.1, 0.68, -3.0).turn(0); noodleB.set({ pose: 'loaf', mood: 'closed', t, tail: 0, bells: 1 });
      const H = headOf(noodleB); R(BR, M.dolly({ from: V3(H.x - 0.2, H.y, H.z + 1.7), to: V3(H.x - 0.18, H.y - 0.02, H.z + 1.55), at: V3(H.x - 0.05, H.y - 0.15, H.z), fov: 36 }, eio(k)), { ...NIGHT, bloom: 0.5, bloomThreshold: 0.8 }, t, blit, fx(lt, d, { dutch: -6, punch: { at: 0.05, amt: 1.25 } }));
    } });
    cue(st, 'tock', { gain: 0.3 }); cue(w2 + 0.05, 'ding', { gain: 0.8 }); }

  // ══════════════ 29 · Mom and Dad shrug ══════════════
  { const st = cut(29), w2 = Wf('dad', 29, 0.45);
    add({ id: 'S56', at: st, note: 'OVER THE SHOULDER of Opal onto Mom on the porch, shrugging', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); vis([opal, mom], true);
      opal.at(0.9, PY, MATZ - 0.2).faceTo(-0.8, MATZ - 0.8); alive(opal, t, 1, { mood: 'worried' }); mom.at(-0.8, PY, MATZ - 0.8).faceTo(0.9, MATZ - 0.2); alive(mom, t, 2, { mood: 'happy', ...gesture('shrug', t) });
      noodle.at(0.2, PY, MATZ + 0.4).turn(0); catAlive(noodle, t, 0, { pose: 'loaf', mood: 'closed', bells: 1 });
      R(SD, M.dolly({ from: V3(0.6, 1.9, MATZ + 3.6), to: V3(0.5, 1.85, MATZ + 3.0), at: V3(-0.2, 1.6, MATZ - 0.5), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { whipOut: -1 }));
    } });
    add({ id: 'S57', at: w2, note: 'whip lands on Dad, a hand to his ear, grinning: "full of fur"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); vis([dad], true); dad.at(-0.4, PY, MATZ - 0.5).turn(15); alive(dad, t, 6, { mood: 'grin', armR: [150, -20], headTilt: 12 });
      noodle.at(0.4, PY, MATZ + 0.3).turn(-20); catAlive(noodle, t, 0, { pose: 'sit', mood: 'sad', bells: 1 });
      R(SD, M.dolly({ from: V3(0.8, 2.0, MATZ + 2.6), to: V3(0.6, 1.95, MATZ + 2.1), at: V3(-0.2, 1.6, MATZ - 0.3), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: -1, dutch: 8 }));
    } });
    cue(st, 'whoosh'); cue(w2, 'zip', { gain: 0.5 }); }

  // ══════════════ 30 · this morning, empty doormat ══════════════
  { const st = cut(30), w2 = Wf('doormat', 30, 0.7);
    add({ id: 'S58', at: st, note: 'over Opal\'s shoulder from the doorway onto the bright street', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true;
      opal.at(-0.1, PY, MATZ + 0.15).turn(0); alive(opal, t, 1, { mood: 'neutral' });
      R(SD, M.dolly({ from: V3(0.45, 2.45, MATZ - 0.7), to: V3(0.5, 2.4, MATZ - 0.55), at: V3(0, 0.6, MATZ + 3.5), fov: 58 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -4 }));
    } });
    add({ id: 'S59', at: w2, note: "GOD'S EYE straight down on the doormat: EMPTY, snap zoom", draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true; opal.at(0, PY, MATZ - 0.75).turn(0); alive(opal, t, 1, { mood: 'shock', look: [0, 1] });
      R(SD, M.dolly({ from: V3(0.3, 2.5, MATZ + 2.4), to: V3(0.2, 2.35, MATZ + 1.9), at: V3(0, 0.7, MATZ - 0.4), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { punch: { at: Wf('empty', 30, 0.9) - w2, amt: 1.2 } }));
    } });
    cue(st, 'whoosh'); cue(Wf('empty', 30, 0.9), 'thud', { gain: 0.8 }); }

  // ══════════════ 31 · first time in six years ══════════════
  { const st = cut(31), w2 = Wf('noodle', 31, 0.6);
    add({ id: 'S60', at: st, note: 'slow orbit close on Opal, shocked, empty mat at her feet', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true; opal.at(0, PY, MATZ - 0.6).turn(0); alive(opal, t, 1, { mood: 'shock', look: [0, 0.4] });
      R(SD, M.orbit({ center: V3(0, 1.95, MATZ - 0.6), r: 2.3, h: 2.15, a0: 25, a1: -10, fov: 46 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6, handheld: 1.4 }));
    } });
    add({ id: 'S61', at: w2, note: 'ground lens across the empty WELCOME mat to Opal looking around', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.group.visible = false; opal.group.visible = true; opal.at(0, PY, MATZ - 0.6).turn(0); alive(opal, t, 1, { mood: 'worried', headYaw: Math.sin(t * 2) * 25 });
      R(SD, M.ground({ from: V3(0.5, 0.55, MATZ + 1.4), to: V3(0.3, 0.5, MATZ + 1.2), at: V3(0, 1.5, MATZ - 0.6), fov: 56 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -8 }));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ══════════════ 32 · staring at the woods ══════════════
  { const st = cut(32), w2 = Wf('woods', 32, 0.55);
    add({ id: 'S62', at: st, note: 'behind Noodle at the porch edge, staring down the street', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); noodle.at(0.8, PY, MATZ + 0.6).turn(90); catAlive(noodle, t, 0, { pose: 'sit', mood: 'open', headYaw: 0, headTilt: 0, bells: 1, tail: 0.1 });
      const H = headOf(noodle), c0 = V3(H.x - 2.4, H.y + 0.5, H.z + 0.7), c1 = V3(H.x - 2.0, H.y + 0.45, H.z + 0.6); R(SD, M.dolly({ from: c0, to: c1, at: H.clone().add(H.clone().sub(c0).multiplyScalar(4)), at2: H.clone().add(H.clone().sub(c1).multiplyScalar(4)), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 4, handheld: 0.6 }));
    } });
    add({ id: 'S63', at: w2, note: 'push down the empty road toward the dark wall of woods', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); sdCats.forEach((c, i) => { c.turn(90); catAlive(c, t, i, { headYaw: 0, headTilt: 0, mood: 'open' }); });
      R(SD, M.dolly({ from: V3(16, 1.6, 0), to: V3(26, 1.5, 0), at: V3(48, 3, 0), fov: 44 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -3, handheld: 0.8 }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(w2, 'tock', { gain: 0.3 }); }

  // ══════════════ 33 · Dobbins' cat too ══════════════
  { const st = cut(33), dx = HX[2];
    add({ id: 'S64', at: st, note: 'whip-in to Dobbins\' porch: the black cat staring the same way', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); sdCats.forEach((c, i) => { c.turn(90); catAlive(c, t, i, { pose: 'sit', headYaw: 0, headTilt: 0, mood: 'open', bells: i ? 2 : 1 }); });
      R(SD, M.dolly({ from: V3(dx - 1.6, 1.3, MATZ + 2.4), to: V3(dx - 1.2, 1.25, MATZ + 1.9), at: V3(dx + 0.3, 0.9, MATZ + 0.1), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { whipIn: 1, dutch: 6 }));
    } });
    cue(st, 'zip', { gain: 0.5 }); }

  // ══════════════ 34 · every cat in town ══════════════
  { const st = cut(34), w2 = Wf('every', 34, 0.4), w3 = Wf('staring', 34, 0.8);
    const stare = (t) => { streetReset({ cats: true }); sdCats.forEach((c, i) => { c.turn(90); catAlive(c, t, i, { pose: 'sit', headYaw: 0, headTilt: 0, mood: 'open' }); }); };
    add({ id: 'S65', at: st, note: 'orbit past Quill\'s grey cat, staring', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const qx = HX[1]; stare(t);
      R(SD, M.orbit({ center: V3(qx + 0.25, 0.9, MATZ + 0.15), r: 2.0, h: 1.2, a0: 10, a1: 40, fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -5 }));
    } });
    add({ id: 'S66', at: w2, note: 'CRANE TO TOP: the whole street, every cat on every doormat facing the woods', draw(lt, d, t, blit) {
      const k = clamp(lt / d); stare(t);
      R(SD, M.craneToTop({ subject: V3(0, 1.0, MATZ), dir: [-0.2, 1], d0: 2.4, h1: 26, spin: -40, fov0: 50, fov1: 62 }, eio(k)), { ...DAY, aperture: 0 }, t, blit, fx(lt, d));
    } });
    add({ id: 'S67', at: w3, note: 'low along the road: a row of cats on porches, all heads turned to the trees', draw(lt, d, t, blit) {
      const k = clamp(lt / d); stare(t);
      R(SD, M.dolly({ from: V3(-26, 1.4, -6.0), to: V3(-23, 1.4, -6.0), at: V3(10, 0.9, MATZ), fov: 46 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 5, punch: { at: Wf('woods', 34, 0.95) - w3, amt: 1.12 } }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(w2, 'whoosh'); cue(Wf('woods', 34, 0.95), 'thud', { gain: 0.6 }); }

  // ══════════════ 35 · no presents ══════════════
  { const st = cut(35);
    add({ id: 'S68', at: st, note: 'high dolly along the doormats: nothing on any of them', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ cats: true }); sdCats.forEach((c, i) => { c.turn(90); catAlive(c, t, i, { pose: 'sit', headYaw: 0, headTilt: 0 }); });
      R(SD, M.dolly({ from: V3(-14, 3.4, -4.5), to: V3(14, 3.4, -4.5), at: V3(-10, 0.6, MATZ), at2: V3(18, 0.6, MATZ), fov: 50 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -4 }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // ══════════════ 36 · sorry meow ══════════════
  { const st = cut(36), w2 = Wf('smallest', 36, 0.45), w3 = Wf('sorry', 36, 0.9);
    add({ id: 'S69', at: st, note: 'over Opal crouching, onto Noodle looking up at her', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true; opal.at(0, PY, MATZ - 0.8).turn(0).set({ legs: 'sit', mood: 'worried', armR: [60, 0] });
      noodle.at(0.05, PY, MATZ + 0.2).turn(180); catAlive(noodle, t, 0, { pose: 'sit', mood: 'sad', headPitch: -20, bells: 1 });
      R(SD, M.dolly({ from: V3(0.7, 1.1, MATZ + 2.0), to: V3(0.55, 1.05, MATZ + 1.7), at: V3(0, 1.3, MATZ - 0.8), fov: 48 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 5 }));
    } });
    add({ id: 'S70', at: w2, note: 'close on Noodle: big sad eyes, the tiniest meow', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = false;
      noodle.at(0.05, PY, MATZ + 0.2).turn(0); catAlive(noodle, t, 0, { pose: 'sit', mood: 'sad', headPitch: -10, bells: 1, meow: lt > 0.3 && lt < 1.0 ? 0.35 : 0 });
      const H = headOf(noodle); R(SD, M.dolly({ from: V3(H.x + 0.15, H.y + 0.1, H.z + 2.0), to: V3(H.x + 0.1, H.y + 0.08, H.z + 1.7), at: V3(H.x, H.y - 0.05, H.z), fov: 42 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: -4, handheld: 0.5 }));
    } });
    add({ id: 'S71', at: w3, note: 'reverse on Opal, teary, snap zoom on "sorry"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({}); opal.group.visible = true; opal.at(0, PY, MATZ - 0.8).turn(0).set({ legs: 'sit', mood: 'sad', tears: 1, look: [0, 0.5] });
      noodle.at(0.05, PY, MATZ + 0.2).turn(180); catAlive(noodle, t, 0, { pose: 'sit', mood: 'sad' });
      R(SD, M.dolly({ from: V3(-0.3, 1.6, MATZ + 1.9), to: V3(-0.25, 1.55, MATZ + 1.6), at: V3(0, 1.35, MATZ - 0.8), fov: 46 }, eio(k)), DAY, t, blit, fx(lt, d, { dutch: 6, punch: { at: 0.05, amt: 1.12 } }));
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(w2 + 0.3, 'chirp', { gain: 0.35 }); }

  // ══════════════ 37 · tonight ══════════════
  { const st = cut(37), w2 = Wf('going', 37, 0.6);
    add({ id: 'S72', at: st, note: 'sunset: ground lens at the edge of the woods, dark trees towering', draw(lt, d, t, blit) {
      const k = clamp(lt / d); ssCats.forEach((c, i) => { c.group.visible = true; c.turn(90); catAlive(c, t, i, { pose: 'sit', headYaw: 0, headTilt: 0, bells: i ? 3 : 1 }); }); opalS.group.visible = false;
      R(SS, M.ground({ from: V3(34, 0.4, 2), to: V3(36, 0.5, 1), at: V3(46, 5, -1), fov: 62 }, eio(k)), DUSK, t, blit, fx(lt, d, { dutch: -9, handheld: 1.2 }));
    } });
    add({ id: 'S73', at: w2, note: 'push into the black gap between the trees', draw(lt, d, t, blit) {
      const k = clamp(lt / d);
      R(SS, M.dolly({ from: V3(30, 2.0, 0), to: V3(38, 1.6, 0), at: V3(52, 1.8, 0), fov: 46 }, eio(k)), DUSK, t, blit, fx(lt, d, { dutch: 3, handheld: 1.0 }));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(w2, 'thud', { gain: 0.4 }); }

  // ══════════════ 38 · choice A: follow ══════════════
  { const st = cut(38);
    add({ id: 'S74', at: st, note: 'sunset porch: Opal looks from Noodle to the woods (A: follow)', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); c.at(0.6, PY, MATZ + 0.3).turn(90); catAlive(c, t, 0, { pose: 'sit', headYaw: 0, bells: 1 });
      opalS.group.visible = true; opalS.at(-0.3, PY, MATZ - 0.5).turn(lerp(0, 60, eio(k))); alive(opalS, t, 1, { mood: 'worried', ...gesture('chin', t) });
      R(SS, M.orbit({ center: V3(0, 1.5, MATZ - 0.2), r: 3.0, h: 1.8, a0: -20, a1: 20, fov: 48 }, eio(k)), DUSK, t, blit, fx(lt, d, { dutch: -6, whipOut: 1 }));
    } });
    cue(st, 'whoosh'); }

  // ══════════════ 39 · choice B: lock the cat flap ══════════════
  { const st = cut(39);
    add({ id: 'S75', at: st, note: 'whip lands: Opal at the blue door, hand on the latch, Noodle looking up (B: lock)', draw(lt, d, t, blit) {
      const k = clamp(lt / d); const c = ssCats[0]; ssCats.forEach((cc, i) => (cc.group.visible = i === 0)); c.at(0.6, PY, MATZ + 0.3).turn(-30); catAlive(c, t, 0, { pose: 'sit', mood: 'sad', bells: 1 });
      opalS.group.visible = true; opalS.at(0.3, PY, MATZ - 0.55).turn(0); alive(opalS, t, 1, { mood: 'worried', armR: [60, -10], look: [0.4, 0.4] });
      R(SS, M.dolly({ from: V3(0.5, 1.5, MATZ + 3.2), to: V3(0.45, 1.45, MATZ + 2.7), at: V3(0.35, 1.2, MATZ - 0.5), fov: 48 }, eio(k)), DUSK, t, blit, fx(lt, d, { whipIn: 1, dutch: 7, punch: { at: Wf('home', 39, 0.95) - st, amt: 1.12 } }));
    } });
    cue(st, 'zip', { gain: 0.5 }); cue(Wf('home', 39, 0.95), 'tock', { gain: 0.6 }); }

  // ══════════════ 40 · LOOP lead-in → back to the opening frame ══════════════
  { const st = cut(40);
    add({ id: 'S76', at: st, note: 'LOOP: back to the bright morning porch, Noodle + present, camera pushing in to the frame-0 position', draw(lt, d, t, blit) {
      const k = clamp(lt / d); streetReset({ gift: true, items: true, cats: true }); sdCats.forEach((c, i) => catAlive(c, t, i, { pose: 'sit', mood: i ? 'open' : 'happy' }));
      R(SD, M.pullBack({ subject: V3(0.2, 1.05, MATZ + 0.1), dir: [0.45, 1], d0: 1.9, d1: 13, h0: 1.25, h1: 4.2, fov0: 50, fov1: 56, lookDrop: -0.2 }, Math.max(0, 0.35 * (1 - eio(k)))), DAY, t, blit, fx(lt, d, { dutch: lerp(-4, -6, k) }));
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ══════════════ COVER ══════════════
  const cover = { note: 'Opal shocked on the porch, Noodle sad on the EMPTY doormat', draw(blit) {
    streetReset({ cats: true }); sdCats.forEach((c, i) => { c.turn(90); c.set({ pose: 'sit', mood: 'open', bells: i ? 2 : 1, t: 0 }); });
    noodle.at(0.62, PY, MATZ + 0.55).turn(-8); noodle.set({ pose: 'sit', mood: 'sad', bells: 1, headPitch: -8, t: 0, look: [0, -0.2] });
    opal.group.visible = true; opal.at(-0.45, PY, MATZ - 0.55).turn(8); opal.set({ mood: 'shock', look: [0.3, 0.6], armL: [125, 25], armR: [20, 12], headTilt: 6 });
    R(SD, { pos: V3(0.05, 3.0, MATZ + 5.4), tgt: V3(0.1, 1.5, MATZ - 0.3), fov: 44, roll: 0 }, { ...DAY, aperture: 0.0003 }, 0, blit, { lt: 0, d: 1, handheld: 0 });
  } };

  return { shots: S, cues: CUES, cover };
}
