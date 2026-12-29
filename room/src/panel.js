// panel.js -- part of Muse Furball Room.
// "Make it mine": a few taps for someone whose Muse does not know them yet.
// It appears only while the style block holds no personal choices (a seed or a
// place does not count). What is
// picked stays in this browser; nothing is sent anywhere.
import { lookColors } from './looks.js';

const KEY = 'furball-room-style', MARK = 'furball:';
const LIKES = { guitar: 'Music', easel: 'Art', telescope: 'Stars', globe: 'Travel', aquarium: 'Fish', cattree: 'Cats', camera: 'Photography', records: 'Vinyl',
  bicycle: 'Cycling', plantrack: 'Plants', arcade: 'Games', petbed: 'Dogs', coffeebar: 'Coffee', workbench: 'Making things', surfboard: 'Surfing', fireplace: 'Cosy evenings' };
const VIEWS = { auto: 'My area', city: 'City', town: 'Town', sea: 'Sea', forest: 'Forest', mountains: 'Mountains', desert: 'Desert', fields: 'Fields' };
const HOMES = { one: 'One floor', raised: 'A raised corner', loft: 'Two floors' };
const KINDS = { cozy: 'Cosy', nordic: 'Nordic', japanese: 'Japanese', industrial: 'Industrial', retro: 'Retro', romantic: 'Romantic', modern: 'Modern', rustic: 'Rustic' };
const ROUTINE = { early: 'Morning', usual: 'In between', late: 'Night' };
const PERSONAL = ['name', 'colors', 'window', 'landmark', 'props', 'actions', 'layout', 'routine', 'floors', 'size', 'shape', 'furniture', 'wallpaper', 'flooring', 'ground', 'windowShape', 'arrange'];

// The page's own style block, plus what this visitor picked before.
export function personalStyle(text) {
  let raw;
  try { raw = JSON.parse(text || '{}'); } catch (e) { return { text, open: false }; }
  if (!raw || typeof raw !== 'object' || PERSONAL.some((k) => raw[k] !== undefined && raw[k] !== 'auto') || raw.seed === 'original') return { text, open: false };
  let mine = null;
  try { mine = localStorage.getItem(KEY); } catch (e) { /* storage is off */ }
  if (!mine && typeof window.name === 'string' && window.name.startsWith(MARK)) mine = window.name.slice(MARK.length);
  try { return { text: JSON.stringify({ ...raw, ...JSON.parse(mine || '{}') }), open: true }; } catch (e) { return { text, open: true }; }
}

export function installPanel(ctx, open) {
  if (!open) return;
  const t = ctx.t, bar = document.querySelector('.sub-controls');
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const button = make('button', 'pill', t('Make it mine')), panel = make('section', 'mine');
  button.type = 'button'; button.id = 'btnMine'; panel.hidden = true; panel.id = 'minePanel';
  button.setAttribute('aria-expanded', 'false'); button.setAttribute('aria-controls', 'minePanel');
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden; button.setAttribute('aria-expanded', String(!panel.hidden)); button.classList.toggle('on', !panel.hidden);
    if (!panel.hidden) panel.scrollIntoView({ block: 'nearest', behavior: ctx.reduced ? 'auto' : 'smooth' });
  });

  function group(title, options, max, draw) {
    const set = make('fieldset'), chosen = []; set.append(make('legend', '', t(title)));
    const row = make('div', 'choices'); set.append(row);
    options.forEach(([value, label], i) => {
      const b = make('button', 'choice', draw ? '' : t(label)); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      if (draw) draw(b, value, i);
      b.addEventListener('click', () => {
        const at = chosen.indexOf(value);
        if (at >= 0) chosen.splice(at, 1); else { chosen.push(value); if (chosen.length > max) chosen.shift(); }
        [...row.children].forEach((c, k) => c.setAttribute('aria-pressed', String(chosen.includes(options[k][0]))));
      });
      row.append(b);
    });
    panel.append(set);
    return chosen;
  }
  const likes = group('What do you like? Pick up to three.', Object.entries(LIKES), 3);
  const looks = group('Which colours feel right?', lookColors().map((c, i) => [i, c]), 1, (b, i) => {
    const c = lookColors()[i]; b.classList.add('swatch'); b.setAttribute('aria-label', `${t('Which colours feel right?')} ${i + 1}`);
    [c.wall, c.accent, c.wood].forEach((col) => { const d = make('i'); d.style.background = col; b.append(d); });
  });
  const kinds = group('What kind of furniture?', Object.entries(KINDS), 1);
  const homes = group('What kind of home?', Object.entries(HOMES), 1);
  const views = group('What is outside the window?', Object.entries(VIEWS), 1);
  const rhythm = group('When are you most awake?', Object.entries(ROUTINE), 1);

  function apply(style) {
    const text = JSON.stringify({ ...style, seed: Math.random().toString(36).slice(2) });
    try { localStorage.setItem(KEY, text); } catch (e) { /* storage is off */ }
    window.name = MARK + text; // survives the reload when storage is off
    location.reload();
  }
  const row = make('div', 'choices end'), any = make('button', 'pill', t('Surprise me')), go = make('button', 'pill sound-start', t('Make my room'));
  any.type = go.type = 'button';
  any.addEventListener('click', () => apply({}));
  go.addEventListener('click', () => {
    const s = {};
    if (likes.length) s.props = likes;
    if (looks.length) s.colors = lookColors()[looks[0]];
    if (kinds.length) s.furniture = kinds[0];
    if (homes.length) s.floors = homes[0];
    if (views.length) s.window = views[0];
    if (rhythm.length) s.routine = rhythm[0];
    apply(s);
  });
  row.append(any, go); panel.append(row); bar.append(button); bar.after(panel);
}
