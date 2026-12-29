// plan.js -- part of Muse Furball Room.
// Draws the floor plan: how big the room is, whether it has a loft or a
// raised floor, and where the bed, the sofa and TV, the kitchen, the desk and
// everything else stand. Every seed gives another home. Plain numbers only,
// no drawing, so a plan can be made and checked anywhere.
//
// How it works: pieces are put down one after another at random spots that
// respect the rules below, and a plan only counts when she can walk to
// everything. Out of several such plans the one with the shortest, roomiest
// walks between her activities is used. Wishes from the settings ("bed" at
// the window, "desk" upstairs) weigh most.
//
// Rectangles are [x0, z0, x1, z1]. The room's walls are at the back (small z)
// and on the left (small x); the other two sides are open to the viewer.

import { randomFrom } from './looks.js';

// Each zone in the coordinates of the original room (see zones.js).
//   solid   what she cannot walk through
//   area    what no other piece may stand in
//   free    floor she needs in front of it; nothing may stand there
//   entry   where she walks to
//   faces   which way it looks when it is not turned: 0 = to +z, 90 = to +x
//   turns   the ways it may look in a new plan
//   wall    must stand against a wall;  tall: may not cover a window
export const ZONES = {
  living: { solid: [[-0.12, 0.28, 3.42, 1.7], [0.1, 3.33, 3.0, 4.02], [1.18, 2.55, 2.12, 3.47], [-0.86, 0.36, -0.12, 1.06]],
    area: [[-0.86, 0.28, 3.42, 4.02]], free: [[-1.2, 1.55, 0.6, 3.25]], entry: [0.72, 2.22], faces: 0, turns: [0, 0, 0, 90, 90, 90, 180, -90], snap: 0.45 },
  bed: { solid: [[-1.35, -4.02, 1.58, -0.6]], area: [[-1.35, -4.02, 1.58, -0.6]], free: [[-2.75, -2.7, -1.35, -0.9]],
    entry: [-2.08, -1.8], faces: 0, turns: [0, 0, 90, 90], snap: 0.85 },
  kitchen: { solid: [[-5.78, 0.64, -4.5, 4.1], [-4.5, 2.2, -3.8, 3.22]], area: [[-5.78, 0.64, -3.8, 4.1]],
    free: [[-4.5, 0.75, -2.75, 3.35]], entry: [-3.36, 2.62], faces: 90, turns: [90, 0], wall: true, tall: true },
  desk: { solid: [[-5.78, -3.3, -4.42, -0.7], [-4.42, -2.98, -3.2, -1.12]], area: [[-5.78, -3.3, -3.2, -0.7]],
    free: [[-4.42, -1.1, -3.05, 0.1]], entry: [-3.82, -0.7], faces: 90, turns: [90, 90, 0, 0, 180], snap: 0.8 },
  read: { solid: [[3.75, -0.25, 5.5, 1.25], [3.45, -0.62, 4.12, 0.06]], area: [[3.45, -0.62, 5.5, 1.25]],
    free: [[3.2, 1.25, 5.1, 2.5]], entry: [3.9, 1.85], faces: 0, turns: [0, 45, 45, 90, 20, 70], snap: 0.6 },
  dining: { solid: [[-3.1, 2.72, -0.42, 4.08]], area: [[-3.1, 2.72, -0.42, 4.08]], free: [], faces: 0, turns: [0, 90, 25], snap: 0.3 },
  shelf: { solid: [[-4.54, -4.1, -2.56, -3.5]], area: [[-4.54, -4.1, -2.56, -3.5]], free: [[-4.3, -3.5, -2.8, -2.9]],
    faces: 0, turns: [0, 90], wall: true, tall: true, high: true },
  cab: { solid: [[1.84, -4.1, 5.52, -3.52]], area: [[1.84, -4.1, 5.52, -3.52]], free: [], faces: 0, turns: [0, 90], snap: 1 },
};
export const CORE = ['living', 'bed', 'kitchen', 'desk', 'read'];
export const FLOORS = ['one', 'raised', 'loft'];
export const SIZES = ['small', 'medium', 'large'];
export const SHAPES = ['wide', 'square', 'deep', 'long'];
export const SPOTS = ['left', 'right', 'back', 'front', 'center', 'window', 'upstairs'];
export const WINDOW_SHAPES = ['wide', 'grid', 'arch', 'round', 'panels'];

