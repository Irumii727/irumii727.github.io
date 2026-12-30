// Reads my own maimai DX NET pages (international) and writes one public snapshot for the site.
// Usage: node scripts/maimai.mjs <output folder>     needs SEGA_CLAL (the login cookie) in the environment
// maimai DX NET has no public API, so this signs in like a browser. It only reads pages: it changes nothing on the account.
// Page layout notes come from minty99/maistats and rezaa-cmV6YWE/performai-api (MIT).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { SITE } from "../js/config.js";

const NET = "https://maimaidx-eng.com/maimai-mobile/";
const GATE = "https://lng-tgk-aime-gw.am-all.net/common_auth/login";
const SONGS = "https://raw.githubusercontent.com/zvuc/otoge-db/master/maimai/";
const DIFFS = { basic: "BASIC", advanced: "ADVANCED", expert: "EXPERT", master: "MASTER", remaster: "Re:MASTER", utage: "UTAGE" };
const CONST = { BASIC: "lev_bas", ADVANCED: "lev_adv", EXPERT: "lev_exp", MASTER: "lev_mas", "Re:MASTER": "lev_remas" };

// ---------------- reading the pages ----------------
const decode = (s) => s.replace(/<[^>]*>/g, "").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
const first = (html, re) => html.match(re)?.[1];
const number = (s) => (s === undefined ? undefined : Number(s.replace(/,/g, "")));
const kind = (html) => (/music_standard\.png/.test(html) ? "STD" : "DX");
const chartKey = (c) => [c.song, c.diff, c.type].join("|");

export function parsePlayer(html) {
  const total = (icon) => number(first(html, new RegExp(`music_icon_${icon}\\.png[^>]*>\\s*</div>\\s*<div class="musiccount_counter_block[^"]*">([\\d,]+)/`)));
  const player = {
    rating: number(first(html, /class="rating_block">(\d+)</)),
    plays: number(first(html, /total play count：([\d,]+)/)),
    stars: number(first(html, /icon_star\.png[^>]*>\s*×([\d,]+)/)),
    sssp: total("sssp"), sss: total("sss"), fc: total("fc"),
  };
  if (!player.rating || !player.plays) throw new Error("The player page looks different from usual. Nothing was changed.");
  return player;
}

/** The game's own "Songs for Rating" page: [new, old]. */
export function parseBest(html) {
  const parts = html.split(/<div class="screw_block[^>]*>/).slice(1);
  const pick = (name) => parts.find((p) => p.startsWith(name)) || "";
  const read = (part) => part.split(/<div class="music_(?=[a-z]+_score_back)/).slice(1).map((b) => ({
    song: decode(first(b, /music_name_block[^>]*>([\s\S]*?)<\/div>/) || ""),
    diff: DIFFS[first(b, /^([a-z]+)_score_back/)],
    type: kind(b),
    level: decode(first(b, /music_lv_block[^>]*>([\s\S]*?)<\/div>/) || ""),
    score: Number(first(b, /([\d.]+)%/)),
  })).filter((c) => c.song && c.diff && c.score);
  return [read(pick("Songs for Rating(New)")), read(pick("Songs for Rating(Others)"))];
}

/** Full combo marks, from the score list of one difficulty. */
export function parseCombos(html) {
  const marks = new Map();
  for (const b of html.split(/<div class="w_450 m_15 p_r f_0"/).slice(1)) {
    const mark = first(b, /music_icon_(fc|fcp|ap|app)\.png/);
    const diff = DIFFS[first(b, /music_([a-z]+)_score_back/)];
    const song = decode(first(b, /music_name_block[^>]*>([\s\S]*?)<\/div>/) || "");
    if (mark && diff && song) marks.set(chartKey({ song, diff, type: kind(b) }), { fc: "FC", fcp: "FC+", ap: "AP", app: "AP+" }[mark]);
  }
  return marks;
}

