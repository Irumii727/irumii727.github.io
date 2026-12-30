// =====================================================================
//  The ~ terminal. Add your own commands to COMMANDS below.
// =====================================================================
import { SITE } from "./config.js";
import { $ } from "./util.js";
import { loadAniList, entryState } from "./anilist.js";
import { loadGitHub } from "./github.js";
import { resume, pause, next, state as playerState } from "./player.js";
import { unlock, ACHIEVEMENTS, has, count } from "./achievements.js";
import { CHAPTERS } from "./pages.js";
import { say } from "./mascot.js";
import { fill, ageOn, isBirthday, daysUntil, confettiRain } from "./birthday.js";

let out, input, panel;
const history = [];
let hIndex = 0;

function print(text, cls = "") {
  const line = document.createElement("div");
  line.className = `term-line ${cls}`;
  line.textContent = text;
  out.appendChild(line);
  out.scrollTop = out.scrollHeight;
}
const inku = (t) => print(`INKU ▸ ${t}`, "inku");

const COMMANDS = {
  help: () => {
    print("commands:");
    print("  whoami · watching · reading · stats · chapters · goto <n>");
    print("  play · stop · next · maimai · birthday · achievements · socials · credits · hello · clear · exit");
    print("  …and a few secret ones.");
  },
  birthday: () => {
    if (isBirthday()) {
      inku(`🎂 It's TODAY! ${SITE.name} turns ${ageOn()}. Happy birthday!! 💔`);
      return confettiRain();
    }
    const n = daysUntil();
    inku(`${n} day${n === 1 ? "" : "s"} until ${SITE.name}'s birthday (December 25). Turning ${ageOn() + 1}!`);
  },
  bday: () => COMMANDS.birthday(),
  maimai: () => {
    const m = SITE.maimai;
    inku(`DX RATING ${m.rating}! ${m.rating >= 14000 ? "" : `${14000 - m.rating} more to GOLD.`}`);
    print(`  ${m.plays} plays · ${m.branches.length} branches visited:`);
    m.branches.forEach((b, i) => print(`  ${String(i + 1).padStart(2, "0")}  ${b.name}${b.aime ? "  ★ Aime card" : ""}`));
    print("  (type goto 4 and scroll down for the maimai corner)");
  },
  whoami: () => {
    inku(`${SITE.name}. ${fill(SITE.playerClass)}.`);
    print(fill(SITE.bio));
  },
  async watching() {
    inku("checking AniList…");
    try {
      const { anime } = await loadAniList();
      if (!anime.length) return inku("Nothing on the watchlist right now!");
      anime.slice(0, 8).forEach((e) => {
        const { done, again } = entryState(e, "anime");
        print(`  ${done ? "★" : again ? "↻" : "▶"} ${e.media.title.english || e.media.title.romaji}  —  EP ${e.progress}/${e.media.episodes ?? "??"}${done ? " (finished)" : again ? " (rewatching)" : ""}`);
      });
    } catch { inku("AniList didn't answer. Try again in a bit."); }
  },
  async reading() {
    inku("flipping pages…");
    try {
      const { manga } = await loadAniList();
      if (!manga.length) return inku("No manga open right now. Suspicious.");
      manga.slice(0, 8).forEach((e) => {
        const { done, again } = entryState(e, "manga");
        print(`  ${done ? "★" : again ? "↻" : "▤"} ${e.media.title.english || e.media.title.romaji}  —  CH. ${e.progress}/${e.media.chapters ?? "??"}${done ? " (finished)" : again ? " (rereading)" : ""}`);
      });
    } catch { inku("AniList didn't answer. Try again in a bit."); }
  },
  async stats() {
    try {
      const [{ user }, gh] = await Promise.all([loadAniList(), loadGitHub()]);
      const s = user.statistics;
      print(`  anime: ${s.anime.count} titles · ${s.anime.episodesWatched} episodes`);
      print(`  manga: ${s.manga.count} titles · ${s.manga.chaptersRead} chapters`);
      print(`  github: ${gh.user.public_repos} public repos · ${gh.user.followers} followers`);
      print(`  achievements: ${count()} / ${ACHIEVEMENTS.length}`);
    } catch { inku("Couldn't fetch stats right now."); }
  },
  chapters: () => CHAPTERS.filter((c) => !c.secret || has("konami")).forEach((c) => print(`  ${c.no.padStart(2)}  ${c.title}`)),
  goto: (arg) => {
    const ch = CHAPTERS.find((c) => c.no.toLowerCase() === (arg || "").toLowerCase() || c.id === arg);
    if (!ch || (ch.secret && !has("konami"))) return inku("That chapter doesn't exist… yet.");
    location.hash = ch.id;
    close();
  },
  play: () => { resume(); inku(`♪ now playing: ${playerState().track?.title ?? "the beat"}`); },
  stop: () => { pause(); inku("music OFF. Silence is also music."); },
  next: () => { next(); inku(`⏭ ${playerState().track?.title}`); },
  skip: () => COMMANDS.next(),
  achievements: () => ACHIEVEMENTS.forEach((a) => print(`  ${has(a.id) ? "★ " + a.name : "☆ ???"}`)),
  socials: () => SITE.socials.forEach((s) => print(`  ${s.label}: ${s.url}`)),
  credits: () => { location.hash = "credits"; close(); },
  hello: () => inku("Hiii! Welcome to Irumii's place!"),
  hi: () => COMMANDS.hello(),
  date: () => print(new Date().toString()),
  inku: () => inku("That's me! Born from a spilled ink bottle and a lot of JavaScript."),
  clear: () => (out.innerHTML = ""),
  exit: () => close(),
  sudo: () => { inku("Nice try. You are not Irumii. 🙅"); unlock("sudo"); },
  rm: () => inku("Absolutely not. This manga stays in print."),
  secret: () => inku(has("konami") ? "You already found it! Check the EX chapter." : "Gamers know the code. ↑ ↑ ↓ ↓ …"),
  konami: () => COMMANDS.secret(),
  anime: () => COMMANDS.watching(),
  manga: () => COMMANDS.reading(),
  ls: () => COMMANDS.chapters(),
  music: () => (playerState().playing ? COMMANDS.stop() : COMMANDS.play()),
};

async function run(raw) {
  const line = raw.trim();
  if (!line) return;
  print(`irumii@vol2026:~$ ${line}`, "cmd");
  history.push(line);
  hIndex = history.length;
  const [name, ...args] = line.split(/\s+/);
  const fn = COMMANDS[name.toLowerCase()];
  if (fn) await fn(args.join(" "));
  else inku(`"${name}"? Never heard of it. Type help.`);
}

export function open() {
  panel.classList.add("open");
  panel.setAttribute("aria-hidden", "false");
  panel.inert = false;
  setTimeout(() => input.focus(), 50);
  unlock("terminal");
}
export function close() {
  panel.classList.remove("open");
  panel.setAttribute("aria-hidden", "true");
  panel.inert = true; // Tab skips it while it is closed
  input.blur();
}
export const toggle = () => (panel.classList.contains("open") ? close() : open());

export function initTerminal() {
  panel = $("#terminal");
  out = $("#term-out");
  input = $("#term-input");
  inku("Welcome! Type help to see what I can do.");
  $("#term-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    run(v);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIndex > 0) { input.value = history[--hIndex]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ""; }
    if (e.key === "Escape" || e.key === "`") { e.preventDefault(); close(); }
  });
  $("#term-close").addEventListener("click", close);
}
