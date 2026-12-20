// One public Lanyard subscription for the profile, music and game chapters.
// Only show selected activity fields from supported apps.
import { SITE } from "./config.js";
import { $, $$, esc } from "./util.js";
import { say } from "./mascot.js";

const id = SITE.discordId;
const statuses = { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" };
const key = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const titles = [...SITE.games, ...SITE.honorary];
const apps = { reanime: "Re:Anime", visualstudiocode: "VS Code", vscode: "VS Code" };

function matchGame(name) {
  const k = key(name);
  if (!k) return;
  return titles.find(game => game.title.split(" / ").some(part => key(part) === k)
    || (k.startsWith("danganronpa") && game.title.startsWith("Danganronpa"))
    || (k === "osulazer" && game.title === "osu!")
    || (k.includes("projectdiva") && game.title.includes("Project DIVA")));
}

// ReAnime's PreMiD app sets type 3 only on watch pages. A browsing timer
// has no end time and is never used to infer a position in an episode.
function episodeFrom(activities) {
  const a = activities.find(a => a.application_id === "1507679791053144114" && a.type === 3);
  if (!a || !a.details || a.details === "Watching Anime") return;
  const number = a.state?.match(/^(?:Watching\s+)?(?:Episode|Ep\.?)\s*(\d+(?:\.\d+)?)(?!\d)/i)?.[1]
    || a.assets?.large_text?.match(/\bEpisode\s+(\d+(?:\.\d+)?)\b/i)?.[1];
  if (!number) return;
  const language = a.state?.match(/\|\s*(SUB|DUB)\s*$/i)?.[1]?.toUpperCase();
  const paused = a.assets?.small_text === "Paused";
  const { start, end } = a.timestamps || {};
  const now = Date.now();
  if (Number.isFinite(end) && end <= now && !paused) return;
  const episode = { title: a.details, number, paused, language };
  if (!paused && Number.isFinite(start) && Number.isFinite(end) && start <= now && now < end && end - start < 43200000) {
    episode.start = start;
    episode.end = end;
  }
  return episode;
}

const titleKey = title => title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const episodeLabel = e => (e.paused ? "Paused" : "Watching") + " episode " + e.number + (e.language ? " · " + e.language : "");
let room;

// Both public signals can arrive in either order. Drop the episode details on a
// mismatch, for example when switching from one series to another.
export function setAnimeRoom(next) {
  room = next;
  paintEpisode();
}

function paintEpisode() {
  if (!room) return;
  const banner = $("#ra-live");
  const episode = presence?.episode;
  const match = episode && room.titles.some(t => titleKey(t) === titleKey(episode.title));
  $(".ra-on", banner).textContent = (match ? episodeLabel(episode) : "Watching now") + " · Re:Anime";
  banner.href = match ? "https://reanime.cz/watch/" + room.slug + "?ep=" + episode.number
    : "https://reanime.cz/anime/" + room.slug;
  const progress = $(".ra-playback", banner);
  progress.hidden = !match || !episode.end;
  if (!progress.hidden) {
    $("progress", progress).max = episode.end - episode.start;
    $(".ra-duration", progress).textContent = clock(episode.end - episode.start);
    updateEpisodeTime(episode, Date.now());
  }
}

function updateEpisodeTime(episode, now) {
  const elapsed = Math.max(0, now - episode.start);
  const progress = $(".ra-playback:not([hidden])");
  if (progress) {
    $("progress", progress).value = elapsed;
    $(".ra-position", progress).textContent = clock(elapsed);
  }
  const position = $("#dc-position-anime");
  if (position) position.textContent = clock(elapsed) + " / " + clock(episode.end - episode.start);
}

// YouTube Music's PreMiD activity. Accept playback only, never browsing
// details or links to an arbitrary site. Keep the cover behind Discord's proxy.
function youtubeMusic(activities) {
  const item = activities.find(a => a.application_id === "463151177836658699"
    && a.type === 2 && a.name === "YouTube Music");
  if (!item || typeof item.details !== "string" || !item.details.trim()) return;
  const { assets = {}, timestamps } = item;
  const paused = assets?.small_text === "Paused";
  const video = item.details_url?.match(/^https:\/\/music\.youtube\.com\/watch\?v=([\w-]{11})(?:[&#]|$)/)?.[1];
  if (!paused && assets?.small_text !== "Playing" && !video) return;

  const song = item.details.trim();
  const artist = typeof item.state === "string" ? item.state.trim() : "";
  const album = typeof assets?.large_text === "string" ? assets.large_text.trim() : "";
  const cover = assets?.large_image;
  const art = /^mp:external\/[\w-]+\/https\/(?:yt\d+\.googleusercontent\.com|lh\d+\.googleusercontent\.com|i\.ytimg\.com|i\d+\.ytimg\.com|yt\d+\.ggpht\.com)\/[\w.=%/-]+$/.test(cover)
    ? "https://media.discordapp.net/" + cover.slice(3) : null;
  const url = "https://music.youtube.com/" + (video ? "watch?v=" + video
    : "search?q=" + encodeURIComponent((song + " " + artist).trim()));
  const track = { service: "YouTube Music", song, artist, album, art, url, paused };
  const { start, end } = timestamps || {};
  const now = Date.now();
  if (!paused && Number.isFinite(end) && end <= now) return;
  if (!paused && Number.isFinite(start) && Number.isFinite(end) && start <= now && now < end) {
    track.start = start;
    track.end = end;
  }
  return track;
}

function readPresence(data) {
  const user = data?.discord_user;
  const status = data?.discord_status;
  if (user?.id !== id || !Object.hasOwn(statuses, status)) return null;
  const result = { username: user.username, avatar: user.avatar, status };
  if (status === "offline") return result;

  result.episode = episodeFrom(data.activities || []);
  for (const item of data.activities || []) {
    if (item.type !== 0 || typeof item.name !== "string") continue;
    const game = matchGame(item.name);
    const extra = SITE.discordGames.find(name => key(name) === key(item.name));
    const app = Object.hasOwn(apps, key(item.name)) ? apps[key(item.name)] : null;
    if (result.episode && app === "Re:Anime") continue;
    if (!game && !extra && !app) continue;
    const start = item.timestamps?.start;
    result.activity = {
      name: game ? item.name : extra || app, game, playing: !!(game || extra),
      start: Number.isFinite(start) && start > 1e12 && start <= Date.now() ? start : null,
    };
    if (result.activity.playing) break;
  }
  const youtube = youtubeMusic(data.activities || []);
  const s = data.spotify;
  if (data.listening_to_spotify && s?.song && /^[a-zA-Z0-9]+$/.test(s.track_id || "")) {
    const { start, end } = s.timestamps || {};
    if (Number.isFinite(start) && Number.isFinite(end) && end > start && end > Date.now()) {
      const art = /^https:\/\/i\.scdn\.co\/image\/[a-z0-9]+$/i.test(s.album_art_url) ? s.album_art_url : null;
      result.track = { service: "Spotify", song: s.song, artist: s.artist, art, start, end, url: "https://open.spotify.com/track/" + s.track_id };
    }
  }
  if (youtube && (!youtube.paused || !result.track)) result.track = youtube;
  return result;
}

const image = src => src ? `<img alt="" src="${esc(src)}" referrerpolicy="no-referrer">` : "";
const timer = activity => activity.start ? '<span class="dc-clock mono" data-elapsed></span>' : "";
const clock = ms => {
  const n = Math.max(0, Math.floor(ms / 1000));
  const pad = x => String(x).padStart(2, "0");
  return (n >= 3600 ? Math.floor(n / 3600) + ":" : "") + pad(Math.floor(n / 60) % 60) + ":" + pad(n % 60);
};

function musicCard(track, compact = false) {
  const { service, song, artist, album, art, url, start, end, paused } = track;
  const label = paused ? "Paused · " + service : "Listening on " + service;
  const subtitle = [artist, !compact && album !== song && album !== artist && album].filter(Boolean).join(" · ");
  const link = compact ? 'href="#ch3"' : `href="${esc(url)}" target="_blank" rel="noopener noreferrer"`;
  return `<a class="dc-track ${compact ? "dc-row" : "dc-banner"}" ${link}>
    <span class="dc-cover" aria-hidden="true">♪${image(art)}</span>
    <div class="dc-info">
      <span class="dc-label">
        <span class="dc-eq${paused ? " paused" : ""}" aria-hidden="true"><i></i><i></i><i></i></span>
        ${esc(label)} ${compact ? "→" : "↗"}
      </span>
      <strong>${esc(song)}</strong>
      ${subtitle ? `<span class="dc-artist">${esc(subtitle)}</span>` : ""}
      ${end ? `<div class="dc-progress mono"><span class="dc-position">${clock(Date.now() - start)}</span>
        <progress aria-label="Song progress" max="${end - start}"></progress>
        <span>${clock(end - start)}</span></div>` : ""}
    </div>
  </a>`;
}

function profile(p, message) {
  if (!p) return `<span class="dc-label">Discord</span><strong>${message}</strong>`;
  const { status, avatar, username, activity, track, episode } = p;
  const src = /^(a_)?[0-9a-f]{32}$/i.test(avatar) ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png?size=128` : "";
  return `<div class="dc-user">
    ${image(src)}
    <div><span class="dc-label">Discord</span><strong>@${esc(username)}</strong>
      <span class="dc-status mono" data-status="${status}">${statuses[status]}</span>
    </div>
  </div>
  ${activity ? `<div class="dc-row">
    <span class="dc-label">${activity.playing ? "Playing" : "Using"} ${timer(activity)}</span>
    <strong>${esc(activity.name)}</strong>
  </div>` : ""}
  ${episode ? `<a href="#ch1" class="dc-row dc-episode">
    <span class="dc-label">${esc(episodeLabel(episode))}</span><strong>${esc(episode.title)}</strong>
    ${episode.end ? '<small id="dc-position-anime" class="mono"></small>' : ""}
  </a>` : ""}
  ${track ? musicCard(track, true) : ""}`;
}

let presence, chapter, tick, reaction, lastLine, lastSpoken = 0;
function updateTime() {
  const { activity, track, episode } = presence || {};
  const now = Date.now();
  if (episode?.end) {
    if (now >= episode.end) {
      delete presence.episode;
      paint();
      return;
    }
    updateEpisodeTime(episode, now);
  }
  if (activity?.start) $$("[data-elapsed]").forEach(el => el.textContent = clock(now - activity.start));
  if (!track?.end) return;
  if (now >= track.end) {
    delete presence.track;
    paint();
    return;
  }
  $$(".dc-track .dc-progress").forEach(row => {
    const bar = $("progress", row);
    bar.value = Math.max(0, now - track.start);
    $(".dc-position", row).textContent = clock(bar.value);
  });
}

function react(activity, track) {
  clearTimeout(reaction);
  if (!chapter || chapter === "ch1") return;
  let line;
  if (track && !track.paused && (chapter === "ch3" || !activity)) line = `Irumii's got ${track.service} on. I'll take the air guitar part!`;
  else if (activity && chapter !== "ch3" && (chapter !== "ch4" || activity.playing)) {
    line = ({
      valorant: "If I stand still long enough, does that count as holding an angle?",
      osu: "I tried to follow one slider. I need a nap.",
      osulazer: "I tried to follow one slider. I need a nap.",
      minecraft: "One more block, he said three hours ago.",
      reanime: "Irumii's on Re:Anime. I'm on spoiler patrol!",
      vscode: "Irumii's in VS Code. I hope he's giving me a new hat.",
    })[key(activity.name)] || `Irumii's playing ${activity.name}. Save me a spot!`;
  } else if (presence?.status === "offline" && chapter === "ch2") {
    line = "Irumii's offline. I'm in charge of the book!";
  }
  if (!line || line === lastLine || Date.now() - lastSpoken < 45000) return;
  function speak() {
    if ($("#bubble.show")) { reaction = setTimeout(speak, 1500); return; }
    say(line, 4300, { ambient: true });
    lastLine = line;
    lastSpoken = Date.now();
  }
  reaction = setTimeout(speak, 1800);
}

function paint(message = "Status unavailable") {
  clearInterval(tick);
  const { activity, track, episode } = presence || {};
  const card = $("#dc-profile"), music = $("#dc-music"), game = $("#dc-playing");
  if (card) card.innerHTML = profile(presence, message);
  if (music) {
    music.hidden = !track;
    music.innerHTML = track ? musicCard(track) : "";
  }
  $$(".dc-cover img").forEach(img => img.addEventListener("error", () => img.remove(), { once: true }));
  if (game) {
    game.hidden = !activity?.playing;
    game.innerHTML = activity?.playing ? `<div class="dc-banner">
      ${image(activity.game?.image)}<div class="dc-info">
        <span class="dc-label">Playing now · Discord ${timer(activity)}</span>
        <strong>${esc(activity.name)}</strong>
      </div></div>` : "";
    $$("[data-game]").forEach(el => el.classList.toggle("dc-active", el.dataset.game === activity?.game?.title));
  }
  paintEpisode();
  if (episode?.end || track?.end || activity?.start) {
    tick = setInterval(updateTime, 1000);
    updateTime();
  }
  react(activity || (episode ? { name: "Re:Anime" } : null), track);
}

let socket, heartbeat, timeout, retry, fallback;
function disconnect() {
  clearInterval(heartbeat);
  clearTimeout(timeout);
  clearTimeout(retry);
  fallback?.abort();
  const old = socket;
  socket = null;
  old?.close();
  presence = null;
  paint();
}

function connect() {
  const fail = async () => {
    disconnect();
    retry = setTimeout(connect, 30000);
    // A read-only request keeps the card useful when WebSockets are blocked.
    const controller = fallback = new AbortController();
    try {
      const res = await fetch("https://api.lanyard.rest/v1/users/" + id, {
        credentials: "omit", cache: "no-store", signal: controller.signal,
      });
      const json = await res.json();
      if (controller.signal.aborted || !json.success) return;
      presence = readPresence(json.data);
      paint();
    } catch { /* Stay unavailable instead of claiming the user is offline. */ }
  };
  fallback?.abort();
  try { socket = new WebSocket("wss://api.lanyard.rest/socket"); }
  catch { return fail(); }
  const ws = socket;
  timeout = setTimeout(fail, 12000);
  ws.onclose = () => { if (socket === ws) fail(); };
  ws.onmessage = ({ data }) => {
    if (socket !== ws) return;
    let event;
    try { event = JSON.parse(data); } catch { return; }
    if (event.op === 1) {
      const interval = event.d?.heartbeat_interval;
      if (!(interval >= 1000 && interval <= 120000)) return fail();
      ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: id } }));
      clearInterval(heartbeat);
      heartbeat = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
      }, interval);
    } else if (event.op === 0 && ["INIT_STATE", "PRESENCE_UPDATE"].includes(event.t)) {
      clearTimeout(timeout);
      presence = readPresence(event.d);
      paint();
    }
  };
}

export function initPresence() {
  const app = $("#app");
  const pages = ["ch1", "ch2", "ch3", "ch4"].map(name => $("#" + name));
  function setChapter(next) {
    if (chapter === next) return;
    const wasActive = !!chapter;
    chapter = next;
    if (!next) return disconnect();
    paint(wasActive ? "Status unavailable" : "Connecting…");
    if (!wasActive) connect();
  }
  function sync() {
    const page = pages.find(el => !el.hidden);
    setChapter(document.hidden || app.hidden ? undefined : page?.id);
  }
  const observer = new MutationObserver(sync);
  for (const el of [app, ...pages]) observer.observe(el, { attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", () => setChapter());
  window.addEventListener("pageshow", sync);
  sync();
}
