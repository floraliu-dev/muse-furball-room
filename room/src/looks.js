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
];
export const lookColors = () => LOOKS.map(([wall, floor, wood, fabric, accent, rug, background]) => ({ wall, floor, wood, fabric, accent, rug, background }));
export const LAYOUTS = ['classic', 'nook', 'open', 'airy'];
export const ROUTINES = { early: -90, usual: 0, late: 120 };

function randomFrom(text) {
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
export function ownSeed() {
  try {
    if (/^https?:$/.test(location.protocol) && location.hostname !== 'localhost') return location.host + location.pathname;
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
  const [wall, floor, wood, fabric, accent, rug, background] = pick(LOOKS);
  const pool = [...propNames], props = [];
  for (let n = 2 + Math.floor(rnd() * 2); n > 0; n--) props.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return { colors: { wall, floor, wood, fabric, accent, rug, background }, props,
    layout: pick(LAYOUTS), routine: pick(Object.keys(ROUTINES)), action: pick(FREE_ACTIONS) };
}
