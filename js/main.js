// =====================================================================
//  IRUMII — main: title screen, rhythm judge, page turns, secrets.
// =====================================================================
import { SITE } from "./config.js";
import { $, $$ } from "./util.js";
import { onBeat, nearestBeat, secondsPerBeat, setSound, isSoundOn, soundPreferred, sfx, audio } from "./beat.js";
import { mountMascot, bob, jump, say, setSecret, POKES } from "./mascot.js";
import { unlock, has, renderList, toast } from "./achievements.js";
import { renderAniList } from "./anilist.js";
import { renderGitHub } from "./github.js";
import { CHAPTERS, chapterHead, renderTOC, renderProfile, renderMusic, renderGames, renderWorkshop, renderDevlog, renderOmake, renderCredits } from "./pages.js";
import { initTerminal, toggle as toggleTerminal } from "./terminal.js";

document.documentElement.style.setProperty("--spb", `${secondsPerBeat}s`);

// ---------------- mascots ----------------
mountMascot($("#cover-mascot"));
mountMascot($("#dock-mascot"));
if (has("konami")) setSecret(true);

// ---------------- beat visuals ----------------
onBeat((n) => {
  document.body.classList.remove("beat", "beat-strong");
  void document.body.offsetWidth;
  document.body.classList.add(n % 4 === 0 ? "beat-strong" : "beat");
  bob(n);
  const ring = $("#beat-ring");
  if (ring && !$("#title").hidden) {
    ring.classList.remove("go");
    void ring.offsetWidth;
    ring.classList.add("go");
  }
});

// ---------------- title screen rhythm game ----------------
let combo = 0;
let started = false;
let audioPrimed = false;

function primeAudio() {
  if (audioPrimed) return;
  audioPrimed = true;
  audio();
  if (soundPreferred()) setSound(true);
}

function judge() {
  primeAudio();
  const { dt } = nearestBeat();
  const off = Math.abs(dt);
  const kind = off < 0.06 ? "PERFECT" : off < 0.13 ? "GREAT" : "MISS";
  combo = kind === "MISS" ? 0 : combo + 1;
  sfx.judge(kind);
  const j = $("#judge");
  j.textContent = kind + (kind !== "MISS" ? "!" : "");
  j.className = `judge show ${kind.toLowerCase()}`;
  j.style.setProperty("--r", `${(Math.random() * 14 - 7).toFixed(1)}deg`);
  $("#combo").textContent = combo > 1 ? `${combo} COMBO` : "";
  if (kind === "PERFECT") { unlock("perfect"); jump($("#cover-mascot")); }
  if (combo === 16) { unlock("combo"); say("SIXTEEN?! You've got rhythm!"); }
}

function start() {
  if (started) return;
  started = true;
  primeAudio();
  sfx.page();
  unlock("start");
  $("#title").classList.add("leaving");
  setTimeout(() => {
    $("#title").hidden = true;
    $("#app").hidden = false;
    $("#mascot-dock").hidden = false;
    route(true);
    setTimeout(() => say(`Welcome to Irumii's place! I'm Inku. Poke me, or press ~ for the terminal.`), 700);
  }, 650);
}

$("#press-start").addEventListener("click", start);
$("#title").addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#press-start")) judge();
});

// ---------------- chapters & routing ----------------
const rendered = new Set();
const RENDER = {
  toc: () => renderTOC(has("konami")),
  ch1: renderAniList,
  ch2: renderProfile,
  ch3: renderMusic,
  ch4: renderGames,
  ch5: renderWorkshop,
  ch6: () => renderDevlog().then(() => unlock("reader")),
  ch7: renderGitHub,
  omake: renderOmake,
  credits: renderCredits,
};

CHAPTERS.forEach((ch) => {
  const head = $(`#${ch.id} .head-slot`);
  if (head) head.outerHTML = chapterHead(ch);
});

