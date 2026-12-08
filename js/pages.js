// =====================================================================
//  Chapters 2–6 + Omake: built from js/config.js and the devlog folder.
// =====================================================================
import { SITE } from "./config.js";
import { $, $$, esc, markdown } from "./util.js";
import { guitarNote, setSound, isSoundOn } from "./beat.js";
import { say } from "./mascot.js";
import { unlock } from "./achievements.js";
import { loadAniList } from "./anilist.js";

// The chapter list drives the nav bar, the contents page and the terminal.
export const CHAPTERS = [
  { id: "ch1", no: "1", title: "Now Watching / Reading", bpm: 140, stars: 5 },
  { id: "ch2", no: "2", title: "Player Profile", bpm: 100, stars: 2 },
  { id: "ch3", no: "3", title: "Music & Guitar", bpm: 128, stars: 4 },
  { id: "ch4", no: "4", title: "Game Room", bpm: 150, stars: 4 },
  { id: "ch5", no: "5", title: "Workshop", bpm: 110, stars: 3 },
  { id: "ch6", no: "6", title: "Patch Notes", bpm: 90, stars: 2 },
  { id: "ch7", no: "7", title: "High Scores", bpm: 170, stars: 5 },
  { id: "omake", no: "EX", title: "Omake (Bonus Track)", bpm: 999, stars: 6, secret: true },
];

// Difficulty stars, drawn with CSS (font star glyphs look different on every device).
const stars = (n) =>
  `<span class="stars" role="img" aria-label="difficulty ${n} of 5">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}${n > 5 ? "<b>+</b>" : ""}</span>`;

export function chapterHead(ch) {
  return `
    <header class="chapter-head">
      <span class="chapter-no">CHAPTER ${esc(ch.no)}</span>
      <h2>${esc(ch.title)}</h2>
      <span class="chapter-meta mono">BPM ${ch.bpm} · ${stars(ch.stars)}</span>
    </header>`;
}

// ---------------- contents page ----------------
export function renderTOC(showSecret) {
  $("#toc-list").innerHTML = CHAPTERS.filter((c) => !c.secret || showSecret)
    .map((c) => `
      <li><a href="#${c.id}">
        <span class="toc-no">${esc(c.no)}</span>
        <span class="toc-title">${esc(c.title)}</span>
        <span class="toc-dots"></span>
        <span class="toc-meta mono">BPM ${c.bpm} ${stars(c.stars)}</span>
      </a></li>`).join("");
}

