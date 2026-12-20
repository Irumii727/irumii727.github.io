// Public Re:Anime events and presence are independent of the twice-daily totals.
import { setAnimeRoom } from "./presence.js";
import { $, ago, esc } from "./util.js";

const origin = "https://reanime.cz";
const profile = origin + "/@Irumii/activity";

async function get(path) {
  const response = await fetch(origin + "/api/v1/" + path, {
    credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error("Re:Anime unavailable");
  return response.json();
}

function cover(url) {
  if (!/^https:\/\/(?:s4\.anilist\.co|image\.tmdb\.org)\//.test(url)) return "";
  return `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}">`;
}

function eventRow(item) {
  const { kind, anime, episode, time, link } = item;
  const date = Date.parse(time);
  if (!Number.isFinite(date)) return "";
  const href = /^\/(watch|anime|community)\//.test(link) ? origin + link : profile;
  const title = anime?.title || item.post?.title || "Re:Anime";
  const labels = {
    watched: "Watched", rewatched: "Rewatched", rated: `Rated ${item.score}/10`,
    list: `List · ${String(item.folder || "updated").toLowerCase()}`, post: "Posted",
  };
  const ep = episode ? `<b class="act-prog">EP ${esc(episode)}</b>` : "";
  const stamp = `<time class="act-when" datetime="${esc(time)}" title="${esc(new Date(date).toLocaleString())}">${ago(date / 1000)}</time>`;
  const attrs = `href="${esc(href)}" target="_blank" rel="noopener noreferrer"`;
  if (kind === "comment") {
    const excerpt = item.spoiler || item.isSpoiler ? "Spoiler · Open on Re:Anime" : item.excerpt || "View comment";
    return `<li><a class="ra-comment" ${attrs}>
      <q>${esc(excerpt)}</q>
      <span class="ra-byline"><strong>${esc(title)} ${ep}</strong>${stamp}</span>
    </a></li>`;
  }
  return `<li class="act">
    <span class="act-cover" aria-hidden="true">${cover(anime?.cover) || "✎"}</span>
    <div class="act-body">
      <span class="act-verb">${esc(labels[kind] || kind)} ${ep}</span>
      <a class="act-title" ${attrs}>${esc(title)}</a>
    </div>${stamp}
  </li>`;
}

function feed(selector, size) {
  const panel = $(selector);
  const list = $("ul", panel), more = $("button", panel);
  let rows = [], visible = size;
  function render() {
    list.innerHTML = rows.slice(0, visible).join("") || '<li class="muted">No recent entries.</li>';
    more.hidden = rows.length <= size;
    more.textContent = visible >= rows.length ? "Show less" : "Show more";
  }
  more.onclick = () => {
    visible = visible >= rows.length ? size : visible + size;
    render();
    if (visible === size) panel.scrollIntoView({ block: "nearest" });
  };
  return items => {
    if (!items) {
      list.innerHTML = `<li class="muted">Feed unavailable. <a href="${profile}" target="_blank" rel="noopener">View on Re:Anime ↗</a></li>`;
      more.hidden = true;
      return;
    }
    rows = items.map(eventRow).filter(Boolean);
    render();
  };
}

// Only a positive watch_user response can light the banner. Never infer
// playback or the current episode from a completed watch or a list entry.
function watchPresence() {
  const banner = $("#ra-live");
  let socket, deadline, retry, check, current;
  function clear() {
    current = null;
    setAnimeRoom(null);
    banner.hidden = true;
    banner.replaceChildren();
  }
  async function show(slug) {
    if (slug && slug === current) return;
    clear();
    if (typeof slug !== "string" || !/^[a-z0-9][a-z0-9-]{1,240}$/i.test(slug)) return;
    current = slug;
    try {
      const meta = await get(`anime/${slug}/meta`);
      if (slug !== current) return;
      const title = meta.title.english || meta.title.user_preferred || meta.title.romaji;
      if (!title) throw new Error("No title");
      banner.href = origin + "/anime/" + slug;
      banner.innerHTML = `${cover(meta.cover_image?.large)}
        <span class="ra-info"><span class="ra-on">Watching now · Re:Anime</span><strong>${esc(title)}</strong>
          <span class="ra-playback dc-progress mono" aria-live="off" hidden>
            <span class="ra-position"></span><progress aria-label="Episode progress"></progress><span class="ra-duration"></span>
          </span>
        </span>
        <span aria-hidden="true">↗</span>`;
      setAnimeRoom({ slug, titles: Object.values(meta.title).filter(t => typeof t === "string" && t) });
      banner.hidden = false;
    } catch { if (slug === current) clear(); }
  }
  function stop() {
    clearTimeout(retry);
    clearTimeout(deadline);
    clearInterval(check);
    const old = socket;
    socket = null;
    old?.close();
    clear();
  }
  function reconnect() {
    stop();
    retry = setTimeout(connect, 30000);
  }
  function connect() {
    if (!window.WebSocket) return;
    try { socket = new WebSocket("wss://realtime.reanime.cz/ws"); }
    catch { return; }
    const ws = socket;
    deadline = setTimeout(reconnect, 15000);
    const request = () => {
      if (ws.readyState !== WebSocket.OPEN) return reconnect();
      ws.send(JSON.stringify({ event: "watch_user", data: { username: "irumii" } }));
      clearTimeout(deadline);
      deadline = setTimeout(reconnect, 15000);
    };
    ws.onopen = () => {
      if (socket !== ws) return;
      request();
      check = setInterval(request, 60000);
    };
    ws.onmessage = ({ data }) => {
      if (socket !== ws) return;
      let event;
      try { event = JSON.parse(data); } catch { return; }
      const status = event?.data;
      if (event?.event !== "user_watching" || String(status?.username).toLowerCase() !== "irumii") return;
      clearTimeout(deadline);
      show(status.online && status.rooms?.[0]);
    };
    ws.onclose = () => { if (socket === ws) reconnect(); };
  }
  connect();
  return stop;
}

export function startReAnimeFeed() {
  if (!$("#ra-live") || !$("#ra-recent") || !$("#ra-comments")) return;
  const chapter = $("#ch1"), app = $("#app");
  const activity = feed("#ra-recent", 5), comments = feed("#ra-comments", 3);
  let stopPresence, interval, lastRead = 0, loading = false;
  async function refresh() {
    if (loading || Date.now() - lastRead < 60000) return;
    loading = true;
    try {
      const { items } = await get("public/Irumii/activity?limit=50");
      activity(items.filter(item => item.kind !== "comment"));
      comments(items.filter(item => item.kind === "comment"));
      lastRead = Date.now();
    } catch {
      activity(null);
      comments(null);
    } finally { loading = false; }
  }
  function stop() {
    stopPresence?.();
    stopPresence = null;
    clearInterval(interval);
  }
  function sync() {
    if (chapter.hidden || app.hidden || document.hidden) return stop();
    if (stopPresence) return;
    stopPresence = watchPresence();
    refresh();
    interval = setInterval(refresh, 120000);
  }
  const observer = new MutationObserver(sync);
  for (const el of [chapter, app]) observer.observe(el, { attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", sync);
  sync();
}
