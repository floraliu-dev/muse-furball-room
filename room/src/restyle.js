// restyle.js -- part of Muse Furball Room.
// Other versions of the main furniture. Each version fills the same space and
// keeps the same seat, bed and worktop heights as the original piece, so
// sitting, lying down, cooking and typing look right with every one of them.
// room.js marks the parts of the original that a version replaces (ctx.mark).

const PI = Math.PI;
const helpers = (ctx) => {
  const { THREE } = ctx;
  return {
    B: (g, w, h, d, m, x, y, z, ry, r) => ctx.box(g, w, h, d, m, x, y, z, ry, r),
    C: (g, a, b, h, m, x, y, z, s) => ctx.cyl(g, a, b, h, m, x, y, z, s),
    S: (g, r, m, x, y, z, a, b, c) => ctx.sph(g, r, m, x, y, z, a, b, c),
    // a rod lying along x or z
    rod: (g, r, len, m, x, y, z, axis = 'x') => { const c = ctx.cyl(g, r, r, len, m, x, y, z, 14); if (axis === 'x') c.rotation.z = PI / 2; else c.rotation.x = PI / 2; return c; },
    ring: (g, r, t, m, x, y, z, arc = PI * 2) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, t, 10, 44, arc), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; },
    legs: (g, x, z, h, m, r = 0.03, cx = 0, cz = 0, y0 = 0) => [[-x, -z], [x, -z], [-x, z], [x, z]].forEach(([a, b]) => ctx.cyl(g, r, r * 0.75, h, m, cx + a, y0 + h / 2, cz + b, 12)),
  };
};

