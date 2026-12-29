// shell.js -- part of Muse Furball Room.
// Builds the house for a floor plan from plan.js: walls with windows, floor,
// loft or raised floor, stairs, railing, and what the house stands on.
import { makePlan } from './plan.js';
import { SIZES } from './props.js';

export const WALLPAPERS = ['plain', 'stripes', 'panels', 'brick', 'dots', 'tiles', 'boards', 'twotone', 'leaves', 'checks'];
export const FLOORINGS = ['planks', 'herringbone', 'tiles', 'tatami', 'carpet', 'terrazzo', 'parquet'];
export const GROUNDS = ['plain', 'garden', 'sea', 'clouds', 'snow', 'sand', 'deck', 'pond'];

const pencil = (n) => { let s = n % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

// light grey drawings; the wall colour shines through
const PAPER = {
  stripes(g, w, h) { g.fillStyle = '#e3e3e3'; for (let x = 0; x < w; x += w / 4) g.fillRect(x, 0, w / 8, h); },
  dots(g, w, h) { g.fillStyle = '#d6d6d6'; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((i + (k % 2) * 0.5 + 0.25) * w / 4, (k + 0.5) * h / 4, w * 0.022, 0, 7); g.fill(); } },
  brick(g, w, h) {
    const r = pencil(5);
    for (let k = 0; k < 8; k++) for (let i = -1; i < 5; i++) { const v = 205 + r() * 45 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((i + (k % 2) * 0.5) * w / 4 + 2, k * h / 8 + 2, w / 4 - 4, h / 8 - 4); }
  },
  tiles(g, w, h) { g.strokeStyle = '#d2d2d2'; g.lineWidth = 4; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) g.strokeRect(i * w / 4, k * h / 4, w / 4, h / 4); },
  boards(g, w, h) { for (let i = 0; i < 5; i++) { g.fillStyle = ['#f2f2f2', '#fff', '#ececec', '#fafafa', '#f0f0f0'][i]; g.fillRect(i * w / 5, 0, w / 5, h); g.fillStyle = '#c4c4c4'; g.fillRect(i * w / 5, 0, 4, h); } },
  leaves(g, w, h) {
    const r = pencil(11);
    for (let i = 0; i < 26; i++) { g.save(); g.translate(r() * w * 0.9 + w * 0.05, r() * h * 0.9 + h * 0.05); g.rotate(r() * 6.3); g.fillStyle = r() < 0.5 ? '#d9d9d9' : '#e6e6e6'; g.beginPath(); g.ellipse(0, 0, 22, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(18, 14, 18, 7, 0.9, 0, 7); g.fill(); g.restore(); }
  },
  checks(g, w, h) { g.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 4; i++) { g.fillRect(i * w / 4, 0, w / 8, h); g.fillRect(0, i * h / 4, w, h / 8); } },
};
const BOARD = {
  herringbone(g, w, h) {
    const r = pencil(3), a = w / 8;
    for (let y = -2; y < 12; y++) for (let x = -2; x < 6; x++) for (const s of [0, 1]) {
      const v = 214 + r() * 40 | 0; g.save(); g.translate((x * 2 + (y % 2) + s) * a, y * a); g.transform(1, s ? -1 : 1, 0, 1, 0, s ? a : 0);
      g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, 0, a - 1, a - 2); g.restore();
    }
  },
  tiles(g, w, h) { for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.fillStyle = (i + k) % 2 ? '#fff' : '#cfcfcf'; g.fillRect(i * w / 4 + 1, k * h / 4 + 1, w / 4 - 2, h / 4 - 2); } },
  tatami(g, w, h) {
    const mat = (x, y, a, b) => { g.fillStyle = '#f3f3ea'; g.fillRect(x, y, a, b); g.fillStyle = 'rgba(0,0,0,.05)'; if (a > b) for (let i = 0; i < b; i += 6) g.fillRect(x, y + i, a, 2); else for (let i = 0; i < a; i += 6) g.fillRect(x + i, y, 2, b); g.strokeStyle = '#7b7f68'; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, a - 6, b - 6); };
    const u = w / 4; mat(0, 0, u * 2, u); mat(0, u, u * 2, u); mat(u * 2, 0, u, u * 2); mat(u * 3, 0, u, u * 2); mat(0, u * 2, u, u * 2); mat(u, u * 2, u, u * 2); mat(u * 2, u * 2, u * 2, u); mat(u * 2, u * 3, u * 2, u);
  },
  carpet(g, w, h) { const r = pencil(9); for (let i = 0; i < 5000; i++) { const v = 200 + r() * 55 | 0; g.fillStyle = `rgba(${v},${v},${v},.6)`; g.fillRect(r() * w, r() * h, 3, 3); } },
  terrazzo(g, w, h) { const r = pencil(21); for (let i = 0; i < 150; i++) { g.fillStyle = ['#cdbfae', '#b9c4bd', '#e3b9a0', '#a9a9a9', '#e8d9a8'][i % 5]; g.beginPath(); g.ellipse(r() * w, r() * h, 3 + r() * 9, 2 + r() * 6, r() * 3, 0, 7); g.fill(); } },
  parquet(g, w, h) {
    const r = pencil(13);
    for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) { const v = 212 + r() * 42 | 0, u = w / 4; g.fillStyle = `rgb(${v},${v},${v})`; if ((i + k) % 2) g.fillRect(i * u + 1, k * u + j * u / 5 + 1, u - 2, u / 5 - 2); else g.fillRect(i * u + j * u / 5 + 1, k * u + 1, u / 5 - 2, u - 2); }
  },
};

