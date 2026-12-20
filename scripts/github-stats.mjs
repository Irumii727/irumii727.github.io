// Run from the project root with Node 22+. The scheduled run authenticates
// on the runner. Only the fields displayed on the site go into the snapshot.
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { SITE } from "../js/config.js";

const login = SITE.githubUser;
const headers = { Accept: "application/vnd.github+json" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(path) {
  const response = await fetch(`https://api.github.com/users/${login}${path}`, {
    headers, signal: AbortSignal.timeout(15000),
  });
  assert(response.ok, `GitHub returned ${response.status} for ${path || "profile"}`);
  return response.json();
}

function count(n) {
  assert(Number.isSafeInteger(n) && n >= 0, "Invalid GitHub count");
  return n;
}

// A failed request must never replace the previous good snapshot with zeros.
const user = await get("");
assert.equal(user.login.toLowerCase(), login.toLowerCase());
const recent = await get("/repos?type=owner&sort=pushed&per_page=6");
assert(Array.isArray(recent) && (user.public_repos === 0 || recent.length > 0));
const repos = recent.map(r => {
  assert(r.private === false && r.owner.login.toLowerCase() === login.toLowerCase());
  assert(/^[a-z0-9_.-]+$/i.test(r.name));
  return { name: r.name, description: r.description, language: r.language, stargazers_count: count(r.stargazers_count) };
});
const events = await get("/events/public?per_page=100");
assert(Array.isArray(events));

// Use Irumii's calendar day so the combo stays the same in every time zone.
const day = time => Math.floor((time + 8 * 3600000) / 86400000);
const days = new Set();
let pushes = 0;
for (const event of events) {
  const when = Date.parse(event.created_at);
  assert(event.public === true && Number.isFinite(when) && typeof event.type === "string");
  days.add(day(when));
  if (event.type === "PushEvent") pushes++;
}
const now = Date.now();
let current = day(now);
if (!days.has(current)) current--;
let combo = 0;
while (days.has(current - combo)) combo++;

const snapshot = {
  updatedAt: new Date(now).toISOString(),
  user: { login, public_repos: count(user.public_repos), followers: count(user.followers) },
  repos, events: events.length, activeDays: days.size, pushes, combo,
};
await writeFile(process.argv[2] || "github-stats.json", JSON.stringify(snapshot, null, 2) + "\n");
