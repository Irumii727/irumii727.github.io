// =====================================================================
//  Ch.1 — live AniList: what Irumii is watching and reading right now.
//  Uses AniList's free public GraphQL API (no key needed).
// =====================================================================
import { SITE } from "./config.js";
import { $, esc, ago, cachedJSON } from "./util.js";
import { say } from "./mascot.js";

const API = "https://graphql.anilist.co";

const MAIN_QUERY = `
query ($name: String) {
  User(name: $name) {
    id name siteUrl avatar { large }
    statistics {
      anime { count episodesWatched minutesWatched genres(limit: 12, sort: COUNT_DESC) { genre count } }
      manga { count chaptersRead genres(limit: 12, sort: COUNT_DESC) { genre count } }
    }
  }
  anime: MediaListCollection(userName: $name, type: ANIME, status_in: [CURRENT, REPEATING, COMPLETED], sort: UPDATED_TIME_DESC) {
    lists { entries { status repeat progress updatedAt media { id siteUrl episodes format isAdult title { romaji english } coverImage { large color } nextAiringEpisode { episode airingAt } } } }
  }
  manga: MediaListCollection(userName: $name, type: MANGA, status_in: [CURRENT, REPEATING, COMPLETED], sort: UPDATED_TIME_DESC) {
    lists { entries { status repeat progress updatedAt media { id siteUrl chapters format isAdult title { romaji english } coverImage { large color } } } }
  }
}`;

const ACTIVITY_QUERY = `
query ($id: Int) {
  Page(perPage: 8) {
    activities(userId: $id, type: MEDIA_LIST, sort: ID_DESC) {
      ... on ListActivity { id status progress createdAt media { siteUrl type isAdult title { romaji english } coverImage { medium color } } }
    }
  }
}`;

async function gql(query, variables) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data;
}

const title = (m) => m.title.english || m.title.romaji;
const allowed = (m) => SITE.showAdult || !m.isAdult; // 18+ titles hidden unless showAdult is on
// A finished title stays on the shelf (with its FINISHED stamp) for this many days, then drops off.
const FINISHED_SHELF_DAYS = 7;
const FINISHED_SHELF_MAX = 3; // at most this many finished titles at once, so they don't crowd out what's still on
// Only titles really watched to the end lately: imported/bulk-edited "completed" entries have 0 progress.
const justFinished = (e) => {
  const total = e.media.episodes ?? e.media.chapters;
  return e.progress > 0 && (!total || e.progress >= total) && Date.now() / 1000 - e.updatedAt < FINISHED_SHELF_DAYS * 86400;
};
const entries = (col) => {
  const all = (col?.lists || []).flatMap((l) => l.entries).filter((e) => allowed(e.media));
  const finished = all.filter((e) => e.status === "COMPLETED" && justFinished(e)).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, FINISHED_SHELF_MAX);
  return [...all.filter((e) => e.status !== "COMPLETED"), ...finished].sort((a, b) => b.updatedAt - a.updatedAt);
};

/** Where an entry stands: a first watch, a rewatch, and whether the last episode/chapter is done. */
export function entryState(e, kind) {
  const total = kind === "anime" ? e.media.episodes : e.media.chapters;
  const done = e.status === "COMPLETED" || (!!total && e.progress >= total);
  const again = e.status === "REPEATING" || (e.status === "COMPLETED" && e.repeat > 0);
  return { total, done, again };
}

/** Data also used by the terminal and the profile page. */
export let anilist = null;

export async function loadAniList() {
  if (anilist) return anilist;
  const data = await cachedJSON("anilist-main-v2", 5, () => gql(MAIN_QUERY, { name: SITE.anilistUser }));
  let activity = [];
  try {
    const a = await cachedJSON("anilist-activity-v2", 5, () => gql(ACTIVITY_QUERY, { id: data.User.id }));
    activity = a.Page.activities.filter((x) => x && x.media && allowed(x.media));
  } catch {}
  anilist = { user: data.User, anime: entries(data.anime), manga: entries(data.manga), activity };
  return anilist;
}

/** Round "完" (the end) seal, like the last page of a manga: FINISHED along the top, WATCHING/READING along the bottom. */
function seal(id, word, under) {
  return `
    <svg class="done-seal" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path id="sl-t-${id}" d="M 18 60 A 42 42 0 0 1 102 60" />
        <path id="sl-b-${id}" d="M 11 60 A 49 49 0 0 0 109 60" />
      </defs>
      <circle class="s-band" cx="60" cy="60" r="57" />
      <circle class="s-inner" cx="60" cy="60" r="35" />
      <circle class="s-dots" cx="60" cy="60" r="31" />
      <text class="s-arc"><textPath href="#sl-t-${id}" startOffset="50%" text-anchor="middle">FINISHED</textPath></text>
      <text class="s-arc"><textPath href="#sl-b-${id}" startOffset="50%" text-anchor="middle">${word}</textPath></text>
      <text class="s-star" x="12" y="64" text-anchor="middle">★</text>
      <text class="s-star" x="108" y="64" text-anchor="middle">★</text>
      <text class="s-kanji" x="60" y="68" text-anchor="middle">完</text>
      <text class="s-under" x="60" y="81" text-anchor="middle">${under}</text>
    </svg>`;
}