export function installPlan(ctx) {
  ctx.plan = ctx.style.layout ? null : makePlan(ctx.style, { ...SIZES, ...Object.fromEntries(Object.values(ctx.style.custom).map((c) => [c.name, c.size])) });
  if (!ctx.plan) return false;
  const p = ctx.plan;
  p.missing.filter((n) => ctx.style.asked.props.includes(n)).forEach((n) => ctx.style.warnings.push(`There was no room for "${n}", so it was left out. A larger "size", fewer props or another seed helps.`));
  ctx.style.props = ctx.style.props.filter((n) => !p.missing.includes(n));
  ctx.style.actions = ctx.style.actions.filter((x) => !p.missing.includes(x.at));
  if (ctx.style.floors && ctx.style.floors !== p.floors) ctx.style.warnings.push(`This seed had no floor plan with "floors": "${ctx.style.floors}". Try another seed or size.`);
  p.wishesMissed = p.asked - p.wishes;
  ctx.RW = p.RW; ctx.RD = p.RD; ctx.WH = p.WH;
  return true;
}

export function buildShell(ctx) {
  const { THREE, M, plan, style, RW, RD, WH } = ctx, X0 = -RW / 2, Z0 = -RD / 2, T = 0.18;
  const paint = (draw, base = '#fff', size = 512) => ctx.canvasTex(size, size, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); draw(g, w, h); }, 1, 1);
  // ---- floor ----
  const pattern = BOARD[style.flooring], floorMat = pattern ? new THREE.MeshStandardMaterial({ map: paint(pattern), roughness: style.flooring === 'tiles' || style.flooring === 'terrazzo' ? 0.4 : 0.8 }) : M.floor;
  // straw mats are straw-coloured unless the person chose a floor colour
  if (pattern) floorMat.color.set(style.flooring === 'tatami' && !style.asked.floor ? '#dcd6a6' : style.colors.floor || '#eec794');
  const boards = (w, d) => { // a floor that keeps the pattern the same size
    const geo = new THREE.PlaneGeometry(w, d), uv = geo.attributes.uv, k = pattern ? { terrazzo: 0.62, herringbone: 0.6, parquet: 0.5, tiles: 0.36, tatami: 0.27, carpet: 0.4 }[style.flooring] : 0.28;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * k * (pattern ? 1 : 1 / 3.2 * 1.1), uv.getY(i) * d * k * (pattern ? 1 : 1 / 2.3 * 1.1));
    const m = new THREE.Mesh(geo, floorMat); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
  };
  ctx.floor = ctx.box(ctx.room, RW + 0.5, 0.3, RD + 0.5, M.slab, 0, -0.16, 0); ctx.floor.castShadow = false;
  ctx.floorTop = boards(RW, RD); ctx.floorTop.position.y = 0.03; ctx.room.add(ctx.floorTop);

  // ---- walls, with holes for the windows ----
  const paper = PAPER[style.wallpaper], wallMat = M.wall.clone();
  if (paper) { wallMat.map = paint(paper); wallMat.map.repeat.set(0.5, 0.5); }
  const low = style.wallpaper === 'twotone' || style.wallpaper === 'panels';
  ctx.leftWallGroup = new THREE.Group(); ctx.backWallGroup = new THREE.Group();
  ctx.room.add(ctx.leftWallGroup, ctx.backWallGroup);
  const hole = (w, u) => {
    const h = new THREE.Path(), a = w.w / 2, y = w.y;
    if (w.shape === 'round') h.absarc(u, y + w.h / 2, a, 0, Math.PI * 2);
    else if (w.shape === 'arch') { h.moveTo(u - a, y); h.lineTo(u + a, y); h.lineTo(u + a, y + w.h - a * 0.7); h.absellipse(u, y + w.h - a * 0.7, a, a * 0.7, 0, Math.PI); h.lineTo(u - a, y); }
    else { h.moveTo(u - a, y); h.lineTo(u + a, y); h.lineTo(u + a, y + w.h); h.lineTo(u - a, y + w.h); h.lineTo(u - a, y); }
    return h;
  };
  // each wall is drawn standing at the origin, seen from inside the room
  const wall = (group, len, side) => {
    const s = new THREE.Shape(), a = len / 2;
    s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, WH); s.lineTo(-a, WH); s.lineTo(-a, 0);
    plan.windows.filter((w) => w.wall === side).forEach((w) => s.holes.push(hole(w, side === 'left' ? -w.at : w.at)));
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: T, bevelEnabled: false, curveSegments: 40 }), wallMat);
    m.receiveShadow = true;
    const g = new THREE.Group(); g.add(m);
    if (side === 'left') { g.rotation.y = Math.PI / 2; g.position.set(X0 - T, 0, 0); } else g.position.set(0, 0, Z0 - T);
    ctx.box(g, len, 0.14, 0.05, M.white, 0, 0.07, T + 0.025).castShadow = false; // skirting
    if (low) {
      const rail = ctx.box(g, len, 0.06, 0.05, M.white, 0, 0.98, T + 0.025); rail.castShadow = false;
      const lower = ctx.box(g, len, 0.82, 0.02, style.wallpaper === 'panels' ? M.white : M.sage, 0, 0.55, T + 0.01); lower.castShadow = false;
      if (style.wallpaper === 'panels') for (let x = -a + 0.55; x < a - 0.3; x += 1) ctx.box(g, 0.74, 0.58, 0.02, M.cream, x, 0.55, T + 0.025).castShadow = false;
    }
    group.add(g);
    return g;
  };
  ctx.skipCollision = [ctx.floorTop];
  const left = wall(ctx.leftWallGroup, RD + T * 2, 'left'), back = wall(ctx.backWallGroup, RW + T * 2, 'back');
  ctx.skipCollision.push(left, back);
  ctx.backWall = back;
  // points on a wall: along it, up, and out into the room
  ctx.onWall = (side, at, y, out = 0) => (side === 'left' ? [X0 + out, y, at] : [at, y, Z0 + out]);

  windows(ctx, T);
  if (plan.deck) deck(ctx, boards);
  ground(ctx);

  const lights = (a, b) => ctx.stringLights(a, b);
  const v = (...p) => new THREE.Vector3(...p), top = WH - 0.35;
  if (plan.deck && plan.deck.kind === 'loft') { // along the edge of the loft
    const [x0, , x1, z1] = plan.deck.rect, y = plan.deck.y - 0.24;
    lights([v(x0 + 0.1, y, z1 + 0.03), v(x0 + (x1 - x0) * 0.33, y - 0.16, z1 + 0.05), v(x0 + (x1 - x0) * 0.66, y - 0.14, z1 + 0.05), v(x1 - 0.1, y, z1 + 0.03)]);
  }
  {
    lights([v(X0 + 0.08, top, RD / 2 - 0.3), v(X0 + 0.08, top - 0.2, RD * 0.2), v(X0 + 0.08, top - 0.02, -RD * 0.1), v(X0 + 0.08, top - 0.18, Z0 + 0.4)], ctx.leftWallGroup);
    lights([v(X0 + 0.3, top - 0.05, Z0 + 0.08), v(-RW * 0.2, top - 0.22, Z0 + 0.08), v(RW * 0.1, top - 0.02, Z0 + 0.08), v(RW / 2 - 0.3, top - 0.16, Z0 + 0.08)], ctx.backWallGroup);
  }
}