export const VARIANTS = {
  sofa: {
    rolls(ctx, g, s, h) {
      h.B(g, 3.1, 0.36, 1.2, s.cloth, 0, 0.3, 0, 0, 0.08); h.B(g, 2.7, 0.7, 0.28, s.cloth, 0, 0.8, -0.46, 0, 0.1); h.rod(g, 0.17, 2.8, s.cloth, 0, 1.13, -0.48);
      [-1.42, 1.42].forEach((x) => { h.B(g, 0.26, 0.5, 1.16, s.cloth, x, 0.5, 0, 0, 0.06); h.rod(g, 0.2, 1.2, s.cloth, x, 0.74, 0, 'z'); h.C(g, 0.09, 0.09, 0.02, s.accent, x, 0.74, 0.61, 20).rotation.x = PI / 2; });
      h.legs(g, 1.42, 0.48, 0.14, s.wood, 0.05);
    },
    wood(ctx, g, s, h) {
      h.B(g, 3.1, 0.1, 1.15, s.wood, 0, 0.34, 0); [-1.5, 1.5].forEach((x) => { h.B(g, 0.09, 0.06, 1.15, s.wood, x, 0.86, 0.02); [-0.5, 0.5].forEach((z) => h.B(g, 0.08, 0.86, 0.08, s.wood, x, 0.43, z)); });
      for (let i = 0; i < 11; i++) h.B(g, 0.05, 0.6, 0.04, s.wood, -1.4 + i * 0.28, 0.85, -0.55); h.B(g, 3.0, 0.08, 0.06, s.wood, 0, 1.15, -0.55);
      [-0.7, 0.7].forEach((x) => { h.B(g, 1.36, 0.52, 0.2, s.cloth, x, 0.86, -0.42, 0, 0.08).rotation.x = -0.12; });
    },
    leather(ctx, g, s, h) {
      h.B(g, 3.2, 0.3, 1.2, s.cloth, 0, 0.34, 0, 0, 0.04); [-1.44, 1.44].forEach((x) => h.B(g, 0.3, 0.52, 1.22, s.cloth, x, 0.58, 0, 0, 0.05));
      [-0.92, 0, 0.92].forEach((x) => { h.B(g, 0.9, 0.62, 0.26, s.cloth, x, 0.84, -0.46, 0, 0.06); [-0.2, 0.2].forEach((a) => [0.72, 0.96].forEach((y) => h.S(g, 0.022, s.metal, x + a, y, -0.325))); });
      h.legs(g, 1.45, 0.5, 0.19, s.metal, 0.035);
    },
    daybed(ctx, g, s, h) {
      h.B(g, 3.2, 0.14, 1.25, s.wood, 0, 0.2, 0); h.legs(g, 1.4, 0.5, 0.14, s.wood, 0.06); h.B(g, 3.0, 0.26, 1.15, s.cloth, 0, 0.4, 0, 0, 0.08);
      [-1.4, 1.4].forEach((x) => h.rod(g, 0.18, 1.1, s.accentCloth, x, 0.72, 0, 'z')); [-0.9, 0, 0.9].forEach((x, i) => { h.B(g, 0.8, 0.6, 0.24, i === 1 ? s.accentCloth : s.cloth, x, 0.86, -0.44, 0, 0.1).rotation.x = -0.14; }); h.B(g, 3.2, 0.5, 0.06, s.wood, 0, 0.5, -0.6);
    },
    cloud(ctx, g, s, h) {
      h.B(g, 3.1, 0.42, 1.2, s.cloth, 0, 0.29, 0, 0, 0.2); [-1.15, -0.4, 0.4, 1.15].forEach((x) => h.S(g, 0.42, s.cloth, x, 0.83, -0.42, 1.12, 0.95, 0.55));
      [-1.42, 1.42].forEach((x) => h.S(g, 0.34, s.cloth, x, 0.62, 0.02, 0.62, 0.85, 1.72));
    },
  },
  bed: {
    canopy(ctx, g, s, h) {
      h.B(g, 1.9, 0.26, 3.2, s.wood, -0.35, 0.26, -2.25); [-1.27, 0.57].forEach((x) => { [-3.84, -0.7].forEach((z) => { h.C(g, 0.045, 0.05, 2.5, s.wood, x, 1.25, z); h.S(g, 0.07, s.wood, x, 2.54, z); }); h.B(g, 0.06, 0.06, 3.14, s.wood, x, 2.46, -2.27); });
      [-3.84, -0.7].forEach((z) => h.B(g, 1.84, 0.06, 0.06, s.wood, -0.35, 2.46, z)); h.B(g, 1.8, 0.7, 0.08, s.wood, -0.35, 0.85, -3.86);
      const veil = ctx.std(0xffffff, 1, { side: ctx.THREE.DoubleSide, transparent: true, opacity: 0.8 });
      const drape = (w, x, z, ry) => { const geo = new ctx.THREE.PlaneGeometry(w, 2.1, 14, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.03); geo.computeVertexNormals(); const m = new ctx.THREE.Mesh(geo, veil); m.position.set(x, 1.4, z); m.rotation.y = ry; g.add(m); };
      drape(0.5, -1.27, -3.6, PI / 2); drape(0.5, 0.57, -3.6, PI / 2); drape(1.8, -0.35, -3.8, 0); drape(0.3, 0.57, -0.85, PI / 2); drape(0.3, -1.27, -0.82, PI / 2);
    },
    low(ctx, g, s, h) {
      h.B(g, 2.05, 0.16, 3.3, s.wood, -0.35, 0.2, -2.2); h.B(g, 1.6, 0.14, 2.9, s.dark, -0.35, 0.08, -2.25); h.B(g, 2.05, 0.55, 0.08, s.wood, -0.35, 0.6, -3.9);
      for (let i = 0; i < 9; i++) h.B(g, 0.05, 0.5, 0.03, s.dark, -1.27 + i * 0.23, 0.6, -3.85);
    },
    iron(ctx, g, s, h) {
      const m = s.metal; h.B(g, 1.85, 0.1, 3.1, m, -0.35, 0.3, -2.25); [[-3.86, 1.3], [-0.68, 0.72]].forEach(([z, top]) => {
        [-1.26, 0.56].forEach((x) => { h.C(g, 0.035, 0.035, top, m, x, top / 2, z); h.S(g, 0.06, s.accent, x, top + 0.04, z); });
        h.rod(g, 0.028, 1.82, m, -0.35, top - 0.06, z); h.rod(g, 0.022, 1.82, m, -0.35, 0.42, z); for (let i = 1; i < 8; i++) h.C(g, 0.014, 0.014, top - 0.48, m, -1.26 + i * 0.2275, 0.42 + (top - 0.48) / 2, z);
      });
    },
    round(ctx, g, s, h) {
      h.B(g, 1.92, 0.36, 3.2, s.cloth, -0.35, 0.24, -2.25, 0, 0.1);
      const arch = h.C(g, 0.95, 0.95, 0.16, s.cloth, -0.35, 0.62, -3.88, 44); arch.rotation.x = PI / 2;
      for (let i = 0; i < 7; i++) { const a = PI * i / 6, r = 0.72; h.S(g, 0.025, s.accent, -0.35 + Math.cos(a) * r, 0.62 + Math.sin(a) * r, -3.8); }
    },
    house(ctx, g, s, h) {
      h.B(g, 1.9, 0.26, 3.2, s.wood, -0.35, 0.26, -2.25); [-3.84, -0.7].forEach((z) => {
        [-1.27, 0.57].forEach((x) => h.B(g, 0.07, 1.75, 0.07, s.wood, x, 0.87, z)); h.B(g, 1.84, 0.07, 0.07, s.wood, -0.35, 1.72, z);
        [-1, 1].forEach((q) => { h.B(g, 1.2, 0.07, 0.07, s.wood, -0.35 + q * 0.47, 2.07, z).rotation.z = -q * 0.68; });
      });
      h.B(g, 0.07, 0.07, 3.2, s.wood, -0.35, 2.44, -2.27); [-1.27, 0.57].forEach((x) => h.B(g, 0.07, 0.07, 3.2, s.wood, x, 1.72, -2.27)); h.B(g, 1.8, 0.5, 0.06, s.wood, -0.35, 0.75, -3.86);
      for (let i = 0; i < 9; i++) h.S(g, 0.04, ctx.bulbMat, 0.57 - 0.92 * Math.min(1, i / 4.5) - (i > 4.5 ? 0.92 * (i - 4.5) / 4.5 : 0), 1.7 + 0.72 * (1 - Math.abs(i - 4.5) / 4.5), -0.63);
    },
    bookcase(ctx, g, s, h) {
      h.B(g, 1.9, 0.38, 3.2, s.wood, -0.35, 0.22, -2.25); [-2.9, -1.9, -0.95].forEach((z) => { [-1.31, 0.61].forEach((x) => h.S(g, 0.03, s.metal, x, 0.22, z)); });
      h.B(g, 1.9, 1.5, 0.05, s.wood, -0.35, 0.75, -4.0); [0.95, 1.48].forEach((y) => h.B(g, 1.9, 0.05, 0.24, s.wood, -0.35, y, -3.9)); [-1.28, 0.58].forEach((x) => h.B(g, 0.05, 1.5, 0.24, s.wood, x, 0.75, -3.9));
      for (let i = 0; i < 11; i++) { const k = 0.28 + (i * 37 % 13) / 100; h.B(g, 0.07, k, 0.15, ctx.std([0xa9bf9b, 0xe3cda4, 0xd9a08a, 0x9db8c4][i % 4], 0.9), -1.15 + i * 0.09, 0.98 + k / 2, -3.9); } ctx.plant(g, 0.3, 0.97, -3.9, 0.6);
    },
  },
  armchair: {
    lounge(ctx, g, s, h) {
      h.B(g, 1.02, 0.16, 0.9, s.cloth, 0, 0.49, 0.04, 0, 0.07); h.B(g, 1.02, 0.8, 0.18, s.cloth, 0, 0.94, -0.42, 0, 0.08).rotation.x = -0.16;
      [-0.62, 0.62].forEach((x) => { h.B(g, 0.09, 0.05, 0.98, s.wood, x, 0.82, 0); [-0.42, 0.42].forEach((z) => h.B(g, 0.07, 0.82, 0.07, s.wood, x, 0.41, z)); }); h.B(g, 1.24, 0.07, 0.07, s.wood, 0, 0.36, 0.42); h.B(g, 1.24, 0.07, 0.07, s.wood, 0, 0.36, -0.42);
    },
    wing(ctx, g, s, h) {
      h.B(g, 1.4, 0.34, 1.0, s.cloth, 0, 0.34, 0, 0, 0.08); h.B(g, 1.02, 0.18, 0.78, s.cloth, 0, 0.49, 0.06, 0, 0.08); h.B(g, 1.3, 1.35, 0.24, s.cloth, 0, 1.0, -0.44, 0, 0.11);
      [-1, 1].forEach((q) => { h.B(g, 0.22, 0.42, 0.95, s.cloth, q * 0.63, 0.62, 0.02, 0, 0.1); h.B(g, 0.16, 0.7, 0.4, s.cloth, q * 0.63, 1.22, -0.26, 0, 0.07); }); h.legs(g, 0.56, 0.38, 0.18, s.wood, 0.04);
    },
    beanbag(ctx, g, s, h) {
      h.S(g, 0.72, s.cloth, 0, 0.32, 0, 1.08, 0.46, 0.86); h.S(g, 0.5, s.cloth, 0, 0.72, -0.4, 1.15, 0.9, 0.5); [-0.62, 0.62].forEach((x) => h.S(g, 0.27, s.cloth, x, 0.55, 0.02, 0.7, 0.85, 1.5)); h.B(g, 0.9, 0.14, 0.7, s.cloth, 0, 0.5, 0.05, 0, 0.06);
    },
    egg(ctx, g, s, h) {
      const m = s.cloth.clone(); m.side = ctx.THREE.DoubleSide;
      const shell = new ctx.THREE.Mesh(new ctx.THREE.SphereGeometry(0.86, 34, 22, PI, PI, 0.42, 2.0), m); shell.position.set(0, 1.0, 0.1); shell.scale.set(1, 1.12, 0.82); shell.castShadow = true; g.add(shell);
      h.B(g, 1.1, 0.2, 0.86, s.cloth, 0, 0.48, 0.04, 0, 0.09); h.C(g, 0.06, 0.06, 0.36, s.metal, 0, 0.2, 0); h.C(g, 0.45, 0.5, 0.05, s.metal, 0, 0.03, 0, 32);
    },
    rocker(ctx, g, s, h) {
      h.B(g, 1.04, 0.1, 0.86, s.wood, 0, 0.44, 0.04); h.B(g, 0.98, 0.12, 0.8, s.accentCloth, 0, 0.53, 0.05, 0, 0.05); for (let i = 0; i < 7; i++) h.B(g, 0.05, 1.0, 0.035, s.wood, -0.48 + i * 0.16, 1.0, -0.44).rotation.x = -0.13; h.B(g, 1.16, 0.16, 0.06, s.wood, 0, 1.52, -0.51);
      [-0.6, 0.6].forEach((x) => { h.B(g, 0.09, 0.05, 0.92, s.wood, x, 0.84, 0); [-0.36, 0.36].forEach((z) => h.C(g, 0.03, 0.03, 0.72, s.wood, x, 0.48, z)); const r = h.ring(g, 1.5, 0.035, s.wood, x, 1.54, 0, 0.86); r.rotation.set(0, PI / 2, 0); r.rotation.z = 0; r.geometry.rotateZ(-PI / 2 - 0.43); });
    },
  },
  table: {
    square(ctx, g, s, h) { h.B(g, 0.82, 0.05, 0.82, s.wood, 0, 0.44, 0); h.B(g, 0.7, 0.04, 0.7, s.wood, 0, 0.18, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => h.B(g, 0.05, 0.43, 0.05, s.metal, a * 0.37, 0.215, b * 0.37)); },
    trunk(ctx, g, s, h) { h.B(g, 0.88, 0.4, 0.6, s.dark, 0, 0.24, 0); [-0.28, 0.28].forEach((x) => h.B(g, 0.06, 0.42, 0.62, s.wood, x, 0.24, 0)); h.B(g, 0.1, 0.09, 0.02, s.metal, 0, 0.3, 0.31); },
    drum(ctx, g, s, h) { h.C(g, 0.44, 0.4, 0.4, s.accent, 0, 0.22, 0, 36); h.C(g, 0.45, 0.45, 0.04, s.wood, 0, 0.44, 0, 36); },
    kotatsu(ctx, g, s, h) { h.B(g, 0.9, 0.3, 0.86, s.accentCloth, 0, 0.18, 0, 0, 0.08); h.B(g, 0.84, 0.05, 0.8, s.wood, 0, 0.4, 0); h.S(g, 0.05, ctx.std(0xf0923a, 0.7), 0.12, 0.47, 0.16); h.S(g, 0.05, ctx.std(0xf0923a, 0.7), 0.02, 0.47, 0.22); },
    glass(ctx, g, s, h) { const gl = ctx.std(0xcfe5ea, 0.1, { transparent: true, opacity: 0.55 }); h.C(g, 0.45, 0.45, 0.03, gl, 0, 0.45, 0, 40); h.ring(g, 0.45, 0.018, s.metal, 0, 0.44, 0).rotation.x = PI / 2; h.ring(g, 0.3, 0.018, s.metal, 0, 0.04, 0).rotation.x = PI / 2; for (let i = 0; i < 4; i++) { const a = i * PI / 2; h.C(g, 0.014, 0.014, 0.44, s.metal, Math.cos(a) * 0.37, 0.24, Math.sin(a) * 0.37); } },
    twins(ctx, g, s, h) { h.C(g, 0.32, 0.32, 0.04, s.wood, -0.12, 0.46, 0.05, 32); h.C(g, 0.05, 0.16, 0.44, s.dark, -0.12, 0.23, 0.05); h.C(g, 0.24, 0.24, 0.04, s.accent, 0.24, 0.32, -0.16, 32); h.C(g, 0.04, 0.13, 0.3, s.dark, 0.24, 0.16, -0.16); },
  },
  // the screen (ctx.tvPanel) stays; these change what it stands on and in
  tv: {
    retro(ctx, g, s, h) {
      h.B(g, 1.9, 0.5, 0.52, s.wood, 0, 0.42, 0); h.legs(g, 0.85, 0.18, 0.2, s.dark, 0.03); [-0.5, 0.5].forEach((x) => h.B(g, 0.8, 0.36, 0.02, s.dark, x, 0.42, -0.27));
      h.B(g, 1.62, 1.1, 0.42, s.accent, 0, 1.22, 0.14, 0, 0.12); h.B(g, 1.3, 0.7, 0.08, s.dark, 0, 1.2, 0.36); ctx.tvPanel.scale.set(0.66, 0.8, 1); ctx.tvPanel.position.set(0.12, 1.22, -0.05);
      [-1, 1].forEach((q) => { const a = h.C(g, 0.01, 0.01, 0.55, s.metal, q * 0.14, 2.0, 0.14); a.rotation.z = -q * 0.45; h.S(g, 0.025, s.metal, q * 0.26, 2.24, 0.14); }); [1.4, 1.2].forEach((y) => h.C(g, 0.05, 0.05, 0.04, s.metal, -0.66, y, -0.08).rotation.x = PI / 2);
    },
    easel(ctx, g, s, h) {
      ctx.tvPanel.position.y = 1.2; [-1, 1].forEach((q) => { h.C(g, 0.03, 0.022, 1.75, s.wood, q * 0.5, 0.86, 0.06).rotation.z = q * 0.2; }); h.C(g, 0.03, 0.022, 1.6, s.wood, 0, 0.78, 0.2).rotation.x = -0.16; h.B(g, 1.2, 0.05, 0.12, s.wood, 0, 0.58, 0.04);
      ctx.plant(g, -1.1, 0, 0.05, 1.5, 0xe8d9bd); h.C(g, 0.18, 0.16, 0.5, s.cloth, 1.12, 0.25, 0.05, 24);
    },
    screen(ctx, g, s, h) {
      ctx.tvPanel.scale.set(1.2, 1.12, 0.4); ctx.tvPanel.position.set(0, 1.18, 0); h.rod(g, 0.05, 2.5, s.metal, 0, 1.86, 0); [-1, 1].forEach((q) => { h.C(g, 0.022, 0.022, 1.86, s.metal, q * 1.22, 0.93, 0); h.B(g, 0.05, 0.03, 0.56, s.metal, q * 1.22, 0.02, 0); });
      ctx.tvBackMat.color.set(0xf2efe8); ctx.ventMat.color.set(0xe6e2d8);
    },
    media(ctx, g, s, h) {
      h.B(g, 2.8, 0.3, 0.5, s.dark, 0, 0.24, 0); for (let i = 0; i < 28; i++) h.B(g, 0.04, 0.24, 0.02, s.wood, -1.35 + i * 0.1, 0.24, 0.26); h.B(g, 2.86, 0.05, 0.56, s.wood, 0, 0.42, 0); h.B(g, 0.5, 0.05, 0.3, s.metal, 0, 0.47, 0); h.B(g, 0.14, 0.3, 0.08, s.metal, 0, 0.6, 0.03);
      [-1.2, 1.2].forEach((x) => { h.B(g, 0.3, 0.7, 0.3, s.dark, x, 0.79, 0); [0.65, 0.92].forEach((y) => h.C(g, 0.09, 0.09, 0.02, s.metal, x, y, -0.16).rotation.x = PI / 2); });
    },
    bench(ctx, g, s, h) {
      h.B(g, 2.7, 0.07, 0.5, s.wood, 0, 0.5, 0); h.legs(g, 1.2, 0.18, 0.47, s.metal, 0.025); [[-1.05, 0xd9a08a], [-0.98, 0xa9bf9b]].forEach(([x, c], i) => h.B(g, 0.42, 0.06, 0.32, ctx.std(c, 0.9), x, 0.57 + i * 0.06, 0, i * 0.2));
      h.B(g, 0.16, 0.24, 0.09, s.metal, 0, 0.62, 0.03); h.B(g, 0.7, 0.04, 0.32, s.metal, 0, 0.56, 0); h.C(g, 0.2, 0.17, 0.3, ctx.std(0xd9b98c), -0.7, 0.18, 0, 20); h.C(g, 0.2, 0.17, 0.3, ctx.std(0xd9b98c), 0.7, 0.18, 0, 20); ctx.plant(g, 1.12, 0.54, 0, 0.85);
    },
  },
  desk: {
    trestle(ctx, g, s, h) { h.B(g, 1.15, 0.07, 2.5, s.wood, -5.05, 0.82, -2); [-3.0, -1.0].forEach((z) => { [-0.36, 0.36].forEach((x) => { h.B(g, 0.06, 0.8, 0.07, s.wood, -5.05 + x, 0.4, z).rotation.z = x > 0 ? 0.16 : -0.16; }); h.B(g, 0.6, 0.05, 0.06, s.wood, -5.05, 0.3, z); }); },
    drawers(ctx, g, s, h) { h.B(g, 1.15, 0.08, 2.5, s.wood, -5.05, 0.82, -2); h.B(g, 0.95, 0.76, 0.55, s.wood, -5.1, 0.4, -3.0); [0.2, 0.42, 0.64].forEach((y) => { h.B(g, 0.02, 0.18, 0.46, s.light, -4.62, y, -3.0); h.S(g, 0.025, s.metal, -4.6, y, -3.0); }); [-0.35, 0.35].forEach((x) => h.B(g, 0.07, 0.78, 0.07, s.wood, -5.1 + x, 0.4, -0.85)); },
    pipe(ctx, g, s, h) { h.B(g, 1.15, 0.09, 2.5, s.dark, -5.05, 0.81, -2); [-3.0, -1.0].forEach((z) => { [-0.42, 0.42].forEach((x) => h.C(g, 0.03, 0.03, 0.76, s.metal, -5.05 + x, 0.38, z)); h.rod(g, 0.025, 0.84, s.metal, -5.05, 0.16, z); }); h.rod(g, 0.025, 2.0, s.metal, -5.45, 0.16, -2, 'z'); },
    curve(ctx, g, s, h) { h.C(g, 0.56, 0.56, 0.07, s.light, -5.07, 0.82, -2.75, 32); h.C(g, 0.56, 0.56, 0.07, s.light, -5.07, 0.82, -1.25, 32); h.B(g, 1.1, 0.07, 1.5, s.light, -5.07, 0.82, -2); [-2.75, -1.25].forEach((z) => h.C(g, 0.07, 0.2, 0.8, s.accent, -5.07, 0.4, z, 24)); },
  },
  deskThings: {
    screen(ctx, g, s, h) { h.B(g, 0.05, 0.62, 1.15, ctx.M.black, -5.42, 1.32, -2.05); const m = new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(1.07, 0.54), ctx.laptopScreenMat); m.position.set(-5.39, 1.32, -2.05); m.rotation.y = PI / 2; g.add(m); h.C(g, 0.04, 0.04, 0.2, s.metal, -5.44, 0.95, -2.05); h.B(g, 0.24, 0.02, 0.4, s.metal, -5.42, 0.87, -2.05); [-3.0, -1.1].forEach((z) => h.B(g, 0.2, 0.34, 0.18, ctx.M.black, -5.38, 1.03, z)); h.C(g, 0.055, 0.05, 0.11, ctx.M.ceramic, -4.8, 0.91, -1.3); },
    artist(ctx, g, s, h) { [0, 1, 2, 3, 4].forEach((i) => { h.C(g, 0.008, 0.008, 0.26, [s.accent, s.wood, ctx.M.greenDark, s.metal, s.dark][i], -5.4 + (i % 3) * 0.03, 1.04, -1.1 + i * 0.02).rotation.z = (i - 2) * 0.1; }); h.C(g, 0.07, 0.06, 0.16, ctx.M.ceramic, -5.38, 0.94, -1.08); h.B(g, 0.5, 0.015, 0.7, ctx.M.white, -4.86, 0.865, -1.25, 0.15); [0xe8a56b, 0x7fa9bd, 0xa9bf9b, 0xe3bf62, 0xc77b8f].forEach((c, i) => h.C(g, 0.045, 0.045, 0.05, ctx.std(c, 0.6), -5.3 + (i % 2) * 0.12, 0.88, -3.12 + i * 0.1)); h.B(g, 0.04, 0.66, 0.5, ctx.M.white, -5.45, 1.2, -2.95).rotation.z = 0.12; },
    writer(ctx, g, s, h) { [0, 1, 2, 3].forEach((i) => h.B(g, 0.34 - i * 0.02, 0.055, 0.46, ctx.std([0xd9a08a, 0xa9bf9b, 0x9db8c4, 0xe3cda4][i], 0.9), -5.2, 0.885 + i * 0.056, -1.1, i * 0.12)); h.C(g, 0.12, 0.14, 0.03, s.metal, -5.35, 0.87, -3.05); h.C(g, 0.015, 0.015, 0.4, s.metal, -5.35, 1.07, -3.05); const sh = h.rod(g, 0.09, 0.36, ctx.std(0x5f9a7c, 0.4, { emissive: 0x2f6a4c, emissiveIntensity: 0.3 }), -5.28, 1.28, -3.05, 'z'); sh.scale.set(1, 1, 0.7); h.B(g, 0.42, 0.02, 0.32, ctx.M.white, -4.85, 0.866, -2.8, 0.2); },
    green(ctx, g) { ctx.plant(g, -5.35, 0.86, -3.05, 1.0); ctx.plant(g, -5.3, 0.86, -1.1, 0.9, 0xd9a08a); ctx.plant(g, -5.05, 0.86, -0.95, 0.6, 0x9db8c4); ctx.cyl(g, 0.055, 0.05, 0.11, ctx.M.ceramic, -4.82, 0.91, -2.85); },
  },
  chair: {
    wood(ctx, g, s, h) { h.B(g, 0.8, 0.08, 0.92, s.wood, 0, 0.45, 0); h.B(g, 0.74, 0.07, 0.86, s.accentCloth, 0, 0.51, 0, 0, 0.03); [-0.38, 0.38].forEach((z) => { h.B(g, 0.06, 1.05, 0.06, s.wood, 0.42, 0.95, z).rotation.z = -0.08; }); [0.85, 1.1, 1.35].forEach((y) => h.B(g, 0.04, 0.12, 0.8, s.wood, 0.44 + (y - 0.85) * 0.08, y, 0)); [[-0.34, -0.4], [0.34, -0.4], [-0.34, 0.4], [0.34, 0.4]].forEach(([x, z]) => h.C(g, 0.032, 0.026, 0.44, s.wood, x, 0.22, z)); },
    shell(ctx, g, s, h) { h.B(g, 0.82, 0.12, 0.92, s.accent, 0, 0.47, 0, 0, 0.05); h.B(g, 0.12, 0.72, 0.9, s.accent, 0.42, 0.86, 0, 0, 0.05).rotation.z = -0.14; [[-0.3, -0.36], [0.3, -0.36], [-0.3, 0.36], [0.3, 0.36]].forEach(([x, z]) => h.C(g, 0.026, 0.02, 0.44, s.wood, x, 0.21, z)); },
    racer(ctx, g, s, h) { h.B(g, 0.82, 0.14, 0.9, s.dark, 0, 0.47, 0, 0, 0.05); h.B(g, 0.16, 1.2, 0.8, s.dark, 0.44, 1.08, 0, 0, 0.07).rotation.z = -0.1; [-0.24, 0.24].forEach((z) => { h.B(g, 0.04, 1.1, 0.08, s.accent, 0.35, 1.08, z).rotation.z = -0.1; }); [-0.82, 0.82].forEach((z) => h.B(g, 0.5, 0.06, 0.1, s.dark, 0, 0.7, z)); h.C(g, 0.05, 0.05, 0.4, s.metal, 0.05, 0.22, 0); h.C(g, 0.38, 0.42, 0.05, s.metal, 0.05, 0.05, 0, 5); },
  },
  lamp: { // around (5.15, -1.2), light at 1.75
    arc(ctx, g, s, h) { h.C(g, 0.17, 0.2, 0.06, s.metal, 5.35, 0.04, -1.4, 28); h.C(g, 0.02, 0.02, 1.5, s.metal, 5.35, 0.78, -1.4); const r = h.ring(g, 0.26, 0.02, s.metal, 5.17, 1.53, -1.22, PI); r.rotation.y = PI * 0.25; h.S(g, 0.2, s.glow, 4.99, 1.5, -1.04, 1, 0.8, 1); },
    paper(ctx, g, s, h) { h.C(g, 0.02, 0.02, 1.9, s.dark, 5.15, 0.95, -1.2); h.C(g, 0.2, 0.24, 0.04, s.dark, 5.15, 0.03, -1.2, 24); h.S(g, 0.36, s.glow, 5.15, 1.7, -1.2, 1, 0.92, 1); for (let i = -2; i < 3; i++) h.ring(g, 0.362 * Math.cos(i * 0.42), 0.005, s.wood, 5.15, 1.7 + i * 0.13, -1.2).rotation.x = PI / 2; },
    mushroom(ctx, g, s, h) { h.C(g, 0.09, 0.18, 0.95, ctx.M.ceramic, 5.15, 0.48, -1.2, 28); h.S(g, 0.4, s.glowAccent, 5.15, 0.95, -1.2, 1, 0.72, 1); [[0.2, 0.22, 0.1], [-0.18, 0.2, 0.2], [0.05, 0.27, -0.12]].forEach(([x, y, z]) => h.S(g, 0.05, ctx.M.white, 5.15 + x, 0.95 + y, -1.2 + z)); },
    globes(ctx, g, s, h) { h.C(g, 0.22, 0.24, 0.04, s.metal, 5.15, 0.03, -1.2, 24); h.C(g, 0.016, 0.016, 1.95, s.metal, 5.15, 0.98, -1.2); [[0.16, 1.9], [-0.18, 1.6], [0.17, 1.3]].forEach(([x, y]) => { h.rod(g, 0.01, Math.abs(x), s.metal, 5.15 + x / 2, y, -1.2); h.S(g, 0.13, s.glow, 5.15 + x, y, -1.2); }); },
    column(ctx, g, s, h) { h.B(g, 0.36, 1.7, 0.36, s.glow, 5.15, 0.9, -1.2); [-0.18, 0.18].forEach((x) => [-0.18, 0.18].forEach((z) => h.B(g, 0.03, 1.8, 0.03, s.wood, 5.15 + x, 0.9, -1.2 + z))); [0.06, 0.62, 1.18, 1.78].forEach((y) => h.B(g, 0.4, 0.03, 0.4, s.wood, 5.15, y, -1.2)); },
  },
  dining: { // around (-1.75, 3.4)
    square(ctx, g, s, h) { h.B(g, 1.05, 0.06, 1.05, s.wood, -1.75, 0.74, 3.4); h.legs(g, 0.44, 0.44, 0.72, s.wood, 0.035, -1.75, 3.4); [[-1, 0], [1, 0]].forEach(([a]) => { h.C(g, 0.23, 0.23, 0.07, s.accentCloth, -1.75 + a * 0.95, 0.47, 3.4, 26); h.legs(g, 0.14, 0.14, 0.44, s.wood, 0.02, -1.75 + a * 0.95, 3.4); }); ctx.plant(g, -1.75, 0.77, 3.4, 0.6); [[-0.25, 0.25], [0.25, -0.2]].forEach(([x, z]) => { h.C(g, 0.15, 0.13, 0.02, ctx.M.ceramic, -1.75 + x, 0.78, 3.4 + z, 26); }); },
    bistro(ctx, g, s, h) { h.C(g, 0.5, 0.5, 0.05, ctx.M.white, -1.75, 0.8, 3.4, 36); h.C(g, 0.035, 0.035, 0.76, s.metal, -1.75, 0.4, 3.4); h.C(g, 0.26, 0.3, 0.04, s.metal, -1.75, 0.03, 3.4, 28); [-1, 1].forEach((a) => { const x = -1.75 + a * 0.92; h.C(g, 0.24, 0.24, 0.05, s.accent, x, 0.48, 3.4, 26); h.legs(g, 0.15, 0.15, 0.46, s.metal, 0.014, x, 3.4); const b = h.ring(g, 0.24, 0.016, s.metal, x + a * 0.2, 0.72, 3.4, PI); b.rotation.y = PI / 2; }); h.C(g, 0.05, 0.05, 0.12, ctx.M.ceramic, -1.6, 0.88, 3.3); h.S(g, 0.09, ctx.std(0xe98aa0), -1.6, 1.02, 3.3); },
    benches(ctx, g, s, h) { h.B(g, 1.9, 0.08, 0.62, s.wood, -1.75, 0.74, 3.4); [-0.75, 0.75].forEach((x) => h.B(g, 0.08, 0.7, 0.5, s.wood, -1.75 + x, 0.36, 3.4)); [-1, 1].forEach((q) => { h.B(g, 1.7, 0.07, 0.24, s.wood, -1.75, 0.45, 3.4 + q * 0.5); [-0.65, 0.65].forEach((x) => h.B(g, 0.06, 0.42, 0.2, s.wood, -1.75 + x, 0.21, 3.4 + q * 0.5)); }); h.C(g, 0.16, 0.1, 0.09, ctx.M.ceramic, -1.75, 0.83, 3.4, 26); [[0, 0], [0.09, 0.03], [-0.06, 0.06]].forEach(([x, z], i) => h.S(g, 0.06, ctx.std([0xe8693a, 0xf2c14e, 0x9bbf6b][i], 0.6), -1.75 + x, 0.9, 3.4 + z)); },
  },
  shelf: { // around (-3.55, -3.82), 1.9 wide, 0.5 deep
    ladder(ctx, g, s, h) { [-0.8, 0.8].forEach((x) => { h.B(g, 0.06, 2.7, 0.06, s.wood, -3.55 + x, 1.34, -3.86).rotation.x = -0.09; }); [0.35, 0.85, 1.35, 1.85, 2.3].forEach((y, i) => { const d = 0.5 - i * 0.06; h.B(g, 1.6, 0.05, d, s.wood, -3.55, y, -4.07 + d / 2); books(ctx, g, -3.55 - 0.7, y + 0.025, -4.05 + d / 2, 0.55 + (i % 2) * 0.35, i, i % 2 ? 0 : 0.5); }); ctx.plant(g, -3.05, 2.32, -3.95, 0.7); ctx.plant(g, -4.05, 1.37, -3.88, 0.6); },
    cubes(ctx, g, s, h) { const c = [s.accent, s.light, s.wood, s.cloth, s.light, s.accent, s.wood, s.light]; let i = 0; [[-0.62, 0.3], [0, 0.3], [0.62, 0.3], [-0.31, 0.9], [0.31, 0.9], [-0.62, 1.5], [0, 1.5], [0.31, 2.1]].forEach(([x, y]) => { const m = c[i++]; [[0, 0.28, 0.6, 0.04], [0, -0.28, 0.6, 0.04]].forEach(([a, b, w, k]) => h.B(g, w, k, 0.44, m, -3.55 + x + a, y + b, -3.86)); [-0.28, 0.28].forEach((a) => h.B(g, 0.04, 0.6, 0.44, m, -3.55 + x + a, y, -3.86)); h.B(g, 0.58, 0.58, 0.02, ctx.M.white, -3.55 + x, y, -4.06); if (i % 3 === 0) ctx.plant(g, -3.55 + x, y - 0.26, -3.86, 0.75); else books(ctx, g, -3.55 + x - 0.22, y - 0.26, -3.86, 0.4, i, 0); }); },
    pipe(ctx, g, s, h) { [-0.88, 0.88].forEach((x) => [-4.04, -3.62].forEach((z) => h.C(g, 0.025, 0.025, 2.6, s.metal, -3.55 + x, 1.3, z))); [0.25, 0.9, 1.55, 2.2].forEach((y, i) => { h.B(g, 1.84, 0.07, 0.48, s.dark, -3.55, y, -3.83); books(ctx, g, -3.55 - 0.78 + (i % 2) * 0.7, y + 0.035, -3.83, 0.75, i + 5, 0); if (i % 2) h.B(g, 0.4, 0.28, 0.34, ctx.std(0xd9b98c), -4.1, y + 0.18, -3.83); else ctx.plant(g, -2.95, y + 0.03, -3.83, 0.75); }); },
    glass(ctx, g, s, h) { h.B(g, 1.86, 2.4, 0.04, s.wood, -3.55, 1.25, -4.06); [-0.92, 0, 0.92].forEach((x) => h.B(g, 0.06, 2.4, 0.46, s.wood, -3.55 + x, 1.25, -3.84)); [0.08, 0.82, 1.3, 1.78, 2.44].forEach((y) => h.B(g, 1.88, 0.05, 0.46, s.wood, -3.55, y, -3.84)); h.B(g, 1.84, 0.68, 0.04, s.light, -3.55, 0.45, -3.6); [-0.1, 0.1].forEach((x) => h.S(g, 0.03, s.metal, -3.55 + x, 0.45, -3.56)); const gl = ctx.std(0xdcecee, 0.1, { transparent: true, opacity: 0.25 }); h.B(g, 1.8, 1.58, 0.02, gl, -3.55, 1.63, -3.6).castShadow = false; [0.86, 1.34, 1.82].forEach((y, k) => { for (let i = 0; i < 7; i++) if ((i * 5 + k) % 4) h.C(g, 0.08, 0.05, 0.1 + ((i + k) % 3) * 0.05, [ctx.M.ceramic, s.accent, ctx.std(0x9db8c4, 0.4)][(i + k) % 3], -4.3 + i * 0.25, y + 0.09, -3.85); }); },
  },
  cab: { // around (3.68, -3.83), 3.55 wide
    dresser(ctx, g, s, h) { h.B(g, 2.0, 0.92, 0.5, s.wood, 3.1, 0.56, -3.82); [0.3, 0.58, 0.86].forEach((y) => [-0.49, 0.49].forEach((x) => { h.B(g, 0.92, 0.24, 0.03, s.light, 3.1 + x, y, -3.56); h.S(g, 0.03, s.metal, 3.1 + x, y, -3.53); })); h.legs(g, 0.9, 0.18, 0.1, s.dark, 0.035, 3.1, -3.82); ctx.plant(g, 2.4, 1.02, -3.82, 0.9); h.C(g, 0.3, 0.3, 0.03, ctx.M.metal, 3.3, 1.38, -3.95, 36).rotation.x = PI / 2; h.ring(g, 0.31, 0.03, s.wood, 3.3, 1.38, -3.94); h.C(g, 0.06, 0.08, 0.16, s.accent, 3.85, 1.1, -3.8); h.B(g, 1.1, 0.4, 0.46, s.cloth, 4.85, 0.24, -3.8, 0, 0.08); },
    slats(ctx, g, s, h) { h.B(g, 3.3, 0.62, 0.48, s.dark, 3.68, 0.5, -3.83); for (let i = 0; i < 33; i++) h.B(g, 0.05, 0.56, 0.03, s.wood, 2.08 + i * 0.1, 0.5, -3.58); h.B(g, 3.36, 0.05, 0.54, s.wood, 3.68, 0.83, -3.83); h.legs(g, 1.5, 0.17, 0.2, s.metal, 0.025, 3.68, -3.83); h.C(g, 0.1, 0.16, 0.42, s.accent, 2.5, 1.06, -3.85, 28); [0, 1, 2].forEach((i) => { h.C(g, 0.008, 0.008, 0.5, ctx.M.greenDark, 2.5 + (i - 1) * 0.05, 1.4, -3.85).rotation.z = (1 - i) * 0.2; h.S(g, 0.06, ctx.std(0xf6efe2), 2.5 + (i - 1) * 0.11, 1.66, -3.85); }); h.B(g, 0.5, 0.36, 0.06, s.wood, 4.7, 1.05, -3.98).rotation.x = -0.12; books(ctx, g, 3.4, 0.855, -3.85, 0.6, 3, 0); },
    crates(ctx, g, s, h) { [0, 1, 2, 3].forEach((i) => { const x = 2.3 + i * 0.86; [0, 0.42].forEach((y, k) => { if (k && i % 2) return; [[0, 0.02], [0, 0.4]].forEach(([, q]) => h.B(g, 0.8, 0.035, 0.46, s.wood, x, y + q + 0.02, -3.83)); [-0.39, 0.39].forEach((q) => h.B(g, 0.035, 0.42, 0.46, s.wood, x + q, y + 0.22, -3.83)); if ((i + k) % 2) h.B(g, 0.6, 0.26, 0.36, s.accentCloth, x, y + 0.17, -3.83, 0, 0.06); else books(ctx, g, x - 0.3, y + 0.05, -3.83, 0.55, i + k, 0); }); }); ctx.plant(g, 3.16, 0.44, -3.83, 0.9); ctx.plant(g, 4.88, 0.44, -3.83, 1.1, 0xd9a08a); },
  },
};
function books(ctx, g, x, y, z, w, n, lean) {
  let s = n * 7919 + 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const end = x + w; x < end;) { const a = 0.045 + r() * 0.045, b = 0.22 + r() * 0.14; ctx.box(g, a, b, 0.24, ctx.std(ctx.bookColors[(r() * 8) | 0], 0.9), x + a / 2, y + b / 2, z).rotation.z = lean && r() < 0.1 ? 0.1 : 0; x += a + 0.01; }
}

