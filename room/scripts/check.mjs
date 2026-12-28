// npm run check: walks the doll along every route in plain Node.js (no
// browser needed) and reports anything that would look broken: activities
// that are only half set up, blocked ways, and walks through furniture.
import { readFile } from 'node:fs/promises';
import { buildRoom, dollPoints } from './headless-room.mjs';

const quiet = console.warn;
console.warn = () => {}; // room warnings are listed below instead
const html = await readFile(process.argv[2] || new URL('../index.html', import.meta.url), 'utf8');
const styleText = (html.match(/<script id="room-style"[^>]*>([\s\S]*?)<\/script>/) || [])[1];
const ctx = await buildRoom(styleText);
console.warn = quiet;

const { Vector3, CatmullRomCurve3, LineCurve3 } = ctx.THREE;
const errors = [...ctx.style.warnings.map((w) => `style: ${w}`)], warnings = [...ctx.navWarnings];
const doll = (await dollPoints(ctx.MAO_S)).filter((p) => p[1] > 0.07);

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
  const c = Math.cos(act.heading), n = Math.sin(act.heading);
  const sunk = doll.filter(([x, y, z]) => ctx.collision.topAt(act.pos[0] + x * c + z * n, act.pos[1] - x * n + z * c) > y).length / doll.length;
  console.log(`${act.label}: at ${act.pos.map((v) => v.toFixed(1)).join(', ')}, ${(sunk * 100).toFixed(0)}% touching furniture.`);
  if (sunk > 0.2) errors.push(`${act.label}: she stands inside furniture`);
}

const spots = { ...ctx.ENTRY };
ctx.WANDER.forEach((p, i) => { spots[`stroll ${i + 1}`] = p; });
let routes = 0, closest = Infinity, sunkMost = 0, sunkRoute = '';
for (const [a, from] of Object.entries(spots)) for (const [b, to] of Object.entries(spots)) {
  if (!from || !to || Math.hypot(from[0] - to[0], from[1] - to[1]) < 0.05) continue;
  const pts = ctx.findPath(from, to);
  if (ctx.routeBlocked) { errors.push(`${a} to ${b}: no way through`); continue; }
  // the same curve the walk uses
  const v = pts.map((p) => new Vector3(p[0], 0, p[1]));
  const curve = v.length > 2 ? new CatmullRomCurve3(v, false, 'centripetal') : new LineCurve3(v[0], v[v.length - 1]);
  const n = Math.ceil(curve.getLength() / 0.1);
  let near = Infinity;
  for (let i = 0; i <= n; i++) {
    const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), l = Math.hypot(t.x, t.z) || 1;
    near = Math.min(near, ctx.collision.distanceAt(p.x, p.z));
    let sunk = 0;
    for (const [x, y, z] of doll) {
      if (ctx.collision.topAt(p.x + (x * t.z + z * t.x) / l, p.z + (z * t.z - x * t.x) / l) > y) sunk++;
    }
    if (sunk / doll.length > sunkMost) { sunkMost = sunk / doll.length; sunkRoute = `${a} to ${b}`; }
  }
  routes++;
  closest = Math.min(closest, near);
  if (near < 0.2) errors.push(`${a} to ${b}: walks through furniture`);
}

console.log(`Room: ${ctx.style.place}, ${ctx.style.window}, layout ${ctx.style.layout}, props ${ctx.style.props.join(' ') || 'none'}, seed ${ctx.style.seed}.`);
console.log(`${routes} routes checked. Closest to furniture: ${closest.toFixed(2)} (her body needs ${ctx.BODY_R}).`);
console.log(`Arms and fur touching furniture: at most ${(sunkMost * 100).toFixed(0)}% of her, ${sunkRoute}.`);
warnings.forEach((w) => console.log(`WARNING ${w}`));
errors.forEach((e) => console.log(`ERROR ${e}`));
console.log(errors.length ? `${errors.length} problem(s) to fix.` : 'All good.');
process.exitCode = errors.length ? 1 : 0;