// ---------------- Ch.2 profile ----------------
export async function renderProfile() {
  const bars = (list) =>
    list.map((s) => `
      <div class="stat">
        <span>${esc(s.label)}</span>
        <div class="tonebar"><span style="width:${Math.min(100, s.level * 10)}%"></span></div>
        <b class="mono">Lv.${s.level}</b>
      </div>`).join("");

  $("#profile").innerHTML = `
    <div class="profile-card panel">
      <div class="avatar-frame"><img id="profile-avatar" alt="Irumii's avatar" hidden><div id="profile-avatar-fallback" class="avatar-fallback">I</div></div>
      <div class="profile-main">
        <h3 class="profile-name">${esc(SITE.name)}</h3>
        <p class="profile-class mono">CLASS: ${esc(SITE.playerClass)}</p>
        <div class="speech panel">${esc(SITE.bio)}</div>
        <div class="stats" id="stat-bars">${bars(SITE.stats)}</div>
      </div>
    </div>
    <div class="profile-side">
      <div class="panel pad"><h4 class="sfx-title small">LIKES</h4><div class="chips">${SITE.likes.map((l) => `<span class="chip">${esc(l)}</span>`).join("")}</div></div>
      <div class="panel pad"><h4 class="sfx-title small">FIND ME</h4><div class="chips">${SITE.socials.map((s) => `<a class="chip link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} →</a>`).join("")}</div></div>
    </div>`;

  const showAvatar = (src) => {
    const img = $("#profile-avatar");
    img.src = src;
    img.hidden = false;
    $("#profile-avatar-fallback")?.remove();
  };
  if (SITE.avatar) showAvatar(SITE.avatar); // your own picture wins over the AniList one

  try {
    const { user } = await loadAniList();
    if (!SITE.avatar) showAvatar(user.avatar.large);
    const a = user.statistics.anime.count;
    const m = user.statistics.manga.count;
    const lvl = (n) => Math.max(1, Math.min(10, Math.round(Math.log2(n + 1) * 1.3)));
    $("#stat-bars").innerHTML = bars([{ label: `Anime (${a})`, level: lvl(a) }, { label: `Manga (${m})`, level: lvl(m) }, ...SITE.stats]);
  } catch {}
}

// ---------------- Ch.3 music & guitar ----------------
/** A guitar clip: your own audio file, your own video file, or a link (e.g. YouTube). */
function clip(c) {
  if (c.audio) return `<li class="clip"><b>${esc(c.title)}</b><audio controls preload="none" src="${esc(c.audio)}"></audio></li>`;
  if (c.video) return `<li class="clip"><b>${esc(c.title)}</b><video controls preload="metadata" src="${esc(c.video)}"></video></li>`;
  if (c.url) return `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)} ↗</a></li>`;
  return `<li>${esc(c.title)}</li>`;
}

const STRINGS = [
  { name: "e", freq: 329.63 },
  { name: "B", freq: 246.94 },
  { name: "G", freq: 196.0 },
  { name: "D", freq: 146.83 },
  { name: "A", freq: 110.0 },
  { name: "E", freq: 82.41 },
];
const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const noteName = (f) => NOTE_NAMES[(Math.round(12 * Math.log2(f / 440)) + 69) % 12];
const FRETS = 12;
let notesPlayed = 0;

export function renderMusic() {
  const tracks = [{ title: "Irumii's Theme (this site's beat)", artist: "Inku", url: "", theme: true }, ...SITE.music];
  $("#music").innerHTML = `
    <div class="deck panel">
      <div class="cassette" id="cassette">
        <div class="cassette-label">
          <img id="np-cover" class="np-cover" alt="" hidden>
          <div class="np-text"><span id="np-title">— insert tape —</span><small id="np-artist">pick a track</small></div>
        </div>
        <div class="reels"><div class="reel"></div><div class="tape-window"></div><div class="reel"></div></div>
      </div>
      <ol class="tracklist">
        ${tracks.map((t, i) => `
          <li><button class="track" data-i="${i}"><span class="mono">${String(i).padStart(2, "0")}</span> ${esc(t.title)} <small>${esc(t.artist)}</small></button>
          ${t.url ? `<a class="listen" href="${esc(t.url)}" target="_blank" rel="noopener">listen ↗</a>` : ""}</li>`).join("")}
      </ol>
    </div>
    <div class="guitar panel pad">
      <h4 class="sfx-title small">PLAYABLE FRETBOARD <span class="muted small">(click or tap the strings)</span></h4>
      <div class="fretboard" id="fretboard"></div>
      <div class="guitar-controls">
        <button class="btn" data-chord="Em">Strum Em</button>
        <button class="btn" data-chord="G">Strum G</button>
        <button class="btn" data-chord="C">Strum C</button>
        <button class="btn" data-chord="D">Strum D</button>
        <span class="note-sfx" id="note-sfx"></span>
      </div>
      <div class="two-col">
        <div><h4 class="sfx-title small">MY GEAR</h4><ul class="plain">${SITE.guitar.gear.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>
        <div><h4 class="sfx-title small">MY CLIPS</h4><ul class="plain clips">${SITE.guitar.clips.map(clip).join("")}</ul></div>
      </div>
    </div>`;

  // tracks
  const player = new Audio();
  player.addEventListener("ended", () => $("#cassette").classList.remove("playing"));
  $$("#music .track").forEach((b) =>
    b.addEventListener("click", () => {
      const t = tracks[+b.dataset.i];
      $$("#music .track").forEach((x) => x.classList.toggle("on", x === b));
      $("#np-title").textContent = t.title;
      $("#np-artist").textContent = t.artist;
      const cover = $("#np-cover");
      cover.hidden = !t.cover;
      if (t.cover) cover.src = t.cover;
      $("#cassette").classList.add("playing");
      player.pause();
      if (t.theme) {
        if (!isSoundOn()) setSound(true);
        say("That's MY song! Turn it up!");
      } else if (t.audio) {
        // your own recording: play it right here (the site beat steps aside)
        if (isSoundOn()) setSound(false);
        player.src = t.audio;
        player.play().catch(() => say("Couldn't play that file. Check the path in config.js!"));
        say(`Now playing: ${t.title}!`);
      } else {
        say(t.url ? `Now spinning: ${t.title}. Hit "listen" to hear it!` : `Now spinning: ${t.title}. (Irumii still needs to add a link!)`);
      }
    })
  );

  // fretboard
  const fb = $("#fretboard");
  let html = `<div class="fret-numbers">${Array.from({ length: FRETS + 1 }, (_, f) => `<span>${f || ""}</span>`).join("")}</div>`;
  STRINGS.forEach((s, si) => {
    html += `<div class="string-row" style="--thick:${1 + si * 0.45}px"><span class="string-name mono">${s.name}</span>`;
    for (let f = 0; f <= FRETS; f++) {
      html += `<button class="fret" data-s="${si}" data-f="${f}" aria-label="${s.name} string fret ${f}"></button>`;
    }
    html += `</div>`;
  });
  html += `<div class="inlays">${Array.from({ length: FRETS + 1 }, (_, f) => `<span>${[3, 5, 7, 9].includes(f) ? "●" : f === 12 ? "●●" : ""}</span>`).join("")}</div>`;
  fb.innerHTML = html;

  const play = (si, f, el) => {
    const freq = STRINGS[si].freq * Math.pow(2, f / 12);
    guitarNote(freq);
    const sfxEl = $("#note-sfx");
    sfxEl.textContent = noteName(freq) + "!";
    sfxEl.classList.remove("pop");
    void sfxEl.offsetWidth;
    sfxEl.classList.add("pop");
    if (el) {
      el.classList.remove("hit");
      void el.offsetWidth;
      el.classList.add("hit");
    }
    if (++notesPlayed === 12) { unlock("shred"); say("Okay, guitar hero, save some notes for the rest of us!"); }
  };
  fb.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".fret");
    if (b) play(+b.dataset.s, +b.dataset.f, b);
  });

  // chord shapes: fret per string from high e to low E (-1 = muted)
  const CHORDS = { Em: [0, 0, 0, 2, 2, 0], G: [3, 0, 0, 0, 2, 3], C: [0, 1, 0, 2, 3, -1], D: [2, 3, 2, 0, -1, -1] };
  $$("#music [data-chord]").forEach((b) =>
    b.addEventListener("click", () => {
      const shape = CHORDS[b.dataset.chord];
      [5, 4, 3, 2, 1, 0].forEach((si, k) => {
        if (shape[si] < 0) return;
        setTimeout(() => play(si, shape[si], $(`.fret[data-s="${si}"][data-f="${shape[si]}"]`)), k * 28);
      });
    })
  );
}

// ---------------- Ch.4 game room ----------------
export function renderGames() {
  $("#games").innerHTML = `
    <div class="game-grid">
      ${SITE.games.map((g, i) => `
        <div class="game-card panel" style="--tilt:${i % 2 ? 1.2 : -1.2}deg">
          ${g.image ? `<img class="game-img" src="${esc(g.image)}" alt="" loading="lazy">` : ""}
          ${g.rank && g.rank !== "—" ? `<span class="game-rank"><small>${esc(g.rankLabel || "MY RANK")}</small>${esc(g.rank)}</span>` : ""}
          <b>${esc(g.title)}</b>
          <span class="mono small">${esc(g.genre)} · ${esc(g.status)}</span>
        </div>`).join("")}
    </div>
    <div class="panel pad"><h4 class="sfx-title small">MY SETUP</h4><ul class="plain">${SITE.setup.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;
}

// ---------------- Ch.5 workshop ----------------
export function renderWorkshop() {
  $("#workshop").innerHTML = `
    <p class="muted">Click a card to unlock it.</p>
    <div class="work-grid">
      ${SITE.workshop.map((w, i) => `
        <button class="work-card" style="--i:${i}">
          <div class="work-inner">
            <div class="work-front panel"><span class="lock">?</span><span class="mono">LOCKED · ${esc(w.type)}</span></div>
            <div class="work-back panel${w.image ? " has-img" : ""}">
              ${w.image ? `<img class="work-img" src="${esc(w.image)}" alt="" loading="lazy">` : ""}
              <span class="tag">${esc(w.type)}</span>
              <b>${esc(w.title)}</b>
              <p>${esc(w.desc)}</p>
              ${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">open ↗</a>` : ""}
            </div>
          </div>
        </button>`).join("")}
    </div>`;
  $$("#workshop .work-card").forEach((c) =>
    c.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      c.classList.toggle("open");
    })
  );
}

