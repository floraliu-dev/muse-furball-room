// use.js -- part of Muse Furball Room.
// How she uses each thing. extras.js says which activities there are; this
// file says, for each one, where she stands or sits and what her paws do:
// on the keys, on the record, around the cup. The paws are aimed at real
// points of the furniture, so they stay on it wherever it stands.
//
// A use is { pos, turn, root, sit, seat, hold, run }:
//   pos   [x, z] of her feet, measured from the piece, which looks to +z
//   turn  where she faces: PI (the default) looks at the piece from its front
//   root  how high she sits or stands; sit: true bends her legs forward
//   seat  'stool' or 'step': brought along and put away again afterwards
//   hold  things that appear while she is at it, see TOOLS
//   run   (a, t) => { ... } every frame. The first thing it does is move the
//         body, then it says where the paws go. See "a" in installUses.
// Without pos she uses the open spot extras.js found, or the seat she sits on.
// Lengths are room units; she is 1.65 tall, her shoulders are at 0.84.

import { moment } from './lively.js';

const { sin, cos, PI, max, min, abs, floor } = Math;
const smooth = (x) => { const k = max(0, min(1, x)); return k * k * (3 - 2 * k); };
const mix = (a, b, k) => a + (b - a) * k;
const mix3 = (p, q, k) => p.map((v, i) => mix(v, q[i], k));
const bump = (x) => (x <= 0 || x >= 1 ? 0 : sin(x * PI));
// moves through the points of a list, resting at each: [seconds, value] ...
const steps = (t, list) => {
  const all = list.reduce((s, q) => s + q[0], 0); let u = t % all, i = 0;
  while (u > list[i][0]) u -= list[i++][0];
  const from = list[i][1], to = list[(i + 1) % list.length][1], k = smooth((u - list[i][0] + 0.7) / 0.7);
  return Array.isArray(from) ? mix3(from, to, k) : mix(from, to, k);
};

// Things for her paws. length: how far the tip is from the paw (paw tools
// follow the arm). Free ones have no length: the run function puts them somewhere
// and the paws follow.
export const TOOLS = {
  brush: { arm: 'R', length: 0.24, make(c, g) { c.cyl(g, 0.011, 0.008, 0.2, c.M.woodDark, 0, -0.08, 0); c.sph(g, 0.018, c.M.sage, 0, -0.2, 0, 0.8, 1.7, 0.8); } },
  pencil: { arm: 'R', length: 0.12, make(c, g) { c.cyl(g, 0.011, 0.011, 0.15, c.std(0xf2b84b, 0.6), 0, -0.02, 0); c.cyl(g, 0.011, 0.002, 0.03, c.M.woodDark, 0, -0.11, 0); } },
  sticks: { arm: 'both', length: 0.25, make(c, g) { c.cyl(g, 0.013, 0.01, 0.3, c.M.woodLight, 0, -0.1, 0); c.sph(g, 0.018, c.M.woodLight, 0, -0.25, 0); } },
  hammer: { arm: 'R', length: 0.17, make(c, g) { c.cyl(g, 0.013, 0.015, 0.2, c.M.wood, 0, -0.07, 0); c.box(g, 0.05, 0.05, 0.13, c.M.darkMetal, 0, -0.17, 0, 0, 0.008); } },
  wrench: { arm: 'R', length: 0.15, make(c, g) { c.box(g, 0.028, 0.18, 0.014, c.M.metal, 0, -0.06, 0, 0, 0.005); const r = new c.THREE.Mesh(new c.THREE.TorusGeometry(0.026, 0.011, 8, 20, PI * 1.5), c.M.metal); r.position.set(0, -0.165, 0); r.rotation.z = -PI / 4; g.add(r); } },
  roast: { arm: 'R', length: 0.32, make(c, g) { c.cyl(g, 0.006, 0.006, 0.34, c.M.woodDark, 0, -0.13, 0); c.cyl(g, 0.03, 0.03, 0.05, c.std(0xfff4e2, 0.9), 0, -0.3, 0); } },
  dumbbells: { arm: 'both', length: 0, make(c, g) { c.cyl(g, 0.014, 0.014, 0.16, c.M.metal, 0, 0, 0).rotation.z = PI / 2; [-0.08, 0.08].forEach((x) => { c.cyl(g, 0.045, 0.045, 0.05, c.M.darkMetal, x, 0, 0).rotation.z = PI / 2; }); } },
  palette: { make(c, g) { c.cyl(g, 0.1, 0.1, 0.012, c.M.woodLight, 0, 0, 0, 26); [0xe56b6b, 0xf2c14e, 0x7fa9bd, 0xa9bf9b].forEach((q, i) => c.sph(g, 0.02, c.std(q, 0.5), cos(i * 1.2) * 0.06, 0.012, sin(i * 1.2) * 0.06, 1, 0.5, 1)); } },
  camera: { make(c, g) { c.box(g, 0.2, 0.13, 0.08, c.M.black, 0, 0, 0, 0, 0.012); c.box(g, 0.07, 0.035, 0.05, c.M.black, 0, 0.08, 0); c.cyl(g, 0.048, 0.052, 0.09, c.M.darkMetal, 0, 0, 0.07).rotation.x = PI / 2; c.cyl(g, 0.036, 0.036, 0.01, c.std(0x8fb5cc, 0.15), 0, 0, 0.118).rotation.x = PI / 2; const f = c.sph(g, 0.05, c.std(0xffffff, 0.3, { emissive: 0xffffff, emissiveIntensity: 2, transparent: true, opacity: 0.9 }), 0, 0.1, 0.05); f.castShadow = false; g.userData.flash = f; } },
  shaker: { make(c, g) { c.cyl(g, 0.034, 0.034, 0.09, c.std(0xe8893a, 0.5), 0, 0, 0); c.cyl(g, 0.036, 0.036, 0.02, c.M.white, 0, 0.05, 0); } },
  spray: { make(c, g) { c.cyl(g, 0.03, 0.045, 0.12, c.std(0xbfe0e6, 0.2), 0, 0, 0); c.box(g, 0.035, 0.03, 0.09, c.M.white, 0, 0.075, 0.02); } },
  can: { make(c, g) { c.cyl(g, 0.07, 0.08, 0.12, c.M.sage, 0, 0, 0); c.cyl(g, 0.013, 0.02, 0.18, c.M.sage, 0, 0.03, 0.13).rotation.x = 0.95; c.sph(g, 0.028, c.M.sage, 0, 0.085, 0.205, 1, 0.6, 1); const h = new c.THREE.Mesh(new c.THREE.TorusGeometry(0.055, 0.011, 8, 22, PI), c.M.sage); h.position.set(0, 0.055, -0.01); h.rotation.y = PI / 2; g.add(h); } },
  cup: { make(c, g) { c.cyl(g, 0.055, 0.045, 0.1, c.M.ceramic, 0, 0, 0); c.cyl(g, 0.048, 0.048, 0.008, c.M.woodDark, 0, 0.047, 0); } },
  jug: { make(c, g) { c.cyl(g, 0.042, 0.055, 0.11, c.M.metal, 0, 0, 0); c.box(g, 0.02, 0.025, 0.035, c.M.metal, 0, 0.045, 0.045); c.cyl(g, 0.036, 0.036, 0.008, c.M.white, 0, 0.05, 0); } },
  microphone: { make(c, g) { c.cyl(g, 0.022, 0.017, 0.15, c.M.black, 0, 0, 0); c.sph(g, 0.038, c.M.metal, 0, 0.09, 0); } },
  gamepad: { make(c, g) { c.box(g, 0.2, 0.05, 0.1, c.M.white, 0, 0, 0, 0, 0.02); [-0.075, 0.075].forEach((x) => c.sph(g, 0.034, c.M.white, x, -0.004, 0.05)); [-0.055, 0.055].forEach((x) => c.cyl(g, 0.015, 0.015, 0.03, c.M.black, x, 0.035, 0)); [[0.03, 0xe56b6b], [0.08, 0x5ad1a0]].forEach(([x, q]) => c.sph(g, 0.01, c.std(q, 0.5), x, 0.028, 0.03)); } },
  needleL: { make(c, g) { needle(c, g); } }, needleR: { make(c, g) { needle(c, g); } },
  scarf: { make(c, g) { const s = c.box(g, 0.13, 1, 0.022, c.M.sage, 0, -0.5, 0, 0, 0.008); s.castShadow = true; [0.25, 0.5, 0.75].forEach((y) => c.box(g, 0.132, 0.05, 0.024, c.M.white, 0, -y, 0)); } },
  yarn: { make(c, g) { c.sph(g, 0.075, c.M.sage, 0, 0, 0); [0, 1, 2].forEach((i) => { const r = new c.THREE.Mesh(new c.THREE.TorusGeometry(0.074, 0.006, 6, 26), c.M.white); r.rotation.set(i * 1.1, i * 0.8, 0); g.add(r); }); } },
  pad: { make(c, g) { c.box(g, 0.26, 0.014, 0.2, c.M.woodDark, 0, 0, 0, 0, 0.004); const p = paper(c), m = new c.THREE.Mesh(new c.THREE.PlaneGeometry(0.24, 0.18), new c.THREE.MeshStandardMaterial({ map: p.tex, roughness: 0.95 })); m.rotation.x = -PI / 2; m.position.y = 0.009; g.add(m); g.userData.mark = p.mark; } },
};
function needle(c, g) { c.cyl(g, 0.007, 0.007, 0.26, c.M.woodDark, 0, 0.08, 0); c.sph(g, 0.014, c.M.woodDark, 0, -0.05, 0); }
// a sheet that keeps what is drawn on it, and starts afresh when it is full
export function paper(ctx, size = 256, first) {
  let g; const blank = () => { g.fillStyle = '#fdf6e8'; g.fillRect(0, 0, size, size); };
  const tex = ctx.canvasTex(size, size, (c) => { g = c; blank(); if (first) first(c, size, size); });
  let last = null, n = 0;
  return { tex, mark(x, y, color, w, down) { // x, y from 0 to 1, y upwards
    const p = [x * size, (1 - y) * size];
    if (down && last) { if (++n > 2600) { n = 0; blank(); } g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); tex.needsUpdate = true; }
    last = down ? p : null;
  } };
}
const PAINTS = ['#e56b6b', '#f2c14e', '#7fa9bd', '#a9bf9b', '#e8893a'];

