// custom.js -- part of Muse Furball Room.
// A piece of furniture described in the style settings instead of in code:
//
//   { "name": "cello", "size": [0.8, 0.6], "wall": true, "parts": [
//     { "shape": "ball", "size": [0.5, 0.7, 0.25], "at": [0, 0.5, 0], "color": "wood" },
//     { "shape": "box",  "size": [0.06, 0.9, 0.05], "at": [0, 1.2, 0], "color": "#3a2a20" } ] }
//
// "size" is the floor it needs, width and depth. Each part has a size
// [width, height, depth], the place of its middle [sideways, up, to the front],
// optional "turn" in degrees around the same three axes, and a colour.

export const SHAPES = ['box', 'cylinder', 'ball', 'cone', 'ring'];
export const COLORS = { wood: 'wood', darkwood: 'woodDark', lightwood: 'woodLight', fabric: 'boucle', accent: 'sage', metal: 'metal', white: 'white', black: 'black', green: 'green', glass: '', glow: '' };
const MAX_PARTS = 60, numbers = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => Number.isFinite(v));

export function readPiece(raw, taken, warnings) {
  const name = typeof raw.name === 'string' ? raw.name.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 24) : '';
  const say = (m) => { warnings.push(`Own piece "${name || '?'}": ${m}`); return null; };
  if (!name) return say('it needs a "name".');
  if (taken.includes(name)) return say('this name is already used by a ready-made one.');
  if (!numbers(raw.size, 2) || raw.size.some((v) => v < 0.2 || v > 3)) return say('"size" is [width, depth] on the floor, each from 0.2 to 3.');
  if (!Array.isArray(raw.parts) || !raw.parts.length) return say('it needs "parts".');
  const parts = [];
  raw.parts.slice(0, MAX_PARTS).forEach((p, i) => {
    const bad = (m) => say(`part ${i + 1} ${m}`);
    if (!p || !SHAPES.includes(p.shape)) return bad(`needs a "shape": ${SHAPES.join(', ')}.`);
    if (!numbers(p.size, 3) || p.size.some((v) => v <= 0 || v > 3)) return bad('needs a "size": [width, height, depth], each above 0 and up to 3.');
    if (!numbers(p.at, 3)) return bad('needs "at": [sideways, up, to the front].');
    const color = Object.hasOwn(COLORS, p.color) || /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : 'wood';
    if (p.color && color !== p.color) bad(`has an unknown colour. Use "#rrggbb" or: ${Object.keys(COLORS).join(', ')}.`);
    parts.push({ shape: p.shape, size: p.size, at: [p.at[0], Math.max(0, Math.min(3, p.at[1])), p.at[2]], turn: numbers(p.turn, 3) ? p.turn : [0, 0, 0], color });
    return null;
  });
  if (!parts.length) return null;
  if (raw.parts.length > MAX_PARTS) say(`only the first ${MAX_PARTS} parts are used.`);
  const top = Math.max(...parts.map((p) => p.at[1] + p.size[1] / 2));
  return { name, size: [raw.size[0] + 0.06, raw.size[1] + 0.06, { wall: raw.wall === true, tall: raw.wall === true && top > 1.2, high: top > 2.3 }], parts };
}

export function buildPiece(ctx, g, piece) {
  const { THREE } = ctx, made = {};
  const paint = (c) => (made[c] = made[c] || (c === 'glow' ? ctx.std(0xfff0d4, 0.7, { emissive: 0xffd08a, emissiveIntensity: 0.6 })
    : c === 'glass' ? ctx.std(0xd9ecef, 0.1, { transparent: true, opacity: 0.4 }) : c[0] === '#' ? ctx.std(new THREE.Color(c), 0.75) : ctx.M[COLORS[c]]));
  for (const p of piece.parts) {
    const [w, h, d] = p.size, m = paint(p.color);
    let o;
    if (p.shape === 'box') o = ctx.box(g, w, h, d, m, ...p.at);
    else {
      const geo = p.shape === 'ball' ? new THREE.SphereGeometry(0.5, 28, 20) : p.shape === 'cone' ? new THREE.ConeGeometry(0.5, 1, 30)
        : p.shape === 'ring' ? new THREE.TorusGeometry(0.43, 0.07, 12, 40) : new THREE.CylinderGeometry(0.5, 0.5, 1, 30);
      o = ctx.add(g, new THREE.Mesh(geo, m), ...p.at); o.scale.set(w, h, d);
    }
    o.rotation.set(...p.turn.map((t) => t * Math.PI / 180));
  }
}
