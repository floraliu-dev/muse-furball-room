// furnish.js -- part of Muse Furball Room.
// Puts the furniture where the floor plan wants it and adds the small things
// around it: plants, baskets, pictures, shelves.
import { restyle } from './restyle.js';
import { PROPS } from './props.js';
import { buildPiece } from './custom.js';
import { randomFrom } from './looks.js';

const PI = Math.PI;

const BITS = {
  plant(ctx, g, b) { ctx.plant(g, 0, 0, 0, b.s, [0xe8d9bd, 0xd9a08a, 0xf3e9d7, 0x9db8c4][Math.floor(b.s * 97) % 4]); },
  basket(ctx, g) { ctx.cyl(g, 0.29, 0.24, 0.4, ctx.std(0xd9b98c, 0.95), 0, 0.2, 0, 24); ctx.sph(g, 0.25, ctx.M.knit, 0, 0.43, 0, 1, 0.62, 1); ctx.sph(g, 0.1, ctx.M.sage, 0.1, 0.52, 0.06); },
  cushion(ctx, g) { ctx.cyl(g, 0.3, 0.32, 0.16, ctx.M.sage, 0, 0.09, 0, 28); ctx.cyl(g, 0.27, 0.29, 0.13, ctx.M.boucle, 0.03, 0.23, 0.01, 28); },
  books(ctx, g) { [0xa9bf9b, 0xe3cda4, 0xd9a08a, 0x9db8c4, 0xb5a6c9].forEach((c, i) => ctx.box(g, 0.44 - i * 0.03, 0.065, 0.32 - i * 0.015, ctx.std(c, 0.9), 0, 0.045 + i * 0.066, 0, [0.2, -0.1, 0.35, 0.05, -0.25][i])); ctx.cyl(g, 0.05, 0.045, 0.09, ctx.M.ceramic, 0, 0.42, 0); },
  stool(ctx, g) { ctx.cyl(g, 0.27, 0.27, 0.06, ctx.M.wood, 0, 0.47, 0, 28); [0, 1, 2].forEach((i) => { const a = i * PI * 2 / 3; ctx.cyl(g, 0.022, 0.018, 0.46, ctx.M.woodDark, Math.cos(a) * 0.18, 0.23, Math.sin(a) * 0.18); }); ctx.plant(g, 0, 0.5, 0, 0.7); },
  pouf(ctx, g) { ctx.sph(g, 0.33, ctx.M.knit, 0, 0.2, 0, 1, 0.6, 1); for (let i = 0; i < 8; i++) { const a = i * PI / 4; ctx.sph(g, 0.06, ctx.M.boucle, Math.cos(a) * 0.27, 0.27, Math.sin(a) * 0.27, 1, 1.6, 1); } },
  vase(ctx, g) { ctx.sph(g, 0.19, ctx.M.ceramic, 0, 0.2, 0, 1, 1.1, 1); ctx.cyl(g, 0.09, 0.08, 0.16, ctx.M.ceramic, 0, 0.44, 0, 24); [-0.22, -0.08, 0.08, 0.24].forEach((r, i) => { const s = ctx.cyl(g, 0.007, 0.009, 0.62, ctx.M.woodDark, r * 0.6, 0.78, (i % 2) * 0.06, 6); s.rotation.z = -r * 1.1; [0.05, 0.2, 0.32].forEach((y) => ctx.sph(g, 0.04, ctx.std([0xf6efe2, 0xe98aa0][i % 2], 1), r * 1.05 + y * r * 0.9, 0.72 + y, (i % 2) * 0.06)); }); },
  crate(ctx, g) { ctx.box(g, 0.56, 0.3, 0.42, ctx.M.wood, 0, 0.17, 0); [0.08, 0.18, 0.28].forEach((y) => ctx.box(g, 0.57, 0.02, 0.43, ctx.M.woodDark, 0, y, 0)); for (let i = 0; i < 9; i++) ctx.box(g, 0.03, 0.26, 0.28, ctx.std(ctx.bookColors[i % 8], 0.9), -0.2 + i * 0.05, 0.34, 0).rotation.z = 0.05 * (i % 3); },
  lantern(ctx, g) { [[0, 0, 0.42], [0.2, 0.12, 0.28]].forEach(([x, z, h]) => { ctx.box(g, 0.2, 0.03, 0.2, ctx.M.darkMetal, x, 0.02, z); ctx.box(g, 0.2, 0.03, 0.2, ctx.M.darkMetal, x, h, z); [-0.085, 0.085].forEach((a) => [-0.085, 0.085].forEach((b) => ctx.box(g, 0.018, h, 0.018, ctx.M.darkMetal, x + a, h / 2, z + b))); ctx.cyl(g, 0.045, 0.045, h * 0.45, ctx.std(0xfff3d6, 0.7, { emissive: 0xffc978, emissiveIntensity: 0.6 }), x, h * 0.26, z); }); },
  bench(ctx, g) { ctx.box(g, 1.8, 0.09, 0.42, ctx.M.wood, 0, 0.42, 0); [-0.75, 0.75].forEach((x) => ctx.box(g, 0.07, 0.38, 0.36, ctx.M.woodDark, x, 0.19, 0)); ctx.box(g, 1.1, 0.1, 0.38, ctx.M.boucle, -0.28, 0.51, 0, 0, 0.04); ctx.box(g, 0.38, 0.07, 0.28, ctx.std(0xd9a08a, 0.9), 0.62, 0.5, 0, 0.2); ctx.box(g, 0.34, 0.06, 0.26, ctx.std(0x9db8c4, 0.9), 0.62, 0.565, 0, -0.1); },
};

