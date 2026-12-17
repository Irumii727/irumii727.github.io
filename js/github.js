// =====================================================================
//  Ch.7 — High Scores: live GitHub stats as an arcade scoreboard.
//  Uses the public GitHub REST API (no key; 60 requests/hour per visitor).
// =====================================================================
import { SITE } from "./config.js";
import { $, esc, cachedJSON } from "./util.js";

const API = "https://api.github.com";
const get = (path) =>
  fetch(API + path, { headers: { Accept: "application/vnd.github+json" } }).then((r) => {
    if (!r.ok) throw new Error(`GitHub said ${r.status}`);
    return r.json();
  });

export let github = null;

export async function loadGitHub() {
  if (github) return github;
  const u = SITE.githubUser;
  github = await cachedJSON("github-stats", 10, async () => {
    const [user, repos, events] = await Promise.all([
      get(`/users/${u}`),
      get(`/users/${u}/repos?sort=pushed&per_page=6`),
      get(`/users/${u}/events/public?per_page=100`).catch(() => []),
    ]);
    return { user, repos, events };
  });
  return github;
}

const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/** Combo = days in a row (ending today or yesterday) with public GitHub activity. */
function combo(events) {
  const days = new Set(events.map((e) => dayKey(new Date(e.created_at))));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return { combo: n, activeDays: days.size };
}

export async function renderGitHub() {
  const box = $("#gh-board");
  try {
    const { user, repos, events } = await loadGitHub();
    const { combo: c, activeDays } = combo(events);
    const pushes = events.filter((e) => e.type === "PushEvent").length;
    const score = String(events.length * 100 + pushes * 250 + user.public_repos * 1000).padStart(8, "0");
    const rank = c >= 30 ? "SSS" : c >= 14 ? "S" : c >= 7 ? "A" : c >= 3 ? "B" : c >= 1 ? "C" : "—";

    box.innerHTML = `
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
          <a class="repo panel" href="${esc(r.html_url)}" target="_blank" rel="noopener">
            <b>${esc(r.name)}</b>
            <p>${esc(r.description || "No description yet.")}</p>
            <span class="mono">${esc(r.language || "—")} · ★ ${r.stargazers_count}</span>
          </a>`).join("")}
      </div>
      <h4 class="sfx-title small"><span class="plate">CONTRIBUTION CHART</span></h4>
      <img class="gh-chart" src="https://ghchart.rshah.org/e8202a/${esc(SITE.githubUser)}" alt="GitHub contribution chart" loading="lazy" onerror="this.remove()">
      <p class="muted small">Score = public activity + pushes + repos. The combo counts days in a row with public GitHub activity.</p>`;
  } catch (err) {
    box.innerHTML = `<p class="empty-panel">Scoreboard offline (${esc(err.message)}). <a href="https://github.com/${esc(SITE.githubUser)}" target="_blank" rel="noopener">See my GitHub →</a></p>`;
  }
}
