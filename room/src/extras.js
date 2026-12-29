// extras.js -- part of Muse Furball Room.
// Activities beyond the five basic ones. They are described by a few words in
// the style settings, never by coordinates: the room works out where she can
// stand, which way she faces and how she walks there, so an extra activity
// fits every layout.
//
//   "guitar"                          one from the catalogue below
//   {"label": "Knitting", "at": "sofa", "arms": "together",
//    "move": "knit", "hold": "yarn"}  one of your own

import { moment } from './lively.js';
import { USES, installUses } from './use.js';

const FACE_CAMERA = Math.PI / 4;

// arms: [left x, left z, right x, right z] in radians
export const ARMS = {
  rest: [0, 0.06, 0, -0.06], together: [-1.25, -0.8, -1.25, 0.8], forward: [-1.35, -0.12, -1.35, 0.12],
  up: [-2.55, 0.12, -2.55, -0.12], out: [-0.1, 1.15, -0.1, -1.15], onehand: [0, 0.1, -1.4, 0.1], sing: [0, 0.35, -1.95, 0.62],
};
// moves: small rhythmic changes added while she is there. o collects them.
const s = Math.sin;
export const MOVES = {
  still() {},
  sway(o, t) { o.bz += 0.09 * s(t * 1.6); o.hz += 0.08 * s(t * 1.6 + 0.6); o.lz += 0.08 * s(t * 1.6); o.rz += 0.08 * s(t * 1.6); },
  dance(o, t) {
    o.y += 0.032 * Math.abs(s(t * 4)); o.bz += 0.12 * s(t * 4); o.turn += 0.34 * s(t * 2);
    o.lx += 0.5 * s(t * 4); o.rx -= 0.5 * s(t * 4); o.hz -= 0.1 * s(t * 4);
  },
  spin(o, t) { const u = (t % 5) / 1.8; if (u < 1) o.turn += Math.PI * 2 * u * u * (3 - 2 * u); o.y += u < 1 ? 0.03 * s(u * Math.PI) : 0; o.bz += 0.06 * s(t * 2); },
  strum(o, t) { o.rx += 0.2 * s(t * 7); o.rz += 0.1 * s(t * 7); o.lz += 0.1 * s(t * 1.2); o.bz += 0.06 * s(t * 1.75); o.hz += 0.1 * s(t * 1.75); o.hx += 0.06 * s(t * 3.5); },
  paint(o, t) { const dip = moment(t, 9, 1.8, 41); o.rx += 0.26 * s(t * 1.9) + 0.6 * dip; o.rz += 0.3 * s(t * 1.3); o.hz += 0.1 * s(t * 0.7); o.bz += 0.03 * s(t * 1.3); },
  pour(o, t) { o.rx += 0.16 * s(t * 1.4); o.rz += 0.16 * s(t * 0.9); o.bx += 0.06 + 0.04 * s(t * 1.4); o.bz += 0.05 * s(t * 0.9); o.hx += 0.05; },
  pet(o, t) { o.rx += 0.18 * s(t * 3); o.rz += 0.2 * s(t * 1.5); o.bx += 0.04; o.hz += 0.1 * s(t * 1.5); o.bz += 0.03 * s(t * 1.5); },
  peer(o, t) { const away = moment(t, 11, 2.2, 42); o.bx += 0.09 * (1 - away); o.hx += 0.06 * s(t * 0.8) - 0.2 * away; o.hy += 0.2 * s(t * 0.6); o.bz += 0.04 * s(t * 0.6); o.rx += 0.1 * s(t * 1.6); },
  stretch(o, t) { const k = 0.5 - 0.5 * Math.cos(t * 0.9); o.lz += 0.55 * k; o.rz -= 0.55 * k; o.bz += 0.16 * s(t * 0.45); o.y += 0.018 * k; },
  nod(o, t) { const sip = moment(t, 6, 2.2, 43); o.hx += 0.08 * s(t * 1.8) - 0.12 * sip; o.lx -= 0.3 * sip; o.rx -= 0.3 * sip; o.bz += 0.04 * s(t * 0.9); },
  knit(o, t) { o.lx += 0.13 * s(t * 5); o.rx += 0.13 * s(t * 5 + 2); o.rz += 0.09 * s(t * 5); o.hz += 0.05 * s(t * 1.2); o.bz += 0.03 * s(t * 1.2); },
  wave(o, t) { o.rz += 0.45 * s(t * 5); o.bz += 0.06 * s(t * 2.5); o.hz += 0.06 * s(t * 2.5); },
  lift(o, t) { const k = 0.5 - 0.5 * Math.cos(t * 1.7); o.lx -= 0.95 * k; o.rx -= 0.95 * k; o.y -= 0.014 * k; o.hx -= 0.06 * k; },
  // hands that alternate: keys, buttons, drumsticks
  tap(o, t) { o.lx -= 0.24 * Math.max(0, s(t * 6)); o.rx -= 0.24 * Math.max(0, s(t * 6 + 2.2)); o.lz += 0.16 * s(t * 1.1); o.rz += 0.16 * s(t * 0.8 + 1); o.bz += 0.06 * s(t * 1.5); o.hz += 0.09 * s(t * 1.5); o.hx += 0.05 * s(t * 3); },
  drum(o, t) { o.lx -= 0.75 * Math.max(0, s(t * 7)) ** 2; o.rx -= 0.75 * Math.max(0, s(t * 7 + Math.PI)) ** 2; o.rz += 0.25 * s(t * 1.75); o.hx += 0.12 * s(t * 7); o.bz += 0.07 * s(t * 3.5); o.y += 0.01 * Math.abs(s(t * 7)); },
  hammer(o, t) { const u = (t * 1.5) % 1, look = moment(t, 8, 2, 44), up = u < 0.65 ? s(u / 0.65 * Math.PI / 2) : Math.cos((u - 0.65) / 0.35 * Math.PI / 2); o.rx -= 1.0 * up * (1 - look); o.bx += 0.05 - 0.05 * up + 0.1 * look; o.hz += 0.16 * look; },
  think(o, t) { const go = moment(t, 6, 1.8, 45, 1); o.rx += 0.4 * (1 - go) - 0.12 * go; o.rz += 0.25 * go * s(t * 3); o.hz += 0.16 * s(t * 0.7) * (1 - go); o.hx += 0.1 * go; o.bx += 0.06 * go; o.bz += 0.04 * s(t * 0.7); },
};
export const PLACES = ['center', 'window', 'plants', 'sofa', 'armchair', 'desk'];

