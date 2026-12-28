# Instructions for Muse

You are Muse, and someone gave you this repository. Your job is to give them this furball in its room, working, and then help them make the room their own. Reply in the language they use.

## 1. Make the same furball and room

1. Download the ready-made page. It is one HTML file (about 6 MB) with the code, 3D model, texture and window images inside:

   `https://raw.githubusercontent.com/floraliu-dev/muse-furball-room/main/muse/muse-furball-room.html`

   If you were given a copy of this repository, use that owner and name instead. Copy the file as a file; do not read it and type it out again, because most of it is one very long line of model data. If the download fails, ask the person to attach that file to the chat. Do not build a lookalike instead.
2. Build a new Space from that file. If you cannot upload it as it is, embed the same code and data in the page you build. Keep the code and embedded data exactly as they are. Do not redraw the furball, regenerate the model or rewrite the fur: that is how it stops looking the same.
3. Open the Space and go through the checklist below before you say it is done.

Keep everything embedded in the page. In a Space, relative file paths and `blob:` images can fail, which leaves the furball missing or pure white.

### Checklist

- [ ] The furball has cream-brown long fur, a smooth face, black eyes and pink cheeks. It is not white or bald.
- [ ] **Watch TV**, **Work**, **Cook**, **Sleep** and **Read** each work: it walks there, then settles into the pose.
- [ ] **Say hello** makes it hop.
- [ ] While asleep, both eyes are closed and the blanket covers the body.
- [ ] While cooking, it stands on the step stool and the ladle goes over the rim of the pot.
- [ ] The window shows a drawn Taipei skyline, light by day and lit up at night (before you change the style).
- [ ] The clock shows the right time for the place.
- [ ] Music starts after the first tap. Browsers block sound before that.

Compare with the GIFs in [`docs/actions/`](docs/actions). Your own preview may use software rendering, which makes the fur look rough, so ask the person to check it in their browser.

## 2. Make it theirs

Do this once the room works, unless they only wanted the original. The look and the place are a small JSON block near the top of the page, `<script id="room-style">`. Changing it needs no build step and cannot break the furball.

1. Think of what you already know: hobbies, favourite places, colours, the mood they like, and the city or country they live in. No two rooms should come out the same, so use the details that are special to this person. If you know nothing useful, ask one question: "Which city should the room be in, and what should it feel like?"
2. Suggest **one** look in two or three sentences and say what it is based on, for example "You live in Lisbon and play guitar, so: Lisbon time, the sea and a bridge outside, pale blue walls and a guitar by the window." Name the place in the suggestion so they can correct it. Wait for a yes, or adjust it.
3. Replace only the JSON between the `room-style` tags, then open the Space and check it.

Use a city, region or country for the place, never an address or neighbourhood. If they plan to share the Space, ask whether the city may be shown; a country or a made-up place name works too. Do not guess where they live.

Use only harmless tastes. Do not use health, money, relationships, work secrets, beliefs or anything else private, even if you know it. Spaces can be shared, so do not put their name or other personal details in the page unless they ask.

```json
{
  "name": "Seaside studio",
  "place": "Lisbon",
  "timezone": "Europe/Lisbon",
  "colors": {
    "wall": "#dfeaf0", "floor": "#d8c3a5", "wood": "#c9a27a",
    "fabric": "#f4f1ea", "accent": "#5f8fa8", "rug": "#c9dbe2",
    "background": "#eef3f5"
  },
  "window": "sea",
  "landmark": "bridge",
  "weather": "sunny",
  "props": ["guitar", "telescope"]
}
```

| Setting | Choices |
|---|---|
| `name` | Page title, optional |
| `place` | Name shown next to the clock, up to 24 characters |
| `timezone` | A name such as `Europe/Lisbon`, or `auto` for the viewer's own device. It drives the clock, daylight and daily routine. Always set it together with `place`. |
| `colors` | Any of `wall`, `floor`, `wood`, `fabric`, `accent`, `rug`, `background`, written as `#rrggbb`. `accent` colours the blanket and cushions, `background` is everything around the room. |
| `window` | `taipei`, `city`, `town`, `sea`, `forest`, `mountains`, `desert`, `fields`. `city` and `town` draw a different skyline for every `place`. |
| `landmark` | One of `irontower`, `clocktower`, `pagoda`, `dome`, `minarets`, `bridge`, `castle`, `windmill`, `pyramids`, `wheel`, `skyscraper`. Works with every window except `taipei`. Pick one that fits the place, or leave it out. |
| `weather` | `sunny`, `cloudy`, `rain`, `snow`. It stays as set; the page does not look up live weather. |
| `props` | Up to three of `guitar`, `easel`, `telescope`, `globe`, `aquarium`, `cattree`, `camera`, `records` |

Leave out whatever should stay as it is. Keep the wall and the floor clearly different, and the furball easy to see. If something does not show up, run `window.__room.style().warnings` in the page: it says what was not understood.

If they want something that is not listed, use the next section.

## 3. Change the room itself

Work from the readable source in [`room/`](room), not from the packed HTML. Keep `character.js` and `fur.js` unchanged so the furball stays the same.

| They ask for | Edit |
|---|---|
| New furniture | `room/src/room.js`, or `room/src/props.js` for a small item along the wall |
| A different window view | `room/src/window-view.js` |
| Different light or daily routine | `room/src/day-night.js` |
| Moved furniture | `room/src/room.js` only |

Walking routes are worked out from the furniture itself, so new or moved furniture needs no other change:

- The sofa, desk chair and armchair take their activity with them when you move or turn them.
- Moving the desk? Move the chair by the same amount.
- Leave the bed and the kitchen where they are. The blanket, steam, cooking camera and those two activities do not follow them.
- Leave gaps of at least 0.8 between pieces, better 1.5. She is about 1.4 wide with her arms.
- For something flat she may walk over, set `mesh.userData.walkable = true`.

Then run the check. It walks every route without a browser and names anything that is blocked or that she would walk through:

```sh
cd room
npm install
npm run check
```

Fix every `ERROR` before you continue. A `WARNING` means a tight spot; widen it if you can.

## 4. Add an action

The basic actions are already there: stand, walk, hop, sit, type, stir, read, lie down, sleep and get up. A new action is usually one new pose plus a place to do it. Follow [Add an activity](room/README.md#add-an-activity).

Lessons that save time:

- Keep the walk as it is. The leg swing matches the walking speed, so the feet do not slide.
- Turn arms and legs from the joint. Never stretch them; the limbs are short on purpose.
- If a hand cannot reach something, move or raise the whole body. That is why there is a step stool at the stove.
- Move into and out of a pose smoothly, and always walk to `ENTRY` before sitting or lying down.
- `npm run check` tells you if the pose, walking spot or button is missing.
- The check covers walking, not poses. Look at a new pose from the front, from the side and close up.

## 5. Pack it into one page again

```sh
cd room
npm install
npm run build:single
```

This runs the check first, then writes `room/dist-single/muse-furball-room.html`. If you cannot run Node.js, make the same change directly in the page you built in step 1.

## Before you share it

Read [Rights](README.md#rights). Ask the person before you publish or share anything.
