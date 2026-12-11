// =====================================================================
//  Easter egg. Audio in assets/secret/ (see the Credits page).
// =====================================================================
import { $ } from "./util.js";
import { mountMascot } from "./mascot.js";
import { audio } from "./beat.js";
import { state as playerState, pause as pausePlayer, resume as resumePlayer } from "./player.js";
import { unlock } from "./achievements.js";

const ANNOYED_FROM = 9;
const FED_UP_AT = 15;
const HAUNT_MS = 7000;
const STUCK_PRESSES = 4;
const BGM_SRC = "assets/secret/sayo-nara.mp3";
const SCREAM_SRC = "assets/secret/scream.mp3";
const BGM_FROM = 4.5; // seconds: skip the song's fade-in
const SCREAM_FROM = 0.4; // seconds: skip the leading silence

const WARNINGS = [
  "Okay. You can stop now.",
  "…",
  "I said stop.",
  "Stop poking me.",
  "STOP.",
  "I'm warning you.",
];
const GIBBERISH = [
  "why do you keep poking",
  "ink stains. ink never comes out.",
  "i can see you through the page",
  "the margins are so dark",
  "you can't close this book",
  "stop stop stop stop stop",
  "irumii isn't here right now",
];
const WORDS = ["STOP", "WHY", "インク", "GET OUT", "ヤメロ", "NO", "LET ME OUT"];
const GLYPHS = "▓▒░█#@%&$ｦｧｨｩｪ";

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

let phase = "idle"; // once per visit
let presses = 0;
let hooks = {};
let bgm = null;
let scream = null;
let afterword = false;

/** hooks from main.js: say(text), quiet() closes popups, toCover() closes the book. */
export function initScare(h) { hooks = h; }
export const isStuck = () => phase === "stuck";
/** True once after it's over (main.js uses it for Inku's next line). */
export function takeAfterword() {
  const a = afterword;
  afterword = false;
  return a;
}

function sound(src) {
  const a = new Audio(src);
  a.preload = "auto";
  a.volume = 1;
  return a;
}

function fadeOut(a, ms) {
  if (!a) return;
  const from = a.volume;
  const t0 = performance.now();
  const step = () => {
    const p = Math.min(1, (performance.now() - t0) / ms);
    a.volume = from * (1 - p);
    if (p < 1) requestAnimationFrame(step);
    else { a.pause(); a.volume = 1; }
  };
  step();
}

/** Text that falls apart: some letters swap for block glyphs, the rest grow "zalgo" marks. */
function corrupt(text, amount) {
  return [...text].map((c) => {
    if (c === " ") return c;
    let out = Math.random() < amount * 0.35 ? pick(GLYPHS) : c;
    const marks = Math.floor(Math.random() * amount * 4);
    for (let i = 0; i < marks; i++) out += String.fromCharCode(0x300 + Math.floor(Math.random() * 0x70));
    return out;
  }).join("");
}

/** A new Inku that wears whatever outfit the dock Inku has on. */
function inku(cls) {
  const el = document.createElement("div");
  el.className = `mascot ${cls}`;
  mountMascot(el);
  const dock = $("#dock-mascot");
  ["secret", "bday"].forEach((c) => el.classList.toggle(c, dock.classList.contains(c)));
  return el;
}

// keys are ignored while it runs
window.addEventListener("keydown", (e) => {
  if (phase !== "running" && phase !== "scaring") return;
  e.stopImmediatePropagation();
  if (!e.ctrlKey && !e.metaKey && !e.altKey && !/^F\d+$/.test(e.key)) e.preventDefault();
}, true);

/** Called on every poke of the dock Inku. Returns true when this file handled it. */
export function poke(n) {
  if (phase !== "idle" || n < ANNOYED_FROM) return false;
  bgm ??= sound(BGM_SRC); // preload
  if (n >= FED_UP_AT) {
    run();
    return true;
  }
  hooks.say?.(WARNINGS[Math.min(n - ANNOYED_FROM, WARNINGS.length - 1)]);
  return true;
}

