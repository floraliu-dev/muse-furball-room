// npm run check: walks the doll along every route in plain Node.js (no
// browser needed) and reports anything that would look broken: activities
// that are only half set up, blocked ways, and walks through furniture.
import { readFile } from 'node:fs/promises';
import { buildRoom, dollPoints } from './headless-room.mjs';

const quiet = console.warn;
console.warn = () => {}; // room warnings are listed below instead
const quick = process.argv.includes('--quick'); // fewer sample points, for trying many rooms
const html = await readFile(process.argv[2] || new URL('../index.html', import.meta.url), 'utf8');
const styleText = (html.match(/<script id="room-style"[^>]*>([\s\S]*?)<\/script>/) || [])[1];
const ctx = await buildRoom(styleText);
console.warn = quiet;

const { Vector3, CatmullRomCurve3, LineCurve3 } = ctx.THREE;
const errors = [...ctx.style.warnings.map((w) => `style: ${w}`)], warnings = [...ctx.navWarnings];
const doll = (await dollPoints(ctx.MAO_S, quick ? 45 : 7)).filter((p) => p[1] > 0.07);

for (const [name, act] of Object.entries(ctx.ACT)) {
  if (!ctx.POSES[act.pose]) errors.push(`${name}: pose "${act.pose}" is not in POSES (actions.js)`);
  if (!ctx.ENTRY[name]) errors.push(`${name}: no walking spot in ENTRY (actions.js)`);
  if (name !== 'home' && !act.extra && !html.includes(`data-act="${name}"`)) errors.push(`${name}: no button in index.html`);
}
for (const [, name] of html.matchAll(/data-act="([\w-]+)"/g)) {
  if (!ctx.ACT[name]) errors.push(`button "${name}" has no activity in ACT (actions.js)`);
}
for (const [name, pose] of Object.entries(ctx.POSES)) {
  const missing = Object.keys(ctx.POSES.stand).filter((k) => typeof pose[k] !== 'number');
  if (missing.length) errors.push(`pose ${name} is missing ${missing.join(', ')}`);
}

// how much of her would be inside furniture where she stands for an extra activity
for (const name of ctx.extraActs) {
  const act = ctx.ACT[name];
  if (['sofa', 'armchair', 'desk'].includes(act.extra.at)) continue;
  const c = Math.cos(act.heading), n = Math.sin(act.heading), { collision } = ctx.floorAt(act.pos[2]);
  const lift = ctx.POSES[act.pose].rootY; // sitting on something, or on a step
  const sunk = doll.filter(([x, y, z]) => y + lift > 0.07 && collision.topAt(act.pos[0] + x * c + z * n, act.pos[1] - x * n + z * c) > y + lift).length / doll.length;
  console.log(`${act.label}: at ${act.pos.map((v) => v.toFixed(1)).join(', ')}, ${(sunk * 100).toFixed(0)}% touching furniture${act.extra.use || !ctx.propSpots[act.extra.at] ? '' : ', cannot get close'}.`);
  if (sunk > 0.26) errors.push(`${act.label}: she stands inside furniture`);
}

// every piece has to stay inside the space the floor plan gave it
if (ctx.plan) {
  const box = new ctx.THREE.Box3(), one = new ctx.THREE.Box3();
  for (const it of ctx.plan.levels.flatMap((l) => l.items)) {
    const g = it.name.startsWith('prop:') ? ctx.propSpots[it.name.slice(5)].group : ['living', 'bed', 'kitchen', 'desk', 'read', 'dining', 'shelf', 'cab', 'lamp'].includes(it.name) ? ctx.zones[it.name] : null;
    if (!g) continue;
    box.makeEmpty();
    g.traverse((o) => { if (o.isMesh && o !== ctx.kitchenWall && o.geometry.attributes.position.count) { one.setFromObject(o, true); if (one.max.y - it.y > 0.09) box.union(one); } });
    const out = Math.max(it.box[0] - box.min.x, it.box[1] - box.min.z, box.max.x - it.box[2], box.max.z - it.box[3]);
    // the drums step into the open space in front of them, see furnish.js
    if (out > (it.name === 'prop:drums' ? 0.36 : 0.12)) errors.push(`${it.name} (${(ctx.versions || {})[{ living: 'tv', read: 'armchair' }[it.name] || it.name] || ''}) sticks out ${out.toFixed(2)} of its place`);
  }
}