// hung on a wall: x along the wall, y up, z out into the room
const ART = {
  frame(ctx, g, a, r) { const w = 0.5 + r() * 0.22, h = 0.6 + r() * 0.26; ctx.box(g, w + 0.08, h + 0.08, 0.05, r() < 0.5 ? ctx.M.wood : ctx.M.darkMetal, 0, 0.12, 0.035); picture(ctx, g, w, h, 0, 0.12, 0.066, r); },
  gallery(ctx, g, a, r) { [[-0.5, 0.2, 0.44, 0.56], [0.02, 0.36, 0.38, 0.3], [0.02, -0.06, 0.38, 0.38], [0.5, 0.16, 0.38, 0.52]].forEach(([x, y, w, h], i) => { ctx.box(g, w + 0.06, h + 0.06, 0.04, i % 2 ? ctx.M.woodDark : ctx.M.wood, x, y, 0.03); picture(ctx, g, w, h, x, y, 0.056, r); }); },
  shelf(ctx, g, a, r) { ctx.box(g, 1.3, 0.05, 0.26, ctx.M.wood, 0, -0.1, 0.13); let x = -0.55; const n = 3 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const h = 0.2 + r() * 0.12; ctx.box(g, 0.05, h, 0.17, ctx.std(ctx.bookColors[Math.floor(r() * 8)], 0.9), x, -0.075 + h / 2, 0.13); x += 0.06; } ctx.plant(g, 0.22, -0.07, 0.13, 0.55 + r() * 0.2); ctx.cyl(g, 0.05, 0.07, 0.16, ctx.M.sage, 0.5, 0.0, 0.13); },
  clock(ctx, g, a, r) { const c = ctx.cyl(g, 0.32, 0.32, 0.05, ctx.M.white, 0, 0.2, 0.04, 40); c.rotation.x = PI / 2; const t = new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.32, 0.028, 10, 40), r() < 0.5 ? ctx.M.woodDark : ctx.M.sage); t.position.set(0, 0.2, 0.06); g.add(t); for (let i = 0; i < 12; i++) { const q = i * PI / 6; ctx.box(g, 0.014, i % 3 ? 0.03 : 0.06, 0.01, ctx.M.black, Math.sin(q) * 0.26, 0.2 + Math.cos(q) * 0.26, 0.07).rotation.z = -q; } ctx.box(g, 0.025, 0.2, 0.01, ctx.M.black, 0.05, 0.27, 0.075).rotation.z = -0.6; ctx.box(g, 0.025, 0.15, 0.01, ctx.M.black, -0.05, 0.23, 0.078).rotation.z = 1.0; },
  hanging(ctx, g) { ctx.hangingPlant(0, 0.25, 0.2, g); ctx.box(g, 0.03, 0.03, 0.22, ctx.M.woodDark, 0, 0.86, 0.11); },
  macrame(ctx, g) { const rod = ctx.cyl(g, 0.018, 0.018, 0.72, ctx.M.wood, 0, 0.5, 0.05); rod.rotation.z = PI / 2; const m = ctx.std(0xf3e6d0, 1); for (let i = 0; i < 13; i++) { const h = 0.82 - Math.abs(i - 6) * 0.075; ctx.cyl(g, 0.014, 0.02, h, m, -0.3 + i * 0.05, 0.48 - h / 2, 0.05, 8); } [0, 1, 2].forEach((k) => [-1, 0, 1].forEach((i) => ctx.sph(g, 0.03, m, i * 0.12 * (1 - k * 0.35), 0.28 - k * 0.14, 0.07))); },
  mirror(ctx, g, a, r) { const k = r() < 0.5; const m = ctx.cyl(g, 0.34, 0.34, 0.03, ctx.std(0xd7e6ec, 0.06, { metalness: 0.6 }), 0, 0.15, 0.04, 44); m.rotation.x = PI / 2; m.scale.set(k ? 0.8 : 1, 1, k ? 1.3 : 1); const t = new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.35, 0.03, 10, 48), ctx.std(0xc9a86a, 0.3, { metalness: 0.7 })); t.position.set(0, 0.15, 0.05); t.scale.set(k ? 0.8 : 1, k ? 1.3 : 1, 1); g.add(t); if (!k) for (let i = 0; i < 16; i++) { const q = i * PI / 8; ctx.box(g, 0.018, 0.12, 0.018, ctx.std(0xc9a86a, 0.4), Math.sin(q) * 0.44, 0.15 + Math.cos(q) * 0.44, 0.04).rotation.z = -q; } },
  plates(ctx, g, a, r) { [[-0.4, 0.1, 0.18], [0, 0.26, 0.22], [0.4, 0.08, 0.17], [0.02, -0.2, 0.14]].forEach(([x, y, q], i) => { const p = ctx.cyl(g, q, q * 0.8, 0.03, i % 2 ? ctx.M.sage : ctx.M.ceramic, x, y, 0.03, 34); p.rotation.x = PI / 2; const c = ctx.cyl(g, q * 0.55, q * 0.55, 0.01, i % 2 ? ctx.M.ceramic : ctx.std([0x9db8c4, 0xd9a08a, 0xe3cda4][Math.floor(r() * 3)], 0.4), x, y, 0.048, 30); c.rotation.x = PI / 2; }); },
  pennants(ctx, g, a, r) { const c = [ctx.M.sage, ctx.std(0xf2c14e), ctx.std(0xe98a7a), ctx.std(0x7fa9bd), ctx.M.white]; for (let i = 0; i < 9; i++) { const x = -0.76 + i * 0.19, y = 0.42 + 0.16 * (x / 0.76) ** 2; const t = new ctx.THREE.Mesh(new ctx.THREE.ConeGeometry(0.095, 0.2, 3), c[(i + a.n) % 5]); t.scale.z = 0.08; t.rotation.z = PI; t.position.set(x, y - 0.1, 0.03); g.add(t); ctx.box(g, 0.2, 0.012, 0.012, ctx.M.woodDark, x, y, 0.03); } },
};
function picture(ctx, g, w, h, x, y, z, r) {
  const kind = Math.floor(r() * 6), pal = ['#a9bf9b', '#e3cda4', '#e8a56b', '#7fa9bd', '#c77b8f', '#6d8b8b', '#f2c14e', '#5b6b8f'], c = () => pal[Math.floor(r() * pal.length)];
  const t = ctx.canvasTex(200, 240, (p, a, b) => {
    p.fillStyle = '#f8efdd'; p.fillRect(0, 0, a, b);
    if (kind === 0) for (let i = 0; i < 4; i++) { p.fillStyle = c(); p.beginPath(); p.arc(a * (0.2 + r() * 0.6), b * (0.2 + r() * 0.6), 20 + r() * 36, 0, 7); p.fill(); }
    if (kind === 1) { p.fillStyle = c(); p.beginPath(); p.arc(a * 0.5, b * 0.32, 32, 0, 7); p.fill(); [0.55, 0.7, 0.84].forEach((k) => { p.fillStyle = c(); p.beginPath(); p.moveTo(0, b); for (let i = 0; i <= a; i += 8) p.lineTo(i, b * k + Math.sin(i * 0.04 + k * 9) * 14); p.lineTo(a, b); p.fill(); }); }
    if (kind === 2) { p.strokeStyle = '#5f7f5a'; p.lineWidth = 5; p.beginPath(); p.moveTo(a / 2, b * 0.9); p.lineTo(a / 2, b * 0.2); p.stroke(); p.fillStyle = c(); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { p.beginPath(); p.ellipse(a / 2 + s * 26, b * (0.25 + i * 0.1), 26, 9, s * -0.6, 0, 7); p.fill(); } }
    if (kind === 3) for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) { p.fillStyle = c(); p.fillRect(i * 40 + 3, k * 40 + 3, 34, 34); }
    if (kind === 4) { p.fillStyle = c(); p.fillRect(0, 0, a, b); p.fillStyle = '#fff6e2'; p.beginPath(); p.arc(a * 0.62, b * 0.3, 30, 0, 7); p.fill(); for (let i = 0; i < 20; i++) p.fillRect(r() * a, r() * b * 0.7, 3, 3); }
    if (kind === 5) [0.3, 0.5, 0.7].forEach((k) => { p.strokeStyle = c(); p.lineWidth = 16; p.beginPath(); p.arc(a / 2, b * 0.8, a * k * 0.62, Math.PI, 0); p.stroke(); });
  });
  const m = new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(w, h), new ctx.THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.set(x, y, z); g.add(m);
}