async function run() {
  phase = "running";
  const resumeMusic = playerState().playing;
  pausePlayer();
  hooks.quiet?.();
  document.body.classList.add("scare-lock");

  const layer = document.createElement("div");
  layer.className = "scare-layer";
  layer.setAttribute("aria-hidden", "true");
  const fig = document.createElement("div");
  fig.className = "scare-fig";
  const bubble = document.createElement("div");
  bubble.className = "scare-bubble";
  const ink = inku("scare-inku");
  fig.append(bubble, ink);
  layer.append(fig);
  document.body.append(layer);

  const from = $("#dock-mascot").getBoundingClientRect();
  const to = ink.getBoundingClientRect();
  if (from.width) {
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    fig.animate(
      [{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }],
      { duration: calm.matches ? 1 : 1100, easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
    );
  }
  layer.classList.add("dim");
  await wait(calm.matches ? 400 : 1200);

  ink.classList.add("twitch");
  const flap = setInterval(() => ink.classList.toggle("talk"), 110);
  const lines = [...GIBBERISH].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 6; i++) {
    bubble.textContent = corrupt(lines[i], 0.2 + i * 0.16);
    bubble.classList.add("show");
    await wait(650);
  }
  clearInterval(flap);

  layer.className = "scare-layer black";
  fig.hidden = true;
  bgm.currentTime = BGM_FROM;
  bgm.volume = 1;
  bgm.play().catch(() => {});
  await wait(1500);

  bubble.remove();
  ink.classList.remove("twitch", "talk");
  ink.classList.add("bloody");
  fig.classList.add("haunt");
  fig.hidden = false;
  document.body.classList.add("haunted");
  layer.className = "scare-layer haunt";
  const end = performance.now() + HAUNT_MS;
  let lastDark = 0;
  while (performance.now() < end) {
    teleport(fig);
    if (Math.random() < 0.45) word(layer);
    // at most about one dark frame a second (photosensitivity)
    if (!calm.matches && performance.now() - lastDark > 900 && Math.random() < 0.35) {
      lastDark = performance.now();
      layer.classList.add("black");
      setTimeout(() => layer.classList.remove("black"), 90);
    }
    await wait(calm.matches ? 900 : rand(260, 460));
  }

  layer.className = "scare-layer black";
  fig.remove();
  layer.querySelectorAll(".scare-word").forEach((w) => w.remove());
  document.body.classList.remove("haunted");
  fadeOut(bgm, 1400);
  await wait(900);
  hooks.toCover?.();
  document.body.classList.remove("scare-lock");
  phase = "stuck";
  presses = 0;
  scream ??= sound(SCREAM_SRC); // preload
  layer.classList.add("fade");
  await wait(1300);
  layer.remove();
  if (resumeMusic) resumePlayer();
}

function teleport(fig) {
  const w = fig.offsetWidth;
  const h = fig.offsetHeight;
  fig.style.left = `${rand(w * 0.35, Math.max(w * 0.35, innerWidth - w * 0.35)).toFixed(0)}px`;
  fig.style.top = `${rand(h * 0.35, Math.max(h * 0.35, innerHeight - h * 0.35)).toFixed(0)}px`;
  fig.style.setProperty("--s", rand(0.7, 1.7).toFixed(2));
  fig.style.setProperty("--r", `${rand(-25, 25).toFixed(0)}deg`);
  fig.style.setProperty("--flip", Math.random() < 0.3 ? -1 : 1);
}

function word(layer) {
  const w = document.createElement("span");
  w.className = "scare-word";
  w.textContent = corrupt(pick(WORDS), 0.5);
  w.style.left = `${rand(5, 75).toFixed(0)}%`;
  w.style.top = `${rand(8, 85).toFixed(0)}%`;
  w.style.rotate = `${rand(-12, 12).toFixed(0)}deg`;
  layer.append(w);
  setTimeout(() => w.remove(), 700);
}

/** A dull, jammed "clunk" (synthesized, like the rest of the site's sound effects). */
function clunk() {
  const { ctx } = audio();
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = "square";
  o.frequency.setValueAtTime(95, t);
  o.frequency.exponentialRampToValueAtTime(38, t + 0.14);
  f.type = "lowpass";
  f.frequency.value = 520;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.3, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(f).connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.2);
}

/** main.js calls this from start() while isStuck(). */
export function stuckPress() {
  if (phase !== "stuck") return;
  presses++;
  const btn = $("#press-start");
  const cover = $("#cover-mascot");
  clunk();
  btn.animate(
    [{ transform: "none" }, { transform: "translate(-6px, 1px)" }, { transform: "translate(6px, -1px)" },
      { transform: "translate(-3px, 0)" }, { transform: "none" }],
    { duration: 320 },
  );
  if (presses === 2) {
    btn.classList.add("stuck");
    cover.classList.add("frozen");
  }
  if (presses === 3) {
    cover.classList.add("stare");
    const label = btn.textContent;
    btn.textContent = corrupt("DON'T", 0.5);
    setTimeout(() => { btn.textContent = label; }, 280);
  }
  if (presses >= STUCK_PRESSES) jumpscare();
}

async function jumpscare() {
  phase = "scaring";
  const resumeMusic = playerState().playing;
  pausePlayer();
  const box = document.createElement("div");
  box.className = "jumpscare";
  box.setAttribute("aria-hidden", "true");
  box.append(inku("jumpscare-face scream"));
  document.body.append(box);
  scream.currentTime = SCREAM_FROM;
  scream.volume = 1;
  scream.play().catch(() => {});
  const len = (scream.duration || 0) * 1000;
  await wait(Math.min(3000, Math.max(1800, len || 2200)));

  box.classList.add("out");
  fadeOut(scream, 400);
  $("#press-start").classList.remove("stuck");
  $("#cover-mascot").classList.remove("frozen", "stare");
  await wait(400);
  box.remove();
  phase = "done";
  afterword = true;
  unlock("scare");
  if (resumeMusic) resumePlayer();
}