export const USES = {
  // ---- music ----
  guitar: { hold: ['guitar'], run(a, t) {
    a.body(0, 0, 0.05 * sin(t * 1.75)); a.head(0.12 + 0.07 * sin(t * 3.5), 0.18 * sin(t * 0.6), 0.09 * sin(t * 1.75)); a.leg('R', -0.16 * max(0, sin(t * 3.5)));
    const beat = sin(t * 7), fret = steps(t * 1.6, [[2, 0.86], [2, 1.0], [2, 0.92], [2, 1.06]]);
    a.paw('R', a.tool('guitar'), [-0.04 + 0.03 * beat, 0.42 + 0.16 * beat, 0.14]); a.paw('L', a.tool('guitar'), [0, fret, 0.1]);
    a.notes(a.me, [0, 1.4, 0.3], 0.6);
  } },
  piano: { pos: [0, 0.5], root: 0.255, sit: true, run(a, t) {
    a.body(0.08 + 0.04 * sin(t * 1.5), 0, 0.07 * sin(t * 1.5)); a.head(0.16 + 0.06 * sin(t * 3), 0.16 * sin(t * 0.75), 0.05 * sin(t * 1.5)); a.leg('R', 0.12 * max(0, sin(t * 3)));
    [['L', -1, 0, 0.75], ['R', 1, 1.3, 1]].forEach(([s, q, o, v]) => { const hit = max(0, sin(t * 6 * v + o)); a.paw(s, a.it, [q * 0.32 + 0.2 * sin(t * 0.9 * v + o * 2), 0.86 - 0.08 * hit, 0.05 - 0.02 * hit]); });
    a.notes(a.it, [0, 1.35, 0.1], 0.8);
  } },
  drums: { pos: [0, -0.44], turn: 0, root: 0.24, sit: true, hold: ['sticks'], run(a, t) {
    const p = a.it.userData.parts, bar = floor(t * 1.75 / 4), fill = bar % 4 === 3;
    a.body(0.05 + 0.04 * sin(t * 7), 0.16 * sin(t * 1.75), 0.05 * sin(t * 3.5)); a.head(0.08 + 0.1 * sin(t * 7), 0.12 * sin(t * 1.75), 0.08 * sin(t * 3.5)); a.leg('R', 0.16 * max(0, sin(t * 7)));
    // her left is the +x side here
    const goL = fill ? steps(t * 1.7, [[0.8, 0], [0.8, 1]]) : moment(t, 5, 0.9, 61, 1), goR = fill ? 1 - steps(t * 1.7, [[0.8, 0], [0.8, 1]]) : floor(t * 1.75) % 4 === 0 ? 1 : 0;
    const hitL = max(0, sin(t * 7)) ** 2, hitR = max(0, sin(t * 7 + PI)) ** 2;
    a.paw('L', a.it, mix3([0.2, 0.96, 0.17], [0.54, 1.22, 0.22], goL).map((v, i) => (i === 1 ? v + 0.26 * hitL : v))); a.paw('R', a.it, mix3([-0.2, 0.96, 0.17], [-0.52, 1.08, 0.24], goR).map((v, i) => (i === 1 ? v + 0.26 * hitR : v)));
    p.cymbals.forEach((c, i) => { c.rotation.x = (i ? goL : goR) * a.k * 0.16 * sin(t * 26); }); p.toms.forEach((c, i) => { c.scale.y = 1 - 0.07 * a.k * (i ? 1 - hitL : 1 - hitR); });
    a.notes(a.it, [0, 1.6, 0], 0.7);
  } },
  records: { pos: [0.02, 0.68], run(a, t) {
    // drops the needle, scratches, then listens and bobs along
    const u = t % 15, d = a.it.userData, needle = bump(u / 2.4), dj = smooth((u - 2.4) / 0.6) * smooth((9 - u) / 0.6), hear = smooth((u - 9) / 0.7) * smooth((15 - u) / 0.7), beat = sin(t * 5.6);
    const scratch = dj * (abs(sin(t * 0.9)) > 0.45 ? 1 : 0.25) * sin(t * 9);
    a.body(0.1 - 0.06 * hear + 0.02 * beat, 0.08 * dj * sin(t * 1.4), 0.1 * hear * beat); a.head(0.2 - 0.14 * hear + 0.1 * hear * abs(beat), 0.12 * sin(t * 0.7), 0.09 * beat * max(hear, dj * 0.6)); a.up(0.035 * hear * abs(beat)); a.leg('R', -0.2 * max(0, beat));
    const disc = [0.03 + 0.05 * scratch, 0.67, 0.09 - 0.03 * scratch], arm = [0.17, 0.7 + 0.05 * needle, 0.13];
    a.paw('R', a.it, mix3(mix3(arm, disc, smooth((u - 2.2) / 0.6)), [0.42 + 0.05 * beat, 1.05 + 0.16 * beat, 0.3], hear));
    a.paw('L', a.it, mix3([-0.24, 0.66, 0.2], [-0.42 + 0.05 * beat, 1.05 - 0.16 * beat, 0.3], hear));
    d.spin = dj > 0.5 ? 3.5 + 26 * scratch : 3.5; if (d.parts) { d.parts.arm.rotation.y = 0.35 + 0.35 * needle; d.parts.arm.position.y = 0.65 + 0.03 * needle; }
    a.notes(a.it, [0, 1.0, 0], max(hear, dj * 0.6));
  } },
  sing: { hold: ['microphone'], run(a, t) {
    const high = moment(t, 9, 3, 62, 1), s = sin(t * 1.9);
    a.body(-0.05 * high, 0.14 * sin(t * 0.95), 0.08 * s); a.head(-0.16 * high + 0.04 * sin(t * 3.8), 0, 0.1 * s); a.up(0.02 * abs(s)); a.leg('L', -0.14 * max(0, s)); a.leg('R', -0.14 * max(0, -s));
    a.put('microphone', [-0.1, 1.0 + 0.05 * high, 0.56 + 0.02 * s], [-0.75 - 0.3 * high, 0, 0.15]); a.paw('R', a.tool('microphone'), [0, -0.05, 0]);
    a.paw('L', a.me, mix3([0.72, 0.75 + 0.1 * s, 0.3], [0.62, 1.32, 0.25], high)); a.notes(a.me, [0, 1.5, 0.35], 0.9);
  } },
  dance: { run(a, t) {
    // swinging arms, twirls and hands up, six seconds each
    const b = t * 4.2, u = t % 18, s = sin(b), h = abs(s), up = smooth((u - 12) / 0.8) * smooth((18 - u) / 0.8), wide = smooth((u - 6) / 0.8) * smooth((12.4 - u) / 0.8), v = u - 6;
    a.up(0.05 * h); a.leg('L', -0.55 * max(0, s)); a.leg('R', -0.55 * max(0, -s)); a.head(0.04, 0.12 * s, 0.1 * sin(b / 2));
    if (v > 0 && v < 6) a.turn(PI * 2 * (smooth((v - 0.5) / 2.2) + smooth((v - 3.2) / 2.2)));
    a.body(-0.05 * up, 0.3 * sin(b / 2) * (1 - up) * (1 - wide), 0.1 * s * (1 - up) + 0.12 * sin(b / 2) * up);
    ['L', 'R'].forEach((p) => { const q = p === 'L' ? 1 : -1; a.paw(p, a.me, mix3(mix3([q * 0.6, 0.95 + q * 0.4 * s, 0.35], [q * 0.9, 0.95 + q * 0.08 * s, 0.02], wide), [q * 0.55, 1.4 + 0.1 * h, 0.1], up)); });
    a.notes(a.me, [0, 1.7, 0], 0.8);
  } },

  // ---- making things ----
  easel: { pos: [-0.1, 0.94], hold: ['brush', 'palette'], run(a, t) {
    const n = floor(t / 4.6), u = (t % 4.6), dip = 1 - smooth((u - 0.9) / 0.5) * smooth((4.5 - u) / 0.4), look = moment(t, 17, 2.2, 63);
    const r = (k) => { const v = sin(n * 91.7 + k * 37.1) * 4375.5; return v - floor(v); };
    const x = mix(-0.17, 0.17, r(1)) + 0.09 * sin(t * (3 + r(3) * 3)), y = 0.94 + mix(-0.16, 0.16, r(2)) + 0.07 * sin(t * 2.3 + r(4) * 6);
    a.body(0.03 - 0.1 * look, 0.05 * sin(t * 0.9), 0.03 * sin(t * 0.9)); a.head(mix(0.08, 0.26, dip) - 0.1 * look, x * 0.5, 0.05 * sin(t * 0.8) + 0.2 * look);
    a.put('palette', [0.36, 0.72, 0.5], [0.35, 0, -0.1]); a.paw('L', a.tool('palette'), [0.03, -0.03, -0.05]);
    const on = [x, y, 0.11], off = a.from(a.tool('palette'), [-0.03, 0.04, 0.03], a.it); a.paw('R', a.it, mix3(on, off, dip));
    const p = a.it.userData.parts; if (p) p.mark((x + 0.28) / 0.56, (y - 0.66) / 0.56, PAINTS[n % PAINTS.length], 11, dip < 0.02 && a.k > 0.9 && !look);
  } },
  draw: { hold: ['pencil', 'pad'], run(a, t) {
    const n = floor(t / 3.4), u = t % 3.4, lift = 1 - smooth((u - 0.3) / 0.3) * smooth((3.3 - u) / 0.3), think = moment(t, 12, 2.4, 64), r = (k) => { const v = sin(n * 53.3 + k * 17.7) * 2371.3; return v - floor(v); };
    const old = (k) => { const v = sin((n - 1) * 53.3 + k * 17.7) * 2371.3; return v - floor(v); }, to = smooth(u / 0.35), g = (k) => mix(old(k), r(k), to), w = 0.02 + 0.03 * g(3), x = mix(-0.07, 0.07, g(1)) + w * cos(t * 5), z = mix(-0.05, 0.05, g(2)) + w * sin(t * 5) * (0.5 + g(4) / 2);
    a.body(0, 0, 0.02 * sin(t)); a.head(0.14 - 0.3 * think, -0.1 + 0.3 * think, 0.06 * sin(t * 0.8) + 0.12 * think);
    a.put('pad', [0.02, 0.72, 0.62], [0.5, 0, 0]); a.paw('L', a.tool('pad'), [0.12, 0, 0.04]);
    a.paw('R', a.tool('pad'), [x, 0.015 + 0.05 * lift + 0.12 * think, z]); a.tool('pad').userData.mark(x / 0.24 + 0.5, 0.5 - z / 0.18, n % 3 ? '#5b4030' : PAINTS[n % 5], 5, lift < 0.02 && !think && a.k > 0.9);
  } },
  knit: { hold: ['needleL', 'needleR', 'scarf', 'yarn'], run(a, t) {
    const c = t * 4.4, row = 0.12 + 0.34 * ((t % 60) / 60), show = moment(t, 23, 2.6, 65);
    a.body(0, 0, 0.03 * sin(t * 1.1)); a.head(0.16 - 0.1 * show, 0.05 * sin(t * 0.7), 0.05 * sin(t * 1.1)); const y = 0.72 + 0.22 * show;
    a.put('needleL', [0.09, y + 0.015 * sin(c), 0.6], [0.25, 0, 0.85 + 0.14 * sin(c)]); a.put('needleR', [-0.09, y + 0.02 * sin(c + 1.6), 0.6 + 0.02 * cos(c)], [0.25, 0, -0.85 - 0.22 * sin(c + 1.6)]);
    a.put('scarf', [0, y + 0.03, 0.62], [0.12, 0, 0.03 * sin(t * 2)]); a.tool('scarf').scale.y = row; a.put('yarn', [-0.62, 0.32, 0.34], [t * 0.7, 0, t * 0.4]);
    a.paw('L', a.tool('needleL'), [0, -0.03, 0]); a.paw('R', a.tool('needleR'), [0, -0.03, 0]);
  } },
  sewing: { pos: [-0.12, 0.69], root: 0.18, sit: true, seat: 'stool', run(a, t) {
    const p = a.it.userData.parts, go = 1 - moment(t, 8, 2, 66), f = (t * 0.35) % 1;
    a.body(0.12, 0, 0.02 * sin(t * 1.3)); a.head(0.2 - 0.06 * (1 - go), 0.1 * sin(t * 0.6), 0.06 * sin(t * 0.9));
    const z = mix(0.17, f < 0.72 ? mix(0.2, 0.08, smooth(f / 0.72)) : mix(0.08, 0.2, smooth((f - 0.72) / 0.28)), go), up = go * 0.05 * bump((f - 0.72) / 0.28);
    a.paw('L', a.it, [-0.34, 0.77 + up, z]); a.paw('R', a.it, [0.0, 0.77 + up, z]); a.leg('R', 0.1 * go * sin(t * 9));
    if (p) { p.needle.position.y = 0.88 + 0.03 * a.k * go * sin(t * 34); p.cloth.position.z = 0.08 + 0.05 * a.k * (z - 0.14); p.wheel.rotation.x = t * 9 * go; }
  } },
  workbench: { pos: [0.12, 0.78], hold: ['hammer'], run(a, t) {
    const u = (t * 1.4) % 1, look = moment(t, 7, 2, 67, 1), up = (1 - look) * (u < 0.7 ? smooth(u / 0.7) : 1 - ((u - 0.7) / 0.3) ** 2);
    a.body(0.08 - 0.05 * up + 0.12 * look, 0, 0.02 * up); a.head(0.2 + 0.06 * look, -0.08 + 0.1 * look * sin(t * 2), 0.16 * look);
    a.paw('L', a.it, [0.03, 0.93, 0.14]); a.paw('R', a.it, mix3([0.27, 0.95 + 0.42 * up, 0.1 + 0.12 * up], [0.5, 0.92, 0.3], look));
    const p = a.it.userData.parts; if (p) p.nail.position.y = 0.95 - 0.03 * ((t * 0.18) % 1) * a.k;
    a.puff('chips', a.it, 5, a.ctx.M.woodLight, 0.014, (w, i) => { const v = u > 0.97 || u < 0.4 ? (u + 0.03) % 1 : 1; return [0.25 + cos(i * 1.3) * v * 0.3, 0.95 + 0.3 * v - 0.9 * v * v, 0.08 + sin(i * 1.3 + 1) * v * 0.25, (1 - look) * (v < 0.45 ? 1 : 0)]; });
  } },
  bicycle: { pos: [-0.08, 0.72], root: -0.2, sit: true, hold: ['wrench'], run(a, t) {
    const p = a.it.userData.parts, test = moment(t, 9, 3.4, 68, 1), w = 0.5 + 0.5 * sin(t * 2.6);
    a.body(0.14, 0, 0.05 * sin(t * 2.6) * (1 - test)); a.head(0.1, 0.22 * test - 0.08, 0.14 * test);
    a.paw('R', a.it, [0.06 + 0.12 * w, 0.42 - 0.1 * w, 0.09]); a.paw('L', a.it, mix3([-0.34, 0.45, 0.1], [-0.42 - 0.12 * sin(t * 6), 0.6 + 0.06 * cos(t * 6), 0.08], test));
    if (p) { p.v = mix(p.v || 0, test > 0.4 ? 9 : 0, min(1, a.dt * 1.2)); p.wheels.forEach((o, i) => { o.rotation.z -= p.v * a.dt * (i ? 0 : 1); }); }
  } },
  chess: { pos: [0, 0.79], root: 0.18, sit: true, seat: 'stool', run(a, t) {
    const p = a.it.userData.parts, spots = [[0.12, 0.2], [0.12, 0.04], [0.04, -0.04], [0.2, 0.04]], n = floor(t / 8), u = t % 8, from = spots[n % 4], to = spots[(n + 1) % 4];
    const go = smooth((u - 3.6) / 0.6), move = smooth((u - 4.4) / 1), back = smooth((u - 5.8) / 0.6), lift = 0.12 * bump((u - 4.3) / 1.2), x = mix(from[0], to[0], move), z = mix(from[1], to[1], move);
    const chin = a.from(a.me, [-0.17, 1.0 + 0.015 * sin(t * 5), 0.53], a.it);
    a.body(0.1 + 0.1 * go * (1 - back), 0, 0.02 * sin(t)); a.head(0.2, 0.12 * sin(t * 0.9) * (1 - go), 0.12 * (1 - go) + 0.02);
    a.paw('R', a.it, mix3(chin, [x, 0.79 + lift + 0.06 * (1 - go), z + 0.02], go * (1 - back))); a.paw('L', a.it, [-0.3, 0.69, 0.33]);
    if (p) p.piece.position.set(x, lift * (go > 0.9 ? 1 : 0), z);
  } },
  trainset: { pos: [0.0, 0.74], root: -0.2, sit: true, run(a, t) {
    const p = a.it.userData.parts, c = p ? p.cars[0].position : { x: 0, z: 0.28 }, near = smooth((c.z - 0.02) / 0.12), peek = moment(t, 10, 2.4, 69);
    a.body(0.12 + 0.05 * peek, 0.16 * c.x, 0); a.head(0.14, -0.7 * c.x, 0.08 * sin(t * 1.2)); a.up(0.02 * moment(t, 7, 1.2, 70) * abs(sin(t * 9)));
    a.paw('R', a.it, mix3([0.34, 0.72, 0.36], [c.x, 0.64, c.z + 0.03], near * smooth((c.x + 0.4) / 0.2))); a.paw('L', a.it, mix3([-0.4, 0.52, 0.4], [c.x, 0.64, c.z + 0.03], near * (1 - smooth((c.x + 0.4) / 0.2))));
    a.puff('smoke', a.it, 5, a.ctx.std(0xffffff, 1, { transparent: true, opacity: 0.6 }), 0.03, (w, i) => [c.x + 0.05 * sin(i + w * 3), 0.64 + 0.3 * w, c.z, 0.5 + w]);
  } },

  // ---- animals and plants ----
  aquarium: { pos: [0.05, 0.74], hold: ['shaker'], run(a, t) {
    const feed = 1 - moment(t, 8, 3, 71, 1), sh = feed * sin(t * 17);
    a.body(0.08 + 0.12 * (1 - feed), 0, 0.03 * sin(t)); a.head(0.14, 0.18 * sin(t * 0.8), 0.08 * sin(t * 1.1));
    a.put('shaker', a.from(a.it, mix3([0.42, 1.06, 0.38], [0.14, 1.2 + 0.02 * sh, 0.2], feed), a.me), [2.3 * feed + 0.1 * sh, 0, 0]); a.paw('R', a.tool('shaker'), [0, 0, 0]);
    a.paw('L', a.it, mix3([-0.3, 0.8, 0.24], [-0.16 + 0.05 * sin(t * 5), 0.82 + 0.03 * sin(t * 10), 0.23], 1 - feed));
    a.puff('flakes', a.it, 10, a.ctx.std(0xe8893a, 0.9), 0.011, (w, i) => [0.1 + 0.07 * sin(i * 2.4) + 0.02 * sin(w * 9 + i), 1.12 - 0.42 * w, 0.12 - 0.05 * w + 0.03 * cos(i * 1.7), feed * (1 - w * 0.5)], 0.45);
  } },
  cattree: { pos: [0.02, 0.7], root: 0.25, seat: 'step', run(a, t) {
    const u = (t * 0.42) % 1, go = u < 0.65, s = go ? smooth(u / 0.65) : 1 - smooth((u - 0.65) / 0.35), air = go ? 0 : bump((u - 0.65) / 0.35), play = moment(t, 13, 3, 72);
    a.body(0.08, 0, 0.05 * sin(t * 1.3)); a.head(0.05, -0.05 + 0.1 * sin(t * 0.7), 0.14 * sin(t * 0.9));
    a.paw('R', a.it, mix3([mix(0.12, -0.1, s), 1.33 - 0.05 * s + 0.12 * air, 0.14], [0.16, 1.24 + 0.05 * sin(t * 6), 0.24], play)); a.paw('L', a.it, [-0.27, 1.12, 0.2]);
    a.hearts(a.it, [0.02, 1.45, 0.05], 0.7);
  } },
  petbed: { pos: [0.1, 0.74], root: -0.2, sit: true, run(a, t) {
    const u = (t * 0.45) % 1, go = u < 0.65, s = go ? smooth(u / 0.65) : 1 - smooth((u - 0.65) / 0.35), air = go ? 0 : bump((u - 0.65) / 0.35), belly = moment(t, 11, 3.4, 73);
    a.body(0.2, 0, 0.04 * sin(t * 1.4)); a.head(0.12, 0.05, 0.14 * sin(t * 1.0)); a.up(0.015 * belly * abs(sin(t * 9)));
    a.paw('R', a.it, mix3([mix(0.2, 0.0, s), 0.45 - 0.03 * s + 0.1 * air, 0.14 - 0.04 * s], [0.05 + 0.05 * sin(t * 12), 0.38, 0.16], belly)); a.paw('L', a.it, mix3([-0.22, 0.27, 0.34], [-0.1 - 0.05 * sin(t * 12), 0.36, 0.16], belly));
    a.hearts(a.it, [0.1, 0.6, 0.05], 0.8);
  } },
  terrarium: { pos: [0, 0.76], hold: ['spray'], run(a, t) {
    const u = t % 2.2, press = bump((u - 0.2) / 0.3) + bump((u - 0.8) / 0.3), look = moment(t, 9, 3, 74), x = 0.16 + 0.1 * sin(t * 0.5);
    a.body(0.08 + 0.08 * look, 0, 0.03 * sin(t)); a.head(0.12, 0.12 * sin(t * 0.7), 0.12 * look);
    a.put('spray', a.from(a.it, [x, 1.24, 0.4], a.me), [0.35 + 0.12 * press, 0, 0]); a.paw('R', a.tool('spray'), [0, 0.02, 0]); a.paw('L', a.it, [-0.28, 0.86 + 0.02 * sin(t * 2), 0.24]);
    a.puff('mist', a.it, 14, a.ctx.std(0xe9f7fb, 0.4, { transparent: true, opacity: 0.7 }), 0.014, (w, i) => { const v = (u - 0.25 - w * 0.1) / 1.1; return [x + 0.16 * sin(i * 2.1) * v, 1.3 - 0.3 * v * v + 0.05 * cos(i), 0.3 - 0.34 * v, v > 0 && v < 1 ? (1 - look) * (1 - v * 0.6) : 0]; });
  } },
  plants: { hold: ['can'], run(a, t) {
    const pour = smooth(sin(t * 0.8) * 3 + 1.6), s = 0.09 * sin(t * 0.6);
    a.body(0.07 * pour, 0.12 * sin(t * 0.6), 0.02 * sin(t)); a.head(0.14 * pour, -0.06, 0.09 * sin(t * 0.9));
    a.put('can', [-0.12 + s, 0.98 + 0.05 * pour, 0.6], [mix(-0.1, 0.62, pour), 0.12, 0]); a.paw('R', a.tool('can'), [-0.03, 0.1, -0.02]); a.paw('L', a.tool('can'), [0.07, -0.05, 0]);
    const tip = a.from(a.tool('can'), [0, 0.08, 0.22], a.me);
    a.puff('water', a.me, 12, a.ctx.std(0x8fd0e8, 0.2, { transparent: true, opacity: 0.85 }), 0.016, (w, i) => [tip[0] + 0.05 * sin(i * 2.2) * w, tip[1] - 0.62 * w * w, tip[2] + 0.02 + (0.16 + 0.04 * cos(i * 1.9)) * w, pour > 0.7 ? 1 : 0], 1.7);
  } },

  // ---- looking ----
  telescope: { pos: [0.17, 0.67], run(a, t) {
    const away = moment(t, 9, 2.6, 75, 1), wow = moment(t, 9, 2, 75, 1), s = sin(t * 0.5);
    a.body(0.05 - 0.12 * away, 0, 0.02 * s); a.head(0.02 - 0.3 * away, 0.25 * away * sin(t * 2), 0.04 * s); a.up(0.03 * wow * abs(sin(t * 9))); a.wink('R', 1 - away);
    a.paw('L', a.it, mix3([-0.1, 1.33, 0.12], a.from(a.me, [0.6, 1.45, 0.3], a.it), away)); a.paw('R', a.it, [0.1, 1.27, 0.24]);
    const p = a.it.userData.parts; if (p) p.tube.rotation.y = 0.05 * s * a.k;
  } },
  globe: { pos: [0.02, 0.74], run(a, t) {
    const u = t % 7, spin = u < 4.2 ? (u % 1.4) / 1.4 : 0, sw = smooth(spin * 2), point = smooth((u - 4.2) / 0.5) * smooth((6.9 - u) / 0.4), lift = u < 4.2 ? 0.07 * bump((spin - 0.5) * 2) : 0;
    a.body(0.1 + 0.05 * point, 0, 0.03 * sin(t)); a.head(0.16, 0.1 * sin(t * 0.8), 0.14 * point);
    const x = u < 4.2 ? mix(0.22, -0.12, spin < 0.5 ? sw : 1 - smooth(spin * 2 - 1)) : 0.22; a.paw('R', a.it, mix3([x, 0.92, 0.27 + lift], [0.06, 0.96 + 0.02 * sin(t * 6), 0.27], point)); a.paw('L', a.it, [-0.3, 0.86, 0.12]);
    a.it.userData.spin = mix(a.it.userData.spin || 0, u < 4.2 ? (spin < 0.5 ? -4.5 : -2.6) : 0, min(1, a.dt * 7));
  } },
  camera: { hold: ['camera'], hide: true, run(a, t) {
    const u = t % 6.5, view = smooth((u - 4) / 0.4) * smooth((6.4 - u) / 0.4), click = bump((u - 3) / 0.22), aim = 1 - view, s = sin(t * 0.7);
    a.turn(0.35 * s * aim); a.body(0.04 * aim, 0, 0.08 * sin(t * 0.7 + 1) * aim); a.head(0.02 + 0.2 * view, 0, 0.1 * view); a.leg('L', -0.2 * max(0, sin(t * 1.4)) * aim);
    a.put('camera', mix3([0, 1.2, 0.6], [0, 0.82, 0.6], view), [mix(0, -0.7, view), 0, 0]); const c = a.tool('camera'); a.paw('L', c, [0.1, -0.02, -0.01]); a.paw('R', c, [-0.1, 0.02 - 0.02 * click, -0.01]);
    c.userData.flash.scale.setScalar(0.001 + click * 2.4);
  } },
  window: { run(a, t) {
    const hi = moment(t, 8, 3, 76, 1), tip = moment(t, 11, 3, 77), s = sin(t * 0.8);
    a.body(0.07 * tip, 0, 0.04 * s); a.head(-0.05, 0.3 * sin(t * 0.45), 0.07 * s); a.up(0.05 * tip);
    a.paw('L', a.me, [0.3, 0.92, 0.5]); a.paw('R', a.me, mix3([-0.3, 0.92, 0.5], [-0.55 + 0.16 * sin(t * 8), 1.4, 0.3], hi));
  } },

  // ---- quiet things ----
  arcade: { pos: [0, 0.76], run(a, t) {
    const p = a.it.userData.parts, x = sin(t * 2.3) * sin(t * 0.9), win = moment(t, 12, 1.8, 78, 1), hit = max(0, sin(t * 13)) * (sin(t * 1.7) > -0.4 ? 1 : 0);
    a.body(0.07, 0, -0.09 * x); a.head(0.02, 0.08 * x, 0.1 * x); a.up(0.05 * win * abs(sin(t * 9)));
    const cheer = a.from(a.me, [-0.5, 1.45, 0.2], a.it); a.paw('L', a.it, [-0.18 + 0.05 * x, 1.21, 0.25]); a.paw('R', a.it, mix3([0.13, 1.13 - 0.04 * hit, 0.25], cheer, win));
    if (p) { p.stick.rotation.z = -0.4 * x * a.k; p.play(t, x, hit); }
  } },
  games: { hold: ['gamepad'], run(a, t) {
    const x = sin(t * 2.1) * sin(t * 0.8), win = moment(t, 13, 2, 79, 1); a.ctx.gaming = 1;
    a.body(0.06 * (1 - win), 0, -0.13 * x); a.head(0.02 - 0.06 * win, 0.06 * x, 0.1 * x); a.up(0.035 * win * abs(sin(t * 9))); a.leg('L', 0.12 * sin(t * 3)); a.leg('R', -0.12 * sin(t * 3));
    a.put('gamepad', [0.03 * x, 0.72 + 0.6 * win, 0.6 - 0.2 * win], [0.45, 0, -0.35 * x]); const c = a.tool('gamepad');
    a.paw('L', c, [0.1, 0.01 + 0.01 * sin(t * 11), 0.02]); a.paw('R', c, [-0.1, 0.01 + 0.012 * sin(t * 14), 0.02]);
  } },
  tea: { hold: ['cup'], run(a, t) {
    const u = t % 8, sip = smooth((u - 3) / 1) * smooth((6.4 - u) / 1), blow = moment(t, 8, 1.4, 80);
    a.body(-0.05 * sip, 0, 0.03 * sin(t * 0.9)); a.head(0.1 - 0.16 * sip, 0.1 * sin(t * 0.5) * (1 - sip), 0.06 * sin(t * 0.9)); a.eyes(sip); a.leg('L', 0.12 * sin(t * 2)); a.leg('R', -0.12 * sin(t * 2));
    a.put('cup', mix3([0, 0.72, 0.62], [0, 1.06, 0.5], sip), [-0.55 * sip, 0, 0]); const c = a.tool('cup'); a.paw('L', c, [0.05, 0, 0.01]); a.paw('R', c, [-0.05, 0, 0.01]);
    a.steam(c, [0, 0.07, 0], 1 - sip * 0.7 + blow * 0);
  } },
  coffeebar: { pos: [-0.02, 0.8], hold: ['jug', 'cup'], run(a, t) {
    const u = t % 9, pour = smooth((u - 1) / 0.8) * smooth((5.6 - u) / 0.6), show = smooth((u - 6) / 0.6) * smooth((8.8 - u) / 0.5), w = pour * 0.03 * sin(t * 5);
    a.body(0.05 - 0.05 * show, 0, 0.03 * sin(t)); a.head(0.2 - 0.12 * show, 0.05 * sin(t * 0.8), 0.1 * show); a.eyes(show * 0.9);
    a.put('cup', mix3([0.1 + w, 0.86, 0.58], [0.03, 1.0, 0.55], show), [0, 0, 0.12 * pour]); a.put('jug', mix3([-0.13, 1.03, 0.58], [-0.42, 0.78, 0.5], show), [0, PI / 2, -1.0 * pour]);
    a.paw('L', a.tool('cup'), [0.05, -0.02, 0]); a.paw('R', a.tool('jug'), [0, -0.01, -0.05]);
    const c = a.from(a.tool('cup'), [0, 0.05, 0], a.me), j = a.from(a.tool('jug'), [0, 0.055, 0.055], a.me); a.puff('milk', a.me, 9, a.ctx.M.white, 0.012, (v) => [mix(j[0], c[0], smooth(v)), mix(j[1], c[1], v), mix(j[2], c[2], v), pour > 0.85 ? 1 : 0], 2.2);
    a.steam(a.tool('cup'), [0, 0.07, 0], 1);
  } },
  fireplace: { pos: [0.05, 1.02], root: -0.2, sit: true, hold: ['roast'], run(a, t) {
    const warm = moment(t, 9, 4, 81, 1), rub = sin(t * 9);
    a.body(0.05, 0, 0.04 * sin(t * 0.9)); a.head(0.04, 0.1 * sin(t * 0.5), 0.07 * sin(t * 0.9)); a.leg('L', 0.07 * sin(t * 1.6)); a.leg('R', -0.07 * sin(t * 1.6));
    a.paw('R', a.it, [0.18 + 0.03 * sin(t * 1.4), 0.5 + 0.04 * sin(t * 1.4), 0.26]); a.paw('L', a.me, mix3([0.3, 0.5, 0.5], [0.24, 0.95 + 0.03 * rub, 0.55], warm));
  } },
  meditate: { root: -0.2, sit: true, run(a, t) {
    // breathes in with her arms up in a wide circle, brings her paws together, rests them on her knees
    const u = t % 16, b = sin(t * 0.9), rise = smooth((u - 5) / 2.6) * smooth((10.4 - u) / 1.6), join = smooth((u - 8.8) / 1.6) * smooth((14 - u) / 1.4), side = bump((u - 5) / 3.2);
    a.body(-0.02 + 0.03 * b - 0.05 * rise, 0, 0.035 * sin(t * 0.45)); a.up(0.02 * b + 0.03 * rise); a.head(0.05 + 0.03 * b - 0.1 * rise + 0.12 * join, 0, 0.05 * sin(t * 0.45)); a.eyes(1); a.leg('L', 0, 0.32); a.leg('R', 0, -0.32);
    ['L', 'R'].forEach((p) => { const q = p === 'L' ? 1 : -1, w = mix3(mix3([q * 0.5, 0.52 + 0.015 * b, 0.42], [q * 0.12, 1.5, 0.22], rise), [q * 0.07, 0.86 + 0.01 * b, 0.58], join * (1 - rise)); w[0] += q * 0.5 * side; a.paw(p, a.me, w); });
  } },

  // ---- exercise ----
  yogamat: { pos: [0, 0], turn: 0, run(a, t) {
    // tree, warrior, forward fold, six seconds each, with a breath between
    const u = t % 18, on = (i) => smooth((u - i * 6 - 0.2) / 1) * smooth((i * 6 + 5.8 - u) / 1), tree = on(0), war = on(1), fold = on(2), b = 0.015 * sin(t * 1.4), side = floor(t / 18) % 2 ? 1 : -1;
    a.leg('L', -0.95 * fold); a.leg('R', -0.95 * fold); a.body(0.95 * fold + b, 0.5 * war * side, side * (0.05 * tree * sin(t * 1.7) + 0.06 * war)); a.head(-0.1 * tree + 0.25 * fold, -0.4 * war * side, 0); a.up(0.02 * tree);
    a.leg(side > 0 ? 'L' : 'R', -0.75 * tree - 0.5 * war, side * 0.35 * tree); a.leg(side > 0 ? 'R' : 'L', 0.5 * war);
    const p = (q) => { let v = [q * 0.55, 0.42, 0.12]; v = mix3(v, [q * 0.1, 1.55, 0.25], tree); v = mix3(v, [q * 1.0, 0.9 + b, 0], war); return mix3(v, [q * 0.25, 0.3, 0.62], fold); }; a.paw('L', a.me, p(1)); a.paw('R', a.me, p(-1));
  } },
  stretch: { run(a, t) {
    const u = t % 14, on = (from, to) => smooth((u - from) / 0.9) * smooth((to - u) / 0.9), l = on(0.2, 4), r = on(4, 8), toe = on(8.4, 11.6), high = on(11.6, 14), b = 0.03 * sin(t * 2);
    a.leg('L', -0.95 * toe); a.leg('R', -0.95 * toe); a.body(0.95 * toe + b * toe * 2 - 0.08 * high, 0, 0.34 * (l - r)); a.head(0.2 * toe - 0.14 * high, 0, 0.12 * (l - r)); a.up(0.05 * high);
    const p = (q) => { const over = q > 0 ? r : l; let v = [q * 0.52, 0.46, 0.15]; v = mix3(v, [q * 0.1 - q * 0.25, 1.62, 0.12], over); v = mix3(v, [q * 0.2, 0.4, 0.62], toe); return mix3(v, [q * 0.28, 1.6, 0.05], high); }; a.paw('L', a.me, p(1)); a.paw('R', a.me, p(-1));
  } },
  exercise: { hold: ['dumbbells'], run(a, t) {
    const press = smooth(sin(t * 0.42) * 4), c = 0.5 - 0.5 * cos(t * 3), d = 0.5 - 0.5 * cos(t * 3 + PI), both = 0.5 - 0.5 * cos(t * 2.4);
    a.body(0.02 - 0.05 * press * both, 0, 0.04 * (c - d) * (1 - press)); a.up(-0.03 * press * (1 - both)); a.head(-0.08 * press * both, 0, 0.05 * (c - d) * (1 - press));
    const p = (q, k) => mix3([q * 0.55, mix(0.45, 1.0, k), mix(0.25, 0.42, k)], [q * 0.55, mix(1.02, 1.5, both), 0.18], press); a.paw('L', a.me, p(1, c)); a.paw('R', a.me, p(-1, d));
  } },
};

