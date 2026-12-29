# Muse Furball Room · Muse 毛球小房間

[![Different homes, the loft, activities, turning the room, day to night](docs/demo.webp)](https://cdn.jsdelivr.net/gh/floraliu-dev/muse-furball-room@2ab003f818ffe3e79d529bfea7b2242faedf8968/docs/demo.mp4)

**[▶ 看完整影片，有聲音（52 秒）· Watch the film with sound (52 seconds)](https://cdn.jsdelivr.net/gh/floraliu-dev/muse-furball-room@2ab003f818ffe3e79d529bfea7b2242faedf8968/docs/demo.mp4)**

**已經有房間了？** 再貼一次連結，Muse 會先看有沒有新版本，有的話給你一個選項：**好，幫我更新** · **先不要**。你的擺設和自己改過的地方都會保留。

**Already have a room?** Share the link again. Muse compares your room with the [newest version](muse/version.txt) and offers: **Yes, update my room** · **Not now**. Your room and your own changes stay. (For Muse: [how to do this](MUSE.md#when-someone-shares-only-the-link).)

<details name="lang">
<summary><img src="https://img.shields.io/badge/繁體中文-5b8a5b?style=for-the-badge" alt="繁體中文"></summary>

一隻長毛的毛球，住在自己的 3D 小房間裡，自己過日子。把這個專案的連結貼給你的 Muse，就能得到一間只屬於你的房間。

*非官方粉絲作品，與 Meta 無關。*

### 目錄

1. [開始使用](#1-開始使用)
2. [看看它會什麼](#2-看看它會什麼)：[房間](#21-每個家都不一樣)、[家具](#22-八種家具風格)、[窗外和周圍](#23-窗外和周圍)、[生活](#24-自己過日子)、[動作](#25-三十多種動作)、[毛球的建模和動態](#26-毛球是怎麼做的)
3. [操作方式](#3-操作方式)
4. [改成你想要的樣子](#4-改成你想要的樣子)
5. [更新到最新版](#5-更新到最新版)
6. [安全和隱私](#6-安全和隱私)
7. [常見問題](#7-常見問題)
8. [給開發者](#8-給開發者)
9. [權利說明](#9-權利說明)

### 1. 開始使用

| 你的情況 | 怎麼做 |
|---|---|
| 還沒有房間 | 把下面的連結貼給 Muse，它問你要不要做房間時選「好，幫我打造」 |
| 已經有房間 | 貼同一個連結，有新版本時選「好，幫我更新」（見[第 5 節](#5-更新到最新版)） |
| Muse 打不開連結 | 下載[房間檔案](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html)，附加到聊天室給它 |
| 沒有 Muse | 下載[同一個檔案](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html)，用瀏覽器打開就能玩 |

```text
https://github.com/floraliu-dev/muse-furball-room
```

Muse 會依你們之前的對話決定所在地和風格，用這個專案的原程式做好房間，說明為什麼這間適合你，再問你想改哪裡。它還不了解你也沒關係，房間會跟著你裝置的時區走，而且每一間都不同。

### 2. 看看它會什麼

#### 2.1 每個家都不一樣

床、沙發電視、廚房、書桌和閱讀椅的位置，每間都重新安排，走路的路線也跟著重新計算。沒有特別指定時，大約七成是一層樓，三成有閣樓和樓梯。

![六種格局：寬、方、縱深、長條、架高一角、閣樓](docs/floor-plans.webp)

#### 2.2 八種家具風格

下面是同一個格局換上不同家具。床、沙發、單人椅、桌子、電視、書桌、廚房、架子和燈都會跟著換。

![同一個格局的八種家具：溫馨、北歐、日式、工業風、復古、浪漫、現代、鄉村](docs/furniture.webp)

#### 2.3 窗外和周圍

窗外有八種景色，可以再加上鐵塔、寶塔、橋、城堡等十一種地標。房子周圍有八種環境，可以自由搭配。

![八種窗景，搭配八種周圍環境](docs/views.webp)

#### 2.4 自己過日子

每次打開，牠在做的事都不一樣。放著不管，牠大約每分鐘會自己換一件事，也會看當地時間決定想做什麼。

| 打招呼 | 走路 | 爬樓梯到閣樓 |
|:---:|:---:|:---:|
| ![打招呼](docs/actions/hello.webp) | ![走路](docs/actions/walk.webp) | ![爬樓梯到閣樓](docs/actions/stairs.webp) |
| **房間轉一圈** | **白天到晚上** | **睡覺** |
| ![房間轉一圈](docs/actions/turn.webp) | ![白天到晚上](docs/actions/daynight.webp) | ![睡覺](docs/actions/sleep.webp) |

#### 2.5 三十多種動作

五個基本動作（看電視、工作、煮飯、睡覺、看書）每間房間都有，另外還有 32 種，每間最多加四種。牠會走到或坐到東西前面，手真的放在上面：按琴鍵、轉唱片、下棋、倒咖啡。下面是其中二十種：

| 工作 | 煮飯 | 看書 | 看電視 |
|:---:|:---:|:---:|:---:|
| ![工作](docs/actions/work.webp) | ![煮飯](docs/actions/cook.webp) | ![看書](docs/actions/read.webp) | ![看電視](docs/actions/tv.webp) |
| **彈鋼琴** | **彈吉他** | **打鼓** | **唱歌** |
| ![彈鋼琴](docs/actions/piano.webp) | ![彈吉他](docs/actions/guitar.webp) | ![打鼓](docs/actions/drums.webp) | ![唱歌](docs/actions/sing.webp) |
| **跳舞** | **運動** | **做瑜伽** | **看星星** |
| ![跳舞](docs/actions/dance.webp) | ![運動](docs/actions/exercise.webp) | ![做瑜伽](docs/actions/yogamat.webp) | ![看星星](docs/actions/telescope.webp) |
| **摸貓** | **摸狗** | **烤火** | **玩街機** |
| ![摸貓](docs/actions/cattree.webp) | ![摸狗](docs/actions/petbed.webp) | ![烤火](docs/actions/fireplace.webp) | ![玩街機](docs/actions/arcade.webp) |
| **放唱片** | **下棋** | **泡咖啡** | **餵魚** |
| ![放唱片](docs/actions/records.webp) | ![下棋](docs/actions/chess.webp) | ![泡咖啡](docs/actions/coffeebar.webp) | ![餵魚](docs/actions/aquarium.webp) |

其他還有：畫畫、看地球儀、拍照、修腳踏車、做木工、縫紉、玩火車、照顧生態缸、伸展、冥想、澆花、看窗外、織毛線、打電動、喝茶、畫圖。

#### 2.6 毛球是怎麼做的

毛球是真正的 3D 模型，每個動作用的都是同一隻，沒有用平面圖片代替。

![從模型、骨架、上色到長出二十層毛](docs/doll-build.webp)

| 部分 | 做了什麼 |
|---|---|
| 模型 | 42,784 個三角形。臉完全固定在頭骨上，轉頭和彎腰時五官不會變形 |
| 骨架 | 六根骨頭：身體、頭、雙手、雙腳。腳和肚子的交界收得很窄，走路時肚子不會跟著腿晃 |
| 毛 | 二十層毛疊在身體外面，跟著骨架一起動，毛尖會自然下垂。臉上不長毛 |
| 手 | 做動作時，手會對準物品上的實際位置，所以房間怎麼擺都碰得到 |
| 被子 | 1,681 個點，每一格畫面都依牠當下的身體重新計算，會蓋上，也會滑下來 |

![毛髮特寫：沒有毛、七層、二十層](docs/doll-fur.webp)

**走路**

<img src="docs/doll-walk.webp" width="300" alt="毛球走路的側面慢動作">

- 前進速度由步伐大小算出來，腳踩下去不會在地上滑。上圖是慢動作，實際走完左右兩步約 0.35 秒。
- 小步快走，重心只輕輕左右移，身體傾斜不到一度，看起來不會搖搖晃晃。
- 起步會慢慢加速，快到時會減速，並提早轉向要面對的東西。
- 路線會繞開家具、走在通道中間，再把轉角修圓。

**3D 渲染**

- 光線有太陽、天空光、正面補光和背光，再加上室內的燈，整體會跟著白天和晚上變化。
- 陰影是柔邊的，顏色用電影常見的 ACES 曲線處理，亮部不會死白。
- 在較慢的裝置上，會先把毛減到十四層或十層，不會降低畫面解析度。

### 3. 操作方式

<img src="docs/controls-zh.webp" width="520" alt="房間和下方的動作按鈕，每行數量平均">

| 想做什麼 | 怎麼做 |
|---|---|
| 轉動房間 | 拖曳畫面，或按左右兩個轉動按鈕，可以轉一整圈 |
| 放大縮小 | 滾輪或兩指縮放 |
| 請牠做一件事 | 按房間下方的動作按鈕，或直接點家具 |
| 近看牠 | 「靠近看」。用兩指縮小，或按「重設視角」，就會離開 |
| 讓牠自己過日子 | 什麼都不用按。放著大約 12 秒，牠就會自己去做別的事 |
| 打招呼 | 「打招呼」 |
| 音樂和音效 | 先點一下畫面，再用「音樂與音效」開關和音量調整 |
| 不靠 Muse 自己設計 | 「打造成我的」，點幾下喜歡的東西（房間還沒有個人設定時才會出現） |

### 4. 改成你想要的樣子

用平常說話的方式告訴 Muse 就可以，例如「換成有壁爐的小書房」「窗外改成海景」「加一個澆花的動作」。

| 可以改的 | 選擇 |
|---|---|
| 所在地和時區 | 任何城市。時鐘、日夜和作息都跟著走 |
| 樓層 | 一層、架高一角、閣樓加樓梯 |
| 大小和形狀 | 小、中、大；寬、方、縱深、長條 |
| 家具風格 | 溫馨、北歐、日式、工業風、復古、浪漫、現代、鄉村 |
| 家具位置 | 床、電視、廚房、書桌、單人椅各自想放哪裡 |
| 牆面、地板、窗型 | 10 種牆面、7 種地板、5 種窗型 |
| 顏色 | 牆、地板、木頭、布料、重點色、地毯、背景 |
| 窗外 | 台北、城市、小鎮、海、森林、雪山、沙漠、田野，加上 11 種地標 |
| 周圍 | 簡潔、花園、池塘、海、沙灘、雪地、雲、木平台 |
| 天氣 | 晴、多雲、雨、雪 |
| 自己的東西 | 鋼琴、壁爐、腳踏車、浴缸、吊床、望遠鏡等 32 種，最多放六件 |
| 作息 | 早睡、一般、晚睡 |
| 語言 | 繁中、簡中、英、日、韓、西，預設跟著你的裝置 |

清單上沒有的家具和動作，也可以請 Muse 描述給房間，房間會照著做出來。所有設定的寫法在 [`MUSE.md`](MUSE.md#2-make-it-personal)（英文）。

### 5. 更新到最新版

房間不會自己更新。**再貼一次連結**，Muse 會比對版本，有新的就給你選項：**好，幫我更新** · **先不要**。

- **會保留：** 你的擺設、顏色、設定，還有自己改過的地方，包括換過的角色。
- **有衝突時：** 以你的為準，不會要你處理。
- **Muse 只說你已經有房間：** 回它「幫我更新到最新版」。

每一版更新了什麼，寫在 [What is new](MUSE.md#what-is-new)（英文）。

### 6. 安全和隱私

- 房間在你的瀏覽器裡執行，不會讀你的檔案、不用登入，也不會連到其他網站。
- 程式碼全部公開而且沒有壓縮，可以請 Muse 先看過再決定要不要用。
- GitHub 只會統計下載次數，不會顯示是誰下載的。
- 畫面上會顯示城市名稱，分享給別人之前可以先看一下。

製作時，Muse 可能會請你確認兩件事，要不要同意由你決定：

- **能不能讀取 GitHub：** 這個專案放在 GitHub，允許後 Muse 才拿得到房間。
- **要不要用這個檔案：** 房間是網頁程式，所以平台的安全檢查可能會問。用這個檔案，得到的就是圖片裡這隻毛球；讓 Muse 自己做，會是另一隻類似的。

### 7. 常見問題

| 問題 | 說明 |
|---|---|
| 沒有聲音 | 瀏覽器要先點一下畫面才能播放聲音 |
| 天氣和外面不一樣 | 天氣是固定的設定，不是即時天氣。可以請 Muse 改 |
| 分享出去的房間沒有更新 | 用 Share link 分享的是另一份，更新後要再分享一次 |
| 想要另一間完全不同的 | 跟 Muse 說「再做一間新的」 |

### 8. 給開發者

需要 [Node.js](https://nodejs.org/) 18 以上的版本：

```sh
cd room
npm install
npm run dev            # 開發
npm run check          # 檢查每條路線會不會卡住或穿過家具
npm run build:single   # 檢查後打包成單一 HTML
```

```mermaid
flowchart LR
  S[設定和 seed] --> P[格局產生器]
  P --> R[牆、地板、家具]
  R --> N[量出空位，規劃路線]
  M[3D 模型] --> F[20 層毛和 6 根骨頭]
  F --> A[姿勢、走路、小動作]
  N --> A
  A --> H[Muse 毛球小房間]
  R --> H
```

| 位置 | 內容 |
|---|---|
| [`MUSE.md`](MUSE.md) | 給 Muse 的說明：製作、設定、更新、加動作 |
| [`muse/`](muse) | 整個房間的單一 HTML 檔和版本號 |
| [`room/`](room) | 程式碼和 3D 模型，[`room/README.md`](room/README.md) 有每個檔案的說明 |
| [`docs/`](docs) | 影片和圖片 |

### 9. 權利說明

- **角色：** 以 Meta Muse 的吉祥物 Jolly 為原型的粉絲作品。角色權利屬於原權利人，目前沒有確認可以散布的授權。
- **窗景、家具、音樂和音效：** 全部用程式做的，沒有用照片或音檔。
- **程式授權：** 還沒決定。用到的套件列在 [`room/THIRD-PARTY-LICENSES.md`](room/THIRD-PARTY-LICENSES.md)。

</details>

<details open name="lang">
<summary><img src="https://img.shields.io/badge/English-e8893a?style=for-the-badge" alt="English"></summary>

A long-haired furball that lives its own life in a small 3D room. Paste the link to this project to your Muse and get a room that is yours alone.

*Unofficial fan project. Not made or endorsed by Meta.*

### Contents

1. [Get started](#1-get-started)
2. [What it can do](#2-what-it-can-do): [homes](#21-no-two-homes-are-alike), [furniture](#22-eight-furniture-styles), [views](#23-views-and-surroundings), [daily life](#24-a-life-of-its-own), [activities](#25-more-than-thirty-activities), [the furball itself](#26-how-the-furball-is-made)
3. [Controls](#3-controls)
4. [Make it yours](#4-make-it-yours)
5. [Get the newest version](#5-get-the-newest-version)
6. [Safety and privacy](#6-safety-and-privacy)
7. [Questions](#7-questions)
8. [For developers](#8-for-developers)
9. [Rights](#9-rights)

### 1. Get started

| You | Do this |
|---|---|
| have no room yet | Paste the link below to Muse and choose "Yes, make my room" |
| already have a room | Paste the same link and choose "Yes, update my room" when there is a newer version ([section 5](#5-get-the-newest-version)) |
| see that Muse cannot open the link | Download the [room file](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html) and attach it to the chat |
| do not use Muse | Download the [same file](https://github.com/floraliu-dev/muse-furball-room/releases/latest/download/muse-furball-room.html) and open it in a browser |

```text
https://github.com/floraliu-dev/muse-furball-room
```

Muse picks a place and style from your earlier conversations, builds the room from this project's own code, explains why it suits you and asks what you would like to change. If it does not know you yet, the room follows your device's time zone, and it is still one of a kind.

### 2. What it can do

#### 2.1 No two homes are alike

Bed, sofa and TV, kitchen, desk and reading chair stand somewhere else in every home, and the walking routes are worked out again for each. When nothing else is asked for, about seven in ten homes are on one floor and three have a loft with stairs.

![Six floor plans: wide, square, deep, long, raised corner, loft](docs/floor-plans.webp)

#### 2.2 Eight furniture styles

The same floor plan with different furniture. Bed, sofa, armchair, tables, TV, desk, kitchen, shelves and lamp all change.

![One floor plan in eight styles: cozy, nordic, Japanese, industrial, retro, romantic, modern, rustic](docs/furniture.webp)

#### 2.3 Views and surroundings

Eight views from the window, with eleven landmarks to add, such as an iron tower, pagoda, bridge or castle. Eight kinds of ground around the home. Mix them as you like.

![Eight window views, each with a different ground around the home](docs/views.webp)

#### 2.4 A life of its own

It is doing something different each time you open the room. Left alone, it finds something new to do about once a minute, with the local time in mind.

| Say hello | Walk | Up to the loft |
|:---:|:---:|:---:|
| ![Say hello](docs/actions/hello.webp) | ![Walk](docs/actions/walk.webp) | ![Up to the loft](docs/actions/stairs.webp) |
| **All the way round** | **Day to night** | **Sleep** |
| ![All the way round](docs/actions/turn.webp) | ![Day to night](docs/actions/daynight.webp) | ![Sleep](docs/actions/sleep.webp) |

#### 2.5 More than thirty activities

Every room has the five basic ones (watch TV, work, cook, sleep, read). There are 32 more, up to four per room. It goes right up to each thing and puts its paws on it: pressing piano keys, turning a record, moving a chess piece, pouring coffee. Twenty examples:

| Work | Cook | Read | Watch TV |
|:---:|:---:|:---:|:---:|
| ![Work](docs/actions/work.webp) | ![Cook](docs/actions/cook.webp) | ![Read](docs/actions/read.webp) | ![Watch TV](docs/actions/tv.webp) |
| **Piano** | **Guitar** | **Drums** | **Sing** |
| ![Piano](docs/actions/piano.webp) | ![Guitar](docs/actions/guitar.webp) | ![Drums](docs/actions/drums.webp) | ![Sing](docs/actions/sing.webp) |
| **Dance** | **Exercise** | **Yoga** | **Stargaze** |
| ![Dance](docs/actions/dance.webp) | ![Exercise](docs/actions/exercise.webp) | ![Yoga](docs/actions/yogamat.webp) | ![Stargaze](docs/actions/telescope.webp) |
| **Pet the cat** | **Pet the dog** | **Warm up by the fire** | **Arcade** |
| ![Pet the cat](docs/actions/cattree.webp) | ![Pet the dog](docs/actions/petbed.webp) | ![Warm up by the fire](docs/actions/fireplace.webp) | ![Arcade](docs/actions/arcade.webp) |
| **Play records** | **Chess** | **Make coffee** | **Feed the fish** |
| ![Play records](docs/actions/records.webp) | ![Chess](docs/actions/chess.webp) | ![Make coffee](docs/actions/coffeebar.webp) | ![Feed the fish](docs/actions/aquarium.webp) |

Also: paint, explore the globe, take photos, fix the bike, build something, sew, play with trains, tend the terrarium, stretch, meditate, water the plants, look outside, knit, play games, drink tea, draw.

#### 2.6 How the furball is made

It is a real 3D model, and the same one in every activity. No flat pictures stand in for it.

![From model, bones and texture to twenty layers of fur](docs/doll-build.webp)

| Part | What was done |
|---|---|
| Model | 42,784 triangles. The face is fixed to the head bone, so its features keep their shape when it turns or bends |
| Bones | Six: body, head, arms and legs. Legs and belly meet in a very narrow band, so the belly does not swing along with each step |
| Fur | Twenty layers over the body that move with the bones, with tips that hang down a little. None on the face |
| Paws | Aimed at real points on each thing, so they reach it however the room is laid out |
| Blanket | 1,681 points, worked out again in every frame from where its body is. It pulls up, and slides down |

![Fur up close: none, seven layers, twenty layers](docs/doll-fur.webp)

**Walking**

<img src="docs/doll-walk.webp" width="300" alt="The furball walking, from the side, in slow motion">

- Its speed comes from the length of its stride, so its feet do not slide over the floor. The picture is slowed down; two steps really take about 0.35 seconds.
- Small quick steps with a light shift of weight. The body leans less than one degree, so it does not wobble.
- It speeds up gently, slows down before it arrives and starts turning early toward what it is going to use.
- Routes go around the furniture, through the middle of gaps, with rounded corners.

**Rendering**

- Sunlight, light from the sky, a front light and a back light, plus the lamps in the room. All of it changes from day to night.
- Shadows have soft edges, and colours go through the ACES curve known from film, so bright areas keep their detail.
- On slower devices the fur drops to fourteen or ten layers first. The resolution of the picture is not lowered.

### 3. Controls

<img src="docs/controls-en.webp" width="520" alt="The room with its activity buttons in even rows below">

| To | Do this |
|---|---|
| turn the room | Drag it, or use the two turn buttons, all the way round |
| zoom | Scroll or pinch |
| ask for an activity | Press a button under the room, or tap the furniture |
| see it up close | **Close-up**. Pinch to zoom out, or press **Reset view**, to leave it |
| let it live its own life | Nothing to press. About 12 seconds after your last touch it goes on by itself |
| say hello | **Say hello** |
| hear music and sounds | Tap the page once, then use **Music & sound** and the volume slider |
| design it without Muse | **Make it mine**, then pick a few things you like (shown while the room has no personal settings) |

### 4. Make it yours

Tell Muse in your own words, for example "make it a small library with a fireplace", "let the window look out on the sea" or "add watering the plants".

| What | Choices |
|---|---|
| Place and time zone | Any city. Clock, daylight and routine follow it |
| Floors | One floor, a raised corner, a loft with stairs |
| Size and shape | Small, medium, large; wide, square, deep, long |
| Furniture | Cozy, nordic, Japanese, industrial, retro, romantic, modern, rustic |
| Where things stand | A wish each for the bed, TV, kitchen, desk and armchair |
| Walls, floors, windows | 10 wall finishes, 7 floorings, 5 window shapes |
| Colours | Walls, floor, wood, fabric, accent, rug, background |
| View | Taipei, city, town, sea, forest, mountains, desert, fields, plus 11 landmarks |
| Ground | Plain, garden, pond, sea, sand, snow, clouds, deck |
| Weather | Sunny, cloudy, rain, snow |
| Things of your own | 32, such as a piano, fireplace, bicycle, bathtub, hammock or telescope; up to six per room |
| Routine | Early, usual, late |
| Language | English, Traditional and Simplified Chinese, Japanese, Korean, Spanish; follows your device |

For furniture and activities that are not listed, Muse can describe them and the room builds them. [`MUSE.md`](MUSE.md#2-make-it-personal) explains every setting.

### 5. Get the newest version

A room does not update by itself. **Paste the link once more**: Muse compares versions and, if there is a newer one, offers **Yes, update my room** · **Not now**.

- **What stays:** your layout, colours and settings, and your own changes, a different character included.
- **If something does not go together:** yours wins, and you do not have to sort it out.
- **If Muse only says that you already have a room:** answer "update it to the newest version".

[What is new](MUSE.md#what-is-new) lists the changes.

### 6. Safety and privacy

- The room runs in your browser. It does not read your files, ask you to sign in or connect to other sites.
- All of the code is public and readable, so you can have Muse look through it before you decide.
- GitHub counts downloads as a number and does not show who made them.
- The page shows the name of the city, so have a look before you share it.

Muse may ask you to confirm two things along the way. Both are your choice:

- **Whether it may read GitHub:** the project is kept there, and Muse needs it to get the room.
- **Whether to use this file:** the room is a web page with code in it, so the platform's safety check may ask. Using the file gives you the furball in the pictures; if Muse makes its own, it will be a different, similar one.

### 7. Questions

| Question | Answer |
|---|---|
| No sound | Browsers need one tap on the page before they play sound |
| The weather is not the weather outside | It is a setting, not live weather. Ask Muse to change it |
| A room I shared did not update | Share link makes a separate copy, so share it again after an update |
| I want a completely different one | Ask Muse to make another room |

### 8. For developers

You need [Node.js](https://nodejs.org/) 18 or newer:

```sh
cd room
npm install
npm run dev            # develop
npm run check          # walk every route: blocked ways, walking through furniture
npm run build:single   # check, then pack everything into one HTML file
```

```mermaid
flowchart LR
  S[Settings and seed] --> P[Floor plan]
  P --> R[Walls, floor, furniture]
  R --> N[Free space and routes]
  M[3D model] --> F[20 layers of fur, 6 bones]
  F --> A[Poses, walking, small movements]
  N --> A
  A --> H[Muse Furball Room]
  R --> H
```

| Path | What it is |
|---|---|
| [`MUSE.md`](MUSE.md) | Guide for Muse: making, settings, updating, new actions |
| [`muse/`](muse) | The whole room in one HTML file, and its version |
| [`room/`](room) | Source code and 3D model; [`room/README.md`](room/README.md) explains every file |
| [`docs/`](docs) | Video and pictures |

### 9. Rights

- **Character:** fan work based on Jolly, the mascot of Meta's Muse. Rights to the character belong to its owner, and no permission to redistribute it has been confirmed.
- **Window views, furniture, music and sounds:** all made in code, with no photos or audio files.
- **Code licence:** not chosen yet. The libraries it uses are listed in [`room/THIRD-PARTY-LICENSES.md`](room/THIRD-PARTY-LICENSES.md).

</details>
