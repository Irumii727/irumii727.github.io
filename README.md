# IRUMII · Vol. 2026

My personal site: a manga-ink rhythm game about me. Live anime and manga progress from AniList, a mascot named Inku, a playable guitar, a `~` terminal, achievements and secrets.

**Live:** https://irumii727.github.io

## Run it locally (VS Code)

1. Open this folder in VS Code.
2. Install **Live Server** (VS Code suggests it the first time you open the folder).
3. Right-click `index.html` → **Open with Live Server**.

The site needs a local server (not double-clicking the file) because it loads the devlog and uses JavaScript modules.

## Adding your pictures, music and clips

See **[ASSETS-GUIDE.md](ASSETS-GUIDE.md)** for the step-by-step guide.

## Where to change things

| I want to… | Edit |
|---|---|
| Change my bio, stats, games, music, gear, projects | `js/config.js` |
| Write a new devlog / patch note | add a `.md` file in `devlog/` and list it in `devlog/posts.json` |
| Change colors or fonts | top of `css/style.css` (`--accent` recolors everything) |
| Add a terminal command | `COMMANDS` in `js/terminal.js` |
| Add an achievement | `ACHIEVEMENTS` in `js/achievements.js`, then call `unlock("id")` |
| Change the mascot | `js/mascot.js` (it's one SVG drawing) |
| Change the beat / sounds | `js/beat.js` (`bpm` is in `js/config.js`) |

## Files

```
index.html          page shell (title screen, chapters, terminal)
css/style.css       the whole manga-ink look
js/main.js          title screen, rhythm judge, page turns, Konami code
js/anilist.js       Ch.1 live AniList data
js/github.js        Ch.7 GitHub scoreboard
js/pages.js         Ch.2–6 + bonus chapter
js/terminal.js      the ~ terminal
js/mascot.js        Inku
js/beat.js          the beat clock + all synthesized sounds
js/achievements.js  achievements + toasts
devlog/             patch notes (markdown)
```

## Publish changes

Commit and push to `main`. GitHub Pages updates the live site in about a minute.

```
git add .
git commit -m "patch: what I changed"
git push
```
