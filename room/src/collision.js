// collision.js -- part of Muse Furball Room.
// Works out where the furniture is from the furniture itself, so there is
// no hand-written obstacle list to keep in step when the room changes.
//
// Every room mesh between floor and head height is stamped onto a 5 cm
// floor grid. From that grid we keep:
//   top[]   how high the furniture reaches in each cell (0 = open floor)
//   dist[]  distance from each cell to the nearest furniture, in room units
//
// To let the doll walk through something (a flat mat, say), set
// mesh.userData.walkable = true on it or on a parent group.

const FLOOR_Y = 0.07; // rugs, contact shadows and skirting stay below this
const HEAD_Y = 1.5;   // things that start above this never touch the doll

// One-dimensional squared distance transform (Felzenszwalb & Huttenlocher).
function edt1d(f, n, d, v, z) {
  let k = 0;
  v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s;
    do {
      const r = v[k];
      s = (f[q] + q * q - f[r] - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q; z[k] = s; z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

function isWalkable(o, root, skip) {
  for (let p = o; p && p !== root; p = p.parent) if (p.userData.walkable || skip.has(p)) return true;
  return false;
}

// level: { y, rect } of the floor to measure; the ground floor when left out.
// Heights in top[] are above that floor.
export function buildCollision(ctx, extra = [], level = {}) {
  const cell = 0.05, base = level.y || 0;
  const rect = level.rect || [-ctx.RW / 2, -ctx.RD / 2, ctx.RW / 2, ctx.RD / 2];
  const x0 = rect[0], z0 = rect[1];
  const nx = Math.round((rect[2] - x0) / cell), nz = Math.round((rect[3] - z0) / cell);
  const top = new Float32Array(nx * nz);
  const stamp = (x, z, y) => {
    const ix = Math.floor((x - x0) / cell), iz = Math.floor((z - z0) / cell);
    if (ix < 0 || iz < 0 || ix >= nx || iz >= nz) return;
    const i = iz * nx + ix;
    if (y > top[i]) top[i] = y;
  };

  const skip = new Set([ctx.floor, ctx.floorTop, ctx.backWall, ...(ctx.skipCollision || [])]);
  const p = [new ctx.THREE.Vector3(), new ctx.THREE.Vector3(), new ctx.THREE.Vector3()];
  ctx.room.updateMatrixWorld(true);
  ctx.room.traverse((o) => {
    if (!o.isMesh || isWalkable(o, ctx.room, skip)) return;
    const pos = o.geometry.attributes.position, index = o.geometry.index;
    const count = index ? index.count : pos.count;
    for (let t = 0; t < count; t += 3) {
      for (let k = 0; k < 3; k++) {
        p[k].fromBufferAttribute(pos, index ? index.getX(t + k) : t + k).applyMatrix4(o.matrixWorld);
      }
      const hi = Math.max(p[0].y, p[1].y, p[2].y) - base, lo = Math.min(p[0].y, p[1].y, p[2].y) - base;
      if (hi < FLOOR_Y || lo > HEAD_Y) continue;
      const long = Math.max(
        Math.hypot(p[1].x - p[0].x, p[1].z - p[0].z),
        Math.hypot(p[2].x - p[0].x, p[2].z - p[0].z),
        Math.hypot(p[2].x - p[1].x, p[2].z - p[1].z));
      const n = Math.max(1, Math.ceil(long / (cell * 0.7)));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const a = i / n, b = j / n, c = 1 - a - b;
        stamp(p[0].x * a + p[1].x * b + p[2].x * c, p[0].z * a + p[1].z * b + p[2].z * c, hi);
      }
    }
  });
  // optional invisible keep-out areas: {x1,z1,x2,z2} or {x,z,r}
  extra.forEach((o) => {
    const r = o.r || 0;
    const [ax, bx] = r ? [o.x - r, o.x + r] : [o.x1, o.x2];
    const [az, bz] = r ? [o.z - r, o.z + r] : [o.z1, o.z2];
    for (let x = ax; x <= bx; x += cell / 2) for (let z = az; z <= bz; z += cell / 2) {
      if (!r || Math.hypot(x - o.x, z - o.z) <= r) stamp(x, z, 1);
    }
  });

  // distance to the nearest furniture cell or wall
  const size = Math.max(nx, nz) + 1;
  const f = new Float64Array(size), d = new Float64Array(size);
  const v = new Int32Array(size), z = new Float64Array(size + 1);
  const sq = new Float64Array(nx * nz);
  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) f[iz] = top[iz * nx + ix] > 0 ? 0 : 1e9;
    edt1d(f, nz, d, v, z);
    for (let iz = 0; iz < nz; iz++) sq[iz * nx + ix] = d[iz];
  }
  const dist = new Float32Array(nx * nz);
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) f[ix] = sq[iz * nx + ix];
    edt1d(f, nx, d, v, z);
    for (let ix = 0; ix < nx; ix++) {
      const wall = Math.min(ix + 0.5, nx - ix - 0.5, iz + 0.5, nz - iz - 0.5);
      dist[iz * nx + ix] = Math.min(Math.sqrt(d[ix]), wall) * cell;
    }
  }

  const clampI = (i, n) => Math.max(0, Math.min(n - 1, i));
  return {
    cell, x0, z0, nx, nz, top, dist,
    // distance from a floor point to the nearest furniture or wall
    distanceAt(x, zz) {
      const fx = (x - x0) / cell - 0.5, fz = (zz - z0) / cell - 0.5;
      if (fx < -0.5 || fz < -0.5 || fx > nx - 0.5 || fz > nz - 0.5) return 0;
      const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
      const at = (a, b) => dist[clampI(b, nz) * nx + clampI(a, nx)];
      return (at(ix, iz) * (1 - tx) + at(ix + 1, iz) * tx) * (1 - tz) +
        (at(ix, iz + 1) * (1 - tx) + at(ix + 1, iz + 1) * tx) * tz;
    },
    topAt(x, zz) {
      const ix = Math.floor((x - x0) / cell), iz = Math.floor((zz - z0) / cell);
      return ix < 0 || iz < 0 || ix >= nx || iz >= nz ? 9 : top[iz * nx + ix];
    },
  };
}