// ---------------- Ch.6 patch notes (devlog) ----------------
export let posts = [];
export async function renderDevlog() {
  const box = $("#devlog");
  try {
    posts = await fetch("devlog/posts.json", { cache: "no-cache" }).then((r) => r.json());
    posts.sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, undefined, { numeric: true }));
    const bodies = await Promise.all(posts.map((p) => fetch(`devlog/${p.file}`, { cache: "no-cache" }).then((r) => r.text())));
    box.innerHTML = posts.map((p, i) => `
      <article class="patch panel pad">
        <header><span class="patch-ver mono">${esc(p.version)}</span><h3>${esc(p.title)}</h3><time class="mono">${esc(p.date)}</time></header>
        <div class="patch-body">${markdown(bodies[i])}</div>
      </article>`).join("");
  } catch {
    box.innerHTML = `<p class="empty-panel">Patch notes failed to load. (Open the site through a local server, like VS Code's Live Server.)</p>`;
  }
}

// ---------------- Credits (afterword) ----------------
// Built automatically from config.js, so every song, game and project you add gets credited.
// Panels flow into balanced columns (see .credits-grid): the site's own credits first, top left.
const FONTS = [
  { name: "Dela Gothic One", by: "artakana" },
  { name: "Bangers", by: "Vernon Adams" },
  { name: "Zen Kaku Gothic New", by: "Yoshimichi Ohira" },
  { name: "DM Mono", by: "Colophon Foundry" },
];

