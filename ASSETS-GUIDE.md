# Adding your own stuff to the site

Every placeholder on the site comes from one file: **`js/config.js`**.
Pictures, audio and video go in the **`assets/`** folder. You never touch the HTML.

```
assets/
  profile/    your profile picture
  music/      album art, and audio you made yourself
  guitar/     your guitar recordings (audio or video)
  games/      game screenshots (top10/ and honorary/ have the official banners)
  setup/      pictures of my PC parts
  workshop/   renders, project screenshots, thumbnails
```

---

## Step 1: Open the project and start the preview

1. Open VS Code → **File → Open Folder** → `C:\Users\xianp\Projects\irumii-site`.
2. Right-click `index.html` → **Open with Live Server**.
   The site opens in your browser and refreshes every time you save.

## Step 2: Get your files ready

| What | Best format | Keep it under |
|---|---|---|
| Profile picture | square `.png` or `.jpg`, about 400×400 | 300 KB |
| Game screenshots, renders | wide `.jpg` / `.webp`, about 1280×720 | 500 KB |
| Album art | square `.jpg`, about 300×300 | 150 KB |
| Your audio | `.mp3` | 10 MB |
| Your video | `.mp4` (H.264), short clips only | 25 MB |

- To shrink big pictures, drop them into https://squoosh.app and export as WebP or JPG.
- Name files in lowercase with dashes and no spaces, like `roblox-obby.jpg` (not `Roblox Obby FINAL(2).JPG`).
- Long videos belong on YouTube; link them with `url` instead of uploading the file.
- Only upload music **you made**. For other artists' songs, use a YouTube or Spotify `url`, because uploading their files to a public site breaks copyright.

## Step 3: Copy the files into `assets/`

Drag them from File Explorer into the right folder in VS Code's sidebar, for example `assets/games/rhythm-game.jpg`.

## Step 4: Point to them in `js/config.js`

Paths always start with `assets/` and use forward slashes `/`.

**Profile picture** (Ch.2):
```js
avatar: "assets/profile/avatar.png",
```

**Songs** (Ch.3). `cover` and `audio` are optional:
```js
music: [
  { title: "Song name", artist: "Artist", url: "https://www.youtube.com/watch?v=...", cover: "assets/music/song.jpg" },
  { title: "My own beat", artist: "Irumii", audio: "assets/music/my-beat.mp3" },
],
```

**Guitar** (Ch.3). Each clip uses **one** of `audio`, `video` or `url`:
```js
guitar: {
  gear: ["Guitar: Yamaha Pacifica 112V", "Amp: Boss Katana Mini", "Pick: Dunlop Jazz III"],
  clips: [
    { title: "Opening riff cover", audio: "assets/guitar/riff.mp3" },
    { title: "Solo practice", video: "assets/guitar/solo.mp4" },
    { title: "Full cover on YouTube", url: "https://youtu.be/..." },
  ],
},
```

**Games** (Ch.4). `image` is optional, a wide banner about 460x215. Add `art: ["https://..."]` if it's official art:
```js
games: [
  { title: "Game name", genre: "Rhythm", rank: "S", status: "Playing", image: "assets/games/game.jpg" },
],
setup: [
  { part: "GPU", name: "AMD Radeon RX 6600", specs: ["8GB GDDR6"], img: "assets/setup/gpu.webp", by: "ASRock", link: "https://..." },
  "Headset: ...", // a plain line works too
],
```

**Still Installed** (Ch.4, `honorary`). `image` is a wide banner, about 460x215. If it's official art, add `art` with the page(s) it came from so the Credits page links them. Leave `art` out for your own screenshots:
```js
{ title: "Game name", genre: "Rhythm", by: "Developer", image: "assets/games/honorary/game.webp", art: ["https://store.steampowered.com/app/..."] },
```

**Workshop** (Ch.5). The picture shows when the card is flipped:
```js
workshop: [
  { title: "My Roblox obby", type: "GAME DEV", desc: "What it is in one line.", url: "https://www.roblox.com/games/...", image: "assets/workshop/obby.jpg" },
],
```

**Text** (Ch.2): `bio`, `playerClass`, `stats` (levels out of 10), `likes` and `socials` are all plain text in the same file.

## Step 4b: Give credit

The **Credits** page (last link in the nav bar) builds itself from `config.js`:
- **Songs** credit their `artist`. Add `rights: "© 2024 Label"` for a more exact line.
- **Games:** add `by: "Developer name"`.
- **Workshop:** shows as your own work unless you add `credit: "Model by X"`.
- **Anything else** you used that isn't yours (art, sounds, a font) goes in `credits` at the bottom of the file, with the owner and a link.

Credit is good practice, but it doesn't give you permission. Only upload files you made or are allowed to use, and link or embed everything else.

## Step 5: Check the preview

Save (**Ctrl+S**). Live Server reloads, so press START and go to the chapter you changed.
- A **broken picture or a silent player** means the path is wrong. Check the spelling and capital letters, because `Game.jpg` and `game.jpg` are different files on GitHub.
- **Everything blank** usually means a missing comma or quote in `config.js`. VS Code underlines the mistake in red.

## Step 6: Write a patch note (optional, but it's the fun part)

1. Make a new file, `devlog/2026-12-09-my-stuff.md`, and write what you added.
2. Add it to the **top** of `devlog/posts.json`:
```json
{ "file": "2026-12-09-my-stuff.md", "version": "v0.3.0", "title": "Real stuff, no more placeholders", "date": "2026-12-09" },
```

## Step 7: Publish

In VS Code's **Source Control** panel (Ctrl+Shift+G):
1. Type a message like `v0.3.0: added my games and guitar clips`.
2. Click **Commit**, then **Sync Changes** (or **Push**).
3. Wait about a minute, then refresh https://irumii727.github.io

Each push also adds a square to your GitHub contribution graph.