function windows(ctx, T) {
  const { THREE, M, plan } = ctx;
  plan.windows.forEach((w, i) => {
    const g = new THREE.Group(), long = w.wall === 'left', group = long ? ctx.leftWallGroup : ctx.backWallGroup;
    g.position.set(...ctx.onWall(w.wall, w.at, w.y)); if (long) g.rotation.y = Math.PI / 2;
    group.add(g); ctx.skipCollision.push(g);
    // the view: the same picture behind every window, cropped instead of squeezed
    const vw = w.w + 0.3, vh = w.h + 0.2, k = Math.max(vw / 3.5, vh / 2.3);
    [ctx.winDayMat, ctx.winNightMat].forEach((mat, n) => {
      const geo = new THREE.PlaneGeometry(vw, vh), uv = geo.attributes.uv, su = vw / 3.5 / k, sv = vh / 2.3 / k, off = i ? 0 : (1 - su);
      for (let q = 0; q < uv.count; q++) uv.setXY(q, off + uv.getX(q) * su, uv.getY(q) * sv + (1 - sv) * 0.35);
      const m = new THREE.Mesh(geo, mat); m.position.set(0, w.h / 2, -T - 0.18 + n * 0.03); m.renderOrder = n; g.add(m);
    });
    const f = ctx.frameMat, bar = (a, b, d, x, y, z = 0) => { ctx.box(g, a, b, d, f, x, y, z).castShadow = false; };
    if (w.shape === 'round') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(w.w / 2, 0.06, 12, 60), f); ring.position.set(0, w.h / 2, 0); g.add(ring);
      bar(w.w, 0.045, 0.05, 0, w.h / 2, -0.08); bar(0.045, w.h, 0.05, 0, w.h / 2, -0.08);
    } else {
      const r = w.shape === 'arch' ? w.w / 2 * 0.7 : 0, side = w.h - r;
      bar(w.w + 0.24, 0.07, 0.24, 0, -0.02, 0.06);
      [-1, 1].forEach((s) => bar(0.09, side, 0.1, s * w.w / 2, side / 2));
      if (r) {
        const curve = new THREE.EllipseCurve(0, 0, w.w / 2, r, 0, Math.PI).getPoints(40).map((p) => new THREE.Vector3(p.x, p.y, 0));
        const arc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), 40, 0.05, 8), f); arc.position.y = side; g.add(arc);
        bar(0.045, w.h, 0.05, 0, w.h / 2, -0.08); bar(w.w, 0.045, 0.05, 0, side, -0.08);
      } else bar(w.w + 0.14, 0.09, 0.1, 0, w.h);
      if (w.shape === 'grid') { [-1, 0, 1].forEach((s) => bar(0.04, w.h, 0.05, s * w.w / 4, w.h / 2, -0.08)); [1, 2].forEach((s) => bar(w.w, 0.04, 0.05, 0, s * w.h / 3, -0.08)); }
      if (w.shape === 'panels') [-1, 1].forEach((s) => bar(0.16, w.h, 0.12, s * w.w / 6, w.h / 2, -0.03));
      // curtains on both sides
      if (w.shape !== 'arch') {
        const geo = new THREE.PlaneGeometry(0.5, w.h + 0.35, 18, 1), pos = geo.attributes.position;
        for (let q = 0; q < pos.count; q++) pos.setZ(q, Math.sin(pos.getX(q) * 22) * 0.045);
        geo.computeVertexNormals();
        const cloth = ctx.std(0xffffff, 0.95, { side: THREE.DoubleSide }); cloth.color.copy(ctx.M.sage.color).lerp(new THREE.Color(0xffffff), plan.windows.length > 1 || w.shape === 'panels' ? 0.75 : 0.35);
        [-1, 1].forEach((s) => { const c = new THREE.Mesh(geo, cloth); c.position.set(s * (w.w / 2 + 0.1), w.h / 2 - 0.02, 0.13); c.castShadow = true; g.add(c); });
        ctx.cyl(g, 0.025, 0.025, w.w + 0.9, M.woodDark, 0, w.h + 0.16, 0.13).rotation.z = Math.PI / 2;
      }
    }
  });
  // rain and snow fall behind the main window
  const w = plan.windows[0];
  if (w.wall === 'left') ctx.placeZone('window', { x: -ctx.RW / 2 + 5.8, z: w.at + 2, y: w.y - 1 });
  else ctx.placeZone('window', { x: w.at - 2, z: -ctx.RD / 2 + 5.8, y: w.y - 1, turn: -Math.PI / 2 });
}

