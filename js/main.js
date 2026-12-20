// =====================================================================
//  IRUMII — main: title screen, rhythm judge, page turns, secrets.
// =====================================================================
import { initGuestbook, coverMail, quietCover } from "./guestbook.js";
import { initPresence } from "./presence.js";
import { SITE } from "./config.js";
import { $, $$ } from "./util.js";
import { onBeat, nearestBeat, secondsPerBeat, beatTime, now as beatNow, setSound, isSoundOn, soundPreferred, sfx, audio } from "./beat.js";
import { mountMascot, bob, jump, say, setSecret, setBirthday, POKES } from "./mascot.js";
import { unlock, has, renderList, toast } from "./achievements.js";
import { renderReAnime } from "./reanime.js";
import { renderAniList } from "./anilist.js";
import { renderGitHub } from "./github.js";
import { CHAPTERS, chapterHead, renderTOC, renderProfile, renderMusic, renderGames, renderWorkshop, renderDevlog, renderOmake, renderCredits } from "./pages.js";
import { initTerminal, toggle as toggleTerminal } from "./terminal.js";
import { liftPage, grabAt, setPoint, turnPage, settlePage, releasePage } from "./pageturn.js";
import { onPlayer, paint } from "./player.js";
import { mountDeck } from "./tapedeck.js";
import { isBirthday, ageOn, confettiRain } from "./birthday.js";
import { initScare, poke as scarePoke, isStuck, stuckPress, takeAfterword } from "./scare.js";

document.documentElement.style.setProperty("--spb", `${secondsPerBeat}s`);

// ---------------- mascots ----------------
mountMascot($("#cover-mascot"));
/** Line the cover dance up with the beat clock, so Inku lands exactly on each beat. */
function syncGroove() {
  const period = secondsPerBeat * 2;
  const phase = (((beatNow() - beatTime(0)) % period) + period) % period;
  $("#cover-mascot").style.setProperty("--groove-delay", `${(-phase).toFixed(3)}s`);
}
syncGroove();
mountMascot($("#dock-mascot"));
if (has("konami")) setSecret(true);

// ---------------- beat visuals ----------------
onBeat((n) => {
  document.body.classList.remove("beat", "beat-strong");
  void document.body.offsetWidth;
  document.body.classList.add(n % 4 === 0 ? "beat-strong" : "beat");
  bob(n);
  if (!$("#title").hidden && n % 2 === 0) coverNote(n);
  const ring = $("#beat-ring");
  if (ring && !$("#title").hidden) {
    ring.classList.remove("go");
    void ring.offsetWidth;
    ring.classList.add("go");
  }
});

/** A music note pops out of Inku's headphones on the cover. */
function coverNote(n) {
  const note = document.createElement("span");
  note.className = "cover-note";
  note.textContent = n % 4 === 0 ? "♫" : "♪";
  note.style.setProperty("--side", n % 8 === 0 ? -1 : 1);
  note.style.setProperty("--drift", `${(Math.random() * 40 + 30).toFixed(0)}px`);
  $(".cover-art").append(note);
  setTimeout(() => note.remove(), 1600);
}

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
  coverMail(5500);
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
  if (isStuck()) return stuckPress();
  if (started) return;
  started = true;
  quietCover();
  primeAudio();
  sfx.page();
  unlock("start");
  $("#title").classList.add("leaving");
  setTimeout(() => {
    $("#title").hidden = true;
    $("#app").hidden = false;
    $("#mascot-dock").hidden = false;
    route(true);
    if (!welcomed && currentId !== "ch8") {
      welcomed = true;
      if (isBirthday()) {
        confettiRain();
        setTimeout(() => say(`🎂 It's Irumii's birthday today! ${ageOn()} years old! I even wore my Santa hat.${currentId === "ch2" ? "" : " The party's on Ch.2!"}`, undefined, { hold: true }), 700);
      } else {
        setTimeout(() => say(`Welcome to Irumii's place! I'm Inku. Grab the page edge (or press ← →) to flip pages, and ~ opens the terminal.`, undefined, { hold: true }), 700);
      }
    } else if (takeAfterword()) {
      setTimeout(() => say("…Sorry about that. I don't know what came over me. I'm fine now. Really. :)", undefined, { hold: true }), 700);
    }
  }, 650);
}
let welcomed = false;

