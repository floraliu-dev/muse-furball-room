// layout.js -- part of Muse Furball Room.
// Different ways to arrange the same furniture. Runs after the furniture is
// built and before the walking routes, which adapt by themselves.
//   classic  everything in its usual place
//   nook     the armchair stands by the back wall as a reading nook
//   open     no dining set, bench or pouf: more floor to walk on
//   airy     both: the nook and the open floor

export function installLayout(ctx) {
  const p = ctx.parts, layout = ctx.style.layout;
  const remove = (...names) => names.forEach((n) => p[n].forEach((o) => o.removeFromParent()));
  const shift = (names, dx, dz) => names.forEach((n) => p[n].forEach((o) => { o.position.x += dx; o.position.z += dz; }));
  if (layout === 'nook' || layout === 'airy') {
    const [x, z, turn] = [3.05, -1.75, 0.3];
    ctx.readChair.position.set(x, 0, z);
    ctx.readChair.rotation.y = turn;
    p.chairShadow[0].position.set(x, 0.042, z);
    shift(['sideTable'], 2.02 - 3.78, -1.9 + 0.28);
  }
  if (layout === 'nook') shift(['pouf'], -0.2, -1.6);
  if (layout === 'open' || layout === 'airy') remove('dining', 'bench', 'pouf');
}