// name: [label, settings, icon]. The first eight come with the prop of the same name.
export const ACTIONS = {
  guitar: ['Play guitar', { at: 'guitar', face: 'room', arms: 'together', move: 'strum', hold: 'guitar' }, 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  easel: ['Paint', { at: 'easel', arms: 'onehand', move: 'paint', hold: 'brush' }, 'M4 20c3 0 4-1 4-3a2 2 0 0 0-4 0c0 1-1 2-1 3zM8 15L19 4a1.8 1.8 0 0 1 2 2L10 17'],
  telescope: ['Stargaze', { at: 'telescope', arms: 'forward', move: 'peer' }, 'M3 14l13-7 2 4-13 7zM10 15l-3 6M12 14l4 7M18 6l2-1 2 4-2 1'],
  globe: ['Explore the globe', { at: 'globe', arms: 'onehand', move: 'pet' }, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],
  aquarium: ['Feed the fish', { at: 'aquarium', arms: 'onehand', move: 'pour' }, 'M3 12c3-5 9-5 13 0-4 5-10 5-13 0zM16 12l5-4v8zM7.5 11.2v.1'],
  cattree: ['Pet the cat', { at: 'cattree', arms: 'onehand', move: 'pet' }, 'M5 10V4l4 3h6l4-3v6a7 7 0 0 1-14 0zM9.500 11v.1M14.500 11v.1M10.500 14.500h3'],
  camera: ['Take photos', { at: 'camera', arms: 'forward', move: 'peer' }, 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z'],
  records: ['Play records', { at: 'records', face: 'room', arms: 'rest', move: 'dance' }, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 6a6 6 0 0 1 6 6'],
  piano: ['Play the piano', { at: 'piano', arms: 'forward', move: 'tap' }, 'M4 5h16v14H4zM9 5v9M15 5v9M9 14v5M15 14v5'],
  arcade: ['Play arcade games', { at: 'arcade', arms: 'forward', move: 'tap' }, 'M7 3h10v18H7zM9 6h6v5H9zM10 15v.1M14 15h1'],
  fireplace: ['Warm up by the fire', { at: 'fireplace', arms: 'forward', move: 'sway' }, 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z'],
  drums: ['Play the drums', { at: 'drums', arms: 'forward', move: 'drum' }, 'M4 10c0-2 16-2 16 0v7c0 2-16 2-16 0zM4 10c0 2 16 2 16 0M8 8L4 3M16 8l4-5'],
  bicycle: ['Fix the bike', { at: 'bicycle', arms: 'forward', move: 'hammer' }, 'M6 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM18 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM6 17l4-8h6l2 8M10 9l3 8M14 6h3'],
  workbench: ['Build something', { at: 'workbench', arms: 'onehand', move: 'hammer' }, 'M4 20L14 10M12 6l3-3 6 6-3 3zM4 20l-1-1 10-10'],
  sewing: ['Sew', { at: 'sewing', arms: 'forward', move: 'knit' }, 'M4 19h16M6 19v-9h12v5M6 10V6h12v4M9 15v4'],
  petbed: ['Pet the dog', { at: 'petbed', arms: 'onehand', move: 'pet' }, 'M5 9c-2 0-2 6 0 6M19 9c2 0 2 6 0 6M6 8c2-3 10-3 12 0v6c0 4-3 6-6 6s-6-2-6-6zM10 12v.1M14 12v.1M11 15h2'],
  coffeebar: ['Make coffee', { at: 'coffeebar', arms: 'onehand', move: 'pour', hold: 'cup' }, 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 5h-2M9 3v3M12 3v3'],
  trainset: ['Play with trains', { at: 'trainset', arms: 'onehand', move: 'pet' }, 'M6 4h12v12H6zM6 10h12M9 13v.1M15 13v.1M8 20l2-4M16 20l-2-4'],
  chess: ['Play chess', { at: 'chess', arms: 'onehand', move: 'think' }, 'M9 20h6M10 17h4l-1-6h-2zM12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  terrarium: ['Tend the terrarium', { at: 'terrarium', arms: 'onehand', move: 'pour', hold: 'wateringcan' }, 'M5 20V9l7-5 7 5v11zM12 20v-7M12 14c0-2-1-3-3-3M12 13c0-2 1-3 3-3'],
  yogamat: ['Do yoga', { at: 'yogamat', face: 'room', arms: 'up', move: 'stretch' }, 'M12 5v.1M5 4l7 6 7-6M12 10v6l-3 5M12 16l3 5'],
  dance: ['Dance', { at: 'center', arms: 'out', move: 'dance' }, 'M12 3v.1M12 7l-5 3M12 7l5-3M12 7v6l-4 8M12 13l5 7'],
  stretch: ['Stretch', { at: 'center', arms: 'up', move: 'stretch' }, 'M12 5v.1M5 4l7 6 7-6M12 10v6l-3 5M12 16l3 5'],
  meditate: ['Meditate', { at: 'center', arms: 'together', move: 'sway', sit: true }, 'M12 5v.1M12 9v5M12 10l-6 6M12 10l6 6M4 20c4-4 12-4 16 0'],
  sing: ['Sing', { at: 'center', arms: 'sing', move: 'sway', hold: 'microphone' }, 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3'],
  exercise: ['Exercise', { at: 'center', arms: 'forward', move: 'lift', hold: 'dumbbells' }, 'M3 9v6M6 7v10M6 12h12M18 7v10M21 9v6'],
  plants: ['Water the plants', { at: 'plants', arms: 'onehand', move: 'pour', hold: 'wateringcan' }, 'M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2-5 6-5 0 3-2 5-6 5z'],
  window: ['Look outside', { at: 'window', arms: 'rest', move: 'sway' }, 'M4 4h16v16H4zM12 4v16M4 12h16'],
  knit: ['Knit', { at: 'sofa', arms: 'together', move: 'knit', hold: 'yarn' }, 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM7 8c4 1 8 5 9 9M6 12c3 1 5 3 6 6M11 5c3 1 6 4 7 7'],
  games: ['Play games', { at: 'sofa', arms: 'together', move: 'tap', hold: 'gamepad' }, 'M7 8h10a4 4 0 0 1 4 5l-1 4-4-3H8l-4 3-1-4a4 4 0 0 1 4-5zM8 10v3M6.500 11.500h3M16 11v.1'],
  tea: ['Drink tea', { at: 'armchair', arms: 'together', move: 'nod', hold: 'cup' }, 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 5h-2M9 3v3M12 3v3'],
  draw: ['Draw', { at: 'desk', arms: 'onehand', move: 'paint', hold: 'brush' }, 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'],
};
const PLAIN_ICON = 'M12 3l2.500 6 6.500.5-5 4.200 1.600 6.300L12 16.500 6.400 20 8 13.700 3 9.500 9.500 9z';
export const FREE_ACTIONS = ['dance', 'stretch', 'meditate', 'sing', 'exercise', 'plants', 'window', 'knit', 'games', 'tea'];
export const MAX_ACTIONS = 4;

// Things she holds, in doll units (she is about 1 tall). "hand" items sit in
// her right hand, the others are held in front of her with both.
export const ITEMS = {
  guitar(ctx, g) { ctx.propMaker('guitar', g); g.children.slice(1).forEach((o) => g.remove(o)); /* leave the stand */ g.scale.setScalar(0.42); g.rotation.set(0, 0, 1.15); g.position.set(0.24, -0.03, 0.36); },
  yarn(ctx, g) { ctx.sph(g, 0.07, ctx.M.sage, 0, 0.06, 0.35); [-0.5, 0.5].forEach((r) => { ctx.cyl(g, 0.006, 0.006, 0.3, ctx.M.woodDark, 0, 0.1, 0.36).rotation.z = r; }); },
  gamepad(ctx, g) { ctx.box(g, 0.2, 0.09, 0.05, ctx.M.white, 0, 0.09, 0.33, 0, 0.02); [-0.05, 0.05].forEach((x) => ctx.sph(g, 0.016, ctx.M.black, x, 0.1, 0.362)); },
  cup(ctx, g) { ctx.cyl(g, 0.055, 0.045, 0.1, ctx.M.ceramic, 0, 0.12, 0.33); ctx.cyl(g, 0.048, 0.048, 0.01, ctx.M.woodDark, 0, 0.168, 0.33); },
  flower(ctx, g) { ctx.cyl(g, 0.008, 0.008, 0.22, ctx.M.greenDark, 0, 0.1, 0.34); for (let i = 0; i < 5; i++) ctx.sph(g, 0.03, ctx.M.sage, Math.cos(i * 1.257) * 0.035, 0.23 + Math.sin(i * 1.257) * 0.035, 0.345); ctx.sph(g, 0.022, ctx.std(0xf2c14e, 0.8), 0, 0.23, 0.36); },
  ball(ctx, g) { ctx.sph(g, 0.1, ctx.M.sage, 0, 0.08, 0.36); },
  brush(ctx, g) { g.userData.hand = true; ctx.cyl(g, 0.012, 0.009, 0.24, ctx.M.woodDark, 0, -0.1, 0); ctx.sph(g, 0.02, ctx.M.sage, 0, -0.23, 0, 0.8, 1.6, 0.8); },
  microphone(ctx, g) { g.userData.hand = true; g.rotation.x = 2.3; ctx.cyl(g, 0.018, 0.022, 0.15, ctx.M.black, 0, 0.03, 0.02); ctx.sph(g, 0.038, ctx.M.metal, 0, 0.12, 0.02); },
  dumbbells(ctx, g) { g.userData.hand = 'both'; ctx.cyl(g, 0.014, 0.014, 0.16, ctx.M.metal, 0, 0, 0).rotation.z = Math.PI / 2; [-0.08, 0.08].forEach((x) => { ctx.cyl(g, 0.045, 0.045, 0.05, ctx.M.darkMetal, x, 0, 0).rotation.z = Math.PI / 2; }); },
  wateringcan(ctx, g) {
    g.userData.hand = true; g.rotation.x = 1.4;
    ctx.cyl(g, 0.065, 0.075, 0.12, ctx.M.sage, 0, -0.09, 0.02);
    ctx.cyl(g, 0.012, 0.018, 0.17, ctx.M.sage, 0, -0.06, 0.13).rotation.x = 0.95;
    const h = new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.045, 0.01, 8, 20, Math.PI), ctx.M.sage); h.position.set(0, -0.03, 0.02); h.rotation.y = Math.PI / 2; g.add(h);
  },
  book() {}, // the book she already has
};

// Turns the "actions" setting into full descriptions; used by style.js.
export function readActions(list, props, warnings) {
  const out = [];
  for (const a of list) {
    const own = a && typeof a === 'object';
    const base = ACTIONS[own ? a.use : a];
    if (!own && !Object.hasOwn(ACTIONS, a)) { warnings.push(`Unknown action "${a}". Use: ${Object.keys(ACTIONS).join(', ')}, or describe your own.`); continue; }
    const d = { label: base ? base[0] : 'Something new', icon: base ? base[2] : PLAIN_ICON, at: 'center', arms: 'rest', move: 'sway', hold: '', sit: false, face: '', use: base ? (own ? a.use : a) : '', ...(base ? base[1] : {}) };
    if (own) {
      if (['at', 'arms', 'move', 'hold', 'sit', 'face'].some((x) => a[x] !== undefined)) d.use = ''; // her own way of doing it
      if (typeof a.label === 'string' && a.label.trim()) d.label = a.label.trim().slice(0, 24);
      const choose = (key, options) => {
        if (a[key] === undefined || a[key] === '') return;
        if (options.includes(a[key])) d[key] = a[key];
        else warnings.push(`Action "${d.label}": unknown ${key} "${a[key]}". Use: ${options.join(', ')}.`);
      };
      choose('at', [...PLACES, ...props]); choose('arms', Object.keys(ARMS)); choose('move', Object.keys(MOVES)); choose('hold', Object.keys(ITEMS));
      choose('face', ['room', 'thing']);
      if (typeof a.sit === 'boolean') d.sit = a.sit;
    }
    if (!PLACES.includes(d.at) && !props.includes(d.at)) { warnings.push(`Action "${d.label}" needs the prop "${d.at}".`); continue; }
    if (out.length >= MAX_ACTIONS) { warnings.push(`Only ${MAX_ACTIONS} extra actions fit; "${d.label}" was left out.`); continue; }
    out.push(d);
  }
  return out;
}

// Runs after the walking map and the seats are settled.
export function installExtras(ctx) {
  ctx.extraActs = [];
  const things = {
    center: { x: -2.5, z: 0.6, from: 0, to: 1.1 }, window: { x: -5.8, z: -0.1, turn: Math.PI / 2, from: 1.1, to: 2.2, look: [-5.8, -1.2] },
    plants: { x: 5.32, z: -2.62, turn: -Math.PI / 2, from: 0.8, to: 1.9 }, corner: { x: 5.4, z: 1.5, turn: -Math.PI / 2, from: 0.7, to: 1.8 },
    kitchen: { x: -5.45, z: 0.92, turn: Math.PI / 2, from: 1.1, to: 2.4 },
  };
  if (ctx.plan) Object.assign(things, ctx.plan.places(ctx));
  for (const [n, p] of Object.entries(ctx.propSpots)) things[n] = p.deep ? { ...p, from: p.deep + 0.42, to: p.deep + 1.2 } : { ...p, from: 0.8, to: 1.7 };
  const seats = { sofa: 'tv', armchair: 'read', desk: 'work' };

  // the roomiest reachable spot in front of a thing, close to it
  function standBy(g) {
    let best = null, score = -Infinity;
    for (let r = g.from; r <= g.to + 1e-6; r += 0.1) for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, x = g.x + Math.sin(a) * r, z = g.z + Math.cos(a) * r;
      const off = g.turn === undefined ? 0 : Math.abs(ctx.normAng(a - g.turn));
      if (off > 1.35) continue;
      const d = ctx.floorAt(g.y).collision.distanceAt(x, z);
      if (d < 0.5) continue;
      const v = Math.min(d, 0.85) * 3 - off * 0.45 - (r - g.from) * 0.9;
      if (v <= score) continue;
      ctx.findPath(ctx.ENTRY.home, [x, z, g.y || 0]);
      if (ctx.routeBlocked || ctx.routeTight) continue;
      score = v; best = [x, z, g.y || 0];
    }
    return best;
  }

  // Right up to the thing (or onto its seat), by way of the nearest open spot.
  // The last step is a short one, over nothing but the thing itself.
  function comeTo(g, u) {
    const c = Math.cos(g.turn || 0), n = Math.sin(g.turn || 0), y = g.y || 0, map = ctx.floorAt(y).collision;
    const X = g.x + u.pos[0] * c + u.pos[1] * n, Z = g.z - u.pos[0] * n + u.pos[1] * c;
    let best = null, score = Infinity;
    for (let r = 0; r <= 1.5; r += 0.1) for (let i = 0; i < (r ? 24 : 1); i++) {
      const a = i / 24 * Math.PI * 2, x = X + Math.sin(a) * r, z = Z + Math.cos(a) * r, d = map.distanceAt(x, z);
      if (d < 0.44) continue;
      let over = 0; for (let k = 1; k < 10; k++) over += map.topAt(X + (x - X) * k / 10, Z + (z - Z) * k / 10) > 0.12 ? r / 10 : 0;
      const v = r + over * 2.5 - Math.min(d, 0.7) * 0.4;
      if (v >= score) continue;
      ctx.findPath(ctx.ENTRY.home, [x, z, y]);
      if (ctx.routeBlocked || ctx.routeTight) continue;
      score = v; best = [x, z, y];
    }
    return best && { pos: [X, Z, y], entry: best, heading: ctx.normAng((g.turn || 0) + (u.turn === undefined ? Math.PI : u.turn)) };
  }

  const bar = document.getElementById('activityBar');
  ctx.style.actions.forEach((d, i) => {
    const name = 'extra' + (i + 1), seat = seats[d.at];
    let pos, entry, heading, base;
    if (seat) {
      ({ pos, heading } = ctx.ACT[seat]); entry = ctx.ENTRY[seat]; base = ctx.POSES[ctx.ACT[seat].pose];
      ctx.SETTLE_LIFT[name] = ctx.SETTLE_LIFT[seat];
    } else {
      let g = things[d.at];
      const u = d.use && USES[d.use], close = u && u.pos && comeTo(g, u);
      if (close) ({ pos, entry, heading } = close);
      else {
        pos = standBy(g);
        if (!pos && d.at === 'plants') { g = things.corner; pos = standBy(g); } // the other plants
        if (!pos && d.at === 'plants') { g = things.kitchen; pos = standBy(g); }
        entry = pos;
        if (!pos) { ctx.navWarnings.push(`No room to stand for "${d.label}", so it was left out.`); return; }
        const roomward = d.face ? d.face === 'room' : d.at === 'center' || d.at === 'camera';
        heading = roomward ? FACE_CAMERA : Math.atan2(g.x - pos[0], g.z - pos[1]);
        if (d.at === 'window') heading = Math.atan2(g.look[0] - pos[0], g.look[1] - pos[1]);
        if (u && u.pos) d.use = ''; // cannot get close: does it from where she stands
      }
      base = ctx.POSES.stand;
      const root = u && d.use ? u.root || 0 : 0;
      if (u && d.use ? u.sit : d.sit) base = { ...ctx.POSES.tv, rootY: root || -0.1, bodyPY: 0 }; else if (root) base = { ...base, rootY: root };
      if (root) ctx.SETTLE_LIFT[name] = 0.2;
    }
    const [lx, lz, rx, rz] = ARMS[d.arms];
    ctx.POSES[name] = d.use && USES[d.use] ? { ...base } : { ...base, armLRX: lx, armLRZ: lz, armRRX: rx, armRRZ: rz };
    const label = ctx.t(d.label);
    ctx.ACT[name] = { node: name, pos, heading, pose: name, label, bubble: '', extra: d };
    ctx.ENTRY[name] = entry;
    ctx.extraActs.push(name);
    if (ctx.propSpots[d.at]) ctx.propSpots[d.at].group.userData.act = name;

    const b = document.createElement('button');
    b.className = 'ctl'; b.type = 'button';
    b.setAttribute('data-act', name); b.setAttribute('aria-label', label);
    b.innerHTML = `<span class="disc"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#b5764a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d.icon}"/></svg></span><span></span>`;
    if (b.lastElementChild) b.lastElementChild.textContent = label;
    b.addEventListener('click', () => { ctx.AudioEngine.unlock(); ctx.manualGo(name); });
    if (bar && bar.append) bar.append(b);
  });

  // names in the person's own language
  for (const [k, v] of Object.entries(ctx.style.labels)) {
    const b = document.querySelector ? document.querySelector(`[data-act="${k}"]`) || document.getElementById({ hello: 'btnGreet', view: 'btnView' }[k] || '') : null;
    if (!b || !b.setAttribute) continue;
    b.setAttribute('aria-label', v);
    const text = b.classList.contains('ctl') ? b.lastElementChild : b;
    text.textContent = v;
  }

  installUses(ctx);
  const held = {}, k = { move: 0 };
  let lastMove = null;
  function item(name) {
    if (!held[name]) {
      const g = new ctx.THREE.Group(); ITEMS[name](ctx, g);
      const wrap = (inner, bone, x) => { const w = new ctx.THREE.Group(); w.add(inner); if (x !== undefined) w.position.set(x, -0.27, 0.02); w.visible = false; ctx.bones[bone].add(w); return w; };
      const parts = !g.userData.hand ? [wrap(g, 'body')] : [wrap(g, 'armR', -0.08)];
      if (g.userData.hand === 'both') parts.push(wrap(g.clone(), 'armL', 0.08));
      held[name] = { parts, k: 0 };
    }
    return held[name];
  }
  // called every frame after the basic pose is set
  ctx.animateExtra = (dt, t) => {
    const plain = (x) => (x && !(x.use && USES[x.use]) ? x : null);
    const d = plain(ctx.ACT[ctx.activity].extra), here = d && ctx.mode === 'idle';
    const next = ctx.targetAct && plain(ctx.ACT[ctx.targetAct].extra), arriving = ctx.mode === 'settleIn' && next;
    const want = (here && d.hold) || (arriving && next.hold) || '';
    ctx.holdingBook = want === 'book';
    if (want && want !== 'book') item(want);
    for (const [n, h] of Object.entries(held)) {
      h.k += ((n === want ? 1 : 0) - h.k) * Math.min(1, dt * 6);
      h.parts.forEach((w) => { w.visible = h.k > 0.03; w.scale.setScalar(Math.max(0.001, h.k)); });
    }
    if (here) lastMove = d.move;
    k.move += ((here ? (ctx.reduced ? 0.45 : 1) : 0) - k.move) * Math.min(1, dt * 4);
    if (k.move < 0.01 || !lastMove) { ctx.animateUse(dt, t); return; }
    const o = { lx: 0, lz: 0, rx: 0, rz: 0, bx: 0, bz: 0, hx: 0, hy: 0, hz: 0, y: 0, turn: 0 }, b = ctx.bones;
    MOVES[lastMove](o, t);
    // small moments of her own, whatever she is doing: a look around, a sway, a happy bounce
    const look = moment(t, 9, 2.4, 51), joy = moment(t, 16, 1.4, 52, 0.7);
    o.hy += 0.38 * look * (Math.floor(t / 9) % 2 ? 1 : -1); o.hz += 0.03 * s(t * 1.1); o.bz += 0.02 * s(t * 1.1); o.y += 0.022 * joy * Math.abs(s(t * 9));
    b.armL.rotation.x += o.lx * k.move; b.armL.rotation.z += o.lz * k.move;
    b.armR.rotation.x += o.rx * k.move; b.armR.rotation.z += o.rz * k.move;
    b.body.rotation.x += o.bx * k.move; b.body.rotation.z += o.bz * k.move; b.body.position.y += o.y * k.move;
    b.head.rotation.x += o.hx * k.move; b.head.rotation.y += o.hy * k.move; b.head.rotation.z += o.hz * k.move;
    ctx.mao.rotation.y += o.turn * k.move;
    ctx.animateUse(dt, t);
  };
}