const RAD = Math.PI / 180, STAIR = 1.5, NEED = 0.47; // stair width; her body plus a hand's breadth
const hit = (a, b, gap = 0) => a[0] < b[2] + gap && a[2] > b[0] - gap && a[1] < b[3] + gap && a[3] > b[1] - gap;
const inside = (a, b) => a[0] >= b[0] - 1e-6 && a[1] >= b[1] - 1e-6 && a[2] <= b[2] + 1e-6 && a[3] <= b[3] + 1e-6;
const away = (r, x, z) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));

// turns a point or rectangle the way three.js turns a group about the y axis
const spin = ([x, z], t) => [x * Math.cos(t) + z * Math.sin(t), -x * Math.sin(t) + z * Math.cos(t)];
function spinRect(r, t) {
  const p = [[r[0], r[1]], [r[2], r[1]], [r[0], r[3]], [r[2], r[3]]].map((q) => spin(q, t));
  return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))];
}
const bounds = (rs) => [Math.min(...rs.map((r) => r[0])), Math.min(...rs.map((r) => r[1])), Math.max(...rs.map((r) => r[2])), Math.max(...rs.map((r) => r[3]))];
const shift = (r, x, z) => [r[0] + x, r[1] + z, r[2] + x, r[3] + z];

// a small piece: a w by d rectangle around the origin, looking to +z
export function smallZone([w, d, opts = {}]) {
  const r = [-w / 2, -d / 2, w / 2, d / 2], reach = opts.reach === undefined ? 0.85 : opts.reach, half = Math.max(w, 0.95) / 2;
  return { solid: opts.flat ? [] : [r], area: [r], free: reach ? [[-half, d / 2, half, d / 2 + reach]] : [], faces: 0,
    turns: opts.turns || [0, 90], wall: !!opts.wall, tall: !!opts.tall, high: !!opts.high, snap: opts.wall ? 1 : opts.snap === undefined ? 0.9 : opts.snap };
}

export function makePlan(style, sizes) {
  const rnd = randomFrom('home:' + style.seed);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const up = Object.keys(style.arrange).filter((k) => style.arrange[k] === 'upstairs' && k !== 'kitchen');
  // seven in ten homes are on one floor (two of those with a raised corner), three have a loft
  let floors = style.floors || (up.length ? 'loft' : pick(['one', 'one', 'one', 'one', 'one', 'raised', 'raised', 'loft', 'loft', 'loft']));
  let upstairs = up, best = null, found = 0, right = false, kitchen = 'back', since = 0;
  let shape = style.shape || (floors === 'loft' ? 'wide' : pick(SHAPES));
  // a home grows when what was asked for does not fit
  const sizesUp = [...SIZES, 'grand'], wanted = style.asked ? style.asked.props : [];
  let size = style.size;
  const grow = () => { const i = sizesUp.indexOf(size || 'medium'); if (i === sizesUp.length - 1) return false; size = sizesUp[i + 1]; return true; };
  const lacks = (p) => p.missing.filter((n) => wanted.includes(n)).length;
  for (let round = 0; round < 1300; round++) {
    if (found >= 4) { if (lacks(best) && round < 1100 && grow()) found = 0; else break; }
    if (round % 170 === 169 && !best) { grow(); if (!style.shape) shape = floors === 'loft' ? 'wide' : pick(SHAPES); }
    // The main choices stay for a while, so that the kinds of homes that are
    // easy to furnish do not crowd out the others. After many misses, one floor.
    if (since++ % 170 === 0 && !found) { right = rnd() < 0.45; kitchen = pick(['left', 'back']); }
    if (!up.length && round % 170 === 0 && round < 850 && !found) upstairs = pick([['bed'], ['bed'], ['desk'], ['read'], ['desk', 'read'], ['living']]);
    if (round === 850 && !best) { if (style.floors && !up.length) { upstairs = ['bed']; right = true; kitchen = 'left'; since = 1; } else floors = 'one'; }
    if (round === 1050 && !best) floors = 'one';
    const p = attempt(style, sizes, rnd, floors, floors === 'one' ? [] : upstairs, right, kitchen, size, shape);
    if (!p) continue;
    found++;
    if (!best || lacks(p) < lacks(best) || (lacks(p) === lacks(best) && p.score > best.score)) best = p;
  }
  if (best) finish(best, style, sizes, rnd);
  return best;
}