const deck = ctx.plan && ctx.plan.deck;
// on the stairs, including the last step at both ends, there is nothing to bump into
const climbing = (x, z) => {
  if (!deck) return false;
  const { a, b, dir } = deck.stairs, dx = x - a[0], dz = z - a[1], along = dx * dir[0] + dz * dir[1], off = Math.abs(dx * dir[1] - dz * dir[0]);
  return off < 0.3 && along > -0.05 && along < Math.abs((b[0] - a[0]) * dir[0] + (b[1] - a[1]) * dir[1]) + 0.05;
};
const spots = { ...ctx.ENTRY };
ctx.WANDER.forEach((p, i) => { spots[`stroll ${i + 1}`] = p; });
let routes = 0, closest = Infinity, sunkMost = 0, sunkRoute = '';
for (const [a, from] of Object.entries(spots)) for (const [b, to] of Object.entries(spots)) {
  if (!from || !to || (Math.hypot(from[0] - to[0], from[1] - to[1]) < 0.05 && (from[2] || 0) === (to[2] || 0))) continue;
  const pts = ctx.findPath(from, to);
  if (ctx.routeBlocked) { errors.push(`${a} to ${b}: no way through`); continue; }
  // the same curve the walk uses
  const v = pts.map((p) => new Vector3(p[0], p[2] || 0, p[1]));
  const curve = v.length > 2 ? new CatmullRomCurve3(v, false, 'centripetal') : new LineCurve3(v[0], v[v.length - 1]);
  const n = Math.ceil(curve.getLength() / (quick ? 0.2 : 0.1));
  let near = Infinity;
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), l = Math.hypot(t.x, t.z) || 1;
    if (climbing(p.x, p.z)) continue;
    const { collision } = ctx.floorAt(p.y);
    near = Math.min(near, collision.distanceAt(p.x, p.z));
    let sunk = 0;
    for (const [x, y, z] of doll) {
      if (collision.topAt(p.x + (x * t.z + z * t.x) / l, p.z + (z * t.z - x * t.x) / l) > y) sunk++;
    }
    if (sunk / doll.length > sunkMost) { sunkMost = sunk / doll.length; sunkRoute = `${a} to ${b}`; }
  }
  routes++;
  closest = Math.min(closest, near);
  if (near < 0.2) errors.push(`${a} to ${b}: walks through furniture`);
}

if (ctx.plan) {
  const p = ctx.plan, s = ctx.style;
  console.log(`Home: ${p.RW.toFixed(1)} x ${p.RD.toFixed(1)} (${p.shape}), ${p.floors}${p.deck ? ` with ${p.deck.upstairs.join(' and ')} upstairs` : ''}, ${s.furniture} furniture, ${s.wallpaper} walls, ${s.flooring} floor, ${s.ground} outside.`);
  if (p.wishesMissed) console.log(`${p.wishesMissed} of ${p.asked} wishes in "arrange" did not work out in this floor plan. Try another seed.`);
}
console.log(`Room: ${ctx.style.place}, ${ctx.style.window}, layout ${ctx.style.layout || 'own floor plan'}, props ${ctx.style.props.join(' ') || 'none'}, seed ${ctx.style.seed}.`);
console.log(`${routes} routes checked. Closest to furniture: ${closest.toFixed(2)} (her body needs ${ctx.BODY_R}).`);
console.log(`Arms and fur touching furniture: at most ${(sunkMost * 100).toFixed(0)}% of her, ${sunkRoute}.`);
warnings.forEach((w) => console.log(`WARNING ${w}`));
errors.forEach((e) => console.log(`ERROR ${e}`));
console.log(errors.length ? `${errors.length} problem(s) to fix.` : 'All good.');
process.exitCode = errors.length ? 1 : 0;
