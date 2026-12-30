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
js/reanime.js       Ch.1 Re:Anime activity and period controls
js/presence.js      Ch.1–4 live Discord presence via Lanyard
js/github.js        Ch.7 cached GitHub scoreboard
js/guestbook.js     Ch.8 reader mail and cover dialogue
js/pages.js         Ch.2–6 + bonus chapter
js/maimai.js        Ch.4 live maimai scores and photos
js/terminal.js      the ~ terminal
js/mascot.js        Inku
js/beat.js          the beat clock + all synthesized sounds
js/achievements.js  achievements + toasts
devlog/             patch notes (markdown)
```

## Discord presence

Chapters 1–4 share one Lanyard connection while visible. Set `discordId` in `js/config.js` to the public Discord user ID. Chapter 1 matches ReAnime’s PreMiD activity against the live anime title before displaying the episode. Elapsed time requires a valid start and end, and disappears when playback pauses. The site shows the profile status, YouTube Music (PreMiD) and Spotify listening sessions, games from the Game Room and `discordGames`, plus Re:Anime and VS Code by name. Chapters 2 and 3 show the current track and artist, plus a progress bar when playback times are available. The profile links to the music chapter, where visitors can open the track. It does not render custom status, device information or project details. Lanyard’s public API may expose more data than this page displays. No Discord token or presence history is stored.

## Re:Anime activity

Chapter 1 reads the latest 50 public events directly from Re:Anime. Comments and other activity appear in separate lists, refreshed every two minutes while the chapter is open. The watching banner follows the public Re:Anime presence connection and hides when no viewing session is confirmed. Neither comments nor live status are saved in the repository.

The Refresh ReAnime stats workflow reads the public activity page twice a day and writes aggregate counts to the reanime-stats branch. Run it manually from Actions to refresh sooner. Chapter 1 falls back to the bundled snapshot when the branch is unavailable. Run `node scripts/reanime.mjs` with Node 22+ from the site root to refresh that copy. No account cookies or tokens are needed.

## maimai scores and photos

The Refresh maimai scores workflow reads my maimai DX NET pages five times a day and writes the rating, play count, Best 50 and photo album to the maimai-data branch. It stays off until the SEGA_CLAL repository secret is set: see [maimai/SETUP.md](maimai/SETUP.md). The numbers in `js/config.js` are the fallback, and photos listed there keep their captions.

## GitHub high scores

The Refresh GitHub high scores workflow runs hourly and can also be started from Actions. It writes a validated public snapshot to the github-stats branch. A failed request leaves the last successful snapshot intact. Chapter 7 and the terminal use the newest available copy from that branch, the visitor’s browser or the bundled file. The update timestamp and combo use Philippine time.

Run `node scripts/github-stats.mjs` from the project root with Node 22+ to update the bundled file. The workflow uses GitHub’s built-in token. Keep all credentials out of browser code.

## Guestbook moderation

[Reader mail](https://github.com/Irumii727/irumii727.github.io/issues/1) is a public GitHub thread. Visitors copy their note and post it there with a GitHub account. The draft stays in the page until they copy it. Keep private information out of comments.

- To publish a comment, add a ❤️ reaction from the repository owner's account. Remove your heart to withdraw it. After an edit, review the new text and remove and reapply the heart to approve it again.
- The **Publish guestbook** workflow checks every 15 minutes and on edits or deletions. To refresh sooner, [run it manually](https://github.com/Irumii727/irumii727.github.io/actions/workflows/guestbook.yml). GitHub scheduling and caching may delay updates.
- The workflow reads up to 1,000 recent comments and checks the first 100 hearts per comment. It skips hidden comments, bots, links, mentions, repeated text and messages over 140 characters. It keeps up to 24 unique notes, one per account. The public guestbook branch stores approved usernames, messages and dates. Older versions remain in Git history.
- If moving to another repository, update the thread link in index.html, the feed in js/guestbook.js and the issue number in scripts/guestbook.mjs and the workflow.

## Publish changes

Commit and push to `main`. GitHub Pages updates the live site in about a minute.

```
git add .
git commit -m "patch: what I changed"
git push
```