export function installUses(ctx) {
  const { THREE } = ctx, V = THREE.Vector3, S = ctx.MAO_S, held = {}, pools = {}, seats = {};
  const PAW = { L: new V(0.08, -0.27, 0), R: new V(-0.08, -0.27, 0) }, REACH = PAW.L.length();
  let use = null, it = null, k = 0, spin = 0, paws = {}, lids = null, seen = {};
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), v0 = new V(), v1 = new V(), dir = { L: PAW.L.clone().normalize(), R: PAW.R.clone().normalize() };

  function tool(name) {
    if (held[name]) return held[name];
    const def = TOOLS[name] || {}, g = new THREE.Group(), h = held[name] = { k: 0, def, parts: [], obj: g };
    if (name === 'guitar') { // the one from the stand
      ctx.propMaker('guitar', g); g.children.slice(1).forEach((o) => g.remove(o)); g.scale.setScalar(0.42); g.rotation.set(0, 0, -1.12); g.position.set(-0.21, 0.0, 0.325);
      const w = new THREE.Group(); w.add(g); ctx.bones.body.add(w); h.parts.push(w); return h;
    }
    def.make(ctx, g);
    const wrap = (inner, parent, side) => { const w = new THREE.Group(); w.add(inner); w.visible = false; if (side) w.position.copy(PAW[side]); parent.add(w); h.parts.push(w); };
    if (def.arm) { wrap(g, ctx.bones[def.arm === 'both' ? 'armR' : `arm${def.arm}`], def.arm === 'both' ? 'R' : def.arm); if (def.arm === 'both') wrap(g.clone(), ctx.bones.armL, 'L'); }
    else { g.scale.setScalar(S); wrap(g, ctx.mao); }
    return h;
  }
  const dot = {}; // a note and a heart, drawn once
  const picture = (ch, color) => (dot[ch] = dot[ch] || ctx.canvasTex(64, 64, (g) => { g.fillStyle = color; g.font = '700 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 32, 34); }));
  function pool(key, parent, n, make) {
    const id = key + parent.uuid; seen[id] = 1;
    if (!pools[id]) { pools[id] = []; for (let i = 0; i < n; i++) { const o = make(i); o.castShadow = false; o.raycast = () => {}; parent.add(o); pools[id].push(o); } }
    return pools[id];
  }

  // what a run function can do; bone changes fade in and out with k
  const a = {
    ctx, get it() { return it; }, get me() { return ctx.mao; }, k: 0, dt: 0,
    tool: (n) => tool(n).obj,
    body(x, y, z) { const r = ctx.bones.body.rotation; r.x += x * k; r.y += y * k; r.z += z * k; },
    head(x, y, z) { const r = ctx.bones.head.rotation; r.x += x * k; r.y += y * k; r.z += z * k; },
    leg(s, x, z = 0) { const r = ctx.bones[`leg${s}`].rotation; r.x += x * k; r.z += z * k; },
    up(y) { ctx.bones.body.position.y += y * k / S; },
    turn(v) { spin = v; },
    eyes(v) { lids = [v, v]; }, wink(s, v) { lids = s === 'L' ? [0, v] : [v, 0]; },
    put(n, p, r) { const o = tool(n).obj; o.position.set(...p); o.rotation.set(...r); },
    // a point given in one thing's own measures, in those of another
    from(o, p, other) { o.updateWorldMatrix(true, false); other.updateWorldMatrix(true, false); return other.worldToLocal(o.localToWorld(v0.set(...p))).toArray(); },
    paw(s, o, p) { paws[s] = [o, p]; },
    puff(key, parent, n, m, r, where, speed = 0.8) {
      pool(key, parent, n, () => new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m)).forEach((o, i) => { const [x, y, z, s] = where((a.t * speed + i / n) % 1, i); o.position.set(x, y, z); o.scale.setScalar(max(0.001, s * k)); o.visible = s * k > 0.02; });
    },
    rise(key, ch, color, parent, p, amount) {
      pool(key, parent, 3, () => new THREE.Sprite(new THREE.SpriteMaterial({ map: picture(ch, color), transparent: true, depthWrite: false }))).forEach((o, i) => {
        const w = (a.t * 0.3 + i / 3) % 1, n = floor(a.t * 0.3 + i / 3), side = sin(n * 12.9 + i * 4.1); o.position.set(p[0] + side * 0.4 + 0.06 * sin(w * 8), p[1] + 0.7 * w, p[2]); o.scale.setScalar(0.2 + 0.06 * w); o.material.opacity = k * amount * sin(w * PI); o.visible = o.material.opacity > 0.02;
      });
    },
    notes(parent, p, amount) { a.rise('note', '♪', '#b5694a', parent, p, amount); }, hearts(parent, p, amount) { a.rise('heart', '♥', '#e56b7f', parent, p, amount); },
    steam(parent, p, amount) { a.puff('steam', parent, 4, steamMat, 0.02, (w, i) => [p[0] + 0.012 * sin(w * 7 + i), p[1] + 0.13 * w, p[2], amount * sin(w * PI) * (0.6 + w)], 0.45); },
    t: 0,
  };
  const steamMat = ctx.std(0xffffff, 1, { transparent: true, opacity: 0.45 });

  function reach(s) {
    const [o, p] = paws[s], bone = ctx.bones[`arm${s}`], def = use.hold && use.hold.map((n) => TOOLS[n]).find((d) => d && d.arm && (d.arm === 'both' || d.arm === s));
    o.updateWorldMatrix(true, false); o.localToWorld(v0.set(...p)); ctx.bones.body.worldToLocal(v0).sub(bone.position);
    const far = v0.length() || 1e-3, long = REACH + (def ? def.length : 0);
    q0.copy(bone.quaternion); q1.setFromUnitVectors(dir[s], v1.copy(v0).normalize()); bone.quaternion.slerpQuaternions(q0, q1, k);
    bone.scale.setScalar(mix(1, max(0.72, min(1.45, far / long)), k));
    miss[s] = Math.max(0, far - long * 1.45) * S;
  }
  const miss = ctx.pawMiss = { L: 0, R: 0 }; // how far a paw is from what it reaches for (checks)

  // the stool or step she brings along
  function seat(kind) {
    if (!seats[kind]) {
      const g = new THREE.Group(); g.visible = false; ctx.scene.add(g);
      if (kind === 'stool') { ctx.cyl(g, 0.24, 0.22, 0.09, ctx.M.sage, 0, 0.38, 0, 30); [0, 1, 2].forEach((i) => ctx.cyl(g, 0.025, 0.02, 0.34, ctx.M.wood, cos(i * 2.09) * 0.14, 0.17, sin(i * 2.09) * 0.14)); }
      else { ctx.box(g, 0.78, 0.06, 0.6, ctx.M.wood, 0, 0.22, 0, 0, 0.02); [-0.3, 0.3].forEach((x) => ctx.box(g, 0.07, 0.2, 0.5, ctx.M.woodDark, x, 0.1, 0)); }
      seats[kind] = { g, k: 0 };
    }
    return seats[kind];
  }

  // called every frame after the basic pose is set; d is the extra activity she is at
  ctx.animateUse = (dt, t) => {
    const act = ctx.ACT[ctx.activity], next = ctx.targetAct && ctx.ACT[ctx.targetAct];
    const here = ctx.mode === 'idle' && act.extra && USES[act.extra.use], soon = ctx.mode === 'settleIn' && next && next.extra && USES[next.extra.use];
    const now = here || soon || null, name = here ? act.extra.use : soon ? next.extra.use : '';
    if (now && now !== use) { use = now; k = 0; const p = ctx.propSpots[name]; it = p ? p.group : ctx.mao; }
    k += ((here ? 1 : 0) - k) * min(1, dt * (here ? 5 : 9));
    const want = (now && now.hold) || []; want.forEach(tool);
    for (const [n, h] of Object.entries(held)) { h.k += ((want.includes(n) ? 1 : 0) - h.k) * min(1, dt * 7); h.parts.forEach((w) => { w.visible = h.k > 0.03; w.scale.setScalar(max(0.001, h.k)); }); }
    const kind = now && now.seat; if (kind) { const e = seat(kind), p = (here ? act : next).pos; e.g.position.set(p[0], p[2] || 0, p[1]); e.g.rotation.y = (here ? act : next).heading; }
    for (const [n, e] of Object.entries(seats)) { e.k += ((n === kind ? 1 : 0) - e.k) * min(1, dt * 8); e.g.visible = e.k > 0.03; e.g.scale.setScalar(max(0.001, e.k)); }
    // what she picked up is not on its stand
    const g = ctx.propSpots.guitar; if (g && g.group.children[0]) g.group.children[0].visible = !(held.guitar && held.guitar.k > 0.5);
    const c = ctx.propSpots.camera; if (c && c.group.userData.parts) c.group.userData.parts.top.visible = !(held.camera && held.camera.k > 0.5);
    ctx.gaming = 0; ['L', 'R'].forEach((s) => ctx.bones[`arm${s}`].scale.setScalar(1));
    if (!use || k < 0.01) { if (use) { Object.entries(pools).forEach(([, l]) => l.forEach((o) => { o.visible = false; })); if (it && it.userData) it.userData.spin = undefined; if (!now) use = null; } return; }
    // "reduce motion": the same, but slow
    a.k = k; a.dt = dt; a.t = t * (ctx.reduced ? 0.4 : 1); paws = {}; spin = 0; lids = null;
    use.run(a, a.t);
    ctx.mao.rotation.y += Math.atan2(sin(spin), cos(spin)) * k; ctx.mao.updateMatrixWorld(true);
    ['L', 'R'].forEach((s) => paws[s] && reach(s));
    if (lids && ctx.eyelids) { ctx.eyelids.visible = true; ctx.eyelids.children.forEach((e, i) => { e.visible = lids[i] * k > 0.5; }); ctx.eyelids.userData.mats.forEach((m) => { m.opacity = 1; }); } else if (ctx.eyelids) ctx.eyelids.children.forEach((e) => { e.visible = true; });
  };
}
