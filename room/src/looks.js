// looks.js -- part of Muse Furball Room.
// Makes every room different even when nobody filled in a style. A short
// "seed" picks a colour set, a layout, small things and a daily rhythm. The
// same seed always gives the same room. Settings in the style block win.

import { FREE_ACTIONS } from './extras.js';

const LOOKS = [
  ['#f4e3d7', '#d9b48f', '#c98f62', '#f7efe6', '#c8674b', '#ecd7c3', '#fbf1ea'], // terracotta
  ['#dce8ee', '#dcc7a6', '#cda678', '#f5f2ea', '#4f86a3', '#cfdfe6', '#eef4f6'], // sea glass
  ['#d5decb', '#a87c55', '#8a5d3c', '#efe5d2', '#6d8b55', '#dccfae', '#f0f3e8'], // moss
  ['#efdfe6', '#d8bda4', '#c79f86', '#faf3f1', '#b4637a', '#ecd5da', '#f9eff3'], // rose
  ['#e4def0', '#cfb79d', '#b5937a', '#f3f0f7', '#7a68a8', '#dcd3ea', '#f3f0f9'], // lilac
  ['#f6e7bf', '#d7a96b', '#b97f47', '#fbf4e2', '#d99a2b', '#efddb0', '#fdf6e0'], // honey
  ['#56607a', '#6b564b', '#7a5d4a', '#a9b1c4', '#e09a5f', '#7f88a0', '#dfe3ec'], // blue hour
  ['#eceae5', '#c9c3b8', '#a89a88', '#f6f5f2', '#5b6b6b', '#d9d6ce', '#f4f4f1'], // stone
  ['#cfe3dc', '#d9bd98', '#b98a63', '#f4f3ea', '#e07f63', '#c9ddd3', '#edf6f2'], // mint and coral
  ['#6a4a45', '#7d5a44', '#8d6246', '#e6d3bd', '#c9a24a', '#b08a70', '#f1e6dc'], // cocoa
  ['#dfe6d2', '#e3cfa9', '#d2ab74', '#fbf6e8', '#e3a23c', '#e6dfc0', '#f6f7ea'], // orchard
  ['#e9d9c9', '#8f6b52', '#6f4e3a', '#f2e8dc', '#2f6f73', '#d8c3ab', '#f6eee6'], // library
  ['#f7d9cf', '#e8d3bd', '#d6a585', '#fff7f0', '#e2725b', '#f6e0cf', '#fff3ee'], // peach
  ['#2f4b47', '#8a6a4c', '#a87b50', '#e8dcc3', '#d8a24a', '#6f8a80', '#dfe8e3'], // emerald
  ['#c8d9f0', '#e6d8c3', '#d3b08a', '#ffffff', '#f2a03d', '#dbe6f5', '#eef4fc'], // sky
  ['#f3f1ea', '#dfd0b8', '#c8ab82', '#fbfaf6', '#7d8f69', '#e7e1d0', '#f8f7f2'], // linen
  ['#7a3f4b', '#8c6149', '#9b6a4a', '#f0dccf', '#e3b06b', '#c99a92', '#f6e7e4'], // wine
  ['#fbe6ec', '#f0dccb', '#e4bfa6', '#ffffff', '#8bb8a8', '#f7dbe3', '#fff5f8'], // sorbet
  ['#d9d2c4', '#a99478', '#5b4a3c', '#ece6da', '#a5432f', '#c9bda6', '#f1ede4'], // teahouse
  ['#bcd3c1', '#c79f74', '#a5764b', '#fdf7ea', '#c2553d', '#d9dfc2', '#e9f1ea'], // garden house
  ['#39405c', '#a58a70', '#c79b70', '#e9e6ee', '#c98bb5', '#8d8fae', '#e6e5ef'], // midnight plum
  ['#fff1c9', '#e9d2a4', '#d9b06f', '#ffffff', '#3f8f9c', '#ffe6a8', '#fffaeb'], // lemonade
  ['#e2e6ea', '#8d949b', '#6c5f54', '#f3f4f5', '#e0563f', '#c6ccd2', '#f0f2f4'], // studio
  ['#e8cdb4', '#b98a62', '#8c5b3b', '#f8ead9', '#4a6b8a', '#dcb896', '#faf0e5'], // adobe
  ['#cbd8c0', '#ead9bb', '#e0bd8b', '#fffdf4', '#e58fa3', '#e6ecd3', '#f3f8ec'], // spring
  ['#b7c4cf', '#6f5a4a', '#8c6e58', '#dfe5ea', '#d08c4f', '#9fb0bd', '#e9eef2'], // harbour
  ['#ece0f0', '#e5d4c4', '#d9b7a0', '#ffffff', '#5f7fc2', '#e6d6ec', '#f8f2fa'], // hydrangea
  ['#d3a27a', '#5f4636', '#4d3a2e', '#f1ddc4', '#2f7a68', '#b98663', '#f7eadb'], // caramel
];
export const lookColors = () => LOOKS.map(([wall, floor, wood, fabric, accent, rug, background]) => ({ wall, floor, wood, fabric, accent, rug, background }));
export const LAYOUTS = ['classic', 'nook', 'open', 'airy'];
export const ROUTINES = { early: -90, usual: 0, late: 120 };

export function randomFrom(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => { // mulberry32
    h = (h + 0x6D2B79F5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Without a seed: the address of the page, because every Space has its own
// and all visitors should see the same room. A page opened from a file has
// no such address, so it remembers a random word in this browser instead.
// With "seed": "visitor" every visitor gets a home of their own instead, for
// a Space that is shared with many people.
export function ownSeed(perVisitor) {
  try {
    if (!perVisitor && /^https?:$/.test(location.protocol) && location.hostname !== 'localhost') return location.host + location.pathname;
  } catch (e) { /* no address */ }
  const fresh = Math.random().toString(36).slice(2);
  try {
    const kept = localStorage.getItem('furball-room-seed');
    if (kept) return kept;
    localStorage.setItem('furball-room-seed', fresh);
  } catch (e) { /* storage is off: a new look each time */ }
  return fresh;
}

export function lookFor(seed, propNames) {
  const rnd = randomFrom(seed), pick = (list) => list[Math.floor(rnd() * list.length)];
  // a colour set, with each colour nudged a little so that even two rooms with
  // the same set are not the same
  const nudge = (hex, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + Math.round((rnd() - 0.5) * k))).toString(16).padStart(2, '0')).join('')}`;
  const [wall, floor, wood, fabric, accent, rug, background] = pick(LOOKS).map((c, i) => nudge(c, [16, 22, 22, 8, 34, 20, 6][i]));
  const pool = [...propNames], props = [];
  for (let n = 4 + Math.floor(rnd() * 3); n > 0; n--) props.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return { colors: { wall, floor, wood, fabric, accent, rug, background }, props,
    routine: pick(Object.keys(ROUTINES)), action: pick(FREE_ACTIONS) };
}