function attempt(style, sizes, rnd, floors, upstairs, right, kitchen, wantedSize, shape) {
  const pick = (list) => list[Math.floor(rnd() * list.length)], between = (a, b) => a + rnd() * (b - a);
  const wishes = style.arrange;
  const size = wantedSize || pick(SIZES);
  let RW = { small: between(10.7, 11.2), medium: between(11.2, 11.9), large: between(12, 13), grand: between(13, 14) }[size] + (floors === 'loft' ? 0.5 : 0);
  let RD = { small: between(8, 8.4), medium: between(8.3, 8.9), large: between(9, 9.7), grand: between(9.8, 10.6) }[size] + (floors === 'loft' ? 0.5 : 0);
  // the same floor space in another shape
  if (shape === 'square') RW = RD = (RW + RD) / 2;
  if (shape === 'deep') [RW, RD] = [RD, RW];
  if (shape === 'long') [RW, RD] = [RW * 1.13, Math.max(7.4, RD * 0.9)];
  const room = [-RW / 2, -RD / 2, RW / 2, RD / 2];
  const plan = { RW, RD, WH: between(3.55, 4), floors, size, shape, deck: null, zones: {}, props: [], windows: [], items: [], missing: [], wishes: 0, asked: 0 };
  const ground = { y: 0, rect: room, left: true, back: true, items: [] }, levels = [ground];

  // ---- the second floor: a loft you can walk under, or a raised part ----
  if (floors !== 'one') {
    const need = { bed: [4.9, 4.45], desk: [4.3, 3.3], read: [4.2, 3.3], living: [5.7, 4.75] };
    let w = 0, d = 0;
    upstairs.forEach((n, i) => { w = i ? w + need[n][0] * 0.55 : need[n][0]; d = Math.max(d, need[n][1]); });
    w = Math.min(w + rnd() * 0.5, RW - 1.6); d = Math.min(d + rnd() * 0.3, RD - 2.6);
    const y = floors === 'loft' ? 2.9 : pick([0.42, 0.42, 0.63]), n = floors === 'loft' ? 14 : Math.round(y / 0.21);
    const run = n * (floors === 'loft' ? 0.275 : 0.3);
    const front = floors === 'raised' && !right && rnd() < 0.3; // in the front left corner
    const rect = [right ? room[2] - w : room[0], front ? room[3] - d : room[1], right ? room[2] : room[0] + w, front ? room[3] : room[1] + d];
    // sides where stairs can go up: [direction of climbing, where along the edge]
    const ways = [];
    if (floors === 'loft') {
      if (!right) ways.push('x-', 'x-');
      if (right) ways.push('x+');
      if (!right) ways.push('z-left');
    } else ways.push(right ? 'x+' : 'x-', front ? 'z+' : 'z-', front ? 'z+' : 'z-');
    const way = pick(ways), h = STAIR / 2;
    let dir, top;
    if (way === 'x-' || way === 'x+') {
      dir = way === 'x-' ? [-1, 0] : [1, 0];
      const lo = rect[1] + h + 0.04, hi = rect[3] - h - 0.1;
      top = [way === 'x-' ? rect[2] : rect[0], floors === 'loft' ? lo : between(lo, hi)];
    } else {
      dir = way === 'z+' ? [0, 1] : [0, -1];
      const lo = rect[0] + h + 0.04, hi = rect[2] - h - 0.1;
      top = [way === 'z-left' ? lo : between(lo, hi), way === 'z+' ? rect[1] : rect[3]];
    }
    const along = (p, k) => [p[0] + dir[0] * k, p[1] + dir[1] * k];
    const foot = along(top, -run), a = along(foot, -0.75), b = along(top, 0.8);
    const across = [Math.abs(dir[1]) * h, Math.abs(dir[0]) * h];
    const strip = (p, q) => [Math.min(p[0], q[0]) - across[0], Math.min(p[1], q[1]) - across[1], Math.max(p[0], q[0]) + across[0], Math.max(p[1], q[1]) + across[1]];
    const stairs = strip(foot, top), landing = strip(along(foot, -1.35), foot);
    if (!inside(landing, room) || !inside(stairs, room)) return null;
    plan.deck = { kind: floors, y, rect, upstairs, stairs: { rect: stairs, dir, foot, top, a, b, steps: n, width: STAIR } };
    if (floors === 'loft') plan.WH = y + 2.45; else plan.WH = Math.max(plan.WH, 3.4 + y);
    const deck = { y, rect, left: !right, back: !front, items: [], loft: floors === 'loft' };
    deck.items.push({ name: 'landing', solid: [], area: [], free: [strip(top, along(top, 1.45))] });
    levels.push(deck);
    ground.items.push({ name: 'stairs', solid: [stairs], area: [stairs], free: [landing] });
    if (floors === 'raised') ground.items.push({ name: 'deck', solid: [rect], area: [rect], free: [] });
    else {
      const posts = [[right ? rect[0] : rect[2], rect[3]]].map(([x, z]) => { const px = x + (right ? 0.1 : -0.1), pz = z - 0.1; return [px - 0.1, pz - 0.1, px + 0.1, pz + 0.1]; });
      if (right) posts.push([rect[2] - 0.2, rect[3] - 0.2, rect[2], rect[3]]);
      plan.deck.posts = posts;
      ground.items.push({ name: 'posts', solid: posts, area: posts, free: [] });
    }
  }
  const deck = levels[1];

  // ---- windows: a big one where the wall is free, maybe a second ----
  const spans = [];
  for (const wall of ['left', 'back']) {
    const k = wall === 'left' ? 1 : 0, taken = [];
    if (deck && floors === 'loft') [deck.rect, plan.deck.stairs.rect].forEach((r) => { if (Math.abs(r[1 - k] - room[1 - k]) < 0.3) taken.push([r[k], r[k + 2]]); });
    cut([room[k] + 0.25, room[k + 2] - 0.25], taken).forEach(([a, b]) => spans.push({ wall, a, b, y: 1.0, h: deck && deck.loft ? 3.3 : 2.25, level: deck && floors === 'raised' && onDeck(deck, wall, a, b) ? 1 : 0 }));
    if (deck && deck.loft && (wall === 'left' ? deck.left : deck.back)) spans.push({ wall, a: deck.rect[k] + 0.25, b: deck.rect[k + 2] - 0.25, y: deck.y + 0.85, h: 1.35, level: 1 });
  }
  // a loft on the left leaves little wall below, and the kitchen needs it
  const low = deck && deck.loft && deck.left ? [] : spans.filter((s) => s.b - s.a >= 3.7 && s.level === 0);
  const main = pick(low) || pick(spans.filter((s) => s.b - s.a >= 3.2 && (low.length || s.level === 1))) || pick(spans.filter((s) => s.b - s.a >= 3.2));
  if (!main) return null;
  const pane = style.windowShape || pick(WINDOW_SHAPES);
  const addWindow = (s, form) => {
    const w = { wide: 3.3, grid: 3, arch: 2.6, round: 2.1, panels: 3.1 }[form] * (s.h < 2 ? 0.8 : 1), at = between(s.a + w / 2 + 0.1, s.b - w / 2 - 0.1);
    const win = { wall: s.wall, at, w, h: form === 'round' ? Math.min(s.h > 3 ? 2.5 : 2.1, s.h) : s.h, y: s.y, shape: form, level: s.level };
    if (form === 'round') win.w = win.h;
    plan.windows.push(win);
    return win;
  };
  const view = addWindow(main, pane);
  if (rnd() < 0.55 || floors === 'loft') {
    const s = pick(spans.filter((o) => o !== main && (low.length || o.level === 1) && o.b - o.a >= 2.9 && !(o.wall === main.wall && o.level === main.level)));
    if (s) addWindow(s, rnd() < 0.6 ? pane : pick(['round', 'arch', 'grid']));
  }
  // floor to stand on and look out of it
  {
    const side = pick([-1, 1]), c = view.at + side * (view.w / 2 - 0.65), lv = levels[view.level];
    const r = view.wall === 'left' ? [room[0] + 0.45, c - 0.65, room[0] + 1.85, c + 0.65] : [c - 0.65, room[1] + 0.45, c + 0.65, room[1] + 1.85];
    if (!inside(r, lv.rect) || lv.items.some((o) => o.area.some((q) => hit(q, r)))) return null;
    lv.items.push({ name: 'window', solid: [], area: [], free: [r] });
    plan.lookout = { wall: view.wall, level: view.level, at: c };
  }

  // ---- putting pieces down ----
  function fits(it, lv) {
    if (!it.area.every((r) => inside(r, lv.rect)) || !it.free.every((r) => inside(r, lv.rect))) return false;
    if (lv === ground && deck && deck.loft && (it.core || it.high) && it.area.some((r) => hit(r, deck.rect, it.core ? 0.35 : 0))) return false;
    if (it.high && lv === deck) return false;
    for (const o of lv.items) {
      if (it.area.some((r) => o.area.some((q) => hit(r, q, 0.07)) || o.free.some((q) => hit(r, q)))) return false;
      if (it.free.some((r) => o.area.some((q) => hit(r, q)))) return false;
    }
    if (it.tall) for (const w of plan.windows) {
      if (w.wall !== it.against || w.level !== (lv === deck ? 1 : 0)) continue;
      const k = w.wall === 'left' ? 1 : 0;
      if (it.box[k] < w.at + w.w / 2 + 0.12 && it.box[k + 2] > w.at - w.w / 2 - 0.12) return false;
    }
    return true;
  }
  function throwDown(name, spec, lv) {
    const faces = pick(spec.turns), turn = (faces - spec.faces) * RAD;
    const all = [...spec.area].map((r) => spinRect(r, turn)), box = bounds(all);
    const [X0, Z0, X1, Z1] = lv.rect, w = box[2] - box[0], d = box[3] - box[1];
    if (w > X1 - X0 || d > Z1 - Z0) return null;
    let x = between(X0, X1 - w), z = between(Z0, Z1 - d), against = null;
    if (spec.wall || rnd() < (spec.snap || 0)) {
      // its back goes to a wall; sofas, beds and desks that look the other way stand at the open side
      const back = ((faces % 360) + 360) % 360;
      if (back < 45 || back > 315) { z = Z0; against = lv.back ? 'back' : null; }
      else if (back < 135) { x = X0; against = lv.left ? 'left' : null; }
      else if (back < 225) { z = Z1 - d; if (name === 'living' && lv.back) { z = Z0; } }
      else { x = X1 - w; if (name === 'living' && lv.left) x = X0; }
      if (spec.wall && !against) return null;
    }
    const mx = x - box[0], mz = z - box[1], move = (rs) => rs.map((r) => shift(spinRect(r, turn), mx, mz));
    const e = spec.entry && spin(spec.entry, turn);
    return { name, solid: move(spec.solid), area: move(spec.area), free: move(spec.free), box: shift(box, mx, mz), against,
      tall: spec.tall, high: spec.high, core: CORE.includes(name), turn, x: mx, z: mz, y: lv.y, entry: e && [e[0] + mx, e[1] + mz], level: levels.indexOf(lv) };
  }
  // does a piece stand where the person wanted it?
  function agrees(it, wish) {
    const c = [(it.box[0] + it.box[2]) / 2, (it.box[1] + it.box[3]) / 2];
    if (wish === 'upstairs') return it.level === 1;
    if (wish === 'left') return c[0] < -RW * 0.13; if (wish === 'right') return c[0] > RW * 0.13;
    if (wish === 'back') return c[1] < -RD * 0.13; if (wish === 'front') return c[1] > RD * 0.13;
    if (wish === 'center') return Math.abs(c[0]) < RW * 0.24 && Math.abs(c[1]) < RD * 0.24;
    if (wish === 'window') return plan.windows.some((w) => w.level === it.level &&
      Math.hypot(c[0] - (w.wall === 'left' ? room[0] : w.at), c[1] - (w.wall === 'left' ? w.at : room[1])) < 3.1);
    return true;
  }
  function put(name, spec, lv, tries, wish) {
    let second = null;
    for (let i = 0; i < tries; i++) {
      const it = throwDown(name, spec, lv);
      if (!it || !fits(it, lv)) continue;
      if (wish && !agrees(it, wish)) { second = second || it; continue; }
      if (wish) plan.wishes++;
      lv.items.push(it); return it;
    }
    if (second) lv.items.push(second);
    return second;
  }

  const order = ['living', 'kitchen', 'bed', 'desk', 'read'];
  if (rnd() < 0.5) order.sort(() => rnd() - 0.5);
  order.sort((a, b) => (upstairs.includes(b) - upstairs.includes(a)) || ((wishes[b] ? 1 : 0) - (wishes[a] ? 1 : 0)));
  for (const name of order) {
    const wish = wishes[name];
    if (wish) plan.asked++;
    const spec = name === 'kitchen' && !wish ? { ...ZONES.kitchen, turns: [kitchen === 'left' ? 90 : 0] } : ZONES[name];
    const it = put(name, spec, upstairs.includes(name) ? deck : ground, wish ? 160 : 70, wish);
    if (!it) return null;
  }
  plan.levels = levels;
  if (!connected(plan)) return null;

  // ---- everything else, as long as every way stays open ----
  function add(name, spec, tries, wish, where) {
    const places = where ? [where] : deck && rnd() < 0.3 ? [deck, ground] : [ground, ...(deck ? [deck] : [])];
    for (const lv of places) for (let k = 0; k < 3; k++) {
      const it = put(name, spec, lv, tries, wish);
      if (!it) break;
      if (connected(plan)) return it;
      lv.items.pop();
    }
    return null;
  }
  for (const n of style.props) {
    const it = add('prop:' + n, smallZone(sizes[n]), 90);
    if (it) plan.props.push({ name: n, x: it.x, z: it.z, y: it.y, turn: it.turn }); else plan.missing.push(n);
  }
  if (!add('plant', smallZone([0.85, 0.85, { reach: 0.9, snap: 0.9 }]), 90)) plan.missing.push('plant');
  for (const [n, chance] of [['shelf', 0.75], ['dining', 0.75], ['cab', 0.6]]) if (rnd() < chance) add(n, ZONES[n], 60, '', ground);
  add('lamp', smallZone([0.86, 0.86, { reach: 0, snap: 0.8 }]), 60);
  plan.score = rate(plan) + plan.wishes * 12 - plan.missing.length * 5;
  return plan;
}

