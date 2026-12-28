// landmarks.js -- part of Muse Furball Room.
// Generic landmark shapes for the window view. Each one draws around x, with
// its foot at y and a height of s, and never copies one particular building.

const lit = (n) => (n ? '#ffe2a0' : 'rgba(255,255,255,.55)');
const poly = (g, pts, col) => {
  g.fillStyle = col; g.beginPath();
  pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.closePath(); g.fill();
};
const line = (g, pts, col, w) => {
  g.strokeStyle = col; g.lineWidth = w; g.beginPath();
  pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
  g.stroke();
};
const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const disc = (g, x, y, r, col, a = 0, b = Math.PI * 2) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, a, b); g.fill(); };

export const LANDMARKS = {
  irontower(g, x, y, s, n) {
    const col = n ? '#e8b866' : '#8a6f5c', at = (t) => s * (0.2 * Math.pow(1 - t, 2.3) + 0.012);
    for (const d of [-1, 1]) {
      const edge = []; for (let i = 0; i <= 20; i++) edge.push([x + d * at(i / 20), y - s * i / 20]);
      line(g, edge, col, s * 0.022);
    }
    for (let i = 0; i < 14; i++) {
      const a = i / 14, b = (i + 1) / 14;
      line(g, [[x - at(a), y - s * a], [x + at(b), y - s * b]], col, s * 0.008);
      line(g, [[x + at(a), y - s * a], [x - at(b), y - s * b]], col, s * 0.008);
    }
    [0.2, 0.42, 0.88].forEach((t) => rect(g, x - at(t) * 1.25, y - s * t, at(t) * 2.5, s * 0.02, col));
    line(g, [[x, y - s], [x, y - s * 1.08]], col, s * 0.01);
  },
  clocktower(g, x, y, s, n) {
    const a = n ? '#5a5570' : '#cdb48c', b = n ? '#3f3b56' : '#a98f6a', w = s * 0.1;
    rect(g, x - w, y - s * 0.78, w * 2, s * 0.78, a); rect(g, x + w * 0.45, y - s * 0.78, w * 0.55, s * 0.78, b);
    for (let i = 0; i < 5; i++) rect(g, x - w * 0.5, y - s * (0.12 + i * 0.1), w * 0.5, s * 0.045, n ? '#ffd98a' : b);
    rect(g, x - w * 1.2, y - s * 0.8, w * 2.4, s * 0.03, b);
    disc(g, x, y - s * 0.68, w * 0.72, n ? '#fff0c0' : '#fffaf0');
    line(g, [[x, y - s * 0.68 - w * 0.5], [x, y - s * 0.68], [x + w * 0.36, y - s * 0.68]], '#4a3a30', s * 0.01);
    poly(g, [[x - w * 1.1, y - s * 0.8], [x, y - s * 1.02], [x + w * 1.1, y - s * 0.8]], n ? '#4c6a78' : '#6f9490');
  },
  pagoda(g, x, y, s, n) {
    const wall = n ? '#8a4a3c' : '#c96a4e', roof = n ? '#2b3552' : '#4f5d66';
    for (let i = 0; i < 5; i++) {
      const w = s * (0.17 - i * 0.022), t = y - s * (0.17 * i), hh = s * 0.17;
      rect(g, x - w, t - hh, w * 2, hh, wall);
      for (let k = -1; k <= 1; k++) rect(g, x + k * w * 0.6 - w * 0.13, t - hh * 0.66, w * 0.26, hh * 0.5, lit(n));
      poly(g, [[x - w * 1.6, t - hh * 0.92], [x - w * 1.7, t - hh * 1.05], [x - w * 0.8, t - hh * 1.22], [x + w * 0.8, t - hh * 1.22], [x + w * 1.7, t - hh * 1.05], [x + w * 1.6, t - hh * 0.92]], roof);
    }
    line(g, [[x, y - s * 0.86], [x, y - s * 1.05]], n ? '#ffd98a' : '#b98f3e', s * 0.018);
  },
  dome(g, x, y, s, n) {
    const a = n ? '#6d6a88' : '#efe6d4', b = n ? '#4e7480' : '#8fb0a6', w = s * 0.36;
    rect(g, x - w, y - s * 0.3, w * 2, s * 0.3, a);
    for (let i = -4; i <= 4; i++) rect(g, x + i * w * 0.21 - 3, y - s * 0.25, 6, s * 0.22, n ? '#ffe2a0' : '#cdbfa6');
    poly(g, [[x - w * 0.5, y - s * 0.3], [x, y - s * 0.4], [x + w * 0.5, y - s * 0.3]], a);
    rect(g, x - w * 0.5, y - s * 0.5, w, s * 0.16, a);
    disc(g, x, y - s * 0.5, w * 0.52, b, Math.PI, 0);
    rect(g, x - w * 0.1, y - s * 0.78, w * 0.2, s * 0.1, a); disc(g, x, y - s * 0.78, w * 0.1, b, Math.PI, 0);
  },
  minarets(g, x, y, s, n) {
    const a = n ? '#5f6486' : '#eadfc8', b = n ? '#54869a' : '#7fa9ad';
    disc(g, x, y - s * 0.3, s * 0.2, b, Math.PI, 0); rect(g, x - s * 0.24, y - s * 0.3, s * 0.48, s * 0.3, a);
    line(g, [[x, y - s * 0.5], [x, y - s * 0.6]], n ? '#ffd98a' : '#b98f3e', s * 0.012);
    for (let i = -1; i <= 1; i++) { disc(g, x + i * s * 0.14, y - s * 0.12, s * 0.04, n ? '#ffe2a0' : '#bfae90', Math.PI, 0); rect(g, x + i * s * 0.14 - s * 0.04, y - s * 0.12, s * 0.08, s * 0.12, n ? '#ffe2a0' : '#bfae90'); }
    for (const d of [-1, 1]) {
      const mx = x + d * s * 0.34;
      rect(g, mx - s * 0.024, y - s * 0.84, s * 0.048, s * 0.84, a);
      [0.4, 0.66].forEach((t) => rect(g, mx - s * 0.042, y - s * t, s * 0.084, s * 0.022, n ? '#ffe2a0' : b));
      poly(g, [[mx - s * 0.034, y - s * 0.84], [mx, y - s], [mx + s * 0.034, y - s * 0.84]], b);
    }
  },
  bridge(g, x, y, s, n) {
    const col = n ? '#e08a63' : '#c4573f', w = s * 0.62, deck = y - s * 0.16;
    for (const d of [-1, 1]) { rect(g, x + d * w * 0.55 - s * 0.03, y - s * 0.72, s * 0.022, s * 0.72, col); rect(g, x + d * w * 0.55 + s * 0.012, y - s * 0.72, s * 0.022, s * 0.72, col); rect(g, x + d * w * 0.55 - s * 0.03, y - s * 0.6, s * 0.064, s * 0.025, col); }
    const cable = [], top = (u) => { const k = Math.abs(u); return k < 0.55 ? deck - s * 0.04 - s * 0.5 * Math.pow(k / 0.55, 2) : deck - s * 0.54 * (1.25 - k) / 0.7; };
    for (let i = -50; i <= 50; i++) cable.push([x + i / 40 * w, top(i / 40)]);
    line(g, cable, col, s * 0.012);
    for (let i = -24; i <= 24; i++) line(g, [[x + i / 20 * w, top(i / 20)], [x + i / 20 * w, deck]], col, 1.4);
    rect(g, x - w * 1.25, deck, w * 2.5, s * 0.03, col);
    if (n) for (let i = -12; i <= 12; i++) disc(g, x + i / 10 * w, deck - 3, 2.6, '#ffe9ac');
  },
  castle(g, x, y, s, n) {
    const a = n ? '#5d5f80' : '#d5cdbf', b = n ? '#45476a' : '#b9ae9d', r = n ? '#5b3f63' : '#7d8fa8';
    poly(g, [[x - s * 0.6, y], [x - s * 0.34, y - s * 0.24], [x + s * 0.34, y - s * 0.24], [x + s * 0.6, y]], n ? '#1b2b45' : '#7fa070');
    const f = y - s * 0.22; rect(g, x - s * 0.28, f - s * 0.24, s * 0.56, s * 0.24, a);
    for (let i = 0; i < 8; i++) rect(g, x - s * 0.28 + i * s * 0.073, f - s * 0.27, s * 0.042, s * 0.035, a);
    [[-0.28, 0.4, 0.06], [0.28, 0.4, 0.06], [-0.06, 0.55, 0.075], [0.12, 0.45, 0.05]].forEach(([dx, h, w], i) => {
      rect(g, x + dx * s - w * s, f - h * s, w * 2 * s, h * s, i % 2 ? b : a);
      poly(g, [[x + dx * s - w * 1.35 * s, f - h * s], [x + dx * s, f - (h + 0.17) * s], [x + dx * s + w * 1.35 * s, f - h * s]], r);
      rect(g, x + dx * s - s * 0.013, f - (h - 0.09) * s, s * 0.026, s * 0.05, n ? '#ffd98a' : '#6f6a66');
    });
  },
  windmill(g, x, y, s, n) {
    const a = n ? '#6a5a62' : '#e6d8c0', b = n ? '#4a3a44' : '#8a5f48';
    poly(g, [[x - s * 0.15, y], [x - s * 0.09, y - s * 0.56], [x + s * 0.09, y - s * 0.56], [x + s * 0.15, y]], a);
    disc(g, x, y - s * 0.56, s * 0.1, b, Math.PI, 0); rect(g, x - s * 0.03, y - s * 0.12, s * 0.06, s * 0.12, b);
    rect(g, x - s * 0.022, y - s * 0.34, s * 0.044, s * 0.05, lit(n));
    g.save(); g.translate(x, y - s * 0.58); g.rotate(0.5);
    for (let i = 0; i < 4; i++) { rect(g, -s * 0.008, -s * 0.42, s * 0.016, s * 0.42, b); g.globalAlpha = 0.85; rect(g, s * 0.008, -s * 0.41, s * 0.075, s * 0.33, n ? '#b9b2c8' : '#fffaf0'); g.globalAlpha = 1; g.rotate(Math.PI / 2); }
    g.restore();
  },
  pyramids(g, x, y, s, n) {
    [[-0.5, 0.42], [0.42, 0.34], [0, 0.62]].forEach(([dx, h]) => {
      const cx = x + dx * s, w = h * 0.8 * s;
      poly(g, [[cx - w, y], [cx, y - h * s], [cx + w, y]], n ? '#6a5f74' : '#e6c48a');
      poly(g, [[cx + w * 0.25, y], [cx, y - h * s], [cx + w, y]], n ? '#4a4460' : '#c49c62');
    });
  },
  wheel(g, x, y, s, n) {
    const col = n ? '#8fd0f0' : '#6f8fa3', cy = y - s * 0.52, r = s * 0.42;
    line(g, [[x - s * 0.2, y], [x, cy], [x + s * 0.2, y]], col, s * 0.02);
    g.strokeStyle = col; [1, 0.92].forEach((k) => { g.lineWidth = s * 0.012; g.beginPath(); g.arc(x, cy, r * k, 0, 7); g.stroke(); });
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2, px = x + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      line(g, [[x, cy], [px, py]], col, 1.5); disc(g, px, py, s * 0.022, n ? ['#ffd98a', '#ff9f8a', '#b6f0c8'][i % 3] : ['#e8893a', '#d9705a', '#5f9e7a'][i % 3]);
    }
  },
  skyscraper(g, x, y, s, n) {
    const a = n ? '#2f4a7c' : '#9fc0d2', b = n ? '#22386a' : '#7fa3ba';
    [[0.11, 0.5], [0.085, 0.72], [0.055, 0.86]].forEach(([w, h]) => {
      rect(g, x - w * s, y - h * s, w * 2 * s, h * s, a); rect(g, x + w * 0.2 * s, y - h * s, w * 0.8 * s, h * s, b);
    });
    for (let i = 0; i < 16; i++) for (let k = -2; k <= 2; k++) if (!n || (i * 7 + k * 5) % 3) rect(g, x + k * s * 0.03 - 3, y - s * (0.04 + i * 0.042), 5, s * 0.02, n ? '#ffe2a0' : 'rgba(255,255,255,.4)');
    line(g, [[x, y - s * 0.86], [x, y - s * 1.06]], b, s * 0.014); if (n) disc(g, x, y - s * 1.06, 4, '#ff7a6b');
  },
};
