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
      anime { count episodesWatched minutesWatched genres(limit: 6, sort: COUNT_DESC) { genre count } }
      manga { count chaptersRead genres(limit: 6, sort: COUNT_DESC) { genre count } }
    }
  }
  anime: MediaListCollection(userName: $name, type: ANIME, status_in: [CURRENT, REPEATING], sort: UPDATED_TIME_DESC) {
    lists { entries { progress updatedAt media { id siteUrl episodes format isAdult title { romaji english } coverImage { large color } nextAiringEpisode { episode airingAt } } } }
  }
  manga: MediaListCollection(userName: $name, type: MANGA, status_in: [CURRENT, REPEATING], sort: UPDATED_TIME_DESC) {
    lists { entries { progress updatedAt media { id siteUrl chapters format isAdult title { romaji english } coverImage { large color } } } }
  }
}`;

const ACTIVITY_QUERY = `
query ($id: Int) {
  Page(perPage: 8) {
    activities(userId: $id, type: MEDIA_LIST, sort: ID_DESC) {
      ... on ListActivity { id status progress createdAt media { siteUrl type isAdult title { romaji english } } }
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
const entries = (col) =>
  (col?.lists || []).flatMap((l) => l.entries).filter((e) => allowed(e.media)).sort((a, b) => b.updatedAt - a.updatedAt);

/** Data also used by the terminal and the profile page. */
export let anilist = null;

export async function loadAniList() {
  if (anilist) return anilist;
  const data = await cachedJSON("anilist-main", 5, () => gql(MAIN_QUERY, { name: SITE.anilistUser }));
  let activity = [];
  try {
    const a = await cachedJSON("anilist-activity", 5, () => gql(ACTIVITY_QUERY, { id: data.User.id }));
    activity = a.Page.activities.filter((x) => x && x.media && allowed(x.media));
  } catch {}
  anilist = { user: data.User, anime: entries(data.anime), manga: entries(data.manga), activity };
  return anilist;
}

function card(e, kind) {
  const m = e.media;
  const total = kind === "anime" ? m.episodes : m.chapters;
  const pct = total ? Math.min(100, (e.progress / total) * 100) : Math.min(92, 30 + e.progress / 4);
  const label = kind === "anime" ? "EP" : "CH.";
  let extra = "";
  if (kind === "anime" && m.nextAiringEpisode) {
    const days = Math.max(0, Math.round((m.nextAiringEpisode.airingAt - Date.now() / 1000) / 86400));
    extra = `<span class="airing">EP ${m.nextAiringEpisode.episode} airs ${days ? `in ${days}d` : "today"}</span>`;
  }
  return `
  <a class="media-panel" href="${esc(m.siteUrl)}" target="_blank" rel="noopener" style="--cover:${esc(m.coverImage.color || "#111")}">
    <div class="cover-wrap"><img src="${esc(m.coverImage.large)}" alt="" loading="lazy"></div>
    <div class="media-cap">
      <b>${esc(title(m))}</b>
      <div class="tonebar"><span style="width:${pct.toFixed(1)}%"></span></div>
      <span class="prog-sfx">${label} ${e.progress} / ${total ?? "??"}</span>
      ${extra}
      <span class="updated">updated ${ago(e.updatedAt)}</span>
    </div>
  </a>`;
}

const STATUS_VERB = { "watched episode": "watched EP", "read chapter": "read CH.", completed: "finished", "plans to watch": "plans to watch", "plans to read": "plans to read", dropped: "dropped", paused: "paused", rewatched: "rewatched", reread: "reread" };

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
    $("#al-stats").innerHTML = `
      <div class="big-stat"><b>${st.anime.count}</b><span>anime</span></div>
      <div class="big-stat"><b>${st.anime.episodesWatched.toLocaleString()}</b><span>episodes</span></div>
      <div class="big-stat"><b>${(st.anime.minutesWatched / 1440).toFixed(1)}</b><span>days watched</span></div>
      <div class="big-stat"><b>${st.manga.count}</b><span>manga</span></div>
      <div class="big-stat"><b>${st.manga.chaptersRead.toLocaleString()}</b><span>chapters</span></div>`;

    const genres = new Map();
    [...st.anime.genres, ...st.manga.genres].filter((g) => !SITE.hideGenres.includes(g.genre)).forEach((g) => genres.set(g.genre, (genres.get(g.genre) || 0) + g.count));
    const top = [...genres.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    const max = top[0]?.[1] || 1;
    $("#al-genres").innerHTML = top.length
      ? top.map(([g, c], i) => `
          <div class="genre" style="--s:${(1 + (c / max) * 0.9).toFixed(2)};--r:${(i % 2 ? 1 : -1) * (1 + (i % 3))}deg;--y:${(i % 3) * 3 - 3}px">
            <span class="genre-sfx">${esc(g)}!</span><small>${c} titles</small>
          </div>`).join("")
      : `<span class="muted">Genres show up once the list grows.</span>`;

    $("#al-activity").innerHTML = activity.length
      ? activity.map((a) => {
          const verb = STATUS_VERB[a.status] || a.status;
          const prog = a.progress ? ` ${esc(a.progress)}` : "";
          return `<li><span class="when">${ago(a.createdAt)}</span> ${esc(verb)}${prog}${prog ? " of" : ""} <a href="${esc(a.media.siteUrl)}" target="_blank" rel="noopener">${esc(title(a.media))}</a></li>`;
        }).join("")
      : `<li class="muted">No recent activity yet.</li>`;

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
    const left = a.media.episodes ? a.media.episodes - a.progress : null;
    lines.push(left ? `${title(a.media)}: ${left} episode${left === 1 ? "" : "s"} to go!` : `Currently binging ${title(a.media)}. Again.`);
  }
  if (lines.length) setTimeout(() => say(lines[Math.floor(Math.random() * lines.length)], undefined, { ambient: true }), 900);
}
