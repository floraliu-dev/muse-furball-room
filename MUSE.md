# Instructions for Muse

You are Muse, and someone gave you this repository. Your job is to give them this furball in its room, working, and then change the room or add actions if they ask. Reply in the language they use.

## 1. Make the same furball and room

1. Download the ready-made page. It is one HTML file (about 6 MB) with the code, 3D model, texture and window images inside:

   `https://raw.githubusercontent.com/<owner>/<repo>/main/muse/muse-furball-room.html`

   Fill in `<owner>` and `<repo>` from the link you were given. If the download fails, ask the person to attach that file to the chat. Do not build a lookalike instead.
2. Build a new Space from that file. If you cannot upload it as it is, embed the same code and data in the page you build. Keep the code and embedded data exactly as they are. Do not redraw the furball, regenerate the model or rewrite the fur: that is how it stops looking the same.
3. Open the Space and go through the checklist below before you say it is done.

Keep everything embedded in the page. In a Space, relative file paths and `blob:` images can fail, which leaves the furball missing or pure white.

### Checklist

- [ ] The furball has cream-brown long fur, a smooth face, black eyes and pink cheeks. It is not white or bald.
- [ ] **Watch TV**, **Work**, **Cook**, **Sleep** and **Read** each work: it walks there, then settles into the pose.
- [ ] **Say hello** makes it hop.
- [ ] While asleep, both eyes are closed and the blanket covers the body.
- [ ] While cooking, it stands on the step stool and the ladle goes over the rim of the pot.
- [ ] The window shows a drawn Taipei skyline, light by day and lit up at night.
- [ ] Music starts after the first tap. Browsers block sound before that.

Compare with the GIFs in [`docs/actions/`](docs/actions). Your own preview may use software rendering, which makes the fur look rough, so ask the person to check it in their browser.

## 2. Change the room

Work from the readable source in [`room/`](room), not from the packed HTML. Keep `character.js` and `fur.js` unchanged so the furball stays the same.

| They ask for | Edit |
|---|---|
| New furniture, colours, wall or floor | `room/src/room.js` |
| A different window view | `room/src/window-view.js` |
| Different light or daily routine | `room/src/day-night.js` |
| Moved furniture | `room/src/room.js`, plus the matching spots in `actions.js` (`ACT`, `ENTRY`) and `navigation.js` (`OBSTACLES`) |

If furniture moves but `OBSTACLES` does not, the furball walks through it.

## 3. Add an action

The basic actions are already there: stand, walk, hop, sit, type, stir, read, lie down, sleep and get up. A new action is usually one new pose plus a place to do it. Follow [Add an activity](room/README.md#add-an-activity).

Lessons that save time:

- Keep the walk as it is. The leg swing matches the walking speed, so the feet do not slide.
- Turn arms and legs from the joint. Never stretch them; the limbs are short on purpose.
- If a hand cannot reach something, move or raise the whole body. That is why there is a step stool at the stove.
- Move into and out of a pose smoothly, and always walk to `ENTRY` before sitting or lying down.
- Check a new pose from the front, from the side and close up.

## 4. Pack it into one page again

```sh
cd room
npm install
npm run build:single
```

This writes `room/dist-single/muse-furball-room.html`. If you cannot run Node.js, make the same change directly in the page you built in step 1.

## Before you share it

Read [Rights](README.md#rights). Ask the person before you publish or share anything.