export function furnish(ctx) {
  const { plan, style } = ctx, rnd = randomFrom('things:' + style.seed), item = {};
  plan.levels.forEach((l) => l.items.forEach((i) => { item[i.name] = i; }));
  // loose pieces of the original room stay out
  ['bits'].forEach((n) => ctx.zone(n).removeFromParent()); ctx.wallBits.removeFromParent();
  ['shelf', 'dining', 'cab', 'lamp'].forEach((n) => { if (!item[n]) ctx.zone(n).removeFromParent(); });
  for (const n of ['living', 'bed', 'kitchen', 'desk', 'read', 'dining', 'shelf', 'cab']) if (item[n]) ctx.placeZone(n, item[n]);
  if (item.lamp) { const t = item.lamp; ctx.placeZone('lamp', { x: t.x - 5.15, y: t.y, z: t.z + 1.2 }); }
  ctx.kitchenOnBack = Math.abs(ctx.turnOf('kitchen')) > 0.1;
  restyle(ctx, rnd);

  // the big personal things
  ctx.propSpots = {}; ctx.propMaker = (name, g) => PROPS[name](ctx, g);
  const at = (x, y, z, turn, parent) => { const g = new ctx.THREE.Group(); g.position.set(x, y, z); g.rotation.y = turn || 0; (parent || ctx.room).add(g); return g; };
  plan.props.forEach((p) => {
    // who plays the drums sits behind them, so they stand clear of the wall
    if (p.name === 'drums') { const s = Math.sin(p.turn), c = Math.cos(p.turn), lv = plan.levels.find((l) => l.y === (p.y || 0)), [x0, z0, x1, z1] = lv && lv.rect ? lv.rect : [-ctx.RW / 2, -ctx.RD / 2, ctx.RW / 2, ctx.RD / 2]; const behind = Math.abs(s) > 0.7 ? (s > 0 ? p.x - x0 : x1 - p.x) : (c > 0 ? p.z - z0 : z1 - p.z), out = Math.max(0, 0.94 - behind); p.x += s * out; p.z += c * out; }
    const g = at(p.x, p.y, p.z, p.turn); if (style.custom[p.name]) buildPiece(ctx, g, style.custom[p.name]); else PROPS[p.name](ctx, g);
    const i = item['prop:' + p.name], w = i.solid[0] || i.area[0]; ctx.contactShadow(p.x, p.z, (w[2] - w[0]) * 1.25, (w[3] - w[1]) * 1.3, 0.24).position.y += p.y;
    ctx.propSpots[p.name] = { x: p.x, z: p.z, y: p.y, turn: p.turn, group: g, deep: Math.min(i.solid.length ? 9 : 0, depthOf(i, p.turn)) };
  });
  if (item.plant) { const p = item.plant; ctx.plant(at(p.x, p.y, p.z, 0), 0, 0, 0, 2.0, 0xe8d9bd); ctx.plant(at(p.x, p.y, p.z, 0), 0.26, 0, 0.2, 0.9, 0xd9a08a); ctx.contactShadow(p.x, p.z, 0.9, 0.9, 0.26).position.y += p.y; }
  plan.bits.forEach((b) => { BITS[b.kind](ctx, at(b.x, b.y, b.z, b.turn), b); const s = b.kind === 'plant' ? b.s * 0.42 : 0.7; ctx.contactShadow(b.x, b.z, s, s, 0.22).position.y += b.y; });
  plan.wallArt.forEach((a) => {
    const left = a.wall === 'left', g = at(...ctx.onWall(a.wall, a.at, a.y, 0.0), left ? PI / 2 : 0, left ? ctx.leftWallGroup : ctx.backWallGroup);
    ctx.skipCollision.push(g); ART[a.kind](ctx, g, a, randomFrom('art:' + a.n));
  });

  plan.rugs.forEach((q) => {
    const m = new ctx.THREE.Mesh(q.kind < 0.65 ? new ctx.THREE.CircleGeometry(1, 48) : new ctx.THREE.PlaneGeometry(1.8, 1.8), q.kind < 0.4 || q.kind > 0.85 ? ctx.M.rug : ctx.rug.material);
    m.rotation.set(-PI / 2, 0, q.kind < 0.65 ? q.turn : Math.round(q.turn / PI) * PI / 2); m.scale.set(q.a, q.b, 1); m.position.set(q.x, 0.034, q.z); m.receiveShadow = true; ctx.room.add(m);
  });

  // places for extra activities (extras.js)
  plan.places = () => {
    const w = plan.lookout, k = item.kitchen && ctx.spot('kitchen', [-5.45, 0.92]), y = plan.levels[w.level].y;
    const win = plan.levels[w.level].items.find((i) => i.name === 'window').free[0], mid = [(win[0] + win[2]) / 2, (win[1] + win[3]) / 2];
    const look = w.wall === 'left' ? [-ctx.RW / 2, w.at] : [w.at, -ctx.RD / 2], face = w.wall === 'left' ? PI / 2 : 0;
    const out = {
      center: { x: plan.home[0], z: plan.home[1], y: 0, from: 0, to: 1.1 },
      window: { x: w.wall === 'left' ? look[0] : mid[0], z: w.wall === 'left' ? mid[1] : look[1], y, turn: face, from: 0.7, to: 2.4, look },
      kitchen: { x: k[0], z: k[1], y: 0, turn: ctx.turnOf('kitchen') + PI / 2, from: 1.1, to: 2.4 },
    };
    if (item.plant) out.plants = { x: item.plant.x, z: item.plant.z, y: item.plant.y, turn: item.plant.turn, from: 0.8, to: 1.9 };
    else out.plants = out.kitchen;
    out.corner = out.plants;
    return out;
  };
}
function depthOf(i, turn) { const a = i.area[0]; return (Math.abs(Math.cos(turn)) > 0.7 ? a[3] - a[1] : a[2] - a[0]) / 2; }
