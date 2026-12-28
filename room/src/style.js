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
//     "layout":   "nook",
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
// Colours, layout, routine and props that are missing come from the seed
// (looks.js), so no two rooms look alike. "seed": "original" keeps the
// original look. A value that is not understood is ignored and is listed in window.__room.style().warnings.

import { LANDMARKS } from './landmarks.js';
import { deviceZone, placeFor } from './places.js';
import { LANGUAGES, pickLanguage } from './i18n.js';
import { MAX_ACTIONS, readActions } from './extras.js';
import { LAYOUTS, ROUTINES, lookFor, ownSeed } from './looks.js';

export const COLOR_KEYS = ['wall', 'floor', 'wood', 'fabric', 'accent', 'rug', 'background'];
export const WINDOWS = ['taipei', 'city', 'town', 'sea', 'forest', 'mountains', 'desert', 'fields'];
export const WEATHER = ['sunny', 'cloudy', 'rain', 'snow'];
const KEYS = ['name', 'place', 'timezone', 'colors', 'window', 'landmark', 'weather', 'layout', 'routine', 'props', 'actions', 'labels', 'language', 'seed'];
const LABELS = ['tv', 'work', 'cook', 'sleep', 'read', 'hello', 'auto', 'view'];
export const MAX_PROPS = 3;

export function readStyle(text, propNames) {
  const out = { name: '', place: '', timezone: deviceZone(), colors: {}, window: '',
    landmark: '', weather: '', layout: '', routine: '', seed: '', props: [], actions: [], labels: {}, language: 'en', warnings: [] };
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
  for (const p of Array.isArray(raw.props) ? raw.props : []) {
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
  // fill in what was not set, from the seed
  out.seed = typeof raw.seed === 'string' && raw.seed.trim() ? raw.seed.trim() : ownSeed();
  const look = out.seed === 'original' ? { colors: {}, props: [], layout: 'classic', routine: 'usual' } : lookFor(out.seed, propNames);
  if (!Object.keys(out.colors).length) out.colors = look.colors;
  if (!Array.isArray(raw.props) || (raw.props.length && !out.props.length)) out.props = look.props;
  out.layout = out.layout || look.layout;
  out.routine = out.routine || look.routine;
  if (raw.language && raw.language !== 'auto' && !LANGUAGES.includes(raw.language)) out.warnings.push(`Unknown language "${raw.language}". Use: ${LANGUAGES.join(', ')}.`);
  out.language = pickLanguage(raw.language);
  // extra activities: the chosen ones, or those that go with the props
  if (Array.isArray(raw.actions)) out.actions = readActions(raw.actions, out.props, out.warnings);
  else out.actions = readActions([...out.props, ...(look.action ? [look.action] : [])].slice(0, MAX_ACTIONS), out.props, out.warnings);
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
