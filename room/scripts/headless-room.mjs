// Builds the room in plain Node.js, without a browser or a GPU, so it can be
// checked anywhere. Drawing calls go to a stand-in canvas that ignores them.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { readFile } from 'node:fs/promises';

const noop = () => {};
const pen = new Proxy({}, {
  get: (_, k) => (/Gradient$/.test(String(k)) ? () => ({ addColorStop: noop }) : noop),
  set: () => true,
});
const element = () => ({
  append: noop,
  getContext: () => pen, addEventListener: noop, setAttribute: noop, style: {}, dataset: {},
  classList: { add: noop, remove: noop, toggle: noop }, querySelectorAll: () => [],
});

export async function buildRoom(styleText = '{}', src = '../src/') {
  globalThis.document = { createElement: element, getElementById: element,
    querySelectorAll: () => [], addEventListener: noop, body: element() };
  const load = (f) => import(new URL(src + f, import.meta.url));
  const ctx = {
    THREE: { ...THREE, RoundedBoxGeometry }, scene: new THREE.Scene(), container: element(),
    AudioEngine: { unlock: noop }, reduced: false,
  };
  const { PROPS } = await load('props.js');
  ctx.style = (await load('style.js')).readStyle(styleText, Object.keys(PROPS));
  ctx.t = (x) => x;
  (await load('helpers.js')).installHelpers(ctx);
  const room = await load('room.js');
  room.installRoomShell(ctx);
  room.installFurniture(ctx);
  const doll = await load('character.js');
  doll.installCharacterCore(ctx);
  const nav = await load('navigation.js');
  nav.installNavigation(ctx);
  (await load('actions.js')).installActions(ctx);
  if (nav.installSafeSpots) nav.installSafeSpots(ctx);
  (await load('extras.js')).installExtras(ctx);
  return ctx;
}

// Doll surface points in room units, standing at the origin, facing +z.
export async function dollPoints(scale, step = 7) {
  const b = await readFile(new URL('../public/assets/maoqiu-3d.glb', import.meta.url));
  const jsonLen = b.readUInt32LE(12), gltf = JSON.parse(b.toString('utf8', 20, 20 + jsonLen));
  const acc = gltf.accessors[gltf.meshes[0].primitives[0].attributes.POSITION];
  const view = gltf.bufferViews[acc.bufferView];
  if (acc.componentType !== 5126 || view.extensions) throw new Error('doll positions must be plain floats');
  const start = 28 + jsonLen + (view.byteOffset || 0) + (acc.byteOffset || 0);
  const stride = view.byteStride || 12, out = [];
  for (let i = 0; i < acc.count; i += step) {
    const at = start + i * stride;
    out.push([b.readFloatLE(at) * scale, (b.readFloatLE(at + 4) + 0.4995) * scale, b.readFloatLE(at + 8) * scale]);
  }
  return out;
}