// Which versions go together. "o" is the original piece.
export const FURNITURE = {
  cozy: { sofa: ['o', 'cloud', 'rolls'], bed: ['o', 'round', 'bookcase'], armchair: ['o', 'wing', 'beanbag'], table: ['o', 'twins', 'drum'], tv: ['o', 'bench'], desk: ['o', 'curve'], chair: ['o', 'shell'], lamp: ['o', 'mushroom', 'globes'], dining: ['o', 'bistro'], shelf: ['o', 'ladder'], cab: ['o', 'crates'], kitchen: ['o', 'shaker', 'curtain'], metal: 0xc9a86a, cloth: 'boucle' },
  nordic: { sofa: ['wood', 'leather'], bed: ['low', 'house'], armchair: ['lounge', 'egg', 'wing'], table: ['twins', 'o', 'square'], tv: ['easel', 'bench'], desk: ['trestle', 'curve'], chair: ['shell', 'wood'], lamp: ['o', 'globes', 'arc'], dining: ['square', 'o'], shelf: ['ladder', 'cubes'], cab: ['slats', 'dresser'], kitchen: ['o', 'twotone'], metal: 0x3c4148, cloth: 'linen' },
  japanese: { sofa: ['daybed', 'wood'], bed: ['low'], armchair: ['lounge', 'rocker'], table: ['kotatsu', 'square'], tv: ['media', 'bench'], desk: ['trestle', 'drawers'], chair: ['wood'], lamp: ['paper', 'column'], dining: ['benches', 'square'], shelf: ['ladder', 'glass'], cab: ['slats'], kitchen: ['slats', 'o'], metal: 0x2c2a28, cloth: 'linen' },
  industrial: { sofa: ['leather'], bed: ['iron', 'low'], armchair: ['lounge', 'wing'], table: ['trunk', 'square'], tv: ['media', 'screen'], desk: ['pipe'], chair: ['wood', 'racer'], lamp: ['arc', 'o'], dining: ['benches', 'bistro'], shelf: ['pipe'], cab: ['crates', 'slats'], kitchen: ['steel', 'twotone'], metal: 0x34383d, cloth: 'leather' },
  retro: { sofa: ['rolls', 'leather'], bed: ['round', 'bookcase'], armchair: ['egg', 'lounge'], table: ['drum', 'glass', 'twins'], tv: ['retro'], desk: ['drawers', 'curve'], chair: ['shell'], lamp: ['mushroom', 'arc', 'globes'], dining: ['bistro'], shelf: ['cubes'], cab: ['dresser', 'slats'], kitchen: ['twotone', 'check'], metal: 0xc9ced4, cloth: 'velvet' },
  romantic: { sofa: ['rolls', 'cloud'], bed: ['canopy', 'iron'], armchair: ['wing', 'rocker'], table: ['glass', 'o'], tv: ['o', 'easel'], desk: ['drawers'], chair: ['wood', 'shell'], lamp: ['globes', 'o'], dining: ['bistro'], shelf: ['glass'], cab: ['dresser'], kitchen: ['shaker', 'curtain'], metal: 0xd6b36a, cloth: 'velvet' },
  modern: { sofa: ['leather', 'cloud'], bed: ['round', 'low'], armchair: ['egg', 'beanbag'], table: ['glass', 'drum'], tv: ['media', 'screen'], desk: ['curve', 'pipe'], chair: ['racer', 'shell'], lamp: ['arc', 'globes', 'column'], dining: ['bistro', 'square'], shelf: ['cubes', 'pipe'], cab: ['slats'], kitchen: ['steel', 'twotone'], metal: 0x9aa2ab, cloth: 'linen' },
  rustic: { sofa: ['wood', 'daybed'], bed: ['house', 'bookcase', 'canopy'], armchair: ['rocker', 'lounge'], table: ['trunk', 'square'], tv: ['bench', 'easel'], desk: ['trestle', 'drawers'], chair: ['wood'], lamp: ['o', 'column', 'paper'], dining: ['benches', 'square'], shelf: ['ladder', 'pipe'], cab: ['crates', 'dresser'], kitchen: ['curtain', 'shaker'], metal: 0x4a3f36, cloth: 'boucle' },
};

