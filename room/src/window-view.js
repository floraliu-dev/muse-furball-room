// window-view.js -- part of Muse Furball Room.
// The view outside the window: a stylised Taipei skyline with Taipei 101,
// drawn on a canvas. No photos. To change the view, edit the drawing here
// or return any other canvas drawing from drawWindowView().

// Small repeatable random generator, so day and night show the same city.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const DAY = {
  sky: ['#7fbde8', '#c4e2f3', '#fdf3e0'],
  hills: ['#a9c6d6', '#8fb3bd'],
  blocks: [['#c3d3dc', '#cfd8dc', '#d9d3cc'], ['#a9bfcc', '#d8cbbd', '#c9b3a4', '#b7c9cf'],
    ['#8ba7b8', '#e2d6c6', '#c79f8c', '#9db7bd', '#efe6d8']],
  windows: ['rgba(255,255,255,.35)', 'rgba(70,100,120,.28)'],
  tower: ['#7fc0b8', '#4f9a98'], towerLine: 'rgba(235,255,250,.65)', spire: '#6d8f95',
  trees: ['#5d9a55', '#79b266', '#4b8548'],
};
const NIGHT = {
  sky: ['#0a1a4a', '#1c3478', '#4a4f8c'],
  hills: ['#1a2a58', '#14224a'],
  blocks: [['#1d2c5c', '#22315f'], ['#182551', '#1f2a55', '#262c58'],
    ['#111b40', '#182148', '#1d2247']],
  windows: ['#ffd98a', '#ffb866', '#fff0c4', '#9fc6ff'],
  tower: ['#4fae9f', '#1f5f68'], towerLine: '#fff0b8', spire: '#ffe9ac',
  trees: ['#0c1a2c', '#10233a', '#0a1524'],
};

function drawSky(g, w, h, c, night, rnd) {
  const sky = g.createLinearGradient(0, 0, 0, h * 0.75);
  c.sky.forEach((col, i) => sky.addColorStop(i / 2, col));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  if (night) {
    g.fillStyle = '#fff';
    for (let i = 0; i < 70; i++) {
      g.globalAlpha = 0.3 + rnd() * 0.6;
      g.beginPath();
      g.arc(rnd() * w, rnd() * h * 0.42, 0.8 + rnd() * 1.4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#fff3cf';
    g.beginPath(); g.arc(w * 0.2, h * 0.17, 30, 0, 7); g.fill();
    g.fillStyle = c.sky[0];
    g.beginPath(); g.arc(w * 0.2 + 14, h * 0.17 - 8, 27, 0, 7); g.fill();
  } else {
    g.fillStyle = '#f4fafd';
    [[0.16, 0.16, 1], [0.5, 0.1, 0.8], [0.62, 0.25, 0.6]].forEach(([x, y, s]) => {
      [[0, 0, 34], [38, -12, 42], [82, 0, 32], [40, 8, 38]].forEach(([dx, dy, r]) => {
        g.beginPath(); g.arc(w * x + dx * s, h * y + dy * s, r * s, 0, 7); g.fill();
      });
    });
  }
}

function drawHills(g, w, h, c) {
  c.hills.forEach((col, k) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      const y = h * (0.44 + k * 0.05) +
        Math.sin(x * 0.006 + k * 2) * 26 + Math.sin(x * 0.017 + k) * 10;
      g.lineTo(x, y);
    }
    g.lineTo(w, h);
    g.fill();
  });
}

