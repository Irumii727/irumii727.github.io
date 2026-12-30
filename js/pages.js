// =====================================================================
//  Chapters 2–6 + Omake: built from js/config.js and the devlog folder.
// =====================================================================
import { SITE } from "./config.js";
import { freshMaimai } from "./maimai.js";
import { $, $$, esc, markdown } from "./util.js";
import { guitarNote } from "./beat.js";
import { mountDeck } from "./tapedeck.js";
import { state as playerState, pause as pausePlayer, resume as resumePlayer } from "./player.js";
import { say } from "./mascot.js";
import { unlock } from "./achievements.js";
import { loadAniList } from "./anilist.js";
import { fill, isBirthday, confettiRing, PARTY_HAT } from "./birthday.js";

// The chapter list drives the nav bar, the contents page and the terminal.
export const CHAPTERS = [
  { id: "ch1", no: "1", title: "Now Watching / Reading", bpm: 140, stars: 5 },
  { id: "ch2", no: "2", title: "Player Profile", bpm: 100, stars: 2 },
  { id: "ch3", no: "3", title: "Music & Guitar", bpm: 128, stars: 4 },
  { id: "ch4", no: "4", title: "Game Room", bpm: 150, stars: 4 },
  { id: "ch5", no: "5", title: "Workshop", bpm: 110, stars: 3 },
  { id: "ch6", no: "6", title: "Patch Notes", bpm: 90, stars: 2 },
  { id: "ch7", no: "7", title: "High Scores", bpm: 170, stars: 5 },
  { id: "ch8", no: "8", title: "Guestbook", bpm: 88, stars: 1 },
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
      <div class="avatar-wrap" id="avatar-wrap">
        <div class="avatar-frame"><img id="profile-avatar" alt="Irumii's avatar" hidden><div id="profile-avatar-fallback" class="avatar-fallback">I</div></div>
      </div>
      <div class="profile-main">
        <h3 class="profile-name">${esc(SITE.name)}</h3>
        <p class="profile-class mono">CLASS: ${esc(fill(SITE.playerClass))}</p>
        <div class="speech panel">${esc(fill(SITE.bio))}</div>
        <div class="stats" id="stat-bars">${bars(SITE.stats)}</div>
      </div>
    </div>
    <div class="profile-side">
      <section id="dc-profile" class="dc-card" aria-label="Discord presence"></section>
      <div class="panel pad"><h4 class="sfx-title small"><span class="plate">LIKES</span></h4><div class="chips">${SITE.likes.map((l) => `<span class="chip">${esc(l)}</span>`).join("")}</div></div>
      <div class="panel pad"><h4 class="sfx-title small"><span class="plate">FIND ME</span></h4><div class="chips">${SITE.socials.map((s) => `<a class="chip link" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} →</a>`).join("")}</div></div>
    </div>`;

  if (isBirthday()) {
    const wrap = $("#avatar-wrap");
    wrap.classList.add("party");
    wrap.insertAdjacentHTML("beforeend", PARTY_HAT);
    confettiRing(wrap);
  }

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

// guitar covers: story-shaped video cards (newest first)
const coverDate = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "");
function coverCard(c) {
  const mystery = c.hint && !c.answer;
  const name = mystery ? c.title : c.answer || c.title;
  return `
    <li class="cover-card">
      <div class="cover-frame">
        <video controls playsinline preload="none" src="${esc(c.video)}"${c.poster ? ` poster="${esc(c.poster)}"` : ""}
          aria-label="Guitar cover: ${esc(name)}"></video>
      </div>
      <div class="cover-cap">
        ${c.date ? `<time class="mono" datetime="${esc(c.date)}">${coverDate(c.date)}</time>` : ""}
        <b>${esc(name)}${c.tag ? ` <span class="cover-tag">${esc(c.tag)}</span>` : ""}</b>
        ${c.jp && !mystery ? `<span class="cover-jp" lang="ja">${esc(c.jp)}</span>` : ""}
        ${mystery ? `<span class="cover-hint">Hint: ${esc(c.hint)}</span>`
          : c.original ? `<span class="mono cover-orig">orig. ${esc(c.original)}${c.from ? ` · ${esc(c.from)}` : ""}</span>` : ""}
      </div>
    </li>`;
}

/** Only one thing plays at a time: a cover pauses the site music, which comes back when the cover ends. */
function wireCovers(root) {
  const vids = [...root.querySelectorAll(".cover-card video")];
  let resumeAfter = false;
  vids.forEach((v) => {
    v.addEventListener("play", () => {
      vids.forEach((o) => { if (o !== v && !o.paused) o.pause(); });
      if (playerState().playing) { resumeAfter = true; pausePlayer(); }
    });
    v.addEventListener("ended", () => {
      if (resumeAfter && vids.every((o) => o.paused)) { resumeAfter = false; resumePlayer(); }
    });
  });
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
  const covers = SITE.guitar.clips.filter((c) => c.video).reverse();
  const otherClips = SITE.guitar.clips.filter((c) => !c.video);
  const gear = (SITE.guitar.gear || []).filter((g) => !isPlaceholder(g));
  $("#music").innerHTML = `
    <section id="dc-music" aria-label="Music via Discord" hidden></section>
    <div id="music-deck"></div>
    <div class="guitar panel pad">
      <h4 class="sfx-title small"><span class="plate">PLAYABLE FRETBOARD</span> <span class="title-sub">click or tap the strings</span></h4>
      <div class="fretboard" id="fretboard"></div>
      <div class="guitar-controls">
        <button class="btn" data-chord="Em">Strum Em</button>
        <button class="btn" data-chord="G">Strum G</button>
        <button class="btn" data-chord="C">Strum C</button>
        <button class="btn" data-chord="D">Strum D</button>
        <span class="note-sfx" id="note-sfx"></span>
      </div>
      ${covers.length ? `
      <h4 class="sfx-title small covers-title"><span class="plate">MY COVERS</span> <span class="title-sub">old ones, from my IG stories</span></h4>
      <ol class="covers">${covers.map(coverCard).join("")}</ol>` : ""}
      ${gear.length || otherClips.length ? `<div class="two-col">
        ${gear.length ? `<div><h4 class="sfx-title small"><span class="plate">MY GEAR</span></h4><ul class="plain">${gear.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></div>` : ""}
        ${otherClips.length ? `<div><h4 class="sfx-title small"><span class="plate">MY CLIPS</span></h4><ul class="plain clips">${otherClips.map(clip).join("")}</ul></div>` : ""}
      </div>` : ""}
    </div>`;
  wireCovers($("#music"));

  // the cassette: the site-wide player (js/player.js), drawn by js/tapedeck.js
  mountDeck($("#music-deck"));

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
const gameCard = (g, i) => `
        <li data-game="${esc(g.title)}" class="game-card panel${g.featured ? " featured" : ""}" style="--tilt:${i % 2 ? 1.2 : -1.2}deg">
          ${g.image ? `<img class="game-img" src="${esc(g.image)}" alt="" width="460" height="215" loading="lazy" decoding="async">` : ""}
          ${g.rank && g.rank !== "—" ? `<span class="game-rank"><small>${esc(g.rankLabel || "MY RANK")}</small>${esc(g.rank)}</span>` : ""}
          <span class="game-pos mono">No.${i + 1}</span>
          <b>${esc(g.title)}</b>
          <span class="mono small">${esc(g.genre)}${g.status ? ` · ${esc(g.status)}` : ""}</span>
          ${g.note ? `<p class="game-note">${esc(g.note)}</p>` : ""}
          ${g.facts?.length ? `<dl class="game-facts">${g.facts.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
          ${/maimai/i.test(g.title) && SITE.maimai ? `<button class="corner-link" type="button" data-goto-corner>enter the maimai corner ↓</button>` : ""}
        </li>`;

/** Newer maimai numbers arrived while the page was open: swap just those parts. */
function refreshMaimai() {
  const i = SITE.games.findIndex((g) => /maimai/i.test(g.title));
  const card = $$("#games .game-card")[i];
  if (card) card.outerHTML = gameCard(SITE.games[i], i);
  $("#maimai-corner").outerHTML = maimaiCorner();
  wireMaimai();
}
function wireMaimai() {
  $("#games [data-goto-corner]")?.addEventListener("click", () => {
    $("#maimai-corner").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  watchCorner();
  wireAlbum();
}

export function renderGames() {
  $("#games").innerHTML = `
    <section id="dc-playing" aria-label="Now playing via Discord" hidden></section>
    <header class="rank-head">
      <h3 class="rank-title"><span>TOP</span> <span class="rank-ten"><svg viewBox="0 0 160 110" aria-hidden="true"><polygon class="burst-shadow" points="80,2 92,19 108,12 113,25 140,18 128,36 148,40 136,51 164,61 133,66 138,78 122,80 126,98 103,89 95,104 80,92 63,110 57,89 39,94 38,80 11,82 27,66 13,60 24,51 2,38 32,37 26,22 47,25 49,8 68,19"/><polygon points="80,2 92,19 108,12 113,25 140,18 128,36 148,40 136,51 164,61 133,66 138,78 122,80 126,98 103,89 95,104 80,92 63,110 57,89 39,94 38,80 11,82 27,66 13,60 24,51 2,38 32,37 26,22 47,25 49,8 68,19"/></svg><span>10</span></span></h3>
      <p class="rank-say">what I'm playing these days</p>
    </header>
    <ol class="game-grid">
      ${SITE.games.map(gameCard).join("")}
    </ol>
    ${maimaiCorner()}
    ${SITE.honorary?.length ? `
    <section class="panel pad honorary">
      <h4 class="sfx-title small"><span class="plate">STILL INSTALLED</span> <span class="title-sub">honorary games</span></h4>
      <ul class="honor-list">
        ${SITE.honorary.map((g) => `
          <li data-game="${esc(g.title)}" class="honor${g.tag ? " retired" : ""}">
            ${g.image ? `<img class="honor-img" src="${esc(g.image)}" alt="" width="460" height="215" loading="lazy" decoding="async">` : ""}
            <b>${esc(g.title)}</b>
            <span class="mono small">${esc(g.genre || "")}${g.note ? ` · <i>${esc(g.note)}</i>` : ""}</span>
            ${g.tag ? `<span class="honor-tag">${esc(g.tag)}</span>` : ""}
          </li>`).join("")}
      </ul>
    </section>` : ""}
    ${setupPanel()}`;

  wireMaimai();
  freshMaimai().then((changed) => { if (changed) refreshMaimai(); });
}

/** MY SETUP: a photo card for each PC part, then any plain text lines. Hidden while there's nothing real to show. */
const setupParts = () => (SITE.setup || []).filter((s) => s.part);
function setupPanel() {
  const parts = setupParts();
  const lines = (SITE.setup || []).filter((s) => typeof s === "string" && !isPlaceholder(s));
  if (!parts.length && !lines.length) return "";
  return `
    <section class="panel pad setup">
      <h4 class="sfx-title small"><span class="plate">MY SETUP</span> <span class="title-sub">the PC behind all of this</span></h4>
      ${parts.length ? `<ul class="rig">
        ${parts.map((p) => `
          <li class="rig-part">
            <div class="rig-photo">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" decoding="async">` : ""}</div>
            <div class="rig-info">
              <span class="rig-tag">${esc(p.part)}</span>
              <b>${esc(p.name)}</b>
              ${p.specs?.length ? `<span class="mono small">${p.specs.map(esc).join(" · ")}</span>` : ""}
            </div>
          </li>`).join("")}
      </ul>` : ""}
      ${lines.length ? `<ul class="plain">${lines.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""}
    </section>`;
}

// ---------------- Ch.4 maimai corner ----------------
// maimai DX rating colours (current DX rating scale, from RemyWiki "maimai DX:Rating")
const TIERS = [
  { name: "WHITE", from: 0 },
  { name: "BLUE", from: 1000 },
  { name: "GREEN", from: 2000 },
  { name: "YELLOW", from: 4000 },
  { name: "RED", from: 7000 },
  { name: "PURPLE", from: 10000 },
  { name: "BRONZE", from: 12000 },
  { name: "SILVER", from: 13000 },
  { name: "GOLD", from: 14000 },
  { name: "PLATINUM", from: 14500 },
  { name: "RAINBOW", from: 15000 },
];

function maimaiCorner() {
  const m = SITE.maimai;
  if (!m) return "";
  const t = TIERS.findLastIndex((x) => m.rating >= x.from);
  const tier = TIERS[t];
  const next = TIERS[t + 1];
  const pct = next ? ((m.rating - tier.from) / (next.from - tier.from)) * 100 : 100;
  const start = new Date(m.firstCredit + "T00:00:00");
  const days = Math.max(1, Math.floor((Date.now() - start) / 86400000));
  const perWeek = (m.plays / (days / 7)).toFixed(1);

  return `
    <section class="maimai-corner panel" id="maimai-corner" aria-labelledby="maimai-corner-title">
      <header class="mc-head">
        ${/* the cab: a round screen with eight buttons, and two tap notes on their way out to them */""}
        <svg class="mc-cab" viewBox="0 0 100 100" aria-hidden="true">
          <defs><pattern id="cab-tone" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.9"/></pattern></defs>
          <circle class="cab-rim" cx="50" cy="50" r="42"/>
          <circle class="cab-buttons" cx="50" cy="50" r="42" pathLength="80"/>
          <circle cx="50" cy="50" r="34" fill="url(#cab-tone)"/>
          <circle class="cab-note" cx="59.6" cy="26.8" r="7.5"/>
          <circle class="cab-note" cx="36.6" cy="55.5" r="7.5"/>
        </svg>
        <h3 class="mc-title" id="maimai-corner-title" aria-label="maimai corner">
          <ruby>MAIMAI<rt lang="ja">まいまい</rt></ruby> <ruby>CORNER<rt lang="ja">コーナー</rt></ruby>
        </h3>
        <span class="mc-slide" aria-hidden="true"><svg class="mc-star" viewBox="0 0 40 40"><polygon points="20.0,3.0 24.7,13.5 36.2,14.7 27.6,22.5 30.0,33.8 20.0,28.0 10.0,33.8 12.4,22.5 3.8,14.7 15.3,13.5"/></svg></span>
      </header>

      <div class="mc-top">
        <div class="mc-rating tier-${tier.name.toLowerCase()}">
          <small class="mono">DX RATING</small>
          <b>${m.rating}</b>
          <span class="mc-plate">${tier.name}</span>
        </div>
        <div class="mc-meter">
          ${next ? `
          <div class="mc-bar tier-${tier.name.toLowerCase()}" style="--pct:${pct.toFixed(1)}%" role="meter" aria-valuemin="${tier.from}" aria-valuemax="${next.from}" aria-valuenow="${m.rating}" aria-label="Progress from ${tier.name} to ${next.name}">
            <span class="mc-fill"></span>
          </div>
          <div class="mc-ends mono"><span>${tier.from}</span><span><b>${next.from - m.rating}</b> to ${next.name}</span><span>${next.from}</span></div>
          ` : `<p class="mc-ends mono">Top colour reached. Rainbow!!</p>`}
          <ol class="mc-ladder" aria-label="Rating colours">
            ${TIERS.map((x, i) => `<li class="tier-${x.name.toLowerCase()}${i === t ? " now" : i < t ? " done" : ""}" title="${x.name} ${x.from}+"></li>`).join("")}
          </ol>
        </div>
      </div>

      <div class="mc-stats">
        <div><b>${days}</b><span class="mono">days since my first credit</span></div>
        <div><b>${m.plays}</b><span class="mono">plays</span></div>
        <div><b>~${perWeek}</b><span class="mono">credits a week</span></div>
        <div><b>${m.branches.length}</b><span class="mono">branches visited</span></div>
      </div>

      <h4 class="sfx-title small"><span class="plate">ARCADE STAMP CARD</span> <span class="title-sub">every branch I've played at</span></h4>
      ${m.branches.some((b) => b.photo) ? `<p class="muted small mc-hint">Hover or tap a stamp to see it in colour. Mall photos from Wikimedia Commons, credited in the afterword.</p>` : ""}
      <ol class="stamp-card">
        ${m.branches.map((b, i) => `
          <li class="stamp${b.aime ? " aime" : ""}${b.photo ? " has-photo" : ""}" style="--i:${i};--r:${((i * 37) % 17) - 8}deg"${b.photo ? ` tabindex="0"` : ""}>
            ${b.photo ? `<img class="stamp-photo" src="${esc(b.photo.src)}" alt="Outside ${esc(b.name.replace(/^Timezone /, ""))}" loading="lazy" decoding="async" title="Photo: ${esc(b.photo.by)}, ${esc(b.photo.license)} (Wikimedia Commons)">` : ""}
            <span class="stamp-no mono">${String(i + 1).padStart(2, "0")}</span>
            <span class="stamp-label">
              <b>${esc(b.name)}</b>
              ${b.area ? `<span class="stamp-area mono">${esc(b.area)}</span>` : ""}
            </span>
            ${b.aime ? `<span class="stamp-aime">AIME</span>` : ""}
            ${b.note ? `<i class="stamp-note">${esc(b.note)}</i>` : ""}
          </li>`).join("")}
      </ol>
      ${bestCharts()}
      ${photoAlbum()}
    </section>`;
}

// Best 50: top five of each half up front, the rest behind a "show all" toggle
function bestCharts() {
  const best = SITE.maimai.best50;
  if (!best) return "";
  const sum = (list) => list.reduce((n, c) => n + c[5], 0);
  const chart = (from) => ([song, diff, type, level, score, points, fc, jacket, artist], i) => `
          <li class="chart chart-${diff.toLowerCase().replace(/[^a-z]/g, "")}">
            <span class="chart-no mono">#${from + i}</span>
            ${jacket ? `<img class="chart-jacket" src="${esc(jacket.startsWith("https://") ? jacket : `assets/maimai/jackets/${jacket}.webp`)}" alt="" title="${esc(song)} · ${esc(artist)}" width="120" height="120" loading="lazy" decoding="async">` : ""}
            <b class="chart-song" lang="ja">${esc(song)}</b>
            <span class="chart-pts">${points}</span>
            <span class="chart-info mono"><span class="diff diff-${diff.toLowerCase().replace(/[^a-z]/g, "")}">${esc(diff)} ${level.toFixed(1)}</span>
              ${type === "STD" ? `<span title="Standard chart">STD</span>` : ""}<span>${score.toFixed(4)}% <b>${rankOf(score)}</b></span>${fc ? `<b class="pol-fc">${esc(fc)}</b>` : ""}</span>
          </li>`;
  const half = (name, note, list, from) => `
      <div class="best-half">
        <h5><span>${name}</span> <small class="mono">${note} · ${sum(list)}</small></h5>
        <ol class="charts">${list.slice(0, 5).map(chart(from)).join("")}</ol>
        <details class="best-more">
          <summary>show the other ${list.length - 5}</summary>
          <ol class="charts" start="6">${list.slice(5).map(chart(from + 5)).join("")}</ol>
        </details>
      </div>`;
  return `
      <h4 class="sfx-title small mc-album-title"><span class="plate">BEST 50</span> <span class="title-sub">the charts my rating is made of</span></h4>
      <p class="muted small mc-hint">As of ${albumDate(best.date)}. Points add up to ${sum(best.fresh) + sum(best.past)}. Jacket art © SEGA and each song's owners, <a href="#credits">credited in the afterword</a>.</p>
      <div class="best-grid">
        ${half("NEW", `best ${best.fresh.length} from this version`, best.fresh, 1)}
        ${half("OLD", `best ${best.past.length} from before`, best.past, best.fresh.length + 1)}
      </div>`;
}

// maimai rank from an achievement %, for the photo album captions
const RANKS = [[100.5, "SSS+"], [100, "SSS"], [99.5, "SS+"], [99, "SS"], [98, "S+"], [97, "S"], [94, "AAA"], [90, "AA"], [80, "A"], [0, "B"]];
const rankOf = (pct) => RANKS.find(([min]) => pct >= min)[1];
const albumDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
// newest first
const albumShots = () => [...(SITE.maimai?.album || [])].reverse();

function albumCaption(p) {
  return `
    <time datetime="${esc(p.date)}">${albumDate(p.date)}</time>
    <b lang="ja">${esc(p.song)}</b>
    <span class="pol-tags">
      <span class="diff diff-${esc(p.diff.toLowerCase().replace(/[^a-z]/g, ""))}">${esc(p.diff)} ${esc(p.level)}</span>
      ${p.score ? `<span class="mono pol-score">${p.score.toFixed(4)}% <b>${rankOf(p.score)}</b>${p.fc ? ` <b class="pol-fc">${p.fc === true ? "FC" : esc(p.fc)}</b>` : ""}</span>
      <span class="place p${p.place || "solo"}">${p.place ? (p.place === 1 ? "1ST" : "2ND") : "SOLO"}</span>` : ""}
    </span>
    ${p.rating ? `<span class="mono pol-rating">rating ${p.rating}</span>` : ""}`;
}

function photoAlbum() {
  const shots = albumShots();
  if (!shots.length) return "";
  const wins = shots.filter((p) => p.place === 1).length;
  const losses = shots.filter((p) => p.place === 2).length;
  const solo = shots.filter((p) => p.score && !p.place).length;
  return `
      <h4 class="sfx-title small mc-album-title"><span class="plate">PHOTO ALBUM</span> <span class="title-sub">the cab snaps one after every song</span></h4>
      <p class="muted small mc-hint">${shots.length} photos · ${wins} won, ${losses} lost in 2-player sync${solo ? ` · ${solo} solo` : ""} · tap one to see it full size.</p>
      <ol class="album">
        ${shots.map((p, n) => `
          <li class="polaroid" style="--r:${((n * 53) % 9) - 4}deg">
            <button type="button" class="pol-photo" data-album="${n}" aria-label="Open photo: ${esc(p.song)}, ${albumDate(p.date)}">
              <img src="${esc(p.src || `assets/maimai/album/${p.img}-sm.webp`)}" alt="" width="528" height="297" loading="lazy" decoding="async">
            </button>
            <div class="pol-cap">${albumCaption(p)}</div>
          </li>`).join("")}
      </ol>`;
}

/** One viewer dialog (in index.html) for the whole album; its buttons are wired once. */
let albumWired = false;
let albumAt = 0;
function wireAlbum() {
  const dlg = $("#album-view");
  if (!albumShots().length || !dlg) return;
  const show = (n) => {
    const shots = albumShots();
    albumAt = (n + shots.length) % shots.length;
    const p = shots[albumAt];
    $("#album-img").src = p.src || `assets/maimai/album/${p.img}.webp`;
    $("#album-img").alt = `maimai DX photo after ${p.song}, ${albumDate(p.date)}`;
    $("#album-cap").innerHTML = albumCaption(p);
    $("#album-count").textContent = `${albumAt + 1} / ${shots.length}`;
  };
  document.querySelectorAll("#games [data-album]").forEach((b) => b.addEventListener("click", () => { show(+b.dataset.album); dlg.showModal(); }));
  if (albumWired) return;
  albumWired = true;
  $("#album-prev").addEventListener("click", () => show(albumAt - 1));
  $("#album-next").addEventListener("click", () => show(albumAt + 1));
  $("#album-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // click the dark backdrop to close
  dlg.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); show(albumAt + (e.key === "ArrowRight" ? 1 : -1)); }
  });
}

/** The corner counts as found once it's well into view. The margins count a block as "in view" when it crosses the middle
    of the screen: a "35% visible" rule never fires on phones, where the corner is several screens tall. */
function watchCorner() {
  const corner = $("#maimai-corner");
  if (!corner) return;
  const io = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      e.target.classList.add("seen"); // corner: fills the rating meter. stamp card: stamps come down
      if (e.target === corner) unlock("maimai");
      io.unobserve(e.target);
    });
  }, { rootMargin: "-25% 0px -30% 0px" });
  io.observe(corner);
  io.observe($(".stamp-card", corner));
}

// ---------------- Ch.5 workshop ----------------
export function renderWorkshop() {
  $("#workshop").innerHTML = `
    <p class="muted">Click a card to unlock it.</p>
    <div class="work-grid">
      ${SITE.workshop.filter((w) => !isPlaceholder(w.title)).map((w, i) => `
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
  { name: "Barlow Condensed", by: "Jeremy Tribby" },
  { name: "Comic Neue", by: "Craig Rozynski" },
  { name: "Nunito", by: "Vernon Adams, Jacques Le Bailly and the Nunito authors" },
  { name: "Dela Gothic One", by: "artakana" },
  { name: "Bangers", by: "Vernon Adams" },
  { name: "Zen Kaku Gothic New", by: "Yoshimichi Ohira" },
  { name: "DM Mono", by: "Colophon Foundry" },
];

const link = (text, url) => (url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>` : esc(text));
const isPlaceholder = (s) => /placeholder/i.test(s || "");
const LICENSES = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-NC 4.0": "https://creativecommons.org/licenses/by-nc/4.0/",
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
};
const licenseLink = (name) => link(name, LICENSES[name]);

const artSource = (url) => (/steampowered/.test(url) ? "Steam" : /play\.google/.test(url) ? "Google Play" : /github/.test(url) ? "osu!resources" : "the official site");

/** "Steam" for one page, "Steam (1, 2, 3)" when a card mixes art from several pages of the same store. */
function artLinks(urls) {
  const groups = {};
  urls.forEach((u) => (groups[artSource(u)] ||= []).push(u));
  return Object.entries(groups).map(([name, us]) =>
    us.length === 1 ? link(name, us[0]) : `${name} (${us.map((u, i) => link(i + 1, u)).join(", ")})`).join(" and ");
}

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

  const covers = creditList(SITE.guitar.clips.filter((c) => c.video && (c.original || c.answer)).map((c) => ({
    main: c.answer || c.title,
    sub: `guitar cover played by me. Original song by ${c.original || "its composer"}${c.from ? ` (${c.from})` : ""}, © its artist and label.`,
  })));

  const games = creditList([...SITE.games, ...(SITE.honorary || [])].map((g) => ({
    main: g.title,
    sub: `© ${g.by || "its developer and publisher"}.${g.image && !g.art ? " Screenshot taken by me while playing." : ""}`,
    subHTML: g.art ? `© ${esc(g.by || "its developer and publisher")}. Official art from ${artLinks(g.art)}${g.license ? `, ${licenseLink(g.license)}, cropped and combined` : ""}.` : undefined,
  })));

  const work = creditList(SITE.workshop.map((w) => ({
    main: w.title,
    mainHTML: link(w.title, w.url),
    sub: w.credit || `My own work. © ${me}.`,
  })));

  const photoBranches = (SITE.maimai?.branches || []).filter((b) => b.photo);
  const branchPhotos = photoBranches.length ? creditList(photoBranches.map((b) => ({
    main: b.name,
    mainHTML: link(b.name.replace(/^Timezone /, ""), b.photo.link),
    sub: `photo by ${b.photo.by} · ${b.photo.license}`,
    subHTML: `photo by ${esc(b.photo.by)} · ${licenseLink(b.photo.license)}`,
  }))) : "";

  // one line per song: a chart can be in the Best 50 twice on two difficulties
  const best = SITE.maimai?.best50;
  const jackets = best ? [...new Map([...best.fresh, ...best.past].filter((c) => c[7]).map((c) => [c[0], c[8]]))] : [];

  const partPhotos = creditList(setupParts().filter((p) => p.img && p.by).map((p) => ({
    main: p.name,
    mainHTML: link(p.name, p.link),
    sub: p.by,
    subHTML: p.license ? `photo by ${esc(p.by)} · ${licenseLink(p.license)}` : `product picture © ${esc(p.by)}`,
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
        <h4 class="sfx-title small"><span class="plate">BUILT WITH</span></h4>
        <ul class="credit-list">
          ${FONTS.map((f) => `<li><b>${link(f.name, `https://fonts.google.com/specimen/${f.name.replace(/ /g, "+")}`)}</b><span>font by ${esc(f.by)}, SIL Open Font License, via Google Fonts</span></li>`).join("")}
          <li><b>${link("Lanyard", "https://github.com/Phineas/lanyard")}</b><span>live Discord presence, including YouTube Music and Spotify</span></li>
          <li><b>${link("AniList API", "https://docs.anilist.co")}</b><span>live anime &amp; manga data</span></li>
          <li><b>${link("GitHub REST API", "https://docs.github.com/rest")}</b><span>High Scores data</span></li>
          <li><b>${link("GitHub Chart API", "https://ghchart.rshah.org")}</b><span>contribution chart image</span></li>
          <li><b>${link("GitHub Pages", "https://pages.github.com")}</b><span>hosting</span></li>
        </ul>
      </section>
      <section class="panel pad">
        <h4 class="sfx-title small"><span class="plate">ORIGINAL TO THIS SITE</span></h4>
        <ul class="credit-list">
          <li><b>Inku (the mascot)</b><span>original character drawn in code. © ${esc(me)}</span></li>
          <li><b>Beat, sound effects &amp; guitar sounds</b><span>synthesized live in your browser. © ${esc(me)}</span></li>
          <li><b>Design &amp; code</b><span>© ${esc(me)}, vibe-coded with help from Claude (AI)</span></li>
        </ul>
      </section>
      <section class="panel pad">
        <h4 class="sfx-title small"><span class="plate">ANIME &amp; MANGA</span></h4>
        <p class="small">Titles, cover art and list data come from <a href="https://anilist.co" target="_blank" rel="noopener">AniList</a>.
        Cover art © its respective studios, publishers and artists.</p>
        <div id="credits-anilist"><p class="muted small">loading titles…</p></div>
      </section>
      <section class="panel pad"><h4 class="sfx-title small"><span class="plate">MUSIC</span></h4>${music}
        ${SITE.guitar.clips.some((c) => c.video) ? `<h4 class="sfx-title small"><span class="plate">GUITAR COVERS</span></h4>${covers}` : ""}</section>
      <section class="panel pad"><h4 class="sfx-title small"><span class="plate">GAMES</span></h4>${games}</section>
      <section class="panel pad"><h4 class="sfx-title small"><span class="plate">WORKSHOP</span></h4>${work}</section>
      ${branchPhotos.length ? `<section class="panel pad"><h4 class="sfx-title small"><span class="plate">MAIMAI CORNER PHOTOS</span></h4>
        <p class="small">Mall photos from <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>,
        resized and shown in black &amp; white ink. Each keeps its original license.</p>${branchPhotos}
        ${SITE.maimai?.album?.length ? `<p class="small"><b>Photo album:</b> my own play photos from the maimai DX cab's photo feature.
        Game screen, characters and frame © SEGA.</p>` : ""}</section>` : ""}
      ${setupParts().some((p) => p.img && p.by) ? `<section class="panel pad"><h4 class="sfx-title small"><span class="plate">MY SETUP PHOTOS</span></h4>
        <p class="small">Cut out and resized. Product names and logos belong to their makers; none of them sponsor this site.</p>${partPhotos}</section>` : ""}
      ${jackets.length ? `<section class="panel pad"><h4 class="sfx-title small"><span class="plate">BEST 50 JACKETS</span></h4>
        <p class="small">Jacket art from <b>${link("maimai DX", "https://maimai.sega.jp/song/")}</b>, © SEGA and each song's artists, illustrators, labels and game publishers. Shown small so you can recognise the song. Images and artist names via ${link("otoge-db", "https://github.com/zvuc/otoge-db")}.</p>
        <details class="best-more"><summary>all ${jackets.length} songs</summary>${creditList(jackets.map(([song, artist]) => ({ main: song, sub: `Music: ${artist}` })))}</details>
      </section>` : ""}
      ${extra.length ? `<section class="panel pad"><h4 class="sfx-title small"><span class="plate">OTHER CREDITS</span></h4>${creditList(extra.map((c) => ({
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