function kitchenFront(ctx, kind, s, h) {
  const g = ctx.kitchenGroup, x = -4.585, zs = [1.12, 1.94, 2.76];
  if (kind === 'o') return;
  ctx.marked.kitchenDoors.forEach((m) => m.removeFromParent());
  const door = (m, z, w = 0.7) => h.B(g, 0.03, 0.68, w, m, x, 0.44, z);
  if (kind === 'shaker') zs.forEach((z) => { door(ctx.M.white, z); h.B(g, 0.02, 0.5, 0.5, ctx.M.cream, x + 0.02, 0.44, z); h.S(g, 0.028, s.metal, x + 0.04, 0.66, z + 0.27); });
  if (kind === 'twotone') zs.forEach((z) => { door(ctx.M.sage, z); h.B(g, 0.025, 0.03, 0.34, s.metal, x + 0.03, 0.7, z); });
  if (kind === 'steel') zs.forEach((z) => { door(ctx.M.metal, z); h.rod(g, 0.014, 0.5, s.metal, x + 0.05, 0.68, z, 'z'); });
  if (kind === 'slats') for (let i = 0; i < 24; i++) h.B(g, 0.03, 0.7, 0.05, i % 2 ? ctx.M.wood : ctx.M.woodDark, x, 0.44, 0.78 + i * 0.105);
  if (kind === 'check') for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) h.B(g, 0.03, 0.21, 0.21, (i + k) % 2 ? ctx.M.sage : ctx.M.white, x, 0.22 + k * 0.22, 0.84 + i * 0.22, 0, 0.004);
  if (kind === 'curtain') { const geo = new ctx.THREE.PlaneGeometry(2.5, 0.68, 60, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 24) * 0.025); geo.computeVertexNormals(); const c = new ctx.THREE.Mesh(geo, s.pattern); c.position.set(x + 0.03, 0.46, 1.95); c.rotation.y = PI / 2; g.add(c); h.rod(g, 0.014, 2.6, s.metal, x + 0.04, 0.82, 1.95, 'z'); }
}

