// Chapter 7 and the terminal share snapshots. No GitHub credentials or
// api.github.com requests are needed in a visitor's browser.
import { SITE } from "./config.js";
import { $, esc } from "./util.js";

const login = SITE.githubUser;
const profile = "https://github.com/" + login;
const remote = `https://raw.githubusercontent.com/${login}/${login.toLowerCase()}.github.io/github-stats/github-stats.json`;
const cacheKey = "irumii-high-scores-" + login;
const count = n => Number.isSafeInteger(n) && n >= 0;
const valid = d => d?.user?.login === login && Number.isFinite(Date.parse(d.updatedAt))
  && new Date(d.updatedAt).toISOString() === d.updatedAt
  && [d.user.public_repos, d.user.followers, d.events, d.pushes, d.activeDays, d.combo].every(count)
  && d.combo <= d.activeDays && d.activeDays <= d.events && d.pushes <= d.events
  && Array.isArray(d.repos) && d.repos.length <= 6 && (!d.user.public_repos || d.repos.length)
  && d.repos.every(r => r && typeof r.name === "string" && /^[a-z0-9_.-]+$/i.test(r.name)
    && count(r.stargazers_count) && (r.description === null || typeof r.description === "string")
    && (r.language === null || typeof r.language === "string"));

export let github = null;
let pending, checkedAt = 0;

function accept(data) {
  if (!valid(data) || (github && Date.parse(data.updatedAt) <= Date.parse(github.updatedAt))) return;
  github = data;
  try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
  if ($("#gh-board .score-row")) draw(data);
}

async function read(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(7000), cache: "no-cache" });
  if (!response.ok) throw new Error("Snapshot unavailable");
  const data = await response.json();
  if (!valid(data)) throw new Error("Invalid snapshot");
  accept(data);
}

// Show the first valid copy immediately. The newer one wins even when the
// bundled file arrives after the network response.
export async function loadGitHub() {
  if (!github) {
    try { accept(JSON.parse(localStorage.getItem(cacheKey))); } catch {}
  }
  if (!pending && (!github || Date.now() - checkedAt >= 15 * 60000)) {
    const requests = [read(remote)];
    if (!checkedAt || !github) requests.push(read("./github-stats.json"));
    checkedAt = Date.now();
    pending = Promise.any(requests).catch(() => {}).finally(() => { pending = null; });
  }
  if (!github) await pending;
  if (!github) throw new Error("No saved GitHub scores");
  return github;
}

function draw(data) {
  const box = $("#gh-board");
  const { user, repos, combo: c, activeDays, pushes, events, updatedAt } = data;
  const date = new Date(updatedAt).toLocaleString("en-US", {
    timeZone: "Asia/Manila", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  });
  const score = String(events * 100 + pushes * 250 + user.public_repos * 1000).padStart(8, "0");
  const rank = c >= 30 ? "SSS" : c >= 14 ? "S" : c >= 7 ? "A" : c >= 3 ? "B" : c >= 1 ? "C" : "-";

  box.innerHTML = `
    <div class="gh-sync mono">
      <span>Last updated <time datetime="${esc(updatedAt)}">${esc(date)} PHT</time></span>
      <a href="${profile}" target="_blank" rel="noopener">View GitHub ↗</a>
    </div>
    <div class="score-row">
      <div class="score-card main"><span>SCORE</span><b class="mono">${score}</b></div>
      <div class="score-card"><span>COMBO</span><b>${c}<small>days</small></b></div>
      <div class="score-card"><span>RANK</span><b>${rank}</b></div>
      <div class="score-card"><span>PUBLIC REPOS</span><b>${user.public_repos}</b></div>
      <div class="score-card"><span>ACTIVE DAYS</span><b>${activeDays}<small>recent</small></b></div>
      <div class="score-card"><span>PUSHES</span><b>${pushes}<small>recent</small></b></div>
    </div>
    <p class="combo-msg">${c ? `${c}-day combo! Don't drop it!` : "Combo broken… push a patch to start a new one!"}</p>
    <h4 class="sfx-title small"><span class="plate">RECENT REPOS</span></h4>
    <div class="repo-grid">
      ${repos.map((r) => `
        <a class="repo panel" href="${profile}/${esc(r.name)}" target="_blank" rel="noopener">
          <b>${esc(r.name)}</b>
          <p>${esc(r.description || "No description yet.")}</p>
          <span class="mono">${esc(r.language || "—")} · ★ ${r.stargazers_count}</span>
        </a>`).join("")}
    </div>
    <h4 class="sfx-title small"><span class="plate">CONTRIBUTION CHART</span></h4>
    <img class="gh-chart" src="https://ghchart.rshah.org/e8202a/${esc(SITE.githubUser)}" alt="GitHub contribution chart" loading="lazy">
    <a class="gh-chart-link" href="${profile}" target="_blank" rel="noopener" hidden>View contributions on GitHub ↗</a>
    <p class="muted small">Score = public activity + pushes + repos. The combo counts consecutive days of public activity in Philippine time.</p>`;
  $(".gh-chart", box).addEventListener("error", e => {
    e.target.hidden = true;
    $(".gh-chart-link", box).hidden = false;
  });
}

export async function renderGitHub() {
  try {
    draw(await loadGitHub());
  } catch {
    $("#gh-board").innerHTML = `<p class="empty-panel">Couldn't load saved scores. <a href="${profile}" target="_blank" rel="noopener">View GitHub ↗</a></p>`;
  }
}

// Chapters are mounted once. Check for newer scores on long visits and returns.
function refreshBoard() {
  if (!document.hidden && !$("#app").hidden && !$("#ch7").hidden) {
    if (github) loadGitHub();
    else renderGitHub();
  }
}
document.addEventListener("visibilitychange", refreshBoard);
new MutationObserver(refreshBoard).observe($("#ch7"), { attributeFilter: ["hidden"] });
setInterval(refreshBoard, 15 * 60000);
