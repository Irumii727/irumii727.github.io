// Read only public activity totals. The page's JSON uses indexes into a table.
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const res = await fetch("https://reanime.cz/@Irumii/activity/__data.json", {
  signal: AbortSignal.timeout(20000),
});
assert(res.ok, `Re:Anime returned HTTP ${res.status}`);
const table = (await res.json()).nodes.at(-1).data;
const record = (ref) => Object.fromEntries(
  Object.entries(table[ref]).map(([key, index]) => [key, table[index]])
);
const { user, stats, folderCounts } = table[0];
assert.equal(record(user).username, "Irumii");
const { days, today, ranges, success } = record(stats);
assert.equal(success, true);
assert.match(today, /^\d{4}-\d{2}-\d{2}$/);
assert(Math.abs(Date.now() - Date.parse(today)) < 2 * 86400000, "Stale activity page");

function count(n) {
  assert(Number.isSafeInteger(n) && n >= 0, "Unexpected counter");
  return n;
}
const lv = record(table[stats].level);
const folders = record(folderCounts);
const library = {};
for (const key of ["Watching", "Rewatching", "Completed", "Planning", "Paused", "Dropped"]) {
  library[key] = count(folders[key.toUpperCase()]);
}
assert.equal(Object.values(library).reduce((a, b) => a + b), folders.All);

function period(length) {
  const range = record(ranges[length]);
  const totals = { secs: 0, eps: 0, rew: 0, done: 0, cmt: 0, post: 0, active: 0 };
  const bars = [];
  const step = length === 365 ? 7 : length === 90 ? 3 : 1;
  for (let i = length - 1; i >= 0; i--) {
    const date = new Date(Date.parse(today) - i * 86400000).toISOString().slice(0, 10);
    const day = days[date] === undefined ? {} : record(days[date]);
    for (const key of ["secs", "eps", "rew", "done", "cmt", "post"]) {
      totals[key] += count(day[key] ?? 0);
    }
    if (days[date] !== undefined) totals.active++;
    const bin = Math.floor(i / step);
    bars[bin] = (bars[bin] || 0) + (day.eps || 0);
  }
  const genres = range.genres.slice(0, 3).map((ref) => {
    const { name, eps } = record(ref);
    assert(typeof name === "string" && name.length <= 60);
    return { name, eps: count(eps) };
  });
  return { ...totals, anime: count(range.anime), genres, bars: bars.reverse() };
}
const data = {
  updatedAt: new Date().toISOString(),
  today, level: count(lv.level), streak: count(lv.streakDays), best: count(lv.bestStreak),
  // Re:Anime displays 100 XP per internal point.
  xp: count(lv.xpIntoLevel) * 100, goal: count(lv.xpLevelCost) * 100,
  library, periods: { 30: period(30), 90: period(90), 365: period(365) },
};
await writeFile(process.argv[2] || "reanime.json", JSON.stringify(data, null, 2) + "\n");
