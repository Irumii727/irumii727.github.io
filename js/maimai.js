// Keeps the maimai numbers fresh. scripts/maimai.mjs publishes a snapshot on the maimai-data branch;
// what is written in js/config.js stays as the fallback until there is a newer one.
import { SITE } from "./config.js";

const data = "https://raw.githubusercontent.com/Irumii727/irumii727.github.io/maimai-data/";
const jackets = "https://raw.githubusercontent.com/zvuc/otoge-db/master/maimai/jacket/";
let loading;

const count = (n) => Number.isInteger(n) && n >= 0;
const day = (d) => /^\d{4}-\d\d-\d\d$/.test(d);
const chart = (c) => Array.isArray(c) && typeof c[0] === "string" && typeof c[1] === "string" && [c[3], c[4], c[5]].every(Number.isFinite)
  && [c[2], c[6], c[7], c[8]].every((x) => typeof x === "string") && /^\w*$/.test(c[7]);

function apply(live) {
  const m = SITE.maimai, best = live.best50;
  const today = new Date(live.updatedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });
  if (!count(live.rating) || !count(live.plays) || live.plays < m.plays) return false;

  const bundled = new Set([...m.best50.fresh, ...m.best50.past].map((c) => c[7]));
  if (best?.fresh?.length && best.past?.length && [...best.fresh, ...best.past].every(chart)) {
    // jackets that came with the site load from here, new ones from otoge-db
    const shown = (c) => [...c.slice(0, 7), !c[7] || bundled.has(c[7]) ? c[7] : jackets + c[7] + ".png", c[8]];
    m.best50 = { date: today, fresh: best.fresh.map(shown), past: best.past.map(shown) };
  }
  m.rating = live.rating;
  m.plays = live.plays;

  // photos I added by hand keep their own captions
  const known = new Set(m.album.map((p) => [p.date, p.song, p.diff].join("|")));
  const fresh = (Array.isArray(live.album) ? live.album : []).filter((p) => day(p?.date) && /^\w+$/.test(p.id) && typeof p.song === "string"
    && typeof p.diff === "string" && !m.hidePhotos.includes(p.id) && !known.has([p.date, p.song, p.diff].join("|")));
  m.album = [...m.album, ...fresh.map((p) => ({ ...p, src: data + "photos/" + p.id + ".jpg" }))].sort((a, b) => a.date.localeCompare(b.date));

  const card = SITE.games.find((g) => /maimai/i.test(g.title));
  if (card) {
    card.rank = String(live.rating);
    const set = (label, value) => { const f = card.facts.find(([k]) => k === label); if (f) f[1] = value; };
    set("Total plays", String(live.plays));
    if (count(live.stars)) set("Stars", "★ " + live.stars);
    if ([live.sssp, live.sss, live.fc].every(count)) set("SSS+ / SSS / FC", [live.sssp, live.sss, live.fc].join(" / "));
    const top = [...m.best50.fresh, ...m.best50.past].sort((a, b) => b[4] - a[4])[0];
    set("Best score", `${top[0]} · ${top[4].toFixed(4)}% ${top[4] >= 100.5 ? "SSS+" : ""}`.trim());
  }
  return true;
}

/** Resolves to true when newer numbers replaced the ones in config.js. Only loads once. */
export function freshMaimai() {
  loading ??= fetch(data + "maimai.json", { credentials: "omit", cache: "no-cache", signal: AbortSignal.timeout(6000) })
    .then((r) => (r.ok ? r.json() : null)).then((live) => !!live && apply(live)).catch(() => false);
  return loading;
}
