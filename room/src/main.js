// Muse Furball Room -- English template.
//
// A fluffy 3D doll lives in an isometric miniature room: she follows a
// own day (Watch TV / Work / Cook / Sleep / Read) and
// the buttons simply intervene. Everything runs locally; the page never
// connects to any external service.
//
// The code is split into small modules, one concern per file. Each
// module exports install*(ctx) functions that receive one shared
// context object; cross-module state lives on ctx. main.js calls the
// installers in the order the original single-file page ran, so the
// behaviour is identical while each part can be read on its own.
//
//   renderer.js   renderer, orthographic camera, OrbitControls, resize
//   helpers.js    canvas textures, materials, geometry helpers
//   day-night.js  lighting rig, local clock, day phases, what she does next
//   lively.js     how she moves while she does it
//   style.js      the room's look: colours, window view, props
//   props.js      small personal things along the walls
//   room.js       room shell, furniture, particles
//   window-view.js the drawn day and night skyline outside the window
//   character.js  the doll: skeleton, skin weights, props, blanket, GLB load
//   fur.js        shell-fur material (20 skinned shells)
//   collision.js  measures the furniture, so routes always match the room
//   navigation.js A* routes that keep clear of the furniture
//   actions.js    poses, activity definitions, activity state machine
//   i18n.js       interface words in several languages
//   panel.js      "Make it mine", for people Muse does not know yet
//   extras.js     activities beyond the basic five
//   ui.js         camera focus/pan gestures, buttons, furniture tapping
//   audio.js      WebAudio-generated music + sound effects (no audio files)
//   loop.js       initial state, animation loop, window.__room debug handle
//
// Assets:
//   public/assets/maoqiu-3d.glb   the doll model (replace to swap dolls)
// See README.md for how to run, swap the doll and add an activity, and
// for the rights notes.

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import './style.css';

import { readStyle } from './style.js';
import { PROPS } from './props.js';
import { installExtras } from './extras.js';
import { translator, translatePage } from './i18n.js';
import { personalStyle, installPanel } from './panel.js';

import { installRenderer, installResize, installView } from './renderer.js';
import { installHelpers } from './helpers.js';
import { installLights, installSchedule } from './day-night.js';
import { installLively } from './lively.js';
import { installRoomShell, installFurniture, installParticles } from './room.js';
import {
  installCharacterCore, installCharacterProps, installCharacterLoad,
} from './character.js';
import { installFur } from './fur.js';
import { installNavigation, installSafeSpots } from './navigation.js';
import { installActions } from './actions.js';
import { installUi } from './ui.js';
import { installAudio } from './audio.js';
import { installLoop } from './loop.js';

const ctx = {
  // three.js plus the three addons the room uses, exposed the way the
  // original page had them (THREE.OrbitControls etc.).
  THREE: { ...THREE, OrbitControls, GLTFLoader, RoundedBoxGeometry },
  errBox: document.getElementById('err'),
  reduced: !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion:reduce)').matches),
  container: document.getElementById('scene'),
  // Served from public/ by Vite in dev and copied as-is on build.
  dollUrl: `${import.meta.env.BASE_URL}assets/maoqiu-3d.glb`,
};

window.addEventListener('error', (e) => {
  ctx.errBox.style.display = 'block';
  ctx.errBox.textContent = 'Something went wrong loading the room: ' +
    (e.message || 'unknown error');
});

// The look of the room: settings in <script id="room-style"> in index.html.
const styleBlock = document.getElementById('room-style');
const mine = personalStyle(styleBlock && styleBlock.textContent);
ctx.style = readStyle(mine.text, Object.keys(PROPS));
ctx.t = translator(ctx.style.language);
translatePage(ctx);
ctx.style.warnings.forEach((w) => console.warn(`[style] ${w}`));
if (ctx.style.name) document.title = ctx.style.name;
if (ctx.style.colors.background) {
  const bg = ctx.style.colors.background, [r, g, b] = [1, 3, 5].map((i) => parseInt(bg.slice(i, i + 2), 16));
  document.body.style.background = bg;
  // light words on a dark page
  document.body.classList.toggle('dark', 0.299 * r + 0.587 * g + 0.114 * b < 140);
}

// Installer order matches the original single-file page exactly.
installRenderer(ctx);
installHelpers(ctx);
installLights(ctx);
installRoomShell(ctx);
installFurniture(ctx);
installView(ctx);
installCharacterCore(ctx);
installFur(ctx);
installCharacterProps(ctx);
installCharacterLoad(ctx);
installParticles(ctx);
installNavigation(ctx);
installActions(ctx);
installSafeSpots(ctx);
installExtras(ctx);
installLively(ctx);
installUi(ctx);
installSchedule(ctx);
installAudio(ctx);
installResize(ctx);
installLoop(ctx);
installPanel(ctx, mine.open);