// Fabric patterns in the room's own colours.
function cloths(ctx, rnd) {
  const css = (c) => `#${c.getHexString()}`, C = ctx.THREE.Color, white = new C(0xffffff);
  const accent = ctx.M.sage.color, soft = css(accent.clone().lerp(white, 0.72)), mid = css(accent.clone().lerp(white, 0.35)), full = css(accent), paper = css(new C(ctx.style.colors.fabric || 0xfdf3e0).lerp(white, 0.35));
  const draw = {
    stripes: (g, w, h) => { g.fillStyle = mid; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, w / 9, h); },
    checks: (g, w, h) => { g.fillStyle = mid; g.globalAlpha = 0.45; for (let i = 0; i < 3; i++) { g.fillRect(i * w / 3, 0, w / 6, h); g.fillRect(0, i * h / 3, w, h / 6); } g.globalAlpha = 1; },
    dots: (g, w, h) => { g.fillStyle = full; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((i + (k % 2) / 2 + 0.25) * w / 4, (k + 0.5) * h / 4, w * 0.035, 0, 7); g.fill(); } },
    flowers: (g, w, h) => { for (let i = 0; i < 9; i++) { const x = ((i * 97) % 89 / 89 * 0.8 + 0.1) * w, y = ((i * 61) % 83 / 83 * 0.8 + 0.1) * h; g.fillStyle = i % 2 ? full : mid; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 9, y + Math.sin(k * 1.257) * 9, 7, 0, 7); g.fill(); } g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } },
    waves: (g, w, h) => { g.strokeStyle = mid; g.lineWidth = 7; for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, (k + 0.5) * h / 6 + Math.sin(x / w * PI * 4) * 9); g.stroke(); } },
    plain: () => {},
  };
  const names = Object.keys(draw), pick = () => names[Math.floor(rnd() * names.length)];
  const make = (name, base, rep) => new ctx.THREE.MeshStandardMaterial({ roughness: 1, side: ctx.THREE.DoubleSide, map: ctx.canvasTex(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); draw[name](g, w, h); }, rep, rep) });
  return { make, pick, soft, mid, full, paper };
}