function deck(ctx, boards) {
  const { M, plan } = ctx, d = plan.deck, [x0, z0, x1, z1] = d.rect, w = x1 - x0, l = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const g = new ctx.THREE.Group(); ctx.room.add(g);
  const top = boards(w, l); top.position.set(cx, d.y + 0.012, cz); g.add(top);
  const flat = (m) => { m.castShadow = true; return m; };
  if (d.kind === 'loft') {
    flat(ctx.box(g, w, 0.2, l, M.woodLight, cx, d.y - 0.1, cz));
    for (let x = x0 + 0.5; x < x1 - 0.2; x += 1.1) ctx.box(g, 0.12, 0.14, l - 0.1, M.wood, x, d.y - 0.26, cz);
    d.posts.forEach(([a, b, c, e]) => ctx.box(g, 0.18, d.y - 0.2, 0.18, M.woodDark, (a + c) / 2, (d.y - 0.2) / 2, (b + e) / 2));
    // railing on the open sides, with a gap at the stairs
    const s = d.stairs, gap = s.width / 2 + 0.02, open = [];
    open.push(['z', z1, x0, x1]);
    if (x1 < ctx.RW / 2 - 0.05) open.push(['x', x1, z0, z1]); else open.push(['x', x1, z0, z1]);
    if (x0 > -ctx.RW / 2 + 0.05) open.push(['x', x0, z0, z1]);
    open.forEach(([axis, at, a, b]) => {
      const k = axis === 'x' ? 0 : 1, here = Math.abs(s.top[k] - at) < 0.05 && Math.abs(s.dir[k]) === 1;
      const c = s.top[1 - k], parts = here ? [[a, c - gap], [c + gap, b]] : [[a, b]];
      parts.filter(([p, q]) => q - p > 0.25).forEach(([p, q]) => {
        const mid = (p + q) / 2, in1 = axis === 'x' ? (at === x1 ? -0.05 : 0.05) : -0.05;
        const place = (m, u, y) => (axis === 'x' ? m.position.set(at + in1, y, u) : m.position.set(u, y, at + in1));
        const rail = ctx.box(g, axis === 'x' ? 0.09 : q - p, 0.06, axis === 'x' ? q - p : 0.09, M.wood); place(rail, mid, d.y + 0.78);
        const n = Math.max(2, Math.round((q - p) / 0.42));
        for (let i = 0; i <= n; i++) place(ctx.box(g, 0.04, 0.78, 0.04, M.woodDark), p + 0.04 + (q - p - 0.08) * i / n, d.y + 0.39);
      });
    });
  } else flat(ctx.box(g, w - 0.02, d.y, l - 0.02, M.woodLight, cx, d.y / 2, cz));
  // stairs
  const s = d.stairs, n = s.steps, run = Math.hypot(s.top[0] - s.foot[0], s.top[1] - s.foot[1]) / n, rise = d.y / n, ew = Math.abs(s.dir[0]);
  const st = new ctx.THREE.Group(); g.add(st);
  for (let i = 0; i < n; i++) {
    const at = (i + 0.5) * run, x = s.foot[0] + s.dir[0] * at, z = s.foot[1] + s.dir[1] * at, y = rise * (i + 1);
    ctx.box(st, ew ? run + 0.03 : s.width, 0.07, ew ? s.width : run + 0.03, M.wood, x, y - 0.035, z);
    const h = d.kind === 'loft' ? Math.min(y - 0.07, rise + 0.02) : y - 0.07;
    if (h > 0.02) ctx.box(st, ew ? run : s.width - 0.06, h, ew ? s.width - 0.06 : run, M.woodLight, x, y - 0.07 - h / 2, z);
  }
  // on the wall side of the loft stairs nothing is needed; the open side gets a rail
  if (d.kind === 'loft') {
    const len = Math.hypot(run * n, d.y), tilt = Math.atan2(d.y, run * n);
    const out = ew ? [0, s.width / 2 - 0.03] : [s.width / 2 - 0.03, 0];
    const mx = (s.foot[0] + s.top[0]) / 2 + out[0], mz = (s.foot[1] + s.top[1]) / 2 + out[1];
    const rail = ctx.box(st, ew ? len : 0.07, 0.06, ew ? 0.07 : len, M.wood, mx, d.y / 2 + 0.8, mz);
    if (ew) rail.rotation.z = s.dir[0] * tilt; else rail.rotation.x = -s.dir[1] * tilt;
    for (let i = 0; i < n; i += 2) ctx.box(st, 0.035, 0.72, 0.035, M.woodDark, s.foot[0] + s.dir[0] * (i + 0.5) * run + out[0], rise * (i + 1) + 0.36, s.foot[1] + s.dir[1] * (i + 0.5) * run + out[1]);
  }
  ctx.skipCollision.push(top);
}

