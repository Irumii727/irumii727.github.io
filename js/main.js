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
import { liftPage, setProgress, progressFromX, animateTo, releasePage } from "./pageturn.js";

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
    setTimeout(() => say(`Welcome to Irumii's place! I'm Inku. Grab the page edge (or press ← →) to flip pages, and ~ opens the terminal.`), 700);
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

// Reading order of the book (used for flip direction, arrows and arrow keys).
const ORDER = () => ["toc", ...CHAPTERS.filter((c) => !c.secret || has("konami")).map((c) => c.id), "credits"];
const pos = (id) => ORDER().indexOf(id);
const neighbour = (step) => ORDER()[pos(currentId) + step];

let currentId = null;
let turning = false;
let dragCommit = null; // a turn the reader finished by hand; route() just settles it

function wantedId() {
  let id = location.hash.slice(1) || "ch1";
  if (!RENDER[id] || (id === "omake" && !has("konami"))) id = "ch1";
  return id;
}

/** Show a page under the current one (rendering it the first time). */
function prepare(id) {
  const page = $(`#${id}`);
  page.hidden = false;
  if (!rendered.has(id)) { rendered.add(id); RENDER[id](); }
  return page;
}

/** The new page is now the open one. */
function settle(id, state) {
  if (state) {
    releasePage(state);
    state.el.hidden = true;
  }
  $$(".page").forEach((p) => { if (p.id !== id) p.hidden = true; });
  const page = $(`#${id}`);
  page.classList.remove("enter");
  void page.offsetWidth;
  page.classList.add("enter");
  currentId = id;
  turning = false;
  $$("#chapnav a").forEach((a) => a.classList.toggle("active", a.dataset.id === id));
  updateEdges();
  if (id.startsWith("ch")) {
    visited.add(id);
    localStorage.setItem("irumii-visited", JSON.stringify([...visited]));
    if (visited.size >= 7) unlock("explorer");
  }
  if (wantedId() !== id) route(); // the reader clicked somewhere else mid-turn
}

async function route(first = false) {
  const id = wantedId();
  if (dragCommit && dragCommit.id === id) {
    const { state } = dragCommit;
    dragCommit = null;
    return settle(id, state);
  }
  if (turning || id === currentId) return;
  if (first || !currentId) {
    prepare(id);
    window.scrollTo(0, 0);
    return settle(id, null);
  }
  // Turn the page: forward if the target comes later in the book, back if earlier.
  turning = true;
  const dir = pos(id) >= pos(currentId) ? 1 : -1;
  const state = liftPage($(`#${currentId}`), dir);
  prepare(id);
  sfx.page();
  await animateTo(state, 1, 750);
  settle(id, state);
}
window.addEventListener("hashchange", () => { if (started) route(); });

// ---------------- page edges: arrows + drag-to-flip ----------------
function updateEdges() {
  $("#edge-prev").classList.toggle("disabled", !neighbour(-1));
  $("#edge-next").classList.toggle("disabled", !neighbour(1));
}

function go(step) {
  const target = neighbour(step);
  if (!target || turning) return false;
  location.hash = target;
  return true;
}

function nope(edge) {
  edge.classList.remove("nope");
  void edge.offsetWidth;
  edge.classList.add("nope");
  say(edge.id === "edge-next" ? "That's the last page! Thanks for reading!" : "This is the first page!");
}

$$(".page-edge").forEach((edge) => {
  const step = edge.id === "edge-next" ? 1 : -1;
  // keyboard users (Tab to the arrow + Enter/Space)
  edge.addEventListener("click", (e) => {
    if (e.detail !== 0) return; // mouse/touch is handled by the pointer code below
    if (!go(step) && !turning) nope(edge);
  });
  edge.addEventListener("pointerdown", (e) => {
    if (turning || e.button > 0) return;
    const target = neighbour(step);
    if (!target) return nope(edge);
    e.preventDefault();
    try { edge.setPointerCapture(e.pointerId); } catch {} // keeps the drag going outside the edge strip
    const x0 = e.clientX;
    let state = null;
    let lastX = x0;
    let lastT = performance.now();
    let speed = 0;

    const move = (ev) => {
      const now = performance.now();
      speed = (ev.clientX - lastX) / Math.max(1, now - lastT); // px per ms
      lastX = ev.clientX;
      lastT = now;
      if (!state) {
        if (Math.abs(ev.clientX - x0) < 6) return; // still just a click
        turning = true;
        state = liftPage($(`#${currentId}`), step);
        prepare(target);
        document.body.classList.add("dragging-page");
      }
      setProgress(state, progressFromX(state, ev.clientX));
    };

    const up = async () => {
      edge.removeEventListener("pointermove", move);
      edge.removeEventListener("pointerup", up);
      edge.removeEventListener("pointercancel", up);
      document.body.classList.remove("dragging-page");
      if (!state) return go(step); // a plain click on the edge / arrow
      if (performance.now() - lastT > 90) speed = 0; // held still before letting go: not a flick
      const flick = step > 0 ? speed < -0.5 : speed > 0.5;
      if (state.p > 0.3 || flick) {
        sfx.page();
        await animateTo(state, 1, 160 + 420 * (1 - state.p));
        dragCommit = { id: target, state };
        location.hash = target; // route() sees dragCommit and settles the turn
      } else {
        // let go too early: the page falls back into place
        await animateTo(state, 0, 120 + 380 * state.p);
        releasePage(state);
        $(`#${target}`).hidden = true;
        window.scrollTo(0, state.scrollY);
        turning = false;
      }
    };

    edge.addEventListener("pointermove", move);
    edge.addEventListener("pointerup", up);
    edge.addEventListener("pointercancel", up);
  });
});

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
  const kBefore = kPos;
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

  // ← → turn pages (but not in the middle of the Konami code, which uses ← → too)
  const pageKey = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (pageKey && !typing && kBefore < 4 && !e.altKey && !e.ctrlKey && !e.metaKey && !$("#ach-modal").open) {
    if (!go(pageKey) && !turning) nope($(pageKey > 0 ? "#edge-next" : "#edge-prev"));
  }
});

function konami() {
  const first = !has("konami");
  unlock("konami");
  setSecret(true);
  buildNav();
  if (started) updateEdges();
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