function card(e, kind) {
  const m = e.media;
  const { total, done, again } = entryState(e, kind);
  const pct = done ? 100 : total ? Math.min(100, (e.progress / total) * 100) : Math.min(92, 30 + e.progress / 4);
  const label = kind === "anime" ? "EP" : "CH.";
  const watching = kind === "anime" ? "WATCHING" : "READING";
  let extra = "";
  if (kind === "anime" && m.nextAiringEpisode && !done) {
    const days = Math.max(0, Math.round((m.nextAiringEpisode.airingAt - Date.now() / 1000) / 86400));
    extra = `<span class="airing">EP ${m.nextAiringEpisode.episode} airs ${days ? `in ${days}d` : "today"}</span>`;
  }
  // rewatching / rereading → a flag; finished → an ink stamp on the cover. A first watch stays plain.
  const chip = done
    ? `<span class="status-chip done">★ ${again ? (kind === "anime" ? "REWATCHED" : "REREAD") : "COMPLETE"}</span>`
    : again ? `<span class="status-chip again"><i>↻</i> ${kind === "anime" ? "REWATCHING" : "REREADING"}</span>` : "";
  const stamp = done ? seal(`${kind}-${m.id}`, watching, again ? (kind === "anime" ? "REWATCH" : "REREAD") : "THE END") : "";
  const state = done ? " is-done" : again ? " is-again" : "";
  return `
  <a class="media-panel${state}" href="${esc(m.siteUrl)}" target="_blank" rel="noopener" style="--cover:${esc(m.coverImage.color || "#111")}">
    <div class="cover-wrap"><img src="${esc(m.coverImage.large)}" alt="" loading="lazy">${stamp}</div>
    <div class="media-cap">
      ${chip}
      <b>${esc(title(m))}</b>
      <div class="tonebar"><span style="width:${pct.toFixed(1)}%"></span></div>
      <span class="prog-sfx">${label} ${e.progress} / ${total ?? "??"}${done ? ` <span class="prog-done">✓</span>` : ""}</span>
      ${extra}
      <span class="updated">${done ? "finished" : "updated"} ${ago(e.updatedAt)}</span>
    </div>
  </a>`;
}

// AniList activity status → icon, words and colour for the Recent Activity timeline.
const ACT = {
  "watched episode": { icon: "▶", verb: "Watched", unit: "EP" },
  "rewatched episode": { icon: "↻", verb: "Rewatched", unit: "EP", cls: "again" },
  "read chapter": { icon: "▤", verb: "Read", unit: "CH." },
  "reread chapter": { icon: "↻", verb: "Reread", unit: "CH.", cls: "again" },
  completed: { icon: "★", verb: "Finished", cls: "done" },
  rewatched: { icon: "★", verb: "Finished rewatching", cls: "done" },
  reread: { icon: "★", verb: "Finished rereading", cls: "done" },
  "plans to watch": { icon: "+", verb: "Added to watchlist", cls: "plan" },
  "plans to read": { icon: "+", verb: "Added to reading list", cls: "plan" },
  paused: { icon: "Ⅱ", verb: "Paused", cls: "plan" },
  dropped: { icon: "✕", verb: "Dropped", cls: "drop" },
};

/** Numbers count up from 0 the first time the strip scrolls into view. */
function countUp(root) {
  const nums = [...root.querySelectorAll("[data-count]")];
  const run = () => {
    root.classList.add("seen");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1100);
      const ease = 1 - Math.pow(1 - k, 3);
      nums.forEach((n) => {
        const to = +n.dataset.count, dec = +(n.dataset.dec || 0);
        n.textContent = (to * ease).toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec });
      });
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect();
    run();
  }, { threshold: 0.25 });
  io.observe(root);
}

const num = (n, dec = 0) =>
  `<b data-count="${n}" data-dec="${dec}">${n.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec })}</b>`;