function onDeck(deck, wall, a, b) {
  const k = wall === 'left' ? 1 : 0;
  return (wall === 'left' ? deck.left : deck.back) && a >= deck.rect[k] && b <= deck.rect[k + 2];
}
// what is left of a line after cutting pieces out
export function cut([a, b], taken) {
  let out = [[a, b]];
  taken.forEach(([p, q]) => { out = out.flatMap(([x, y]) => [[x, Math.min(y, p)], [Math.max(x, q), y]].filter(([m, n]) => n - m > 0.05)); });
  return out;
}

// ---- walking, on a coarse grid of the plan ----
const CELL = 0.16;
function field(lv) {
  const [X0, Z0, X1, Z1] = lv.rect, nx = Math.floor((X1 - X0) / CELL), nz = Math.floor((Z1 - Z0) / CELL);
  const d = new Float32Array(nx * nz), solids = lv.items.flatMap((i) => i.solid);
  for (let i = 0; i < nx * nz; i++) {
    const x = X0 + (i % nx + 0.5) * CELL, z = Z0 + (Math.floor(i / nx) + 0.5) * CELL;
    let m = Math.min(x - X0, X1 - x, z - Z0, Z1 - z) + 0.05;
    for (const r of solids) { const q = away(r, x, z); if (q < m) m = q; }
    d[i] = m;
  }
  const cell = ([x, z]) => {
    let best = -1, bd = 0.4;
    const cx = Math.floor((x - X0) / CELL), cz = Math.floor((z - Z0) / CELL);
    for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) {
      const u = cx + a, v = cz + b;
      if (u < 0 || v < 0 || u >= nx || v >= nz || d[v * nx + u] < NEED) continue;
      const q = Math.hypot(X0 + (u + 0.5) * CELL - x, Z0 + (v + 0.5) * CELL - z);
      if (q < bd) { bd = q; best = v * nx + u; }
    }
    return best;
  };
  return { nx, nz, d, cell, at: (i) => [X0 + (i % nx + 0.5) * CELL, Z0 + (Math.floor(i / nx) + 0.5) * CELL] };
}
// walking distance from one cell to all others; squeezing past things costs extra
function spread(f, start) {
  const { nx, nz, d } = f, cost = new Float32Array(nx * nz).fill(Infinity);
  if (start < 0) return cost;
  const rings = [[start]]; cost[start] = 0;
  for (let k = 0; k < rings.length; k++) for (const i of rings[k] || []) {
    if (Math.round(cost[i] / 0.05) > k) continue;
    const x = i % nx, z = (i - x) / nx;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const u = x + a, v = z + b;
      if ((!a && !b) || u < 0 || v < 0 || u >= nx || v >= nz) continue;
      const j = v * nx + u;
      if (d[j] < NEED) continue;
      const tight = Math.max(0, 0.8 - d[j]) / 0.35, c = cost[i] + (a && b ? Math.SQRT2 : 1) * CELL * (1 + 1.6 * tight * tight);
      if (c < cost[j] - 1e-4) { cost[j] = c; const r = Math.round(c / 0.05); (rings[r] = rings[r] || []).push(j); }
    }
  }
  return cost;
}
const doors = (lv) => lv.items.flatMap((i) => (i.entry ? [i.entry] : i.name === 'plant' || i.name.startsWith('prop:') || i.name === 'window'
  ? i.free.map((r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]) : []));