function rug(ctx, rnd, k) {
  const { THREE } = ctx, z = ctx.zone('living'), kind = ['round', 'oval', 'square', 'square', 'hide'][Math.floor(rnd() * 5)], base = new THREE.Color(ctx.style.colors.rug || 0xecdcc2);
  const css = (c) => `#${c.getHexString()}`, line = css(ctx.M.sage.color.clone().lerp(base, 0.35)), deep = css(base.clone().multiplyScalar(0.78)), art = Math.floor(rnd() * 5);
  const map = ctx.canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = css(base); g.fillRect(0, 0, w, h); g.strokeStyle = line; g.fillStyle = line; g.lineWidth = 14;
    if (art === 0) for (const r of [0.45, 0.33, 0.2]) { g.beginPath(); g.arc(w / 2, h / 2, w * r, 0, 7); g.stroke(); }
    if (art === 1) { g.strokeRect(30, 30, w - 60, h - 60); g.lineWidth = 5; g.strokeRect(54, 54, w - 108, h - 108); g.fillStyle = deep; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { g.save(); g.translate(110 + i * 73, 110 + j * 73); g.rotate(PI / 4); g.fillRect(-12, -12, 24, 24); g.restore(); } }
    if (art === 2) for (let i = 0; i < 12; i++) { g.fillStyle = i % 3 === 0 ? line : deep; g.globalAlpha = i % 2 ? 0 : 0.55; g.fillRect(0, i * h / 12, w, h / 16); } g.globalAlpha = 1;
    if (art === 3) for (let i = 0; i < 24; i++) { g.globalAlpha = i % 2 ? 0.5 : 0; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, w * 0.7, i * PI / 12, (i + 1) * PI / 12); g.fill(); } g.globalAlpha = 1;
    if (art === 4) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { g.globalAlpha = 0.5; g.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } g.globalAlpha = 1;
  });
  const mat = new THREE.MeshStandardMaterial({ map, roughness: 1 });
  ctx.rug.removeFromParent();
  let geo, sx, sz;
  if (kind === 'square') { geo = new THREE.PlaneGeometry(2, 2); sx = 1.55; sz = 1.02; } else { geo = new THREE.CircleGeometry(1, 56); [sx, sz] = kind === 'round' ? [1.42, 1.42] : [1.75, 1.12]; }
  if (kind === 'hide') { const p = geo.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), r = 0.86 + 0.13 * Math.sin(a * 4 + 0.6) + 0.05 * Math.sin(a * 7); p.setXY(i, p.getX(i) * r, p.getY(i) * r); } }
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -PI / 2; m.scale.set(sx, sz, 1); m.position.set(1.55, 0.036, 2.42); m.receiveShadow = true; z.add(m); ctx.rug = m;
}