export function parseRecent(html) {
  return html.split('<div class="playlog_top_container').slice(1).map((b) => ({
    song: decode((first(b, /class="basic_block[^>]*>([\s\S]*?)<div class="p_r f_0"/) || "").replace(/<div class="w_80[\s\S]*?<\/div>\s*<\/div>/, "")),
    diff: DIFFS[first(b, /diff_([a-z]+)\.png/)],
    at: first(b, /(\d{4}\/\d\d\/\d\d \d\d:\d\d)/),
    level: decode(first(b, /playlog_level_icon">([\s\S]*?)<\/div>/) || ""),
    score: Number((first(b, /playlog_achievement_txt[^>]*>([\s\S]*?%)/) || "").replace(/<[^>]*>|%/g, "")),
    fc: { fc: "FC", fcplus: "FC+", ap: "AP", applus: "AP+" }[first(b, /playlog\/(fc|fcplus|ap|applus)\.png/)],
    place: number(first(b, /playlog\/(\d)(?:st|nd|rd|th)\.png/)),
  })).filter((p) => p.song && p.at);
}

export function parsePhotos(html) {
  return html.split(/<div class="\s*m_10 p_5 f_0/).slice(1).map((b) => ({
    song: decode(first(b, /black_block[^>]*>([\s\S]*?)<\/div>/) || "").replace(/\s+/g, " "),
    diff: DIFFS[first(b, /music_([a-z]+)_score_back/)],
    at: first(b, /(\d{4}\/\d\d\/\d\d\s+\d\d:\d\d)/)?.replace(/\s+/, " "),
    id: first(b, /\/img\/photo\/user\/([0-9A-Za-z]+)/),
  })).filter((p) => p.song && p.diff && p.at && p.id);
}

// ---------------- putting it together ----------------
const minutes = (at) => Date.parse(at.replaceAll("/", "-").replace(" ", "T") + ":00+09:00") / 60000; // the site shows Japan time
const manilaDay = (at) => new Date(minutes(at) * 60000).toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

/** The photo page has no scores, so take them from the play that ended right around the photo. */
export function matchPlay(photo, plays) {
  return plays.filter((p) => p.song.replace(/\s+/g, " ") === photo.song && p.diff === photo.diff)
    .map((p) => ({ p, gap: Math.abs(minutes(p.at) - minutes(photo.at)) }))
    .filter((x) => x.gap <= 6).sort((a, b) => a.gap - b.gap)[0]?.p;
}

const FACTOR = [[100.5, 224], [100, 216], [99.5, 211], [99, 208], [98, 203], [97, 200], [94, 168], [90, 152], [80, 136], [0, 0]];
export function points(level, score) {
  const f = FACTOR.find(([min]) => score >= min)[1];
  return Math.floor((Math.round(level * 10) * Math.min(Math.round(score * 10000), 1005000) * f) / 1e8);
}

/** Same row shape as best50 in js/config.js. */
export function chartRow(c, songs, combos) {
  const key = (c.type === "DX" ? "dx_" : "") + CONST[c.diff];
  const info = songs.find((s) => s.title === c.song && s[key]);
  // unknown chart: "13+" starts at 13.6, "13" at 13.0
  const level = Number(info?.[key + "_i"]) || parseFloat(c.level) + (c.level.endsWith("+") ? 0.6 : 0);
  return [c.song, c.diff, c.type, level, c.score, points(level, c.score), combos.get(chartKey(c)) || "",
    info?.image_url?.replace(/\.\w+$/, "") || "", info?.artist || ""];
}

// ---------------- signing in ----------------
const jar = new Map();
async function get(url, options = {}, hops = 0) {
  if (hops > 12) throw new Error("Too many redirects");
  const host = new URL(url).hostname;
  const cookies = [...jar].filter(([k]) => k.startsWith(host + " ")).map(([k, v]) => `${k.split(" ")[1]}=${v}`).join("; ");
  const res = await fetch(url, {
    ...options, redirect: "manual", signal: AbortSignal.timeout(30000),
    headers: { "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
      "Accept-Language": "en-US,en;q=0.9", ...options.headers, ...(cookies && { Cookie: cookies }) },
  });
  for (const line of res.headers.getSetCookie()) {
    const [, name, value] = line.match(/^([^=]+)=([^;]*)/) || [];
    if (name) jar.set(host + " " + name, value);
  }
  const next = res.headers.get("location");
  if (res.status >= 300 && res.status < 400 && next) {
    const to = new URL(next, url);
    // only ever follow SEGA's own two sites
    if (![new URL(NET).hostname, new URL(GATE).hostname].includes(to.hostname)) throw new Error("Unexpected redirect");
    return get(to.href, {}, hops + 1);
  }
  if (!res.ok) throw new Error(`maimai DX NET answered ${res.status}`);
  return { url, res };
}
async function page(path) {
  await new Promise((r) => setTimeout(r, 1200)); // go easy on the site
  const { url, res } = await get(NET + path);
  const html = await res.text();
  if (url.includes("/error/") || url.includes("common_auth") || /ERROR CODE|Please login again/.test(html)) throw new Error("maimai DX NET didn't open " + (path || "the home page"));
  return html;
}
/** Trades the long-lived login cookie for a fresh session. Works for every way of signing in, Facebook included. */
async function signIn(clal) {
  jar.set(new URL(GATE).hostname + " clal", clal);
  const { url } = await get(`${GATE}?site_id=maimaidxex&redirect_url=${encodeURIComponent(NET)}&back_url=https://maimai.sega.com/`);
  if (url.includes("/error/")) throw new Error("maimai DX NET is closed or having trouble. It will try again next time.");
  if (!url.startsWith(NET)) throw new Error("SEGA didn't accept the login cookie. Copy a new one into the SEGA_CLAL secret (maimai/SETUP.md).");
}

async function main(out) {
  const clal = (process.env.SEGA_CLAL || "").trim().replace(/^clal=/, "");
  if (!clal) { console.log("SEGA_CLAL isn't set yet, so there is nothing to do."); return; }
  if (!/^[\w.~+/=-]{20,}$/.test(clal)) throw new Error("SEGA_CLAL doesn't look like the login cookie. Copy only its value (maimai/SETUP.md).");
  await mkdir(out + "/photos", { recursive: true });
  const old = existsSync(out + "/maimai.json") ? JSON.parse(await readFile(out + "/maimai.json", "utf8")) : { album: [] };

  await signIn(clal);
  const player = parsePlayer(await page("playerData/"));
  const [fresh, past] = parseBest(await page("home/ratingTargetMusic/"));
  if (!fresh.length || !past.length) throw new Error("The Best 50 page came back empty. Nothing was changed.");
  const plays = parseRecent(await page("record/"));
  const photos = parsePhotos(await page("playerData/photo/"));
  const combos = new Map();
  for (const diff of [2, 3, 4]) for (const [k, v] of parseCombos(await page(`record/musicGenre/search/?genre=99&diff=${diff}`))) combos.set(k, v);

  const songs = [];
  for (const file of ["music-ex-intl.json", "music-ex.json"]) songs.push(...await fetch(SONGS + "data/" + file, { signal: AbortSignal.timeout(60000) }).then((r) => r.json()));

  // The data branch is public, so photos I don't want online are filtered here, not just on the page.
  const { autoPhotosFrom = "2026-12-31", hidePhotos = [] } = SITE.maimai;
  const album = old.album.filter((a) => !hidePhotos.includes(a.id));
  for (const id of hidePhotos) if (/^\w+$/.test(id)) await rm(`${out}/photos/${id}.jpg`, { force: true });
  for (const photo of photos.reverse()) { // oldest first
    if (album.some((a) => a.id === photo.id) || hidePhotos.includes(photo.id) || manilaDay(photo.at) < autoPhotosFrom) continue;
    const bytes = Buffer.from(await get(NET + "img/photo/user/" + photo.id).then(({ res }) => res.arrayBuffer()));
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) continue; // not a JPEG
    await writeFile(`${out}/photos/${photo.id}.jpg`, bytes);
    const play = matchPlay(photo, plays);
    album.push({ id: photo.id, date: manilaDay(photo.at), song: photo.song, diff: photo.diff,
      ...(play && { level: play.level, score: play.score, fc: play.fc, place: play.place }) });
  }

  const data = { ...player, best50: { fresh: fresh.map((c) => chartRow(c, songs, combos)), past: past.map((c) => chartRow(c, songs, combos)) }, album };
  const { updatedAt, ...before } = old;
  const same = JSON.stringify(before) === JSON.stringify(data);
  await writeFile(out + "/maimai.json", JSON.stringify({ updatedAt: same ? updatedAt : new Date().toISOString(), ...data }) + "\n");
  console.log(`${same ? "No change" : "Updated"}: rating ${player.rating}, ${player.plays} plays, ${album.length} photos`);
}
if (process.argv[2]) await main(process.argv[2]);
