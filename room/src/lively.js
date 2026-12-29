// lively.js -- part of Muse Furball Room.
// What makes each activity move while she stays in one place: typing, turning
// pages, stirring and seasoning, a running TV picture, breathing in her sleep.
// On top of that come small moments now and then (looking up, a stretch, a
// laugh), so that it does not repeat like a loop.
// The base poses are in actions.js; this only adds to them.

const { sin, cos, PI, max, min, abs, floor } = Math;
const smooth = (x) => { const k = max(0, min(1, x)); return k * k * (3 - 2 * k); };
const noise = (n) => { const v = sin(n * 127.1 + 11.7) * 43758.5453; return v - floor(v); };
// A moment: rises to 1 and falls back once in every `every` seconds, at a
// different time in each round, and stays away in some rounds.
export function moment(t, every, len, id, chance = 0.8) {
  const round = floor(t / every), r = noise(round * 7.3 + id * 31.7);
  if (noise(round * 3.1 + id * 17.9) > chance) return 0;
  const x = (t - round * every - r * (every - len)) / len;
  return x <= 0 || x >= 1 ? 0 : smooth(x * 4) * smooth((1 - x) * 4);
}

export function installLively(ctx) {
  const { THREE } = ctx, k = { tv: 0, work: 0, cook: 0, read: 0, sleep: 0, home: 0 };

  // ---- pictures that run ----
  const screen = (w, h, mat, fps, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    let last = -9;
    draw(g, w, h, 0); mat.emissiveMap = tex; mat.needsUpdate = true;
    return (t) => { if (t - last < 1 / fps && t >= last) return; last = t; draw(g, w, h, t); tex.needsUpdate = true; };
  };
  const ball = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const films = [
    (g, w, h, t) => { // balloons over the hills
      const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a8d8f0'); s.addColorStop(0.7, '#f3ecd2'); g.fillStyle = s; g.fillRect(0, 0, w, h);
      ball(g, w * 0.82, h * 0.24, 24, '#fff3c4');
      g.fillStyle = '#fffaf0'; [0, 1, 2].forEach((i) => { const x = (t * (9 + i * 4) + i * 150) % (w + 120) - 60; g.beginPath(); g.ellipse(x, h * (0.16 + i * 0.1), 40, 12, 0, 0, 7); g.fill(); });
      [['#7fae8e', 0.62, 14], ['#5f9e6e', 0.76, 26]].forEach(([c, y, v]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 12) g.lineTo(x, h * y + sin((x + t * v) * 0.022) * 16); g.lineTo(w, h); g.fill(); });
      [['#e56b6b', 0.3], ['#e8a53a', 0.62]].forEach(([c, x], i) => { const X = w * x + sin(t * 0.5 + i) * 22, Y = h * 0.42 + sin(t * 0.8 + i * 2) * 14; ball(g, X, Y, 24, c); g.fillStyle = '#7a5236'; g.fillRect(X - 6, Y + 32, 12, 9); });
    },
    (g, w, h, t) => { // a football match
      g.fillStyle = '#5fa863'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.09)'; for (let i = 0; i < 6; i++) g.fillRect(((i * 2 * w / 10 - t * 16) % (w * 1.2) + w * 1.2) % (w * 1.2) - w * 0.1, 0, w / 10, h);
      const bx = w * (0.5 + 0.34 * sin(t * 0.9)), by = h * (0.55 + 0.22 * sin(t * 1.7));
      for (let i = 0; i < 8; i++) { const x = w * (0.12 + i * 0.11) + (bx - w / 2) * 0.35 + sin(t * 2 + i * 2) * 14, y = h * (0.3 + (i * 37 % 50) / 100) + cos(t * 1.7 + i) * 10; ball(g, x, y - 15, 6, '#f1cfa8'); g.fillStyle = i % 2 ? '#d9534a' : '#f4f1e8'; g.fillRect(x - 7, y - 9, 14, 17); }
      ball(g, bx, by - abs(sin(t * 3.4)) * 22, 7, '#fff');
    },
    (g, w, h, t) => { // under the sea
      const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#5cc0d6'); s.addColorStop(1, '#1f5f86'); g.fillStyle = s; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 7; i++) { const d = i % 2 ? 1 : -1, x = (((t * (16 + i * 5) * d + i * 90) % (w + 80)) + w + 80) % (w + 80) - 40, y = h * (0.18 + i * 0.1) + sin(t * 1.6 + i) * 7; g.fillStyle = ['#ffb35c', '#ff7f6b', '#ffe07a'][i % 3]; g.beginPath(); g.ellipse(x, y, 17, 9, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - d * 14, y); g.lineTo(x - d * 27, y - 9 + sin(t * 9 + i) * 3); g.lineTo(x - d * 27, y + 9); g.fill(); ball(g, x + d * 9, y - 2, 2, '#23323c'); }
      g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (0.08 + i * 0.11) + sin(t + i) * 5, h - ((t * 26 + i * 47) % (h + 20)), 3 + i % 3, 0, 7); g.fill(); }
      g.fillStyle = '#e7d3a0'; g.fillRect(0, h * 0.92, w, h);
    },
  ];
  const first = floor(Math.random() * films.length);
  const race = (g, w, h, t) => { // her own game: a kart on a winding road
    g.fillStyle = '#8fd3ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#7cc27a'; g.fillRect(0, h * 0.42, w, h); const x = sin(t * 2.1) * sin(t * 0.8);
    for (let i = 0; i < 26; i++) { const u = i / 26, y = h * (0.42 + 0.58 * u * u), c = w / 2 + (1 - u) ** 2 * 120 * sin(t * 0.6) - x * 60 * u, r = 10 + 190 * u * u, on = floor(u * u * 9 - t * 7) % 2; g.fillStyle = on ? '#6d7078' : '#777b84'; g.fillRect(c - r, y, r * 2, h * 0.06); g.fillStyle = on ? '#fff' : '#e56b6b'; g.fillRect(c - r - 5 * u - 2, y, 6 * u + 2, h * 0.06); g.fillRect(c + r, y, 6 * u + 2, h * 0.06); }
    [0, 1, 2].forEach((i) => { const u = (t * 0.45 + i / 3) % 1, y = h * (0.42 + 0.5 * u * u); ball(g, w / 2 + (1 - u) ** 2 * 120 * sin(t * 0.6) + (i - 1) * 150 * u * u, y - 20 * u, 3 + 12 * u, '#ffd84d'); });
    const k = w / 2 + x * 70; g.save(); g.translate(k, h * 0.85); g.rotate(x * 0.16); g.fillStyle = '#23323c'; g.fillRect(-34, 4, 16, 20); g.fillRect(18, 4, 16, 20); g.fillStyle = '#e8893a'; g.fillRect(-26, -8, 52, 24); ball(g, 0, -20, 14, '#e6cfa4'); g.restore();
  };
  const tv = screen(384, 216, ctx.tvScreenMat, 14, (g, w, h, t) => { if (ctx.gaming) { g.globalAlpha = 1; race(g, w, h, t); return; } g.globalAlpha = 1; films[(first + floor(t / 24)) % films.length](g, w, h, t); const cut = (t % 24) / 0.5; if (cut < 1 && t > 1) { g.fillStyle = `rgba(20,24,29,${1 - cut})`; g.fillRect(0, 0, w, h); } });
  const lap = screen(256, 176, ctx.laptopScreenMat, 10, (g, w, h, t) => {
    g.fillStyle = '#f3f8f6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8893a'; g.fillRect(0, 0, w, 22);
    const chars = t * 9, per = 26, line = floor(chars / per), top = max(0, line - 6);
    for (let i = top; i <= line; i++) { const y = 38 + (i - top) * 19, n = i < line ? 14 + floor(noise(i) * 12) : (chars % per) * (14 + floor(noise(i) * 12)) / per; g.fillStyle = i % 7 === 3 ? '#4a7a9e' : 'rgba(91,64,48,.72)'; let x = 16; for (let c = 0; c < n; c += 4) { const l = min(4, n - c) * 7; g.fillRect(x, y, l, 8); x += l + 5; } if (i === line && t % 0.9 < 0.5) { g.fillStyle = '#e56b6b'; g.fillRect(x, y - 3, 4, 14); } }
  });

  // ---- a page that turns ----
  let leaf = null;
  const page = () => {
    leaf = new THREE.Group();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.27, 8, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.95,
      map: ctx.canvasTex(80, 104, (g, w, h) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(138,111,92,.7)'; for (let y = 14; y < h - 10; y += 10) g.fillRect(9, y, w - 18, 3); }) }));
    m.position.x = 0.1; m.castShadow = false; leaf.add(m); leaf.position.z = -0.022; ctx.bookGroup.add(leaf);
  };
  let turnAt = -9, nextTurn = 4;

  // ---- things that have a life of their own ----
  const alive = Object.entries(ctx.propSpots || {}).filter(([, p]) => p.group && p.group.userData.alive).map(([name, p]) => ({ name, run: p.group.userData.alive }));

  // ---- soup that simmers ----
  const bubbles = [0, 1, 2, 3, 4, 5].map((i) => { const b = ctx.sph(ctx.potGroup, 0.03, ctx.soup.material, 0, 0.245, 0); b.castShadow = false; b.userData.i = i; return b; });

  // called every frame after the basic pose is set
  ctx.animateLively = (dt, t) => {
    const b = ctx.bones, calm = ctx.reduced ? 0.45 : 1; // "reduce motion" keeps it, but smaller
    for (const n of Object.keys(k)) k[n] += ((ctx.mode === 'idle' && ctx.activity === n ? calm : 0) - k[n]) * min(1, dt * 3);
    const add = (bone, axis, v) => { b[bone].rotation[axis] += v; };

    if (k.work > 0.01) {
      // bursts of typing with pauses to read what she wrote
      const pause = moment(t, 7, 1.7, 1), up = moment(t, 23, 3.4, 2, 0.7), stretch = moment(t, 41, 4, 3, 0.7), type = k.work * (1 - max(pause, up, stretch));
      const tap = (o) => max(0, sin(t * 11 + o)) * (0.55 + 0.45 * sin(t * 2.7 + o * 2));
      add('armL', 'x', -0.2 * type * tap(0)); add('armR', 'x', -0.2 * type * tap(PI * 0.9));
      add('armL', 'z', 0.07 * type * sin(t * 2.1)); add('armR', 'z', 0.07 * type * sin(t * 2.1 + 1));
      add('head', 'y', k.work * (0.16 * sin(t * 1.3) * (1 - up) + 0.42 * up * sin(t * 0.9))); add('head', 'x', k.work * (0.05 * sin(t * 5.5) * (1 - pause) + 0.09 * pause - 0.26 * max(up, stretch)));
      add('head', 'z', 0.13 * k.work * pause);
      add('armL', 'x', -1.5 * k.work * stretch); add('armR', 'x', -1.5 * k.work * stretch); add('body', 'x', k.work * (-0.13 * stretch + 0.018 * sin(t * 2.7)));
      lap(t);
    }
    if (k.cook > 0.01) {
      const season = moment(t, 11, 2.8, 4), smell = moment(t, 17, 2.4, 5);
      add('body', 'z', 0.045 * k.cook * sin(t * 2.6)); add('body', 'x', 0.03 * k.cook * cos(t * 2.6) + 0.07 * k.cook * smell);
      add('armL', 'x', 0.1 * k.cook * sin(t * 2.6)); add('armL', 'z', -0.1 * k.cook * cos(t * 2.6));
      add('armR', 'x', k.cook * season * (-1.15 + 0.16 * sin(t * 15))); add('armR', 'z', 0.12 * k.cook * season);
      add('head', 'x', k.cook * (0.05 * sin(t * 2.6 + 1) + 0.1 * smell)); add('head', 'z', k.cook * (0.09 * sin(t * 1.3) + 0.12 * season));
    }
    bubbles.forEach((o) => {
      const i = o.userData.i, u = t * (0.9 + i * 0.13) + i * 0.37, r = noise(floor(u) + i * 9), a = noise(floor(u) * 3 + i) * PI * 2, f = u - floor(u);
      o.position.set(cos(a) * 0.17 * r, 0.238 + 0.012 * f, sin(a) * 0.17 * r); o.scale.setScalar(max(0.001, sin(f * PI) * (0.25 + 0.75 * k.cook)));
    });
    const d = ctx.mode === 'idle' && ctx.ACT[ctx.activity].extra;
    alive.forEach((a) => a.run(t, d && d.at === a.name ? 1 : 0, dt * calm));
    if (k.read > 0.01 && ctx.bookGroup) {
      if (!leaf) page();
      if (t > nextTurn && ctx.mode === 'idle') { turnAt = t; nextTurn = t + 5 + noise(floor(t)) * 5; }
      const f = (t - turnAt) / 1.1, on = f > 0 && f < 1, s = smooth(f), hand = on ? sin(f * PI) : 0, laugh = moment(t, 19, 1.8, 6, 0.7), nod = moment(t, 13, 2.2, 7);
      leaf.visible = on;
      leaf.rotation.y = PI - 0.25 - (PI - 0.5) * s; leaf.scale.x = 1 - 0.3 * sin(s * PI);
      add('armR', 'x', -0.22 * k.read * hand); add('armR', 'z', 0.2 * k.read * hand * (0.4 + s));
      add('head', 'y', k.read * (0.13 * (1 - 2 * smooth(((t - turnAt) % 5) / 5)) + 0.05 * sin(t * 2.2))); // follows the lines
      add('head', 'x', k.read * (0.06 * sin(t * 1.1) + 0.1 * nod * sin(t * 6))); add('head', 'z', 0.12 * k.read * sin(t * 0.55));
      add('body', 'z', 0.03 * k.read * sin(t * 0.9)); b.body.position.y += 0.014 * k.read * laugh * abs(sin(t * 11));
      kick(0.09 * k.read, 1.7);
    }
    if (k.tv <= 0.01 && ctx.gaming) tv(t);
    if (k.tv > 0.01) {
      const laugh = moment(t, 12, 2.2, 8), lean = moment(t, 17, 4, 9), cheer = moment(t, 29, 2, 10, 0.7);
      add('body', 'z', k.tv * (0.05 * sin(t * 1.4) + 0.07 * lean)); add('body', 'x', 0.09 * k.tv * lean);
      b.body.position.y += 0.02 * k.tv * max(laugh, cheer) * abs(sin(t * 9));
      add('head', 'y', 0.12 * k.tv * sin(t * 0.8)); add('head', 'z', k.tv * (0.11 * sin(t * 1.4 + 0.6))); add('head', 'x', -0.1 * k.tv * laugh);
      add('armL', 'x', k.tv * (0.09 * sin(t * 2.8) - 1.5 * cheer)); add('armR', 'x', k.tv * (0.09 * sin(t * 2.8 + PI) - 1.5 * cheer));
      kick(0.16 * k.tv, 2.8); tv(t);
    }
    if (k.home > 0.01) {
      const look = moment(t, 6, 2.6, 11), wave = moment(t, 13, 2, 12, 0.6);
      add('body', 'z', 0.045 * k.home * sin(t * 1.9)); add('head', 'y', 0.5 * k.home * look * (floor(t / 6) % 2 ? 1 : -1)); add('head', 'z', 0.07 * k.home * sin(t * 1.9 + 0.7));
      add('armL', 'z', 0.1 * k.home * abs(sin(t * 1.9))); add('armR', 'z', -0.1 * k.home * abs(sin(t * 1.9)) - k.home * wave * (1.7 + 0.35 * sin(t * 11)));
    }
    // the blanket rises and falls, and now and then she shifts a little
    const breath = k.sleep * sin(t * 1.5), roll = moment(t, 21, 3.2, 13);
    if (ctx.blanketGroup) ctx.blanketGroup.scale.y = 1 + 0.022 * breath;
    if (k.sleep > 0.01) { add('head', 'z', k.sleep * (0.03 * sin(t * 1.5) + 0.16 * roll)); add('head', 'x', 0.025 * breath); }
    function kick(a, v) { b.legL.rotation.x += a * sin(t * v); b.legR.rotation.x += a * sin(t * v + PI); }
  };
}
