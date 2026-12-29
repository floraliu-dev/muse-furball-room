// props.js -- part of Muse Furball Room.
// Small things that say something about the person who lives here. The style
// settings pick up to three; each takes the next free spot along the walls.
// To add one: write a function that builds it at the origin, facing +z,
// no wider than 0.7, and it can be used by name straight away.

import { paper } from './use.js';
import { PIECES, PIECE_SIZES } from './pieces.js';

const SPOTS = [ // x, z, turn
  [-5.25, 0.0, Math.PI / 2], [-1.95, -3.68, 0], [3.3, -3.12, 0],
];
const CORNER = [5.0, 0.5, -Math.PI / 2]; // free when the armchair stands by the back wall

export const PROPS = {
  guitar(ctx, g) {
    const body = ctx.std(0xc98a4b, 0.45), dark = ctx.std(0x5a3a24, 0.6);
    const lean = new ctx.THREE.Group(); lean.position.set(0, 0.12, 0.05); lean.rotation.x = -0.16; g.add(lean);
    ctx.sph(lean, 0.25, body, 0, 0.24, 0, 1, 0.9, 0.3);
    ctx.sph(lean, 0.19, body, 0, 0.55, 0, 1, 0.9, 0.36);
    ctx.cyl(lean, 0.07, 0.07, 0.02, dark, 0, 0.47, 0.075).rotation.x = Math.PI / 2;
    ctx.box(lean, 0.06, 0.62, 0.04, dark, 0, 0.98, 0.02);
    ctx.box(lean, 0.1, 0.17, 0.035, body, 0, 1.36, 0.02);
    ctx.box(lean, 0.16, 0.03, 0.03, dark, 0, 0.27, 0.085);
    [-0.2, 0.2].forEach((x) => { ctx.box(g, 0.04, 0.3, 0.32, dark, x, 0.15, 0); });
    ctx.box(g, 0.42, 0.04, 0.06, dark, 0, 0.14, 0.12);
  },
  easel(ctx, g) {
    [-0.24, 0.24].forEach((x) => { ctx.box(g, 0.045, 1.5, 0.045, ctx.M.woodDark, x, 0.74, 0).rotation.z = x * 0.35; });
    ctx.box(g, 0.045, 1.4, 0.045, ctx.M.woodDark, 0, 0.7, -0.17).rotation.x = 0.22;
    ctx.box(g, 0.66, 0.05, 0.12, ctx.M.wood, 0, 0.6, 0.05);
    ctx.box(g, 0.62, 0.62, 0.04, ctx.M.white, 0, 0.94, 0.05);
    const art = paper(ctx, 256, (c) => {
      [['#e8a56b', 80, 90, 44], ['#7fa9bd', 160, 110, 58], ['#a9bf9b', 110, 175, 50], ['#e3bf62', 195, 190, 26]]
        .forEach(([col, x, y, r]) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    });
    const m = new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(0.56, 0.56),
      new ctx.THREE.MeshStandardMaterial({ map: art.tex, roughness: 0.95 }));
    g.userData.parts = art;
    m.position.set(0, 0.94, 0.075); g.add(m);
  },
  telescope(ctx, g) {
    const tube = ctx.std(0xf4f1ea, 0.4);
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2, leg = ctx.cyl(g, 0.02, 0.025, 1.4, ctx.M.woodDark, Math.sin(a + Math.PI) * 0.15, 0.68, Math.cos(a + Math.PI) * 0.15);
      leg.rotation.set(Math.cos(a) * 0.21, 0, -Math.sin(a) * 0.21);
    }
    const t = new ctx.THREE.Group(); t.position.set(0, 1.42, -0.02); t.rotation.x = -1.05; g.add(t); g.userData.parts = { tube: t }; // she looks in from the front, it looks up and away
    ctx.cyl(t, 0.09, 0.075, 0.62, tube, 0, 0.06, 0);
    ctx.cyl(t, 0.105, 0.105, 0.08, ctx.M.darkMetal, 0, 0.36, 0);
    ctx.cyl(t, 0.035, 0.035, 0.14, ctx.M.darkMetal, 0, -0.3, 0);
    ctx.sph(g, 0.07, ctx.M.darkMetal, 0, 1.36, 0);
  },
  globe(ctx, g) {
    ctx.cyl(g, 0.2, 0.26, 0.05, ctx.M.woodDark, 0, 0.03, 0);
    ctx.cyl(g, 0.035, 0.045, 0.5, ctx.M.woodDark, 0, 0.28, 0);
    const map = ctx.canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#7fb0c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9c98f';
      [[90, 80, 50, 34], [130, 165, 26, 48], [265, 75, 40, 26], [280, 145, 32, 50], [385, 80, 72, 36], [430, 180, 30, 18]]
        .forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.2, 0, 7); c.fill(); });
    });
    const ball = ctx.sph(g, 0.27, new ctx.THREE.MeshStandardMaterial({ map, roughness: 0.5 }), 0, 0.84, 0);
    ball.rotation.set(0, 0.6, 0.4);
    g.userData.alive = (t, near, dt) => { ball.rotation.y += dt * (near && g.userData.spin !== undefined ? g.userData.spin : 0.12); };
    const ring = new ctx.THREE.Mesh(new ctx.THREE.TorusGeometry(0.31, 0.015, 8, 40), ctx.M.woodDark);
    ring.position.set(0, 0.84, 0); ring.rotation.z = 0.4; g.add(ring);
  },
  aquarium(ctx, g) {
    ctx.box(g, 0.68, 0.5, 0.4, ctx.M.wood, 0, 0.27, 0);
    const water = ctx.std(0x8fd0e0, 0.1, { transparent: true, opacity: 0.45 });
    ctx.box(g, 0.62, 0.04, 0.34, ctx.std(0xe8d3a4, 1), 0, 0.55, 0);
    ctx.box(g, 0.64, 0.4, 0.36, water, 0, 0.74, 0).castShadow = false;
    ctx.box(g, 0.68, 0.04, 0.4, ctx.M.woodDark, 0, 0.96, 0);
    const fish = [];
    g.userData.alive = (t, near) => fish.forEach((f, i) => { // to and fro, and up to the food when she is there
      const v = (0.5 + i * 0.13) * (1 + near * 0.5), a = t * v + i * 2.1;
      f.position.set(Math.sin(a) * 0.2, f.userData.y + 0.03 * Math.sin(t * 1.3 + i) + near * 0.05, 0.06 + 0.06 * Math.cos(a)); f.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI;
    });
    [[-0.18, 0.78, 0xf08a4b], [0.12, 0.7, 0xf2c14e], [0.2, 0.86, 0xf08a4b]].forEach(([x, y, col]) => {
      const f = new ctx.THREE.Group(); f.position.set(x, y, 0.1); f.userData.y = y; g.add(f); fish.push(f);
      ctx.sph(f, 0.05, ctx.std(col, 0.5), 0, 0, 0, 1.5, 0.9, 0.5);
      ctx.sph(f, 0.03, ctx.std(col, 0.5), -0.08, 0, 0, 0.9, 1.2, 0.4);
    });
    [-0.24, 0, 0.26].forEach((x) => { ctx.cyl(g, 0.01, 0.025, 0.24, ctx.M.green, x, 0.68, -0.08); });
  },
  cattree(ctx, g) {
    ctx.cyl(g, 0.3, 0.32, 0.07, ctx.M.knit, 0, 0.04, 0);
    ctx.cyl(g, 0.055, 0.055, 1.0, ctx.std(0xd9b98c, 1), -0.1, 0.55, 0);
    ctx.cyl(g, 0.22, 0.22, 0.06, ctx.M.boucle, 0.06, 0.55, 0);
    ctx.cyl(g, 0.27, 0.27, 0.07, ctx.M.boucle, -0.06, 1.07, 0);
    const cat = ctx.std(0x6f6259, 1);
    const back = ctx.sph(g, 0.17, cat, -0.06, 1.18, 0, 1.15, 0.6, 1), tail = new ctx.THREE.Group(); tail.position.set(-0.24, 1.14, 0.04); g.add(tail);
    ctx.capsule(tail, 0.022, 0.2, cat, 0, -0.12, 0);
    g.userData.alive = (t, near) => { back.scale.y = 0.6 + 0.025 * Math.sin(t * 2.1); tail.rotation.z = (0.18 + near * 0.3) * Math.sin(t * (1.3 + near * 1.5)) - 0.15; };
    ctx.sph(g, 0.09, cat, 0.08, 1.24, 0.1);
    [0.035, 0.125].forEach((x) => { ctx.cyl(g, 0.004, 0.03, 0.07, cat, x, 1.33, 0.1, 8); });
  },
  camera(ctx, g) {
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2, leg = ctx.cyl(g, 0.018, 0.022, 1.0, ctx.M.darkMetal, Math.sin(a) * 0.15, 0.48, Math.cos(a) * 0.15);
      leg.rotation.set(-Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28);
    }
    const top = new ctx.THREE.Group(); g.add(top); g.userData.parts = { top };
    ctx.box(top, 0.34, 0.22, 0.16, ctx.M.black, 0, 1.1, 0);
    ctx.box(top, 0.12, 0.06, 0.1, ctx.M.black, 0, 1.24, 0);
    ctx.cyl(top, 0.08, 0.085, 0.16, ctx.M.darkMetal, 0, 1.1, 0.15).rotation.x = Math.PI / 2;
    ctx.cyl(top, 0.06, 0.06, 0.02, ctx.std(0x8fb5cc, 0.15), 0, 1.1, 0.235).rotation.x = Math.PI / 2;
  },
  records(ctx, g) {
    ctx.box(g, 0.68, 0.5, 0.42, ctx.M.wood, 0, 0.27, 0);
    ctx.box(g, 0.6, 0.38, 0.03, ctx.M.woodDark, 0, 0.27, 0.205);
    [0xe8a56b, 0x7fa9bd, 0xa9bf9b, 0xd9a08a, 0xe3cda4, 0x9b8fb5, 0xe8893a].forEach((c, i) => {
      ctx.box(g, 0.05, 0.32, 0.03, ctx.std(c, 0.9), -0.24 + i * 0.08, 0.25, 0.225);
    });
    ctx.box(g, 0.56, 0.09, 0.38, ctx.M.woodDark, 0, 0.57, 0);
    ctx.cyl(g, 0.16, 0.16, 0.02, ctx.M.black, -0.06, 0.63, 0, 36);
    const label = ctx.cyl(g, 0.055, 0.055, 0.024, ctx.std(0xe8893a, 0.7), -0.06, 0.632, 0);
    ctx.box(label, 0.2, 0.002, 0.012, ctx.std(0x55555c, 0.3), 0, 0.013, 0); // a glint, so the turning shows
    g.userData.alive = (t, near, dt) => { label.rotation.y -= dt * (near && g.userData.spin !== undefined ? g.userData.spin : 0.6); };
    const arm = new ctx.THREE.Group(); arm.position.set(0.2, 0.65, -0.09); arm.rotation.y = 0.35; g.add(arm); g.userData.parts = { arm };
    ctx.box(arm, 0.02, 0.02, 0.22, ctx.M.metal, 0, 0, 0.11); ctx.sph(arm, 0.02, ctx.M.metal, 0, 0, 0);
  },
};

