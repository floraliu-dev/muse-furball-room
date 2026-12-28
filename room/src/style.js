// style.js -- part of Muse Furball Room.
// The look of the room in one small block of settings. It is the JSON in
// <script id="room-style"> near the top of index.html, and it stays readable
// in the packed page, so the room can be restyled without building anything.
//
//   {
//     "name":   "Seaside studio",
//     "colors": {"wall":"#dfeaf0","floor":"#d8c3a5","wood":"#c9a27a",
//                "fabric":"#f2efe8","accent":"#5f8fa8","rug":"#e6ddcf"},
//     "window": "sea",
//     "props":  ["guitar","telescope"]
//   }
//
// Everything is optional. Whatever is missing or not understood keeps the
// original look and is listed in window.__room.style().warnings.

export const COLOR_KEYS = ['wall', 'floor', 'wood', 'fabric', 'accent', 'rug'];
export const WINDOWS = ['taipei', 'sea', 'forest', 'mountains'];
export const MAX_PROPS = 3;

export function readStyle(text, propNames) {
  const out = { name: '', colors: {}, window: 'taipei', props: [], warnings: [] };
  let raw = {};
  try {
    raw = JSON.parse(text || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('not a settings object');
  } catch (e) {
    out.warnings.push(`The style block is not valid JSON (${e.message}). Using the original look.`);
    return out;
  }
  for (const k of Object.keys(raw)) {
    if (!['name', 'colors', 'window', 'props'].includes(k)) out.warnings.push(`Unknown setting "${k}".`);
  }
  if (typeof raw.name === 'string') out.name = raw.name.trim().slice(0, 60);
  for (const [k, v] of Object.entries(raw.colors || {})) {
    if (!COLOR_KEYS.includes(k)) out.warnings.push(`Unknown colour "${k}". Use: ${COLOR_KEYS.join(', ')}.`);
    else if (!/^#[0-9a-f]{6}$/i.test(v)) out.warnings.push(`Colour ${k} must look like "#a1b2c3".`);
    else out.colors[k] = v;
  }
  if (raw.window !== undefined) {
    if (WINDOWS.includes(raw.window)) out.window = raw.window;
    else out.warnings.push(`Unknown window "${raw.window}". Use: ${WINDOWS.join(', ')}.`);
  }
  for (const p of Array.isArray(raw.props) ? raw.props : []) {
    if (!propNames.includes(p)) out.warnings.push(`Unknown prop "${p}". Use: ${propNames.join(', ')}.`);
    else if (out.props.includes(p)) out.warnings.push(`Prop "${p}" is listed twice.`);
    else if (out.props.length >= MAX_PROPS) out.warnings.push(`Only ${MAX_PROPS} props fit; "${p}" was left out.`);
    else out.props.push(p);
  }
  return out;
}

// Runs after the shared materials exist and before the room is built.
export function applyColors(ctx) {
  const c = ctx.style.colors, M = ctx.M, Color = ctx.THREE.Color;
  const mix = (hex, to, k) => new Color(hex).lerp(new Color(to), k);
  // textured materials: shift the texture's own average colour to the new one
  const tint = (mat, average, hex) => {
    const a = new Color(average), t = new Color(hex);
    mat.color.setRGB(t.r / a.r, t.g / a.g, t.b / a.b);
  };
  if (c.wall) { M.wall.color.set(c.wall); M.wallSide.color.copy(mix(c.wall, '#000000', 0.06)); }
  if (c.floor) { tint(M.floor, '#eec794', c.floor); M.slab.color.copy(mix(c.floor, '#000000', 0.08)); }
  if (c.wood) {
    M.wood.color.set(c.wood);
    M.woodLight.color.copy(mix(c.wood, '#ffffff', 0.14));
    M.woodDark.color.copy(mix(c.wood, '#000000', 0.28));
  }
  if (c.fabric) { tint(M.boucle, '#f1e2cb', c.fabric); tint(M.knit, '#e6cfab', c.fabric); }
  if (c.rug) tint(M.rug, '#ecdcc2', c.rug);
  if (c.accent) { M.sage.color.set(c.accent); M.blanket.color.set(c.accent); }
}
