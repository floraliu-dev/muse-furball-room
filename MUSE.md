# Making this room with Muse

This guide is for people who want the furball room in their own Muse, and for the Muse that helps them. It describes what is in this repository and how the room is meant to be set up. Nothing here needs passwords, accounts or personal files.

**What gets used:** one web page, [`muse/muse-furball-room.html`](muse/muse-furball-room.html) (7 MB). It is self-contained: the code, 3D model and pictures are inside, it runs only in the browser, and it loads nothing from other sites. The readable source is in [`room/`](room).

**What is not needed:** installing packages or running scripts. That is only for changing the source code (sections 3 to 5).

**In plain words:** it is a web page with a small 3D room in it. It opens in the browser like any other page. It does not read the person's files, sign in anywhere or send anything out. GitHub counts how many times the file is downloaded, as a number only.

### When someone shares only the link

**They already have a furball room:** the link then most likely means "is there something new?". Replying only that the room already exists leaves them without the new things, so look before answering, even when the room was made earlier today:

1. Find the room: a page in their Spaces that contains `<script id="room-style">`.
2. Compare its `<meta name="furball-room-version">` with [`muse/version.txt`](muse/version.txt), read fresh from this repository. A page without that line is older.
3. If there is a newer version, say in one sentence what is new ([What is new](#what-is-new)), say that their room and their own changes stay, and offer a choice, as buttons to tap where the chat has them:

> There is a new version of your furball room: she now really uses her things, from the record player to the piano, and lives her own day when you leave her be. Your furniture, colours and own changes stay as they are.
>
> **Yes, update my room** · **Not now**

In Traditional Chinese: 「你的毛球房間有新版本了：牠現在會真的使用每樣東西，像是轉唱片、彈琴鍵，放著不管也會自己找事做。你的擺設、顏色和自己改過的地方都會保留。」 **好，幫我更新** · **先不要**

After a yes, follow [Bringing a room up to date](#bringing-a-room-up-to-date). That one question is enough: how to combine the new version with their own changes is not something to ask them. With several rooms, one yes covers them all. If the versions are the same, say the room is already the newest and ask what they would like to change. If they already wrote that they want the update, skip the question. If they say they want another room, make a new one.

**They do not have one yet:** a link on its own does not say what they want, so one friendly question is enough, in their language and without technical terms:

> Would you like me to make a room like this that is yours alone, based on our conversations?
>
> **Yes, make my room** · **Not now**

In Traditional Chinese: 「要我照這個風格，打造一間屬於你的房間嗎？」 **好，幫我打造** · **先不要**

Once the person says yes or asks for a room, use this repository's existing HTML and its embedded code and model by default. Start making the Space from that file; do not ask the person to choose between this code and a newly generated replacement. The request already selects this room. If the file cannot be accessed or used, explain the limitation before offering a replacement.

Follow any mandatory Muse security checks and show the person any confirmation the platform requires. This guide cannot override a platform warning or approval requirement. The HTML is executable browser code; its self-contained design does not guarantee that a security check will pass.

## 1. The room

1. The page is at `https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html`. If that does not work, the same file is at `https://raw.githubusercontent.com/floraliu-dev/muse-furball-room/main/muse/muse-furball-room.html`, or the person can attach it to the chat. For a copy of this repository, use that owner and name.
2. The room becomes a new Space made from that file, copied as a file. Most of it is model data written as text, so typing it out again, redrawing the furball or rebuilding the model changes how it looks.
3. The furball is the main character of every room. A profile picture or an avatar the person uses elsewhere is not a reason to replace it: a new character would need its own model, fur, joints and poses, and comes out much rougher. If someone asks for another character anyway, it is their room.
4. Everything stays embedded in the page. In a Space, relative file paths and `blob:` images can fail, which leaves the furball missing or pure white.

### Quick look

The page is tested before it is published here, so an unchanged copy with new style settings does not need a full test. Hand the room over as soon as it opens and shows the furball, the right place and the right time. The list below is for when something looks wrong, or after changing the source code.

- [ ] The `room-style` block has a `seed` and the person's own choices.
- [ ] The furball has cream-brown long fur, a smooth face, black eyes and pink cheeks. It is not white or bald.
- [ ] **Watch TV**, **Work**, **Cook**, **Sleep** and **Read** each work: it walks there, then settles into the pose.
- [ ] **Say hello** makes it hop.
- [ ] While asleep, both eyes are closed and the blanket covers the body.
- [ ] While cooking, it stands on the step stool and the ladle goes over the rim of the pot.
- [ ] The clock shows the right place and time, and the window is light by day and lit up at night.
- [ ] Music starts after the first tap. Browsers block sound before that.

The short clips in [`docs/actions/`](docs/actions) show how it should look. Muse's own preview may use software rendering, which makes the fur look rough, so check it in a normal browser too.

## 2. Make it personal

No two rooms should come out the same, and a page that was only copied is not finished yet: the person's own choices below are what makes it theirs. The look and the place are a small JSON block near the top of the page, `<script id="room-style">`. Changing it needs no build step and cannot break the furball. It can be filled in while the Space is being made, so the first room is already a personal one.

- **Place and time:** use the city, region or country the person has mentioned in earlier conversations. There is no need to ask. If nothing is known, leave `place`, `timezone` and `window` on `auto`: the room then follows the clock of the device it is opened on and picks a matching city name and view.
- **Style:** use hobbies, favourite places, colours and moods they have mentioned. Use at least three things they really said, spread over the kind of home, furniture, colours, window, props and routine.
- **The home itself:** every room has its own floor plan. Bed, sofa and TV, kitchen, desk and reading chair stand somewhere else each time, some homes have a loft with stairs or a raised corner, and the walks between them are planned for that home. A loft is only one of the possibilities, not the standard: choose `floors` from what is known about the person (a loft for someone who likes a hideaway or high places, `raised` for a tea or reading corner, `one` for someone who likes it open and simple), and leave it out when nothing points either way: about seven in ten homes are then on one floor and three have a loft. Say what fits the person (`floors`, `furniture`, `arrange`, ...) and the page works out the rest.
- **Seed:** always set `seed` to a random word made up for this room. Whatever is left out is then filled in from it, so the room is one of a kind even when little is known, and it stays the same for every visitor.

### How it goes for the person

1. **A short start.** One line in their language, such as "I'll make a room that is yours alone, based on our earlier conversations." Then the making starts, with no list of questions about place or style.
2. **The room**, with place, time and style already filled in.
3. **The story behind it.** When it is ready, a few warm sentences on the person Muse has come to know through their conversations, and what that became in the room:
   - what they seem to enjoy or care about, and the choice it led to ("You keep coming back to the sea, so it is outside your window")
   - where the place and time came from
   - anything that is only a default because nothing was known
4. **An open question.** "What would you like to change?"

The story sticks to things they really said. It is about interests and taste, not a judgement of their character, and a guess is called a guess. If there are no earlier conversations to go on, see [below](#when-muse-does-not-know-the-person-yet).

Keep private things out. The place is a city or larger, never an address or neighbourhood. Health, money, relationships, work secrets and beliefs are not style ideas, neither in the room nor in the story, and names do not belong in the page. A Space is private until it is shared, so before sharing, mention that the page shows the city.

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
  "floors": "loft",
  "furniture": "nordic",
  "wallpaper": "boards",
  "ground": "sea",
  "arrange": { "bed": "upstairs", "desk": "window" },
  "routine": "late",
  "props": ["guitar", "telescope", "bicycle", "coffeebar"],
  "actions": ["guitar", "telescope", { "label": "Knit a scarf", "at": "sofa", "arms": "together", "move": "knit", "hold": "yarn" }],
  "seed": "driftwood-lantern-58"
}
```

| Setting | Choices |
|---|---|
| `name` | Page title, optional |
| `place` | Name shown next to the clock, up to 24 characters, or `auto` |
| `timezone` | A name such as `Europe/Lisbon`, or `auto` for the viewer's own device. It drives the clock, daylight and daily routine. Set it together with `place`. |
| `colors` | Any of `wall`, `floor`, `wood`, `fabric`, `accent`, `rug`, `background`, written as `#rrggbb`. `accent` colours the blanket and cushions, `background` is everything around the room. |
| `window` | `auto`, `taipei`, `city`, `town`, `sea`, `forest`, `mountains`, `desert`, `fields`. `city` and `town` draw a different skyline for every `place`. |
| `landmark` | One of `irontower`, `clocktower`, `pagoda`, `dome`, `minarets`, `bridge`, `castle`, `windmill`, `pyramids`, `wheel`, `skyscraper`. Works with every window except `taipei`. Pick one that fits the place, or leave it out. |
| `weather` | `sunny`, `cloudy`, `rain`, `snow`. It stays as set; the page does not look up live weather. |
| `floors` | `one`, `raised` (a corner a few steps up), `loft` (a second floor with stairs) |
| `size` | `small`, `medium`, `large` |
| `shape` | `wide`, `square`, `deep`, `long`: the outline of the room |
| `furniture` | `cozy`, `nordic`, `japanese`, `industrial`, `retro`, `romantic`, `modern`, `rustic`. Changes the bed, sofa, armchair, tables, TV, desk, kitchen, shelves and lamp. |
| `arrange` | Where things stand. `bed`, `tv`, `kitchen`, `desk`, `armchair`, each `left`, `right`, `back`, `front`, `center`, `window` or `upstairs` (not the kitchen). For example `{"bed": "window", "desk": "upstairs"}`. Two or three wishes work best. |
| `wallpaper` | `plain`, `stripes`, `panels`, `brick`, `dots`, `tiles`, `boards`, `twotone`, `leaves`, `checks` |
| `flooring` | `planks`, `herringbone`, `tiles`, `tatami`, `carpet`, `terrazzo`, `parquet` |
| `windowShape` | `wide`, `grid`, `arch`, `round`, `panels` |
| `ground` | What the home stands on: `plain`, `garden`, `pond`, `sea`, `sand`, `snow`, `clouds`, `deck` |
| `routine` | `early`, `usual`, `late`: at which hours the furball feels like cooking, working or sleeping. What it does is its own choice each time, so the start differs from visit to visit. |
| `actions` | Up to four extra activities, see below. Left out: the ones that go with the props. |
| `labels` | Own names for buttons, for example `{"tv": "Film night"}`. Keys: `tv`, `work`, `cook`, `sleep`, `read`, `hello`, `view`. |
| `language` | `auto` (the viewer's), `en`, `zh-Hant`, `zh-Hans`, `ja`, `ko`, `es` |
| `seed` | Any word. Draws the floor plan and fills in everything that is not set. Another word gives another home. `visitor` gives every visitor a home of their own, for a Space shared with many people; leave the other style settings out then, so the **Make it mine** button shows. `original` gives the plain cream room from the pictures. |
| `props` | Up to six things that say who lives here. Small: `guitar`, `easel`, `telescope`, `globe`, `aquarium`, `cattree`, `camera`, `records`, `petbed`, `chess`, `barcart`, `terrarium`, `surfboard`. Larger: `piano`, `fireplace`, `wardrobe`, `vanity`, `bathtub`, `washer`, `bicycle`, `arcade`, `plantrack`, `yogamat`, `hammock`, `tent`, `drums`, `sewing`, `workbench`, `divider`, `swing`, `trainset`, `coffeebar`. Or a piece of your own, see below. |

Leave out whatever has no reason behind it; the seed takes care of it. An empty `props` list (`[]`) means none. Keep the wall and the floor clearly different, and the furball easy to see. If something does not show up, look at `window.__room.style().warnings` in the page's console: it says what was not understood.

### Furniture of their own

When someone talks about a thing that is not in the list, describe it and put it in `props`. The page builds it, finds a place for it and plans the walks around it:

```json
{ "name": "cello", "size": [0.8, 0.6], "wall": true, "parts": [
  { "shape": "ball", "size": [0.5, 0.75, 0.22], "at": [0, 0.5, 0], "color": "#a5633a" },
  { "shape": "ball", "size": [0.4, 0.5, 0.2], "at": [0, 0.95, 0], "color": "#a5633a" },
  { "shape": "box", "size": [0.06, 0.75, 0.05], "at": [0, 1.45, 0.05], "color": "darkwood" } ] }
```

- `size`: the floor it takes, width and depth. For scale: she is 1.65 tall and 1.4 wide, a table is 0.75 high, the bed is 1.85 by 3.15.
- `wall`: `true` if its back belongs against a wall.
- `parts`: up to 60 of `box`, `cylinder`, `ball`, `cone`, `ring`, each with `size` [width, height, depth], `at` (its middle: [sideways, up, to the front], 0 is the middle of the piece and the floor), and if needed `turn` in degrees [x, y, z]. Keep them inside `size`.
- `color`: `#rrggbb`, or a material that follows the room: `wood`, `darkwood`, `lightwood`, `fabric`, `accent`, `metal`, `white`, `black`, `green`, `glass`, `glow`.
- The `name` then works as a place for an activity: `{"label": "Play the cello", "at": "cello", "arms": "forward", "move": "strum"}`.

### Activities of their own

Everyone gets the five basic activities. Extra ones are where a room really becomes someone's own, so add two to four that match what the person does.

**Ready-made:** `guitar`, `easel`, `telescope`, `globe`, `aquarium`, `cattree`, `camera`, `records`, `piano`, `fireplace`, `arcade`, `drums`, `bicycle`, `workbench`, `sewing`, `petbed`, `coffeebar`, `trainset`, `chess`, `terrarium`, `yogamat` (each needs the prop of the same name), `dance`, `stretch`, `meditate`, `sing`, `exercise`, `plants`, `window`, `knit`, `games`, `tea`, `draw`.

**Made up for this person:** describe it in words the page knows, with a `label` in their language:

| Part | Choices |
|---|---|
| `label` | Name on the button, up to 24 characters |
| `at` | `center`, `window`, `plants`, `sofa`, `armchair`, `desk`, or any prop in the room |
| `arms` | `rest`, `together`, `forward`, `up`, `out`, `onehand`, `sing` |
| `move` | (for an action of your own; the ready-made ones have their own motion, see `room/src/use.js`) `still`, `sway`, `dance`, `spin`, `strum`, `paint`, `pour`, `pet`, `peer`, `stretch`, `nod`, `knit`, `wave`, `lift`, `tap`, `drum`, `hammer`, `think` |
| `hold` | `guitar`, `yarn`, `gamepad`, `cup`, `flower`, `ball`, `brush`, `microphone`, `dumbbells`, `wateringcan`, `book`, or leave it out |
| `sit` | `true` to sit on the floor |
| `use` | Start from a ready-made one and change parts of it |

There are no positions to work out. The page finds a free spot she can reach, turns her the right way and plans the walk for this home, stairs included. If there is no space, the activity is left out and `window.__room.warnings()` says so. Extra activities also join the daily routine.

### When Muse does not know the person yet

Someone may be brand new, with no earlier conversations. The room should still feel like theirs, without an interview:

1. Leave the style out and set only a made-up `seed`. Place, time, language and view follow their device; floor plan, furniture, colours, things and activities come from the seed. No two rooms are alike.
2. Say honestly that it is a first guess, for example "We have only just met, so I made you a surprise. This one is yours alone."
3. Point to the **Make it mine** button under the room, by the name it has in their language (「打造成我的」, 「自分の部屋にする」, 「내 방으로 꾸미기」, “Hacerla mía”). A few taps on likes, colours, furniture, kind of home, view and rhythm rebuild it in the browser. Muse can also ask one light question instead, such as "Three things you love?", and fill in the style from the answer.
4. As Muse gets to know them, it can offer to update the room.

The button disappears once the style block holds personal choices.

For something that is not listed, use the next section.

## What is new

Newest first, in words that can be passed on:

- **29 December 2026, evening:** All 32 extra activities are new: she goes right up to each thing, or sits down at it, and really uses it. She drops the needle and turns the record, presses piano keys, moves a chess piece, feeds the fish, pours coffee. Twelve seconds after the last touch she goes back to her own day, with no button needed. The close-up ends by itself when the person zooms out.
- **29 December 2026, afternoon:** She lives her own day: a different start each time the room opens, and something new about once a minute. Every activity moves: typing, stirring, turning pages, playing. The room turns all the way round. The activity buttons stand in even rows. Updates keep the person's own changes.
- **29 December 2026, earlier:** Every home has its own floor plan, some with a loft and stairs. Eight furniture styles, window views, grounds around the house, and more than thirty activities.

## Bringing a room up to date

A room is a copy of the page from the day it was made. It never downloads anything, so it does not change by itself when this project gets better. When someone who has a room shares the link again, or asks for an update:

0. Compare versions and offer the update, as described under [When someone shares only the link](#when-someone-shares-only-the-link). Go on once they have said yes or have asked for the update themselves.

1. Take everything that is theirs from the current page:
   - the whole `<script id="room-style">` block, exactly as it is, `seed` included
   - the `<style id="my-style">` and `<script id="my-changes">` blocks, if they are there
   - the `<script id="doll-glb">` block, if it is not the furball from this project: then they chose another character, and it stays
   - any other change made to the page for them. The page as it was before those changes is in the [releases](https://github.com/floraliu-dev/muse-furball-room/releases); the one with their version or the closest older date shows what is different.
2. Get the newest page (section 1) and put those blocks in place of the ones in it. Put other changes into `my-style` and `my-changes`, so that the next update is simple.
3. Open the result and look at it before it replaces the page of the same Space. The link and the place in their list stay the same.
4. If the block has no `seed`, the room was made from the address of its Space. It stays the same as long as the page stays in that Space.

**When something new and something of theirs do not go together, theirs wins.** Sort it out without asking them to choose:

- A setting of theirs always beats a new default.
- A character, picture, colour, text or button they changed stays the way they have it, also when this project has a newer version of it.
- If a new feature cannot work with a change of theirs, leave that feature out of their room.
- If a change of theirs cannot be carried over to the new page at all, keep the room they have now as it is, rather than losing it.

In the end, tell them briefly what was kept and what was left out because of it. This is only about how the room looks and works. A confirmation that Muse itself needs, for example before using a file from the web, still goes to the person.

Afterwards, say in a sentence or two what is new and that their room is still the same one. In Traditional Chinese, for example: 「你的毛球房間更新好了，擺設都沒變。現在牠會自己找事做，你也可以轉動房間看看。」

The home itself (floor plan, furniture, colours) stays the same with the same block, unless the release notes say otherwise. A link that was shared with **Share link** is a separate copy, so it has to be shared again.

## 3. Change the room itself

Work from the readable source in [`room/`](room), not from the packed HTML. Keep `character.js` and `fur.js` unchanged so the furball stays the same.

| They ask for | Edit |
|---|---|
| A new thing for the home | `props` in section 2 may be enough. Otherwise add it to `room/src/pieces.js` with its size. |
| Another version of the bed, sofa, desk and so on | `room/src/restyle.js` |
| Rules for floor plans | `room/src/plan.js` |
| A different window view | `room/src/window-view.js` |
| Different light or daily routine | `room/src/day-night.js` |
| Moved furniture | `arrange` in section 2, or another `seed` |

Walking routes are worked out from the furniture itself, so new or moved furniture needs no other change:

- The furniture stands in zones (`room/src/zones.js`): bed, living, desk, kitchen, read and so on. A zone moves as one piece, and the activity, blanket, steam, light and close-up camera go along.
- Give a new version of a piece the same seat, bed or worktop height as the original, so she sits and lies right.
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

The basic actions are already there: stand, walk, hop, sit, type, stir, read, lie down, sleep and get up. A new action is usually one new pose plus a place to do it. First check whether the `actions` setting in section 2 already covers it. Otherwise follow [Add an activity](room/README.md#add-an-activity).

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

Read [Rights](README.md#9-rights). Publishing or sharing is always the person's own decision.