function buildNav() {
  $("#chapnav").innerHTML =
    `<a href="#toc" data-id="toc">Contents</a>` +
    CHAPTERS.filter((c) => !c.secret || has("konami"))
      .map((c) => `<a href="#${c.id}" data-id="${c.id}" title="${c.title}">Ch.${c.no}</a>`).join("") +
    `<a href="#credits" data-id="credits" class="nav-credits">Credits</a>`;
}
buildNav();

const visited = new Set(JSON.parse(localStorage.getItem("irumii-visited") || "[]"));

function route(first = false) {
  let id = location.hash.slice(1) || "ch1";
  if (!RENDER[id] || (id === "omake" && !has("konami"))) id = "ch1";
  $$(".page").forEach((p) => {
    const on = p.id === id;
    p.hidden = !on;
    p.classList.remove("enter");
    if (on) { void p.offsetWidth; p.classList.add("enter"); }
  });
  $$("#chapnav a").forEach((a) => a.classList.toggle("active", a.dataset.id === id));
  if (!rendered.has(id)) { rendered.add(id); RENDER[id](); }
  if (!first) sfx.page();
  window.scrollTo({ top: 0 });

  if (id.startsWith("ch")) {
    visited.add(id);
    localStorage.setItem("irumii-visited", JSON.stringify([...visited]));
    if (visited.size >= 7) unlock("explorer");
  }
}
window.addEventListener("hashchange", () => { if (started) route(); });

// ---------------- toolbar ----------------
const soundBtn = $("#btn-sound");
document.addEventListener("sound-change", (e) => {
  soundBtn.setAttribute("aria-pressed", String(e.detail));
  soundBtn.classList.toggle("on", e.detail);
  soundBtn.title = e.detail ? "Beat: ON" : "Beat: OFF";
});
soundBtn.addEventListener("click", () => setSound(!isSoundOn()));
$("#btn-term").addEventListener("click", toggleTerminal);
$("#btn-trophy").addEventListener("click", () => { renderList(); $("#ach-modal").showModal(); });
$("#ach-close").addEventListener("click", () => $("#ach-modal").close());

// ---------------- mascot pokes ----------------
let pokes = 0;
$("#dock-mascot").addEventListener("click", () => {
  pokes++;
  say(POKES[(pokes - 1) % POKES.length]);
  if (pokes === 5) unlock("poke");
});
$("#cover-mascot").addEventListener("pointerdown", () => say("Hi! Press START when you're ready!"));

// ---------------- keyboard: rhythm, terminal, konami ----------------
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let kPos = 0;

document.addEventListener("keydown", (e) => {
  const typing = e.target instanceof Element && e.target.closest("input, textarea");

  // Konami code works everywhere except while typing
  if (!typing) {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kPos = key === KONAMI[kPos] ? kPos + 1 : key === KONAMI[0] ? 1 : 0;
    if (kPos === KONAMI.length) { kPos = 0; konami(); }
  }

  if (!started) {
    if (e.key === "Enter") start();
    else if (e.code === "Space") { e.preventDefault(); if (!e.repeat) judge(); }
    return;
  }
  if (!typing && (e.code === "Backquote" || e.key === "~")) { e.preventDefault(); toggleTerminal(); }
});

function konami() {
  const first = !has("konami");
  unlock("konami");
  setSecret(true);
  buildNav();
  rendered.delete("toc");
  if (!$("#toc").hidden) renderTOC(true);
  document.body.classList.add("flash");
  setTimeout(() => document.body.classList.remove("flash"), 600);
  say(first ? "WHOA! New outfit unlocked! And the bonus chapter is open: Ch.EX!" : "You already know the code, legend.");
  if (first && started) toast("Bonus track unlocked", "Ch.EX is now in the chapter list.");
}

// ---------------- boot ----------------
initTerminal();
$("#year").textContent = new Date().getFullYear();
$("#cover-sub").textContent = SITE.tagline;
