# Muse Furball Room · Muse 毛球小房間

![One day in the room: work, cook, TV at dusk, reading, sleep and waking up](docs/demo.webp)

**已經有房間了？** 再貼一次連結，Muse 會先看有沒有新版本，有的話給你一個選項：**好，幫我更新** · **先不要**。你的擺設和自己改過的地方都會保留。

**Already have a room?** Share the link again. Muse compares your room with the [newest version](muse/version.txt) and offers: **Yes, update my room** · **Not now**. Your room and your own changes stay. (For Muse: [how to do this](MUSE.md#when-someone-shares-only-the-link).)

<details name="lang">
<summary><img src="https://img.shields.io/badge/繁體中文-5b8a5b?style=for-the-badge" alt="繁體中文"></summary>

一隻長毛的毛球，住在自己的 3D 小房間裡，會走路、煮飯、看書、睡覺。把這個連結貼給你的 Muse，就能得到同一隻，再換成你喜歡的房間、加上新動作。

*非官方粉絲作品，與 Meta 無關。*

[看有聲音的版本（48 秒）](docs/demo.mp4)

### 做一間你自己的

把這個連結貼給你的 Muse，它問你要不要做房間時，回答「好」就可以：

```text
https://github.com/floraliu-dev/muse-furball-room
```

答應後，預設會用專案提供的 HTML 和原程式建立新的 Space，不再另外詢問要用原程式還是重新製作。Muse 會依先前的對話決定所在地和風格。做好後，它會說明為什麼這間房間適合你，再問你想改哪裡。如果它還不了解你，房間會跟著你裝置的時區走。打開後點一下畫面，音樂就會開始。

**做的時候 Muse 可能會問你**

- **能不能讀取 GitHub**：這個專案放在 GitHub，允許後 Muse 才拿得到房間。
- **要不要用這個檔案**：房間是網頁程式，平台的安全檢查可能會請你確認。用這個檔案，得到的就是圖片裡這隻毛球；讓 Muse 自己做，會是另一隻類似的。要不要用由你決定。

這個房間在瀏覽器裡執行，不會讀你的檔案，不會要你登入，也不會連到其他網站。程式碼全部公開，沒有壓縮，可以請 Muse 先看過再決定。GitHub 只會統計下載次數，不會顯示是誰下載的。

每個人的房間都可以不一樣：

- **所在地**：時鐘、白天黑夜和作息都跟著當地時區走。
- **窗外**：城市、小鎮、海、森林、雪山、沙漠或田野，再加上鐵塔、寶塔、橋、城堡等地標。每個城市的天際線都不同。
- **格局**：床、沙發電視、廚房、書桌、閱讀角的位置每間都不同，房間大小和走路的路線也跟著變。大約七成是一層的套房（寬、方、縱深、長條都有），三成有閣樓和樓梯。
- **家具和裝潢**：溫馨、北歐、日式、工業風、復古、浪漫、現代、鄉村八種家具，加上不同的牆面、地板、窗型，以及屋外的花園、海、雪地或雲。
- **獨一無二**：就算 Muse 還不了解你，每間房間也會自動不同。
- **風格**：牆面、地板、家具、背景的顏色，以及天氣。
- **動作**：除了五個基本動作，還能彈吉他、畫畫、看星星、餵魚、摸貓、跳舞、澆花、織毛線等，也能請 Muse 組出你自己的動作。
- **自己過日子**：每次打開，牠在做的事都不一樣。放著不管，牠大約每分鐘會自己換一件事；做事時會打字、翻書、攪拌、偶爾伸懶腰，不會停著不動。
- **轉動視角**：拖曳畫面，或按左右兩個轉動按鈕，可以把房間轉一整圈。
- **語言**：按鈕會跟著你的語言（繁中、簡中、英、日、韓、西）。
- **剛開始用 Muse 也可以**：按房間下方的「打造成我的」，點幾下就有自己的房間。
- **自己的東西**：鋼琴、壁爐、腳踏車、街機、浴缸、吊床、畫架、望遠鏡等三十多種。清單上沒有的，也可以請 Muse 描述給房間，讓它蓋出來。

也可以用平常說話的方式請它改：

- 「把房間換成有壁爐的小書房。」
- 「窗外改成海景。」
- 「加一個澆花的動作。」

如果 Muse 打不開連結，就下載 [`muse/muse-furball-room.html`](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html)，再附加到聊天室給它。

### 更新到最新版

已經有房間了？**把同一個連結再貼給你的 Muse 一次**，有新版本時選「好，幫我更新」就可以。你的設定和自己改過的地方（包括換過的角色）都會保留；新功能跟你的設定衝突時，以你的為準：

```text
https://github.com/floraliu-dev/muse-furball-room
```

如果 Muse 只說你已經有房間了，回它「幫我更新到最新版」就可以。

### 每個家都不一樣

![九個例子，每個人的家都會另外生成：格局、樓層、家具和背景都不同](docs/homes.webp)

### 它會做什麼

| 轉一圈 | 走路 | 打招呼 |
|:---:|:---:|:---:|
| ![轉一圈](docs/actions/turnaround.gif) | ![走路](docs/actions/walk.gif) | ![打招呼](docs/actions/hello.gif) |

| 看電視 | 工作 |
|:---:|:---:|
| ![看電視](docs/actions/tv.gif) | ![工作](docs/actions/work.gif) |
| **煮飯** | **看書** |
| ![煮飯](docs/actions/cook.gif) | ![看書](docs/actions/read.gif) |
| **上床睡覺** | **睡著了** |
| ![上床睡覺](docs/actions/bedtime.gif) | ![睡著了](docs/actions/sleep.gif) |
| **起床** | **白天到晚上** |
| ![起床](docs/actions/wake.gif) | ![白天到晚上](docs/actions/daynight.gif) |

### 沒有 Muse 也能玩

下載 [`muse/muse-furball-room.html`](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html)，用瀏覽器打開就好，整個房間都在這一個檔案裡。

想改程式的話，先安裝 [Node.js](https://nodejs.org/) 18 以上的版本：

```sh
cd room
npm install
npm run dev
```

程式說明、換角色和加動作的方法在 [`room/README.md`](room/README.md)（英文）。

### 怎麼做出來的

```mermaid
flowchart LR
  A[正面、側面、背面圖] --> B[3D 模型]
  B --> C[20 層薄薄的毛]
  B --> D[6 根骨頭：身體、頭、手、腳]
  C --> E[毛球]
  D --> E
  E --> F[姿勢和走路]
  G[用程式蓋的房間] --> H[Muse 毛球小房間]
  F --> H
```

### 專案裡有什麼

| 位置 | 內容 |
|---|---|
| [`MUSE.md`](MUSE.md) | 給 Muse 照著做的說明 |
| [`muse/`](muse) | 整個房間的單一 HTML 檔 |
| [`room/`](room) | 程式碼和 3D 模型 |
| [`docs/`](docs) | 展示影片和動作 GIF |

### 權利說明

- **角色：** 以 Meta Muse 的吉祥物 Jolly 為原型的粉絲作品。角色權利屬於原權利人，目前沒有確認可以散布的授權。
- **窗景、家具、音樂和音效：** 全部用程式做的，沒有用照片或音檔。
- **程式授權：** 還沒決定。用到的套件列在 [`room/THIRD-PARTY-LICENSES.md`](room/THIRD-PARTY-LICENSES.md)。

</details>

<details open name="lang">
<summary><img src="https://img.shields.io/badge/English-e8893a?style=for-the-badge" alt="English"></summary>

A long-haired furball that lives in its own 3D room, where it walks, cooks, reads and sleeps. Paste this link to your Muse to get the same one, then change the room and add actions.

*Unofficial fan project. Not made or endorsed by Meta.*

[Watch it with sound (48 seconds)](docs/demo.mp4)

### Get your own

Paste this link to your Muse, and say yes when it asks whether to make your room:

```text
https://github.com/floraliu-dev/muse-furball-room
```

After you agree, Muse uses the project's HTML and original code to build a new Space by default, without a separate choice to recreate it. It picks a place and style from your earlier conversations, then explains why the room suits you and asks what you would like to change. If it does not know you yet, the room follows your device's time zone. Open it and tap once to start the music.

**What Muse may ask along the way**

- **Whether it may read GitHub:** the project is kept there, and Muse needs it to get the room.
- **Whether to use this file:** the room is a web page with code in it, so the platform's safety check may ask you to confirm. Using the file gives you the furball in the pictures; if Muse makes its own, it will be a different, similar one. The choice is yours.

The room runs in your browser. It does not read your files, ask you to sign in or connect to other sites. All of the code is public and readable, so you can have Muse look through it before you decide. GitHub counts downloads as a number and does not show who made them.

Every room can be different:

- **Place:** the clock, daylight and daily routine follow the local time zone.
- **Window:** a city, town, sea, forest, mountains, desert or fields, with a landmark such as an iron tower, pagoda, bridge or castle. Every city gets its own skyline.
- **Floor plan:** bed, sofa and TV, kitchen, desk and reading chair stand somewhere else in every home. Room size and walking routes change with them, and so does the shape of the room. About seven in ten homes are on one floor, three have a loft with stairs.
- **Furniture and finish:** cosy, nordic, Japanese, industrial, retro, romantic, modern or rustic furniture, with different walls, floors and windows, and a garden, sea, snow or clouds outside.
- **One of a kind:** even when Muse does not know you yet, every home comes out different.
- **Style:** colours of the walls, floor, furniture and background, and the weather.
- **Activities:** besides the five basic ones it can play guitar, paint, stargaze, feed fish, pet a cat, dance, water plants, knit and more, or do something Muse puts together just for you.
- **Language:** buttons follow yours (English, Chinese, Japanese, Korean, Spanish).
- **New to Muse?** Press **Make it mine** under the room and pick a few things you like.
- **A life of its own:** it is doing something different each time you open the room. Left alone, it finds something new to do about once a minute, and it types, turns pages, stirs and stretches while it does.
- **Turn the room:** drag it, or use the two turn buttons, to go all the way round.
- **Your own things:** piano, fireplace, bicycle, arcade machine, bathtub, hammock, easel, telescope and more than twenty others. For anything else, Muse can describe it and the room builds it.

 You can also ask in your own words:

- "Change the room to a small library with a fireplace."
- "Make the window look out on the sea."
- "Add an action: watering the plants."

If Muse cannot open the link, download [`muse/muse-furball-room.html`](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html) and attach it to the chat.

### Getting the newest version

Already have a room? **Paste the same link to your Muse once more** and choose "Yes, update my room" when there is a newer version. It keeps your settings and your own changes, a different character included. Where something new does not go together with yours, yours stays:

```text
https://github.com/floraliu-dev/muse-furball-room
```

If Muse only says that you already have a room, answer "update it to the newest version".

### No two homes are alike

![Nine examples; every person gets a new one, each with its own floor plan, floors, furniture and surroundings](docs/homes.webp)

### What it can do

| All the way round | Walk | Say hello |
|:---:|:---:|:---:|
| ![All the way round](docs/actions/turnaround.gif) | ![Walk](docs/actions/walk.gif) | ![Say hello](docs/actions/hello.gif) |

| Watch TV | Work |
|:---:|:---:|
| ![Watch TV](docs/actions/tv.gif) | ![Work](docs/actions/work.gif) |
| **Cook** | **Read** |
| ![Cook](docs/actions/cook.gif) | ![Read](docs/actions/read.gif) |
| **Go to bed** | **Sleep** |
| ![Go to bed](docs/actions/bedtime.gif) | ![Sleep](docs/actions/sleep.gif) |
| **Wake up** | **Day to night** |
| ![Wake up](docs/actions/wake.gif) | ![Day to night](docs/actions/daynight.gif) |

### Without Muse

Download [`muse/muse-furball-room.html`](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html) and open it in a browser. The whole room is in that one file.

To change the code, install [Node.js](https://nodejs.org/) 18 or newer:

```sh
cd room
npm install
npm run dev
```

[`room/README.md`](room/README.md) explains the code, how to swap the character and how to add an action.

### How it works

```mermaid
flowchart LR
  A[Front, side and back pictures] --> B[3D model]
  B --> C[20 thin layers of fur]
  B --> D[6 bones: body, head, arms, legs]
  C --> E[Furball]
  D --> E
  E --> F[Poses and walking]
  G[Room built in code] --> H[Muse Furball Room]
  F --> H
```

### What's here

| Path | What it is |
|---|---|
| [`MUSE.md`](MUSE.md) | Instructions your Muse follows |
| [`muse/`](muse) | The whole room in one HTML file |
| [`room/`](room) | Source code and the 3D model |
| [`docs/`](docs) | Demo video and action GIFs |

### Rights

- **Character:** fan work based on Jolly, the mascot of Meta's Muse. Rights to the character belong to its owner, and no permission to redistribute it has been confirmed.
- **Window view, furniture, music and sounds:** all made in code, with no photos or audio files.
- **Code licence:** not chosen yet. The libraries it uses are listed in [`room/THIRD-PARTY-LICENSES.md`](room/THIRD-PARTY-LICENSES.md).

</details>