function connected(plan) {
  const s = plan.deck && plan.deck.stairs;
  return plan.levels.every((lv, k) => {
    const f = field(lv), start = s ? (k ? s.b : s.a) : lv.items.find((i) => i.entry).entry;
    const c = spread(f, f.cell(start));
    return doors(lv).every((p) => { const i = f.cell(p); return i >= 0 && c[i] < Infinity; });
  });
}

// How good the walks of a day are: short, without detours and with room to
// spare. Also likes an open middle.
const DAY = [['cook', 'read'], ['read', 'work'], ['read', 'work'], ['work', 'cook'], ['cook', 'tv'], ['tv', 'work'], ['work', 'read'], ['cook', 'tv'], ['tv', 'read'], ['read', 'sleep'], ['sleep', 'cook']];
const ZONE_OF = { cook: 'kitchen', read: 'read', work: 'desk', tv: 'living', sleep: 'bed' };
function rate(plan) {
  const f = plan.levels.map(field), s = plan.deck && plan.deck.stairs, reach = {};
  const from = (key, lv, p) => { reach[key] = { lv, c: spread(f[lv], f[lv].cell(p)) }; };
  const zone = {};
  plan.levels.forEach((lv, k) => lv.items.forEach((i) => { if (i.entry) zone[i.name] = { lv: k, p: i.entry }; }));
  for (const [n, z] of Object.entries(zone)) from(n, z.lv, z.p);
  let sum = 0;
  for (const [a, b] of DAY) {
    const p = zone[ZONE_OF[a]], q = zone[ZONE_OF[b]], ra = reach[ZONE_OF[a]].c;
    if (p.lv === q.lv) sum += ra[f[q.lv].cell(q.p)];
    else sum += ra[f[p.lv].cell(p.lv ? s.b : s.a)] + reach[ZONE_OF[b]].c[f[q.lv].cell(q.lv ? s.b : s.a)] + 3;
  }
  // the best open spot is where she stands when she does nothing
  const near = reach[Object.keys(zone).find((n) => zone[n].lv === 0)].c;
  let best = -Infinity;
  for (let i = 0; i < near.length; i++) if (near[i] < Infinity) {
    const [x, z] = f[0].at(i), v = Math.min(f[0].d[i], 1.3) * 2 - Math.hypot(x, z) * 0.16;
    if (v > best) { best = v; plan.home = [x, z]; plan.openness = f[0].d[i]; }
  }
  plan.walk = sum / DAY.length;
  return -sum / DAY.length * 1.6 + Math.min(plan.openness, 1.2) * 4;
}