// What the house stands on. It is outside, so she never walks there.
function ground(ctx) {
  const { THREE, RW, RD, M } = ctx, kind = ctx.style.ground;
  if (!kind || kind === 'plain') return;
  const rnd = pencil([...ctx.style.seed].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 2147483000, 7));
  const g = new THREE.Group(); ctx.scene.add(g);
  ctx.GROUND_MARGIN = 1.15;
  const std = ctx.std, X = RW / 2 + 0.25, Z = RD / 2 + 0.25, y0 = -0.32;
  const col = { garden: 0x9cc27a, sea: 0x6bb7cf, clouds: 0xffffff, snow: 0xf6fafd, sand: 0xecd6a6, deck: 0xc69a6b, pond: 0x9cc27a }[kind];
  const slab = (w, d, r, h, color, y, rough = 0.95) => {
    const s = new THREE.Shape(), a = w / 2, b = d / 2;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 16 }), std(color, rough));
    m.rotation.x = Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m;
  };
  if (kind !== 'clouds') slab(RW + 2.7, RD + 2.7, kind === 'deck' ? 0.2 : 1.1, 0.35, col, y0, kind === 'sea' ? 0.25 : 0.95);
  // spots on all four sides, as the room can be turned round
  const spot = (k) => { const long = rnd() < RW / (RW + RD), out = 0.35 + rnd() * 0.45; const far = rnd() < 0.5 ? -1 : 1; return long ? [-X + 0.4 + rnd() * (X * 2 - 0.4), far * (Z + out)] : [far * (X + out), -Z + 0.4 + rnd() * (Z * 2 - 0.4)]; };
  const many = (n, f) => { for (let i = 0; i < n * 2; i++) f(...spot(i), i); };
  const small = (m) => { m.castShadow = false; return m; };
  if (kind === 'garden' || kind === 'pond') {
    if (kind === 'pond') { const w = ctx.cyl(g, 0.6, 0.6, 0.02, std(0x7cc3d4, 0.2), X + 0.55, y0 + 0.02, Z * 0.35, 40); w.scale.set(0.8, 1, 2); many(3, (x, z, i) => ctx.cyl(g, 0.12, 0.12, 0.02, M.green, X + 0.4 + i * 0.14, y0 + 0.035, Z * 0.35 - 0.7 + i * 0.6)); }
    many(34, (x, z) => { for (let i = 0; i < 3; i++) small(ctx.cyl(g, 0.004, 0.016, 0.16, std(0x7fae5c), x + i * 0.05, y0 + 0.08, z + (i % 2) * 0.05, 5)).rotation.z = (i - 1) * 0.3; });
    many(20, (x, z, i) => { small(ctx.cyl(g, 0.008, 0.008, 0.18, M.greenDark, x, y0 + 0.09, z, 5)); small(ctx.sph(g, 0.05, std([0xf2c14e, 0xe98aa0, 0xffffff, 0xb79ad6][i % 4], 0.8), x, y0 + 0.2, z, 1, 0.7, 1)); });
    many(5, (x, z) => { ctx.sph(g, 0.24, M.green, x, y0 + 0.14, z, 1.2, 0.8, 1); ctx.sph(g, 0.17, M.greenDark, x + 0.2, y0 + 0.1, z + 0.05); });
    for (let i = 0; i < 6; i++) ctx.cyl(g, 0.17, 0.17, 0.05, std(0xcfc7ba), X + 0.45 + (i % 2) * 0.22, y0 + 0.02, -Z * 0.85 + i * 0.42);
  } else if (kind === 'sea') {
    many(26, (x, z) => { const w = small(ctx.box(g, 0.35 + rnd() * 0.4, 0.012, 0.035, std(0xffffff, 0.6), x, y0 + 0.01, z)); w.rotation.y = rnd() * 0.5; });
    slab(RW + 1.05, RD + 1.05, 0.5, 0.2, 0xf0dfb6, y0 + 0.06);
    const bx = X + 0.75, bz = Z * 0.2; ctx.box(g, 0.26, 0.14, 0.62, std(0xc8674b), bx, y0 + 0.09, bz); ctx.cyl(g, 0.014, 0.014, 0.7, M.woodDark, bx, y0 + 0.5, bz);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.55, 3), std(0xffffff)); sail.scale.set(0.12, 1, 1); sail.position.set(bx, y0 + 0.54, bz + 0.08); g.add(sail);
    many(3, (x, z) => { ctx.sph(g, 0.09, std(0xe5654b), x, y0 + 0.05, z); small(ctx.cyl(g, 0.012, 0.012, 0.2, M.white, x, y0 + 0.18, z)); });
  } else if (kind === 'clouds') {
    const m = std(0xffffff, 1, { emissive: 0xffffff, emissiveIntensity: 0.22 }); many(60, (x, z) => { small(ctx.sph(g, 0.4 + rnd() * 0.42, m, x * 0.99 - 0.2, y0 - 0.15 - rnd() * 0.25, z * 0.99 - 0.2, 1.25, 0.72, 1.1)); });
    many(6, (x, z) => { const s = small(ctx.sph(g, 0.06, std(0xf6d365, 0.4, { emissive: 0xf6d365, emissiveIntensity: 0.4 }), x, y0 + 0.5 + rnd() * 0.4, z)); s.scale.set(1, 1, 0.5); });
  } else if (kind === 'snow') {
    many(16, (x, z) => small(ctx.sph(g, 0.3 + rnd() * 0.2, std(0xffffff, 1), x, y0 - 0.05, z, 1.4, 0.45, 1.2)));
    many(5, (x, z) => { for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.3 - i * 0.07, 0.34, 9), std(i ? 0x5d8a72 : 0x4d7a63)); c.position.set(x, y0 + 0.24 + i * 0.2, z); c.castShadow = true; g.add(c); } });
    const x = X + 0.6, z = Z * 0.5, w = std(0xffffff, 1); ctx.sph(g, 0.26, w, x, y0 + 0.2, z); ctx.sph(g, 0.18, w, x, y0 + 0.56, z); const c = ctx.cyl(g, 0.001, 0.03, 0.16, std(0xe8893a), x + 0.2, y0 + 0.57, z, 8); c.rotation.z = -Math.PI / 2; [-0.06, 0.06].forEach((q) => ctx.sph(g, 0.02, M.black, x + 0.16, y0 + 0.63, z + q)); ctx.cyl(g, 0.15, 0.17, 0.05, M.sage, x, y0 + 0.42, z);
  } else if (kind === 'sand') {
    many(5, (x, z) => { const c = std(0x6f9a63); ctx.capsule(g, 0.09, 0.42, c, x, y0 + 0.28, z); ctx.capsule(g, 0.05, 0.14, c, x + 0.15, y0 + 0.36, z); ctx.capsule(g, 0.05, 0.1, c, x - 0.14, y0 + 0.28, z); });
    many(14, (x, z) => ctx.sph(g, 0.07 + rnd() * 0.08, std(0xc9b48c), x, y0 + 0.02, z, 1.3, 0.6, 1));
    many(5, (x, z) => small(ctx.cyl(g, 0.07, 0.07, 0.015, std(0xe59a7a), x, y0 + 0.012, z, 5)));
  } else if (kind === 'deck') {
    for (let x = -RW / 2 - 1.2; x < RW / 2 + 1.3; x += 0.32) small(ctx.box(g, 0.012, 0.006, RD + 2.6, std(0x9a7348), x, y0 + 0.004, 0));
    many(6, (x, z) => ctx.plant(g, x, y0, z, 1.1 + rnd() * 0.4, 0xd9b08c));
    const cx = X + 0.6, cz = -Z * 0.3; ctx.box(g, 0.5, 0.06, 1.1, M.wood, cx, y0 + 0.24, cz); const b = ctx.box(g, 0.5, 0.06, 0.55, M.wood, cx, y0 + 0.44, cz - 0.7); b.rotation.x = 0.85; [-0.45, 0.45].forEach((q) => ctx.box(g, 0.44, 0.22, 0.05, M.woodDark, cx, y0 + 0.11, cz + q));
    many(4, (x, z) => { ctx.box(g, 0.14, 0.2, 0.14, M.darkMetal, x, y0 + 0.1, z); ctx.box(g, 0.09, 0.12, 0.09, std(0xffe2a8, 0.6, { emissive: 0xffc978, emissiveIntensity: 0.6 }), x, y0 + 0.11, z); });
  }
}