export async function renderAniList() {
  const animeBox = $("#al-anime");
  const mangaBox = $("#al-manga");
  try {
    const { user, anime, manga, activity } = await loadAniList();

    animeBox.innerHTML = anime.length
      ? anime.slice(0, 6).map((e) => card(e, "anime")).join("")
      : `<p class="empty-panel">Nothing airing on my screen right now. Check back soon!</p>`;
    mangaBox.innerHTML = manga.length
      ? manga.slice(0, 6).map((e) => card(e, "manga")).join("")
      : `<p class="empty-panel">No manga open right now… suspicious.</p>`;

    const st = user.statistics;
    const days = st.anime.minutesWatched / 1440;
    $("#al-stats").innerHTML = `
      <div class="life-hero">
        <span class="life-tag">TOTAL PLAY TIME</span>
        <div class="life-big">${num(+days.toFixed(1), 1)}<span>DAYS<br>OF ANIME</span></div>
        <small>≈ ${Math.round(st.anime.minutesWatched / 60).toLocaleString()} hours in front of a screen</small>
      </div>
      <div class="life-cols">
        <div class="life-col">
          <h5>ANIME</h5>
          <div class="life-row">${num(st.anime.count)}<span>titles</span></div>
          <div class="life-row">${num(st.anime.episodesWatched)}<span>episodes</span></div>
        </div>
        <div class="life-col">
          <h5>MANGA</h5>
          <div class="life-row">${num(st.manga.count)}<span>titles</span></div>
          <div class="life-row">${num(st.manga.chaptersRead)}<span>chapters</span></div>
        </div>
      </div>`;

    const genres = new Map();
    [...st.anime.genres, ...st.manga.genres].filter((g) => !SITE.hideGenres.includes(g.genre)).forEach((g) => genres.set(g.genre, (genres.get(g.genre) || 0) + g.count));
    const top = [...genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
    const max = top[0]?.[1] || 1;
    $("#al-genres").innerHTML = top.length
      ? top.map(([g, c], i) => `
          <li style="--w:${((c / max) * 100).toFixed(1)}%;--i:${i}">
            <span class="g-rank">${i + 1}</span>
            <span class="g-name">${esc(g)}!</span>
            <span class="g-count">${c}<small> titles</small></span>
            <span class="g-bar"><i></i></span>
          </li>`).join("")
      : `<li class="muted">Genres show up once the list grows.</li>`;

    $("#al-activity").innerHTML = activity.length
      ? activity.map((a) => {
          const k = ACT[a.status] || { icon: "•", verb: a.status };
          const prog = a.progress && k.unit ? `<b class="act-prog">${k.unit} ${esc(String(a.progress).replace(" - ", "–"))}</b>` : "";
          const cover = a.media.coverImage;
          return `
          <li class="act${k.cls ? ` act-${k.cls}` : ""}">
            <a class="act-cover" href="${esc(a.media.siteUrl)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" style="--cover:${esc(cover?.color || "#111")}">
              ${cover?.medium ? `<img src="${esc(cover.medium)}" alt="" loading="lazy">` : ""}
              <span class="act-icon">${k.icon}</span>
            </a>
            <div class="act-body">
              <span class="act-verb">${esc(k.verb)} ${prog}</span>
              <a class="act-title" href="${esc(a.media.siteUrl)}" target="_blank" rel="noopener">${esc(title(a.media))}</a>
            </div>
            <span class="act-when">${ago(a.createdAt)}</span>
          </li>`;
        }).join("")
      : `<li class="muted">No recent activity yet.</li>`;

    countUp($("#ch1 .strip"));
    $("#al-link").href = user.siteUrl;
    quip(anime, manga);
  } catch (err) {
    const msg = `<p class="empty-panel">AniList is taking a nap (${esc(err.message)}). <a href="https://anilist.co/user/${esc(SITE.anilistUser)}/" target="_blank" rel="noopener">See my list on AniList →</a></p>`;
    animeBox.innerHTML = msg;
    mangaBox.innerHTML = "";
  }
}

function quip(anime, manga) {
  const m = [...manga].sort((a, b) => b.progress - a.progress)[0];
  const a = anime[0];
  const lines = [];
  if (m) lines.push(`Chapter ${m.progress} of ${title(m.media)}?! No spoilers, please!`);
  if (a) {
    const { total, done, again } = entryState(a, "anime");
    const t = title(a.media);
    if (done) lines.push(again ? `Just finished rewatching ${t}. Still hits.` : `${t}: FINISHED! What's next?`);
    else if (again) lines.push(`Rewatching ${t}. It's that good.`);
    else {
      const left = total ? total - a.progress : null;
      lines.push(left ? `${t}: ${left} episode${left === 1 ? "" : "s"} to go!` : `Currently binging ${t}.`);
    }
  }
  if (lines.length) setTimeout(() => say(lines[Math.floor(Math.random() * lines.length)], undefined, { ambient: true }), 900);
}
