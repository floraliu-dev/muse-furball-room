// style.js -- part of Muse Furball Room.
// The look of the room in one small block of settings. It is the JSON in
// <script id="room-style"> near the top of index.html, and it stays readable
// in the packed page, so the room can be restyled without building anything.
//
//   {
//     "name":     "Seaside studio",
//     "place":    "Lisbon",
//     "timezone": "Europe/Lisbon",
//     "colors": {"wall":"#dfeaf0","floor":"#d8c3a5","wood":"#c9a27a",
//                "fabric":"#f2efe8","accent":"#5f8fa8","rug":"#e6ddcf"},
//     "window":   "sea",
//     "landmark": "bridge",
//     "weather":  "sunny",
//     "floors":   "loft",  "size": "medium",  "shape": "square",  "furniture": "nordic",
//     "wallpaper": "boards", "flooring": "planks", "windowShape": "arch", "ground": "sea",
//     "arrange":  {"bed":"upstairs","desk":"window"},
//     "routine":  "late",
//     "props":  ["guitar","telescope"],
//     "actions": ["guitar", {"label":"Knit","at":"sofa","move":"knit","hold":"yarn"}],
//     "labels": {"tv":"Watch films"},
//     "language": "auto",
//     "seed":   "any word"
//   }
//
// Everything is optional. Without a timezone the room uses the viewer's own,
// and without a place or window it picks ones that go with it (places.js).
// Everything about the home that is missing comes from the seed: colours and
// routine (looks.js), the floor plan (plan.js), the furniture (restyle.js).
// "seed": "original", or a "layout" (layout.js), keeps the original room. A value that is not understood is ignored and is listed in window.__room.style().warnings.

import { LANDMARKS } from './landmarks.js';
import { deviceZone, placeFor } from './places.js';
import { LANGUAGES, pickLanguage } from './i18n.js';
import { ACTIONS, MAX_ACTIONS, readActions } from './extras.js';
import { LAYOUTS, ROUTINES, lookFor, ownSeed, randomFrom } from './looks.js';
import { CORE, FLOORS, SHAPES, SIZES as ROOM_SIZES, SPOTS, WINDOW_SHAPES } from './plan.js';
import { FURNITURE } from './restyle.js';
import { readPiece } from './custom.js';
import { FLOORINGS, GROUNDS, WALLPAPERS } from './shell.js';

export const COLOR_KEYS = ['wall', 'floor', 'wood', 'fabric', 'accent', 'rug', 'background'];
export const WINDOWS = ['taipei', 'city', 'town', 'sea', 'forest', 'mountains', 'desert', 'fields'];
export const WEATHER = ['sunny', 'cloudy', 'rain', 'snow'];
const KEYS = ['name', 'place', 'timezone', 'colors', 'window', 'landmark', 'weather', 'layout', 'routine', 'props', 'actions', 'labels', 'language', 'seed',
  'floors', 'size', 'shape', 'furniture', 'wallpaper', 'flooring', 'ground', 'windowShape', 'arrange'];
// the home itself: what can be chosen, and what goes well with the view
const HOME = { floors: FLOORS, size: ROOM_SIZES, shape: SHAPES, furniture: Object.keys(FURNITURE), wallpaper: WALLPAPERS, flooring: FLOORINGS, ground: GROUNDS, windowShape: WINDOW_SHAPES };
const GROUND_FOR = { sea: ['sea', 'sand', 'deck'], forest: ['garden', 'pond', 'deck'], mountains: ['snow', 'garden', 'clouds'], desert: ['sand', 'deck'], fields: ['garden', 'pond'], town: ['garden', 'deck', 'plain'], city: ['deck', 'plain', 'clouds', 'garden'], taipei: ['deck', 'garden', 'plain', 'clouds'] };
// where a piece of furniture should stand; "tv" and "sofa" are one corner
const PIECE_NAMES = { bed: 'bed', tv: 'living', sofa: 'living', living: 'living', kitchen: 'kitchen', desk: 'desk', armchair: 'read', read: 'read' };
const LABELS = ['tv', 'work', 'cook', 'sleep', 'read', 'hello', 'auto', 'view'];
export const MAX_PROPS = 6;