Object.assign(PROPS, PIECES);

// width, depth and options for the floor plan, see pieces.js
export const SIZES = {
  guitar: [0.7, 0.55, { wall: true }], easel: [0.85, 0.7], telescope: [0.85, 0.85], globe: [0.7, 0.7], aquarium: [0.76, 0.5],
  cattree: [0.76, 0.76], camera: [0.8, 0.85], records: [0.76, 0.52, { wall: true }], ...PIECE_SIZES,
};

export function installProps(ctx) {
  ctx.propSpots = {};
  ctx.propMaker = (name, g) => PROPS[name](ctx, g);
  const nook = ['nook', 'airy'].includes(ctx.style.layout);
  // the original room has three spots, for small things only
  const small = ctx.style.props.filter((n) => SIZES[n] && SIZES[n][0] <= 0.85 && SIZES[n][1] <= 0.85).slice(0, SPOTS.length);
  ctx.style.props.filter((n) => !small.includes(n)).forEach((n) => ctx.style.warnings.push(`"${n}" does not fit in the original room. Leave out "layout" to get a floor plan with a place for it.`));
  small.forEach((name, i) => {
    const [x, z, turn] = i === 2 && nook ? CORNER : SPOTS[i], g = new ctx.THREE.Group();
    PROPS[name](ctx, g);
    g.position.set(x, 0, z); g.rotation.y = turn;
    ctx.room.add(g);
    ctx.propSpots[name] = { x, z, y: 0, turn, group: g };
    ctx.contactShadow(x, z, 0.95, 0.95, 0.26);
  });
}