// ---- small things on the floor and on the walls ----
function finish(plan, style, sizes, rnd) {
  const pick = (list) => list[Math.floor(rnd() * list.length)], between = (a, b) => a + rnd() * (b - a);
  const { levels, deck } = plan, room = levels[0].rect;
  plan.bits = [];
  const kinds = ['plant', 'plant', 'plant', 'basket', 'cushion', 'books', 'stool', 'pouf', 'vase', 'crate', 'lantern', 'bench'];
  const amount = Math.round(between(7, 11));
  for (let n = 0, miss = 0; n < amount && miss < 40;) {
    const kind = pick(kinds), k = deck && rnd() < 0.25 ? 1 : 0, lv = levels[k];
    const s = kind === 'plant' ? between(1.1, 2.1) : 1, [w, d] = { bench: [1.9, 0.5], crate: [0.6, 0.5] }[kind] || [0.36 * s + 0.28, 0.36 * s + 0.28];
    const [X0, Z0, X1, Z1] = lv.rect, side = Math.floor(rnd() * 5), turned = side === 0 || side === 2;
    const [bw, bd] = turned ? [d, w] : [w, d];
    let x = between(X0 + bw / 2, X1 - bw / 2), z = between(Z0 + bd / 2, Z1 - bd / 2);
    if (side === 0) x = X0 + bw / 2 + 0.05; if (side === 1) z = Z0 + bd / 2 + 0.05;
    if (side === 2) x = X1 - bw / 2 - 0.1; if (side >= 3) z = side === 3 ? Z1 - bd / 2 - 0.1 : z;
    const r = [x - bw / 2, z - bd / 2, x + bw / 2, z + bd / 2];
    if (lv.items.some((o) => o.area.some((q) => hit(r, q, 0.06)) || o.free.some((q) => hit(r, q))) || Math.hypot(x - plan.home[0], z - plan.home[1]) < 1.2 && !k) { miss++; continue; }
    lv.items.push({ name: 'bit', solid: [r], area: [r], free: [] });
    if (!connected(plan)) { lv.items.pop(); miss++; continue; }
    plan.bits.push({ kind, x, z, y: lv.y, s, turn: turned ? Math.PI / 2 : 0 }); n++;
  }
  // rugs in the open: an oval in the biggest gap, turned a little
  plan.rugs = [];
  for (let n = 0; n < 60 && plan.rugs.length < 2; n++) {
    const a = between(1.1, 1.7), b = a * between(0.5, 0.75), x = between(room[0] + a, room[2] - a), z = between(room[1] + a, room[3] - a), r = [x - a, z - a, x + a, z + a];
    if (levels[0].items.some((o) => ['stairs', 'deck', 'living', 'desk', 'kitchen', 'bed', 'dining'].includes(o.name) && o.area.some((q) => hit(r, q, -0.25))) || plan.rugs.some((q) => Math.hypot(q.x - x, q.z - z) < 3)) continue;
    plan.rugs.push({ x, z, a, b, turn: rnd() * Math.PI, kind: rnd() });
  }
  // free stretches of wall, for pictures, shelves, clocks and hanging plants
  plan.wallArt = [];
  for (const wall of ['left', 'back']) {
    const k = wall === 'left' ? 1 : 0;
    levels.forEach((lv, i) => {
      if (!(wall === 'left' ? lv.left : lv.back) || (deck && deck.kind === 'raised' && i === 1)) return;
      const taken = plan.windows.filter((w) => w.wall === wall && (w.level === i || deck && deck.kind === 'raised')).map((w) => [w.at - w.w / 2 - 0.2, w.at + w.w / 2 + 0.2]);
      levels.forEach((l2, j) => { if (j === i || (deck && deck.kind === 'raised')) l2.items.forEach((o) => { if (o.tall && o.against === wall) taken.push([o.box[k] - 0.1, o.box[k + 2] + 0.1]); }); });
      if (i === 0 && deck && deck.kind === 'loft') taken.push([deck.rect[k], deck.rect[k + 2]], [deck.stairs.rect[k], deck.stairs.rect[k + 2]]);
      for (let [a, b] of cut([room[k] + 0.3, room[k + 2] - 0.3], taken)) {
        if (i === 1) { a = Math.max(a, lv.rect[k] + 0.3); b = Math.min(b, lv.rect[k + 2] - 0.3); }
        while (b - a > 0.55) {
          const kind = pick(['frame', 'frame', 'gallery', 'shelf', 'clock', 'hanging', 'hanging', 'macrame', 'mirror', 'plates', 'pennants']);
          const w = { frame: 0.8, gallery: 1.6, shelf: 1.4, clock: 0.8, hanging: 0.5, macrame: 0.8, mirror: 0.8, plates: 1.2, pennants: 1.7 }[kind];
          if (b - a < w) { a += 0.3; continue; }
          a += rnd() * 0.5;
          if (a + w <= b && rnd() < 0.8) {
            const y = i ? lv.y + between(1.45, 1.65) : between(2.2, 2.45), one = (h, q) => plan.wallArt.push({ kind: q, wall, at: a + w / 2, y: h, n: Math.floor(rnd() * 1e6) });
            one(y, kind);
            if (!i && deck && deck.kind === 'loft' && w < 1.5 && rnd() < 0.6) one(y + 1.45, pick(['frame', 'clock', 'mirror', 'macrame', 'frame', 'plates'])); // the wall is two floors high
          }
          a += w + between(0.15, 0.9);
        }
      }
    });
  }
}
