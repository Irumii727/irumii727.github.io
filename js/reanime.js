import { startReAnimeFeed } from "./reanime-feed.js";
import { SITE } from "./config.js";
import { $, esc } from "./util.js";

const remote = "https://raw.githubusercontent.com/Irumii727/irumii727.github.io/reanime-stats/reanime.json";
const fmt = (n) => n.toLocaleString("en-US");
const periods = { 30: "30 days", 90: "90 days", 365: "1 year" };

function stats(data, length) {
  const p = data.periods[length];
  const minutes = Math.floor(p.secs / 60);
  const duration = `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
  const metrics = [
    ["Watch time", duration], ["Episodes", fmt(p.eps)], ["Anime", fmt(p.anime)],
    ["Completed", fmt(p.done)], ["Comments", fmt(p.cmt)], ["Active days", `${p.active}/${length}`],
  ];
  const peak = Math.max(1, ...p.bars);
  const step = { 30: "day", 90: "3 days", 365: "week" }[length];
  const genres = p.genres.filter(g => !SITE.hideGenres.includes(g.name));
  return `
    <dl class="ra-metrics">
      ${metrics.map(([label, n]) => `<div><dt>${label}</dt><dd>${esc(n)}</dd></div>`).join("")}
    </dl>
    <div class="ra-trend">
      <div class="ra-plot" role="img" aria-label="Episodes per ${step} over the last ${periods[length]}, oldest first. ${esc(p.bars.join(", "))}">
        ${p.bars.map(n => `<i style="height:${100 * n / peak}%" title="${esc(n)} episodes"></i>`).join("")}
      </div>
      <div class="ra-caption">Episodes per ${step} · ${esc(p.rew)} rewatched · ${esc(p.post)} posts</div>
    </div>
    ${genres.length ? `<div class="ra-genres">Top genres by episode
      ${genres.map(g => `<span>${esc(g.name)} <b>${esc(g.eps)}</b></span>`).join("")}
    </div>` : ""}`;
}

function profile(data) {
  const total = Object.values(data.library).reduce((a, b) => a + b, 0);
  return `
    <div class="life-hero ra-level">
      <div class="life-big"><span>LEVEL</span><b>${esc(data.level)}</b></div>
      <div class="ra-track"><i style="width:${Math.min(100, data.xp / data.goal * 100)}%"></i></div>
      <div class="mono">${esc(fmt(data.xp))} / ${esc(fmt(data.goal))} XP</div>
      <div>${esc(data.streak)}-day streak · best ${esc(data.best)}</div>
    </div>
    <div class="ra-library">
      <strong>Library · ${esc(fmt(total))} titles</strong>
      ${Object.entries(data.library).filter(([, n]) => n).map(([k, n]) =>
        `<span>${esc(k)} <b>${esc(n)}</b></span>`).join("")}
    </div>`;
}

export async function renderReAnime() {
  const box = $("#reanime");
  startReAnimeFeed();
  let data, length = 30;
  const paint = (next) => {
    if (data && (next.updatedAt || next.today) < (data.updatedAt || data.today)) return;
    const date = new Date(next.today).toLocaleDateString("en-US", {
      timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
    });
    const summary = profile(next);
    const content = stats(next, length);
    data = next;
    $(".ra-profile", box).innerHTML = summary;
    $(".ra-period", box).innerHTML = content;
    $("time", box).dateTime = data.today;
    $("time", box).textContent = "As of " + date;
    $(".ra-grid", box).hidden = false;
    $(".ra-controls", box).hidden = false;
  };
  const buttons = box.querySelectorAll("[data-days]");
  buttons.forEach(button => button.addEventListener("click", () => {
    length = Number(button.dataset.days);
    buttons.forEach(b => b.setAttribute("aria-pressed", b === button));
    $(".ra-period", box).innerHTML = stats(data, length);
  }));

  // Pages and the stats branch deploy independently. Keep the bundled snapshot
  // usable if the public profile, scheduled job or raw GitHub host is down.
  const read = async (url) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Stats unavailable");
    return response.json();
  };
  try { paint(await read("./reanime.json")); } catch {}
  try { paint(await read(remote)); } catch {}
  if (!data) $("time", box).textContent = "Stats unavailable";
}