export function readStyle(text, propNames) {
  const out = { name: '', place: '', timezone: deviceZone(), colors: {}, window: '',
    landmark: '', weather: '', layout: '', routine: '', seed: '', props: [], actions: [], labels: {}, language: 'en', warnings: [],
    floors: '', size: '', shape: '', furniture: '', wallpaper: '', flooring: '', ground: '', windowShape: '', arrange: {}, custom: {}, asked: { props: [] } };
  let raw = {};
  try {
    raw = JSON.parse(text || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('not a settings object');
  } catch (e) {
    out.warnings.push(`The style block is not valid JSON (${e.message}). Using the original look.`);
    raw = {};
  }
  for (const k of Object.keys(raw)) {
    if (!KEYS.includes(k)) out.warnings.push(`Unknown setting "${k}".`);
  }
  if (typeof raw.name === 'string') out.name = raw.name.trim().slice(0, 60);
  if (typeof raw.place === 'string' && raw.place.trim()) out.place = raw.place.trim().slice(0, 24);
  if (raw.timezone && raw.timezone !== 'auto') {
    try {
      Intl.DateTimeFormat('en-US', { timeZone: raw.timezone });
      out.timezone = raw.timezone;
    } catch (e) {
      out.warnings.push(`Unknown timezone "${raw.timezone}". Use a name like "Europe/Lisbon", or "auto".`);
    }
  }
  if (out.place === 'auto') out.place = '';
  if (out.place && !raw.timezone) out.warnings.push('"place" is set without "timezone", so the clock runs on the viewer\'s own time.');
  if (raw.landmark) {
    if (!Object.hasOwn(LANDMARKS, raw.landmark)) out.warnings.push(`Unknown landmark "${raw.landmark}". Use: ${Object.keys(LANDMARKS).join(', ')}.`);
    else if (raw.window === 'taipei') out.warnings.push('"landmark" needs another window than "taipei", for example "city".');
    else out.landmark = raw.landmark;
  }
  if (raw.weather) {
    if (WEATHER.includes(raw.weather)) out.weather = raw.weather;
    else out.warnings.push(`Unknown weather "${raw.weather}". Use: ${WEATHER.join(', ')}.`);
  }
  for (const [k, v] of Object.entries(raw.colors || {})) {
    if (!COLOR_KEYS.includes(k)) out.warnings.push(`Unknown colour "${k}". Use: ${COLOR_KEYS.join(', ')}.`);
    else if (!/^#[0-9a-f]{6}$/i.test(v)) out.warnings.push(`Colour ${k} must look like "#a1b2c3".`);
    else out.colors[k] = v;
  }
  if (raw.window && raw.window !== 'auto') {
    if (WINDOWS.includes(raw.window)) out.window = raw.window;
    else out.warnings.push(`Unknown window "${raw.window}". Use: ${WINDOWS.join(', ')}.`);
  }
  for (let p of Array.isArray(raw.props) ? raw.props : []) {
    if (p && typeof p === 'object') { // a piece described part by part
      const own = readPiece(p, [...propNames, ...Object.keys(out.custom)], out.warnings);
      if (!own) continue;
      if (out.props.length >= MAX_PROPS) { out.warnings.push(`Only ${MAX_PROPS} props fit; "${own.name}" was left out.`); continue; }
      out.custom[own.name] = own; out.props.push(own.name);
      continue;
    }
    if (!propNames.includes(p)) out.warnings.push(`Unknown prop "${p}". Use: ${propNames.join(', ')}.`);
    else if (out.props.includes(p)) out.warnings.push(`Prop "${p}" is listed twice.`);
    else if (out.props.length >= MAX_PROPS) out.warnings.push(`Only ${MAX_PROPS} props fit; "${p}" was left out.`);
    else out.props.push(p);
  }
  if (raw.layout && raw.layout !== 'auto') {
    if (LAYOUTS.includes(raw.layout)) out.layout = raw.layout;
    else out.warnings.push(`Unknown layout "${raw.layout}". Use: ${LAYOUTS.join(', ')}.`);
  }
  if (raw.routine && raw.routine !== 'auto') {
    if (Object.hasOwn(ROUTINES, raw.routine)) out.routine = raw.routine;
    else out.warnings.push(`Unknown routine "${raw.routine}". Use: ${Object.keys(ROUTINES).join(', ')}.`);
  }
  for (const [k, list] of Object.entries(HOME)) {
    if (!raw[k] || raw[k] === 'auto') continue;
    if (list.includes(raw[k])) out[k] = raw[k];
    else out.warnings.push(`Unknown ${k} "${raw[k]}". Use: ${list.join(', ')}.`);
  }
  for (const [k, v] of Object.entries(raw.arrange || {})) {
    if (!Object.hasOwn(PIECE_NAMES, k)) out.warnings.push(`arrange: unknown piece "${k}". Use: ${Object.keys(PIECE_NAMES).join(', ')}.`);
    else if (!SPOTS.includes(v)) out.warnings.push(`arrange: unknown spot "${v}" for ${k}. Use: ${SPOTS.join(', ')}.`);
    else if (v === 'upstairs' && (k === 'kitchen' || out.floors === 'one')) out.warnings.push(k === 'kitchen' ? 'arrange: the kitchen always stays downstairs.' : 'arrange: "upstairs" needs "floors": "loft" or "raised".');
    else out.arrange[PIECE_NAMES[k]] = v;
  }
  // fill in what was not set, from the seed
  out.seed = typeof raw.seed === 'string' && raw.seed.trim() && raw.seed.trim() !== 'visitor' ? raw.seed.trim() : ownSeed(raw.seed && String(raw.seed).trim() === 'visitor');
  const look = out.seed === 'original' ? { colors: {}, props: [], layout: 'classic', routine: 'usual' } : lookFor(out.seed, propNames);
  out.asked.floor = !!out.colors.floor;
  if (!Object.keys(out.colors).length) out.colors = look.colors;
  out.asked.props = out.props.slice();
  if (!Array.isArray(raw.props) || (raw.props.length && !out.props.length)) out.props = look.props;
  out.layout = out.layout || look.layout || ''; // empty: a floor plan of its own (plan.js)
  out.routine = out.routine || look.routine;
  if (raw.language && raw.language !== 'auto' && !LANGUAGES.includes(raw.language)) out.warnings.push(`Unknown language "${raw.language}". Use: ${LANGUAGES.join(', ')}.`);
  out.language = pickLanguage(raw.language);
  // extra activities: the chosen ones, or those that go with the props
  if (Array.isArray(raw.actions)) out.actions = readActions(raw.actions, out.props, out.warnings);
  else out.actions = readActions([...out.props.filter((n) => Object.hasOwn(ACTIONS, n)).slice(0, MAX_ACTIONS - (look.action ? 1 : 0)), ...(look.action ? [look.action] : [])], out.props, out.warnings);
  for (const [k, v] of Object.entries(raw.labels || {})) {
    if (!LABELS.includes(k)) out.warnings.push(`Unknown label "${k}". Use: ${LABELS.join(', ')}.`);
    else if (typeof v === 'string' && v.trim()) out.labels[k] = v.trim().slice(0, 24);
  }
  // and from the time zone
  const guess = placeFor(out.timezone);
  if (!out.place) out.place = guess.place;
  if (!out.window) {
    out.window = guess.window === 'taipei' && (out.landmark || out.place !== guess.place) ? 'city' : guess.window;
    if (!out.landmark && out.place === guess.place) out.landmark = guess.landmark;
  }
  if (out.layout) {
    const extra = [...Object.keys(HOME), 'arrange'].filter((k) => raw[k] && raw[k] !== 'auto');
    if (extra.length) out.warnings.push(`"layout" means the original room, so ${extra.join(', ')} ${extra.length > 1 ? 'have' : 'has'} no effect. Leave "layout" out.`);
    return out;
  }
  const rnd = randomFrom('style:' + out.seed), pick = (list) => list[Math.floor(rnd() * list.length)];
  const some = { furniture: pick(HOME.furniture), wallpaper: pick(WALLPAPERS), flooring: pick(FLOORINGS), ground: pick(GROUND_FOR[out.window]) };
  if (some.furniture === 'japanese' && rnd() < 0.6) some.flooring = 'tatami';
  if (some.furniture === 'industrial' && rnd() < 0.6) some.wallpaper = 'brick';
  for (const k of Object.keys(some)) out[k] = out[k] || some[k];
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
