# Muse Furball Room

A tiny isometric 3D room where a fluffy doll lives its own daily life:
watching TV, working at a laptop, cooking noodles, sleeping under a
blanket, reading, and up to four of 32 other activities. It decides
what to do on its own, with your local time in mind; the buttons (**Watch TV / Work / Cook / Sleep / Read**) just
nudge it. Built with [three.js](https://threejs.org/) and
[Vite](https://vitejs.dev/). Everything runs locally in the browser —
no accounts, no tracking, no network calls beyond loading the page's
own files.

[![Different homes, the loft, activities, turning the room, day to night](../docs/demo.webp)](https://cdn.jsdelivr.net/gh/floraliu-dev/muse-furball-room@2ab003f818ffe3e79d529bfea7b2242faedf8968/docs/demo.mp4)

**[Watch the film with sound (52 seconds)](https://cdn.jsdelivr.net/gh/floraliu-dev/muse-furball-room@2ab003f818ffe3e79d529bfea7b2242faedf8968/docs/demo.mp4)**

What the room can do, with pictures of every kind of home and activity, is in
the [main README](../README.md#2-what-it-can-do). Building
this with Muse? Give it [`MUSE.md`](../MUSE.md).

> **Rights.** This is unofficial fan work. The doll model
> (`public/assets/maoqiu-3d.glb`) is a likeness of Jolly, the mascot of
> Meta's Muse, generated with TRELLIS from front, side and back images.
> No permission to redistribute the likeness has been confirmed, so do
> not use it commercially. The furniture, textures, window view, music
> and sound effects are all made in code, with no photos or audio files.

## Contents

1. [Run it](#run-it)
2. [Controls](#controls)
3. [Project layout](#project-layout)
4. [Swap the doll](#swap-the-doll)
5. [Add an activity](#add-an-activity)
6. [Sound](#sound)
7. [Debug API](#debug-api)
8. [Third-party licences](#third-party-licences)

## Run it

You need [Node.js](https://nodejs.org/) 18 or newer.

```sh
npm install
npm run dev
```

Then open the local URL Vite prints (usually <http://localhost:5173/>).

```sh
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run check     # walk every route and report blocked ways or walking through furniture
npm run build:single   # check, then one self-contained HTML file in dist-single/
```

## Controls

- **Drag** to look around the room. **Scroll / pinch** to zoom.
- **Zoomed in, dragging pans** across the room like dragging a map
  (one finger on touch, left mouse button on desktop); at panorama
  distance dragging rotates again. Two fingers pinch-zoom and pan at
  the same time; right-drag always pans.
- **Activity buttons** send the doll to watch TV, work, cook, sleep or
  read, or to one of the extra things in its room. Tapping the furniture
  does the same. Twelve seconds after it got there, counted from your last
  touch, it goes back to its own life (`MANUAL_HOLD` in `src/actions.js`);
  there is no button for that. Left alone, the doll picks something new to
  do about once a minute; what it feels like depends on the time of day.
- **Turn buttons** (or dragging) turn the room all the way round. Walls in
  the way disappear.
- **Close-up** moves the camera to the doll (cooking gets a side view
  so you can see its face, paw, spoon and pot). It is not a switch: zooming
  out by hand or **Reset view** ends it, and pressing it again brings the
  camera back to the doll.
- **Music & sound** toggles the generated music and sound effects;
  the slider sets volume. Browsers require a first tap/click before
  audio can start.
- Tap furniture in the room to send the doll there, too.

The clock drives the day/night lighting and the doll's routine. It runs on
the viewer's own time unless another `timezone` is set. The weather is a fixed setting,
**not** live weather.

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Page shell: canvas mount, clock chip, activity buttons, sound/volume/view controls, now-playing line. |
| `src/main.js` | Entry point. Imports three.js from npm, builds the shared `ctx` object, runs every `install*` module in order. |
| `src/style.js` | The look of the room, read from the `room-style` JSON in `index.html`: place, time zone, colours, window view, weather, props. Choices are listed in [`MUSE.md`](../MUSE.md#2-make-it-personal). |
| `src/plan.js` | Draws the floor plan from the seed: room size, loft or raised floor, windows, and where every piece stands. Tries several and keeps the one with the best walks. |
| `src/zones.js` | Furniture zones that can be moved, turned and put upstairs, and how to find a point in them. |
| `src/shell.js` | Walls, windows, wallpaper, flooring, loft, stairs, railing and what the home stands on. |
| `src/restyle.js` | Other versions of the bed, sofa, armchair, tables, TV, desk, kitchen, shelves and lamp, and which go together. |
| `src/furnish.js` | Puts everything where the plan says, with plants, pictures and rugs. |
| `src/pieces.js` | Bigger personal things (piano, fireplace, hammock…) and their sizes. |
| `src/custom.js` | Furniture described in the style settings. |
| `src/props.js` | Small personal things. |
| `src/style.css` | All page and control styling. |
| `src/renderer.js` | Renderer, orthographic camera, OrbitControls (rotate / pinch-zoom / pan, zoomed-drag panning), resize handling, quality scaling. |
| `src/helpers.js` | Canvas textures, materials and small geometry helpers (`box`, `add`, …) shared by the room. |
| `src/day-night.js` | Day/night lighting rig, local clock, phase calculation, and what the doll does next (`moods`, `dwell`). |
| `src/lively.js` | How it moves while it stays in one place: typing, page turning, stirring, TV pictures, small moments. |
| `src/room.js` | Room shell, window with day/night views, curtains, string lights, plants, and all furniture (desk, kitchen, bed, sofas, TV…) built from three.js geometry. |
| `src/window-view.js` | The view outside the window, drawn on a canvas for day and night. |
| `src/extras.js` | Activities beyond the basic five: catalogue, arm poses, moves, held items, and finding a free spot for each. |
| `src/panel.js` | “Make it mine” for visitors without a personal style. |
| `src/i18n.js` | Interface words in six languages. |
| `src/looks.js` | Fills in what the style leaves out from a seed, so every room differs. |
| `src/layout.js` | Small changes to the original room, for style blocks with a `layout`. |
| `src/places.js` | City name and view to start from when no place is set, by time zone. |
| `src/landmarks.js` | Landmark shapes for that view. |
| `src/character.js` | The doll: GLB loading and texture handling, procedural skeleton and skin weights, props (book, spoon, blanket, steam). |
| `src/fur.js` | Shell-textured long-fur layers that share the doll's skeleton. |
| `src/collision.js` | Measures the furniture meshes and keeps a map of the distance to the nearest one, for each floor. |
| `src/use.js` | How it uses each extra thing: where it stands or sits, and where its paws go, moment by moment. Also the tools it holds. |
| `src/navigation.js` | A* routes on that map: through the middle of gaps, pulled straight, corners rounded and checked again, and up and down the stairs. Moves activities along with their seats. |
| `src/actions.js` | Activity definitions, poses, walk/pose state machine, getting into and out of bed, activity locking. |
| `src/ui.js` | Buttons, close-up/panorama camera moves, tap-to-go furniture picking. |
| `src/audio.js` | WebAudio music and sound effects, matched to the current activity (see below). |
| `src/loop.js` | Main animation loop: poses, walking, blanket simulation, camera follow, pan clamping, debug API (`window.__room`). |
| `public/assets/maoqiu-3d.glb` | The doll model (see “Swap the doll”). |
| `package.json` / `package-lock.json` | Dependencies, pinned: `three` 0.186.0 (runtime), `vite` 6.4.6 (dev). |
| `scripts/check.mjs` | Checks activities and every walking route in Node.js, no browser needed (`headless-room.mjs` builds the room for it). |
| `scripts/build-single.mjs` | Packs code, styles, images and the doll into one HTML file, for a Muse Space or for opening without a server. |
| `vite.config.js` | Vite config; relative base so the build can be served from any path. |
| `THIRD-PARTY-LICENSES.md` | Licence texts for `three` and `vite` (including Vite's bundled build dependencies). |
| `.gitignore` | Keeps `node_modules/` and `dist/` out of version control. |

Modules communicate through one shared context object (`ctx`) created
in `main.js`. Each `install*` function receives `ctx` and attaches its
state and functions to it, so you can read or edit one file without
chasing imports. Installers run in the order `main.js` calls them,
which matches the original single-file page this template was split
from.

## Swap the doll

![The furball from every side](../docs/actions/turn.webp)

Replace `public/assets/maoqiu-3d.glb` with your own model. The loader
in `src/character.js` expects:

- **One mesh**, Y-up, face toward **+Z**, feet near **y = −0.50** and
  head top near **y = 0.48** (about 0.98 units tall before scaling;
  `MAO_S = 1.68` in `src/character.js` scales it to room size).
- **An embedded JPEG texture.** The loader extracts the embedded image
  and re-applies it through a `data:` URI `THREE.Texture` with
  `flipY = false`. This is deliberate: some embedded-page
  environments block the `blob:` URLs three.js normally creates for
  GLB textures, which would leave the doll white. If your GLB uses an
  external texture file instead, serve it next to the model and adjust
  `prepareModel` in `src/character.js`.
- **A `_fur` vertex attribute** (float mask): `0` where no fur should
  grow (face, soles), `1` for full fur. `src/fur.js` builds shell
  layers from it. Without the attribute the doll renders smooth.
- **No skeleton needed.** Six bones (body, head, armL, armR, legL,
  legR) and skin weights are generated procedurally in
  `src/character.js` from vertex positions; the face region is bound
  rigidly to the head bone so expressions don't smear. For a doll with
  different proportions, adjust `BONE_POS`, the weight falloffs, and
  `MAO_S` there. Leg-bone weights are confined below the belly edge
  (transition ≤ 5 % of height) so walking doesn't swing the whole
  lower body — keep that property if you retune weights.

If your model is already rigged, you can instead keep its skeleton and
replace the procedural weighting and pose system in
`src/character.js` / `src/actions.js` with `AnimationMixer` clips;
poses are plain bone-rotation objects (`POSES` in `src/actions.js`),
so mapping them to your rig is mostly renaming bones.

## Add an activity

Every activity is the same sequence: walk to the entry point, settle into
the pose, then move a little so it looks alive. The walk itself never
changes:

![The furball walking](../docs/actions/walk.webp)

1. **Pose** — add an entry to `POSES` in `src/actions.js` (root
   height, body/head/arm/leg rotations). Poses blend smoothly, so a
   new pose only needs its end state.
2. **Activity** — add an entry to `ACT` in `src/actions.js`: node
   name, standing/sitting position, heading, pose, label.
3. **Route** — add the open-floor spot she walks to in `ENTRY` in
   `src/actions.js`. Furniture is detected by itself. If it belongs
   to a piece of furniture, write both spots as they are in the original
   room and name the zone in `ZONE_OF`; they then follow it everywhere. Run
   `npm run check` to confirm she can get there.
4. **Button** — add a button with `data-act="yourActivity"` in
   `index.html`.
5. **Her own choice (optional)** — add the activity to `moods` in
   `src/day-night.js` with a number per time of day, so the doll picks it
   on its own, and give it some motion in `src/lively.js`.
6. **Props & sound (optional)** — show/hide props in the pose-blend
   code in `src/loop.js`; add any effect in `scheduleSfx` in
   `src/audio.js` (the background music stays the one fixed track).

The extra activities take a shorter way: a line in `ACTIONS`
(`src/extras.js`) and, under the same name, a use in `src/use.js`. A use says
where the feet go, measured from the piece, and aims the paws at points on it,
so it works wherever the piece stands. `window.__room` and `ctx.pawMiss` show
how far a paw is from its point.

## Sound

All audio is synthesized with WebAudio — there are no audio files.
There is **one fixed background track** (“Afternoon Window”) that
plays continuously for every activity: switching activity never
changes, restarts or crossfades the music (only sleep lowers its
level a little). Activities just add a little sound effect on top,
under one **Music & sound** toggle and volume slider:

| Activity | Effects over the same music |
| --- | --- |
| Watch TV | a little faint TV static hiss |
| Work | quiet keyboard typing: a few uneven taps, a pause, a few more; stops when the character leaves the desk |
| Cook | bubbling pot and simmer/steam |
| Sleep | quiet breathing, night ambience, effects minimal |
| Read | occasional page turns |
| Walking / idle | very light footsteps |

Effects duck the music briefly and have soft attack/release
envelopes, so nothing pops in abruptly or stacks up. The one-line
“Background music: Afternoon Window” label under the controls is
fixed, like the track.

To add an effect: create it in `src/audio.js` (see `bubble`, `burst`,
`chirp` for patterns), route it through `sfxGain` so the toggle and
volume apply, and trigger it from `scheduleSfx` based on the current
activity. Continuous sounds use `noiseLoop` gains faded with
`setTargetAtTime` — never start/stop nodes abruptly.

## Debug API

`window.__room` exposes state for testing: `state()`, `go(name)`,
`goInstant(name)`, `setPhase('day'|'night')`, `camera()`,
`routes()`, `audio()`, `perf()`, and more. `?phase=day` or
`?phase=night` in the URL forces the lighting phase.

## Third-party licences

- `three` 0.186.0 — MIT, © three.js authors.
- `vite` 6.4.6 and its build-time dependencies (`esbuild`, `rollup`,
  `postcss`, …) — MIT, except `picocolors` (ISC) and
  `source-map-js` (BSD-3-Clause). Full list with versions is in
  `package-lock.json`; licence texts ship in each package under
  `node_modules/` after `npm install`.