export function restyle(ctx, rnd) {
  const set = FURNITURE[ctx.style.furniture], h = helpers(ctx), pick = (l) => l[Math.floor(rnd() * l.length)], M = ctx.M, C = ctx.THREE.Color;
  const k = cloths(ctx, rnd), fabric = new C(ctx.style.colors.fabric || 0xf1e2cb), accentCloth = ctx.std(0xffffff, 1); accentCloth.color.copy(M.sage.color);
  const plain = (rough, dark = 0) => { const m = ctx.std(0xffffff, rough); m.color.copy(fabric).multiplyScalar(1 - dark); return m; };
  const leather = ctx.std(pick([0x8a5a3c, 0x5b4636, 0x6d3f33, 0x3f4a46]), 0.45), velvet = ctx.std(0xffffff, 0.75); velvet.color.copy(rnd() < 0.6 ? M.sage.color : fabric);
  const cloth = { boucle: M.boucle, linen: plain(0.95), leather, velvet }[set.cloth];
  const bedPattern = k.make(k.pick(), rnd() < 0.5 ? k.paper : k.soft, 2);
  const s = { cloth, accent: M.sage, accentCloth, wood: M.wood, light: M.woodLight, dark: M.woodDark, metal: ctx.std(set.metal, 0.35, { metalness: 0.7 }), pattern: k.make(pick(['stripes', 'checks', 'flowers', 'dots']), k.paper, 2),
    glow: ctx.std(0xfff0d4, 0.7, { emissive: 0xffd9a0, emissiveIntensity: 0.5 }), glowAccent: ctx.std(0xffffff, 0.6, { emissive: 0xffb27a, emissiveIntensity: 0.25 }) };
  s.glowAccent.color.copy(M.sage.color).lerp(new C(0xffffff), 0.2);
  const chosen = ctx.versions = {};
  const swap = (piece, groupOf, marks) => {
    const v = pick(set[piece] || ['o']); chosen[piece] = v;
    if (v === 'o') return v;
    marks.forEach((n) => ctx.marked[n].forEach((m) => m.removeFromParent()));
    VARIANTS[piece][v](ctx, groupOf, s, h);
    return v;
  };
  // the seat stays where it is, in the fabric of the new frame
  if (swap('sofa', ctx.sofaGroup, ['sofaBody', 'sofaLegs']) !== 'o') ctx.marked.sofaSeat.forEach((m) => { m.material = cloth; });
  swap('bed', ctx.bedGroup, ['bedFrame']);
  swap('armchair', ctx.readChair, ['armBody']);
  swap('table', ctx.tableGroup, ['table']);
  if (swap('tv', ctx.tvGroup, ['tvStand']) !== 'o') ctx.marked.cable.forEach((m) => m.removeFromParent());
  swap('desk', ctx.deskGroup, ['deskFrame']);
  swap('chair', ctx.chairGroup, ['chair']);
  swap('lamp', ctx.zone('lamp'), ['lamp']);
  swap('dining', ctx.zone('dining'), ['dining']);
  swap('shelf', ctx.zone('shelf'), ['shelf']);
  swap('cab', ctx.zone('cab'), ['cab']);
  const things = pick(['o', 'screen', 'artist', 'writer', 'green']); chosen.deskThings = things;
  if (things !== 'o') { ctx.marked.deskThings.forEach((m) => m.removeFromParent()); VARIANTS.deskThings[things](ctx, ctx.deskGroup, s, h); }
  chosen.kitchen = pick(set.kitchen); kitchenFront(ctx, chosen.kitchen, s, h);
  // counter, tiles and fridge
  if (rnd() < 0.6) M.counter.color.set(pick([0xf5f2ec, 0xd9d4cc, 0x5a5650, 0xc7a27a, 0xe9dfd2]));
  const tiles = rnd(), kw = ctx.kitchenWall;
  if (tiles < 0.7) {
    const c = [k.soft, k.mid, '#ffffff'], t = ctx.canvasTex(512, 256, (g, w, hh) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { g.fillStyle = tiles < 0.25 ? c[(i + j) % 2 ? 2 : 1] : tiles < 0.5 ? c[2] : c[(i * 7 + j * 3) % 3]; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); } });
    const m = new ctx.THREE.Mesh(new ctx.THREE.PlaneGeometry(3.3, 1), new ctx.THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })); m.position.set(-5.77, 1.45, 2.35); m.rotation.y = PI / 2; kw.add(m);
  }
  const cool = ctx.std(pick([0xeef1f4, 0xa8cfc4, 0xe9b9a6, 0xf0d58a, 0x9db8c4, 0x3f4449]), 0.35);
  ctx.marked.fridge[0].material = cool;
  if (Math.abs(ctx.turnOf('kitchen')) > 0.1 && rnd() < 0.7) { ctx.marked.fridge.forEach((m) => m.removeFromParent()); const f = ctx.kitchenGroup; h.B(f, 0.92, 1.95, 0.68, cool, -5.18, 1.0, 3.74, 0, 0.09); h.B(f, 0.02, 0.02, 0.62, s.metal, -4.72, 1.42, 3.74); [1.62, 1.15].forEach((y) => h.B(f, 0.04, 0.24, 0.04, s.metal, -4.69, y, 3.5)); chosen.fridge = 'tall'; }
  if (rnd() < 0.5) { h.B(kw, 0.5, 0.1, 0.8, s.metal, -5.52, 1.98, 2.55); h.B(kw, 0.28, 0.9, 0.3, s.metal, -5.62, 2.4, 2.55); ctx.marked.kitchenShelf.forEach((m) => { m.position.z -= 0.15; }); }
  // bedding, cushions, rug
  ctx.duvet.material = bedPattern; ctx.cushion1.material = k.make(k.pick(), k.mid, 1); ctx.marked.throw.forEach((m) => { m.material = rnd() < 0.5 ? accentCloth : M.knit; });
  if (rnd() < 0.6) M.blanket.color.set(rnd() < 0.5 ? k.mid : k.full);
  rug(ctx, rnd, k);
  // stools under the stove follow the wood, soft toys are not for everybody
  if (rnd() < 0.5) ctx.marked.toys.forEach((m) => m.removeFromParent());
}