function drawBlocks(g, w, h, c, night, rnd, layer) {
  const base = h * [0.72, 0.84, 1][layer];
  const cell = [9, 12, 15][layer];
  let x = -20;
  while (x < w) {
    const bw = [34, 46, 62][layer] * (0.8 + rnd() * 0.7);
    const bh = h * [0.2, 0.25, 0.3][layer] * (0.6 + rnd() * 0.75);
    const top = base - bh;
    g.fillStyle = c.blocks[layer][Math.floor(rnd() * c.blocks[layer].length)];
    g.fillRect(x, top, bw, h - top);
    if (rnd() > 0.6) g.fillRect(x + bw * 0.35, top - 12, bw * 0.3, 12);
    for (let wy = top + cell; wy < base; wy += cell) {
      for (let wx = x + cell * 0.5; wx < x + bw - cell * 0.6; wx += cell) {
        const lit = rnd(), pick = rnd();
        if (night && lit > 0.45) continue;
        g.globalAlpha = night ? 0.55 + pick * 0.45 : 1;
        g.fillStyle = c.windows[Math.floor(pick * c.windows.length)];
        g.fillRect(wx, wy, cell * 0.45, cell * 0.5);
      }
    }
    g.globalAlpha = 1;
    x += bw + 2 + rnd() * 6;
  }
}

function drawTaipei101(g, w, h, c, night) {
  const x = w * 0.76, bottom = h * 0.9, unit = h * 0.062;
  const slab = (y, hh, low, high) => {
    const fill = g.createLinearGradient(x - high, 0, x + high, 0);
    fill.addColorStop(0, c.tower[0]);
    fill.addColorStop(1, c.tower[1]);
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(x - low, y); g.lineTo(x + low, y);
    g.lineTo(x + high, y - hh); g.lineTo(x - high, y - hh);
    g.fill();
    g.strokeStyle = c.towerLine;
    g.lineWidth = night ? 3 : 2;
    g.beginPath(); g.moveTo(x - high, y - hh); g.lineTo(x + high, y - hh); g.stroke();
    g.lineWidth = 1;
    g.globalAlpha = 0.45;
    for (let i = 1; i < 4; i++) {
      const yy = y - hh * i / 4, half = low + (high - low) * i / 4;
      g.beginPath(); g.moveTo(x - half, yy); g.lineTo(x + half, yy); g.stroke();
    }
    g.globalAlpha = 1;
  };
  if (night) {
    const glow = g.createRadialGradient(x, h * 0.45, 20, x, h * 0.45, h * 0.42);
    glow.addColorStop(0, 'rgba(255,232,160,.32)');
    glow.addColorStop(1, 'rgba(255,232,160,0)');
    g.fillStyle = glow;
    g.fillRect(x - h * 0.45, 0, h * 0.9, h);
  }
  slab(bottom, unit * 2.4, 62, 44);
  let y = bottom - unit * 2.4;
  for (let i = 0; i < 8; i++) { slab(y, unit, 39, 50); y -= unit; }
  slab(y, unit * 0.55, 30, 32); y -= unit * 0.55;
  slab(y, unit * 0.55, 21, 23); y -= unit * 0.55;
  slab(y, unit * 0.45, 12, 13); y -= unit * 0.45;
  g.fillStyle = c.spire;
  g.beginPath();
  g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.lineTo(x + 1, y - unit * 1.5); g.lineTo(x - 1, y - unit * 1.5);
  g.fill();
  if (night) { g.fillStyle = '#ff7a6b'; g.beginPath(); g.arc(x, y - unit * 1.5, 5, 0, 7); g.fill(); }
}

function drawTrees(g, w, h, c, rnd) {
  for (let i = 0; i < 90; i++) {
    g.fillStyle = c.trees[Math.floor(rnd() * 3)];
    g.beginPath();
    g.arc(rnd() * w, h * (0.95 + rnd() * 0.07), 22 + rnd() * 24, 0, 7);
    g.fill();
  }
}

export function drawWindowView(g, w, h, night) {
  const c = night ? NIGHT : DAY;
  drawSky(g, w, h, c, night, seeded(7));
  drawHills(g, w, h, c);
  const city = seeded(101);
  drawBlocks(g, w, h, c, night, city, 0);
  drawBlocks(g, w, h, c, night, city, 1);
  drawTaipei101(g, w, h, c, night);
  drawBlocks(g, w, h, c, night, city, 2);
  drawTrees(g, w, h, c, seeded(5));
}