const link = (text, url) => (url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text));
const isPlaceholder = (s) => /placeholder/i.test(s || "");

function creditList(items) {
  const real = items.filter((x) => x && !isPlaceholder(x.main) && !isPlaceholder(x.sub));
  if (!real.length) return `<p class="muted small">Nothing here yet.</p>`;
  return `<ul class="credit-list">${real.map((x) => `<li><b>${x.mainHTML ?? esc(x.main)}</b><span>${x.subHTML ?? esc(x.sub)}</span></li>`).join("")}</ul>`;
}

export async function renderCredits() {
  const me = SITE.name;
  const contact = `https://github.com/${SITE.githubUser}`;

  const music = creditList(SITE.music.map((t) => ({
    main: t.title,
    mainHTML: link(t.title, t.url),
    sub: t.rights || `by ${t.artist}. © ${t.artist === me ? me : `${t.artist} and their label`}.`,
  })));

  const games = creditList(SITE.games.map((g) => ({
    main: g.title,
    sub: `© ${g.by || "its developer and publisher"}.${g.image ? " Screenshot taken by me while playing." : ""}`,
  })));

  const work = creditList(SITE.workshop.map((w) => ({
    main: w.title,
    mainHTML: link(w.title, w.url),
    sub: w.credit || `My own work. © ${me}.`,
  })));

  const extra = (SITE.credits || []).filter((c) => !isPlaceholder(c.what));

  $("#credits-body").innerHTML = `
    <div class="panel pad credits-note">
      <p><b>This is a personal, non-commercial fan site.</b> All anime, manga, games, music, characters, logos and cover art shown here
      belong to their respective creators and rights holders. I don't claim any of it as mine unless it's marked as my own work.</p>
      <p>If you own something on this site and want it credited differently or taken down,
      <a href="${esc(contact)}" target="_blank" rel="noopener">reach me on GitHub</a> and I'll fix it right away.</p>
    </div>

    <div class="credits-grid">
      <section class="panel pad">
        <h4 class="sfx-title small">BUILT WITH</h4>
        <ul class="credit-list">
          ${FONTS.map((f) => `<li><b>${link(f.name, `https://fonts.google.com/specimen/${f.name.replace(/ /g, "+")}`)}</b><span>font by ${esc(f.by)}, SIL Open Font License, via Google Fonts</span></li>`).join("")}
          <li><b>${link("AniList API", "https://docs.anilist.co")}</b><span>live anime &amp; manga data</span></li>
          <li><b>${link("GitHub REST API", "https://docs.github.com/rest")}</b><span>High Scores data</span></li>
          <li><b>${link("GitHub Chart API", "https://ghchart.rshah.org")}</b><span>contribution chart image</span></li>
          <li><b>${link("GitHub Pages", "https://pages.github.com")}</b><span>hosting</span></li>
        </ul>
      </section>
      <section class="panel pad">
        <h4 class="sfx-title small">ORIGINAL TO THIS SITE</h4>
        <ul class="credit-list">
          <li><b>Inku (the mascot)</b><span>original character drawn in code. © ${esc(me)}</span></li>
          <li><b>Beat, sound effects &amp; guitar sounds</b><span>synthesized live in your browser. © ${esc(me)}</span></li>
          <li><b>Design &amp; code</b><span>© ${esc(me)}, vibe-coded with help from Claude (AI)</span></li>
        </ul>
      </section>
      <section class="panel pad">
        <h4 class="sfx-title small">ANIME &amp; MANGA</h4>
        <p class="small">Titles, cover art and list data come from <a href="https://anilist.co" target="_blank" rel="noopener">AniList</a>.
        Cover art © its respective studios, publishers and artists.</p>
        <div id="credits-anilist"><p class="muted small">loading titles…</p></div>
      </section>
      <section class="panel pad"><h4 class="sfx-title small">MUSIC</h4>${music}</section>
      <section class="panel pad"><h4 class="sfx-title small">GAMES</h4>${games}</section>
      <section class="panel pad"><h4 class="sfx-title small">WORKSHOP</h4>${work}</section>
      ${extra.length ? `<section class="panel pad"><h4 class="sfx-title small">OTHER CREDITS</h4>${creditList(extra.map((c) => ({
        main: c.what, sub: `© ${c.owner}${c.license ? ` · ${c.license}` : ""}`, subHTML: `© ${link(c.owner, c.url)}${c.license ? ` · ${esc(c.license)}` : ""}`,
      })))}</section>` : ""}
    </div>`;

  try {
    const { anime, manga } = await loadAniList();
    const titles = [...anime.slice(0, 6), ...manga.slice(0, 6)].map((e) => e.media);
    $("#credits-anilist").innerHTML = creditList(titles.map((m) => ({
      main: m.title.english || m.title.romaji,
      mainHTML: link(m.title.english || m.title.romaji, m.siteUrl),
      sub: "© its original creator, studio and publisher",
    })));
  } catch {
    $("#credits-anilist").innerHTML = `<p class="muted small">Couldn't reach AniList right now. All titles © their respective owners.</p>`;
  }
}

// ---------------- Omake (secret) ----------------
export function renderOmake() {
  $("#omake-body").innerHTML = `
    <div class="omake-grid">
      ${SITE.omake.map((o, i) => `<div class="panel pad omake-note" style="--tilt:${(i % 2 ? 1 : -1) * (1 + i)}deg"><span class="sfx-small">FACT ${i + 1}</span><p>${esc(o)}</p></div>`).join("")}
    </div>
    <p class="muted">You found the bonus track. Inku has a new outfit now. ✦</p>`;
}