/** Clicking the IRUMII logo closes the book: back to the cover and PRESS START. */
function backToCover() {
  if (!started || turning) return;
  started = false;
  combo = 0;
  $("#combo").textContent = "";
  $("#judge").className = "judge";
  if ($("#terminal").classList.contains("open")) toggleTerminal();
  $("#bubble")?.classList.remove("show");
  $("#app").hidden = true;
  $("#mascot-dock").hidden = true;
  const title = $("#title");
  title.classList.remove("leaving");
  syncGroove(); // the dance restarts when the cover shows again
  title.hidden = false;
  title.classList.add("returning");
  setTimeout(() => title.classList.remove("returning"), 600);
  sfx.page();
  window.scrollTo(0, 0);
  $("#press-start").focus({ preventScroll: true });
}
$(".logo").addEventListener("click", (e) => { e.preventDefault(); backToCover(); });

$("#press-start").addEventListener("click", start);
$("#cover-guest").addEventListener("click", () => {
  if (isStuck()) return;
  history.replaceState(null, "", "#ch8");
  start();
});
$("#title").addEventListener("pointerdown", (e) => {
  if (!e.target.closest("button")) judge();
});

// ---------------- chapters & routing ----------------
const rendered = new Set();
const RENDER = {
  toc: () => renderTOC(has("konami")),
  ch1: () => { renderAniList(); renderReAnime(); },
  ch2: renderProfile,
  ch3: renderMusic,
  ch4: renderGames,
  ch5: renderWorkshop,
  ch6: () => renderDevlog().then(() => unlock("reader")),
  ch7: renderGitHub,
  ch8: () => {}, // The guestbook is mounted at boot for the cover.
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
      .map((c) => `<a href="#${c.id}" data-id="${c.id}" title="${c.title}">${c.id === "ch8" ? "Guestbook" : "Ch." + c.no}</a>`).join("") +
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
  measureSheet(); // the scrollbar can come and go between chapters
  $$("#chapnav a").forEach((a) => a.classList.toggle("active", a.dataset.id === id));
  showActiveChapter();
  updateEdges();
  if (id.startsWith("ch")) {
    visited.add(id);
    localStorage.setItem("irumii-visited", JSON.stringify([...visited]));
    if (CHAPTERS.every(c => c.secret || visited.has(c.id))) unlock("explorer");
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
  await turnPage(state, 900);
  settle(id, state);
}
window.addEventListener("hashchange", () => { if (started) route(); });

// ---------------- page edges: arrows + drag-to-flip ----------------
/** Tell the CSS where the paper sheet is, so the grab zones and corners sit on its real edges. */
function measureSheet() {
  const main = $("#pages");
  if (!main.offsetWidth) return;
  const r = main.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const root = document.documentElement.style;
  root.setProperty("--sheet-l", `${Math.max(0, r.left)}px`);
  root.setProperty("--sheet-r", `${Math.max(0, vw - r.right)}px`);
  root.setProperty("--grab", getComputedStyle(main).paddingLeft);
  document.body.classList.toggle("tight-corners", vw - r.right < 110);
}
window.addEventListener("resize", measureSheet);

// On phones the chapter row scrolls sideways: keep the open chapter in view,
// and fade the right edge while there are more chapters to swipe to.
function navFade() {
  const nav = $("#chapnav");
  nav.classList.toggle("more-right", nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 2);
}
function showActiveChapter() {
  const nav = $("#chapnav");
  const a = nav.querySelector("a.active");
  if (a && nav.scrollWidth > nav.clientWidth) {
    const left = a.offsetLeft - nav.offsetLeft;
    if (left < nav.scrollLeft || left + a.offsetWidth > nav.scrollLeft + nav.clientWidth) {
      nav.scrollTo({ left: left - (nav.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
    }
  }
  navFade();
}
$("#chapnav").addEventListener("scroll", navFade, { passive: true });
window.addEventListener("resize", navFade);

function updateEdges() {
  $("#edge-prev").classList.toggle("disabled", !neighbour(-1));
  $("#edge-next").classList.toggle("disabled", !neighbour(1));
  $(".sheet-corner.prev").classList.toggle("disabled", !neighbour(-1));
  $(".sheet-corner.next").classList.toggle("disabled", !neighbour(1));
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

// grab handles: the two edge strips + the sheet's bottom corners
$$(".page-edge, .sheet-corner").forEach((handle) => {
  const step = handle.classList.contains("next") ? 1 : -1;
  const edge = $(step > 0 ? "#edge-next" : "#edge-prev");
  // keyboard users (Tab to the arrow + Enter/Space)
  handle.addEventListener("click", (e) => {
    if (e.detail !== 0) return; // mouse/touch is handled by the pointer code below
    if (!go(step) && !turning) nope(edge);
  });
  handle.addEventListener("pointerdown", (e) => {
    if (turning || e.button > 0) return;
    const target = neighbour(step);
    if (!target) return nope(edge);
    e.preventDefault();
    try { handle.setPointerCapture(e.pointerId); } catch {} // keeps the drag going outside the edge strip
    const down = { x: e.clientX, y: e.clientY };
    // grabbed near the bottom = holding the page by its corner
    const byCorner = handle.classList.contains("sheet-corner") || e.clientY > window.innerHeight - 90;
    let state = null;
    let lastX = down.x;
    let lastT = performance.now();
    let speed = 0;

    const move = (ev) => {
      const now = performance.now();
      speed = (ev.clientX - lastX) / Math.max(1, now - lastT); // px per ms
      lastX = ev.clientX;
      lastT = now;
      if (!state) {
        if (Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 6) return; // still just a click
        turning = true;
        state = liftPage($(`#${currentId}`), step);
        grabAt(state, byCorner ? state.B : down.y);
        prepare(target);
        document.body.classList.add("dragging-page");
      }
      // the held point of the page follows the pointer
      setPoint(state, { x: state.C.x + ev.clientX - down.x, y: state.C.y + ev.clientY - down.y });
    };

    const up = async () => {
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      document.body.classList.remove("dragging-page");
      if (!state) return go(step); // a plain click on the edge / arrow
      if (performance.now() - lastT > 90) speed = 0; // held still before letting go: not a flick
      const flick = step > 0 ? speed < -0.4 : speed > 0.4;
      if (state.p > 0.2 || flick) {
        sfx.page();
        await settlePage(state, 1, 220 + 480 * (1 - state.p));
        dragCommit = { id: target, state };
        location.hash = target; // route() sees dragCommit and settles the turn
      } else {
        // let go too early: the page falls back flat
        await settlePage(state, 0, 180 + 500 * state.p);
        releasePage(state);
        $(`#${target}`).hidden = true;
        window.scrollTo(0, state.scrollY);
        turning = false;
      }
    };

    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  });
});

// ---------------- toolbar ----------------
// ♪ opens the mini cassette: the same player as Ch.3, so music keeps going on every page
const soundBtn = $("#btn-sound");
const miniDeck = $("#mini-deck");
let miniMounted = false;
onPlayer((s) => {
  soundBtn.classList.toggle("on", s.playing);
  soundBtn.title = s.playing && s.track ? `Now playing: ${s.track.title}` : "Music player";
  if (s.palette) paint(soundBtn, s.palette);
});
const setMini = (open) => {
  if (open && !miniMounted) { mountDeck(miniDeck, { mini: true }); miniMounted = true; }
  miniDeck.hidden = !open;
  soundBtn.setAttribute("aria-expanded", String(open));
};
soundBtn.addEventListener("click", () => setMini(miniDeck.hidden));
document.addEventListener("pointerdown", (e) => {
  if (!miniDeck.hidden && !miniDeck.contains(e.target) && !soundBtn.contains(e.target)) setMini(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !miniDeck.hidden) { setMini(false); soundBtn.focus(); }
});
$("#btn-term").addEventListener("click", toggleTerminal);
$("#btn-trophy").addEventListener("click", () => { renderList(); $("#ach-modal").showModal(); });
$("#ach-close").addEventListener("click", () => $("#ach-modal").close());

// ---------------- mascot pokes ----------------
let pokes = 0;
$("#dock-mascot").addEventListener("click", () => {
  pokes++;
  if (pokes === 5) unlock("poke");
  if (scarePoke(pokes)) return; // js/scare.js
  say(POKES[(pokes - 1) % POKES.length]);
});
initScare({
  say,
  quiet() {
    if ($("#terminal").classList.contains("open")) toggleTerminal();
    setMini(false);
    $("#bubble")?.classList.remove("show");
  },
  toCover() {
    turning = false;
    backToCover();
  },
});
$("#cover-mascot").addEventListener("pointerdown", () => say("Hi! Press START when you're ready!"));

// ---------------- keyboard: rhythm, terminal, konami ----------------
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
let kPos = 0;
// a different code that only works on the cover: ↑ ↑ ↓ ↓ ← ← → → B A
const SECRET = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowLeft", "ArrowRight", "ArrowRight", "b", "a"];
const secretOpen = () => !$("#secret-page").hidden;

// Every key pressed on the cover pops up as a keycap. Keys that are on the way to the
// secret code light up red; a wrong key goes grey. All ten lit = the secret page opens.
const KEYCAP = { ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→" };
let keyBuf = [];
let trailTimer = null;

function clearTrail(now = false) {
  const trail = $("#key-trail");
  const wipe = () => { trail.replaceChildren(); trail.className = "key-trail"; keyBuf = []; };
  if (now) return wipe();
  trail.classList.add("fade");
  setTimeout(wipe, 350);
}

function coverKey(key) {
  const label = KEYCAP[key] ?? (/^[a-z0-9]$/.test(key) ? key.toUpperCase() : null);
  if (!label) return;
  const trail = $("#key-trail");
  trail.classList.remove("fade");
  keyBuf = [...keyBuf, key].slice(-SECRET.length);
  // how far into the code are we? (the longest run at the end that matches its start)
  let progress = 0;
  for (let k = keyBuf.length; k > 0; k--) {
    if (keyBuf.slice(-k).every((x, i) => x === SECRET[i])) { progress = k; break; }
  }
  const cap = document.createElement("span");
  cap.className = "keycap";
  cap.textContent = label;
  trail.append(cap);
  while (trail.children.length > SECRET.length) trail.firstElementChild.remove();
  const caps = [...trail.children];
  caps.forEach((c, i) => {
    const lit = i >= caps.length - progress;
    c.classList.toggle("lit", lit);
    if (!lit) c.classList.add("dead");
  });
  if (!progress) cap.classList.add("miss");
  else sfx.blip();

  clearTimeout(trailTimer);
  if (progress === SECRET.length) {
    trail.classList.add("win");
    setTimeout(() => { openSecret(); clearTrail(true); }, 700);
    return;
  }
  trailTimer = setTimeout(() => clearTrail(), 2600); // idle: the trail fades away
}

function openSecret() {
  sfx.judge("PERFECT");
  $("#secret-page").hidden = false;
  $("#secret-btn").focus({ preventScroll: true });
}
function closeSecret() {
  $("#secret-page").hidden = true;
  $("#press-start").focus({ preventScroll: true });
}
$("#secret-back").addEventListener("click", closeSecret);
// no spoilers: the achievement only pops once they actually press the button
$("#secret-btn").addEventListener("click", () => unlock("secret"));
$("#secret-btn").addEventListener("auxclick", (e) => { if (e.button === 1) unlock("secret"); }); // middle-click = new tab too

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
    if (secretOpen()) {
      if (e.key === "Escape") closeSecret();
      return; // let Enter/Tab work on the secret page's own buttons
    }
    if (e.target === $("#cover-guest") && (e.key === "Enter" || e.code === "Space")) return;
    if (!e.repeat) coverKey(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (e.key.startsWith("Arrow")) e.preventDefault();
    if (e.key === "Enter") start();
    else if (e.code === "Space") { e.preventDefault(); if (!e.repeat) judge(); }
    return;
  }
  if (!typing && (e.code === "Backquote" || e.key === "~")) { e.preventDefault(); toggleTerminal(); }

  // ← → turn pages (but not in the middle of the Konami code, which uses ← → too)
  const pageKey = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
  if (pageKey && !typing && kBefore < 4 && !e.altKey && !e.ctrlKey && !e.metaKey && !document.querySelector("dialog[open]")) {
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
initPresence();
initGuestbook();
$("#year").textContent = new Date().getFullYear();
$("#cover-sub").textContent = SITE.tagline;

// ---------------- birthday mode (Dec 25) ----------------
const birthday = isBirthday();
if (birthday) {
  document.body.classList.add("bday");
  setBirthday(true);
  $("#bday-badge").hidden = false;
  $("#bday-badge-age").textContent = ageOn();
  $("#cover-bunting").hidden = false;
  const strip = $("#bday-strip");
  strip.hidden = false;
  strip.innerHTML = `<span class="bday-cake" aria-hidden="true">🎂</span> <b>IT'S IRUMII'S BIRTHDAY 💔</b> <span class="mono">${ageOn()} today · Dec 25</span> <span class="bday-cake" aria-hidden="true">🎉</span>`;
  POKES.push("Happy birthday, Irumii!! 🎂", "This hat is itchy but it's worth it.", `${ageOn()} years old! That's ${ageOn() * 365} days of anime.`);
}
