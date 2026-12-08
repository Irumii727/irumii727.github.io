// =====================================================================
//  The site's music player: one tape deck shared by the whole site.
//  Songs keep playing while you flip pages. Both cassettes (the big one
//  in Ch.3 and the mini one under the ♪ button) are just remotes for it.
// =====================================================================
import { SITE } from "./config.js";
import { setSound, isSoundOn, setBeatVolume } from "./beat.js";

/** Track 0 is the site's own synthesized beat; the rest come from config.js. */
export const TRACKS = [
  { title: "Irumii's Theme", artist: "Inku · this site's beat", theme: true },
  ...SITE.music,
];

const audio = new Audio();
audio.preload = "metadata";
let current = -1;
let shuffle = localStorage.getItem("irumii-shuffle") === "on";
const history = []; // for ◀◀ while shuffling
const saved = parseFloat(localStorage.getItem("irumii-volume"));
audio.volume = Number.isFinite(saved) ? saved : 0.8;
setBeatVolume(audio.volume);

// ---------------- state + listeners ----------------
const subs = new Set();
/** Subscribe to player changes; called right away with the current state. Returns an unsubscribe. */
export function onPlayer(fn) {
  subs.add(fn);
  fn(state());
  return () => subs.delete(fn);
}
const emit = () => { const s = state(); subs.forEach((fn) => fn(s)); };

export function state() {
  const track = TRACKS[current] || null;
  return {
    i: current,
    track,
    playing: track ? (track.theme ? isSoundOn() : !audio.paused) : false,
    time: track?.theme ? 0 : audio.currentTime,
    duration: track?.theme ? 0 : audio.duration || 0,
    shuffle,
    volume: audio.muted ? 0 : audio.volume,
    palette: palettes[current] || null,
    palettes,
  };
}

["play", "pause", "timeupdate", "loadedmetadata", "durationchange", "volumechange"].forEach((e) => audio.addEventListener(e, emit));
audio.addEventListener("ended", () => next(true));
audio.addEventListener("error", () => { if (current > 0) emit(); });

// the site beat and a song never play at the same time
document.addEventListener("sound-change", (e) => {
  if (e.detail) {
    if (!audio.paused) audio.pause();
    current = 0; // the beat is "Irumii's Theme"
  }
  emit();
});

// ---------------- controls ----------------
const songs = () => TRACKS.map((t, i) => (t.audio ? i : -1)).filter((i) => i >= 0);

export function play(i, fromHistory = false) {
  const t = TRACKS[i];
  if (!t) return;
  if (i === current) return toggle();
  if (current >= 0 && !fromHistory) history.push(current);
  current = i;
  audio.pause();
  if (t.theme) {
    setSound(true);
  } else if (t.audio) {
    if (isSoundOn()) setSound(false);
    current = i; // (setSound(false) doesn't change the track, but be explicit)
    audio.src = encodeURI(t.audio);
    audio.play().catch(() => emit());
  }
  updateMediaSession();
  ensurePalettes();
  emit();
}

/** Play / pause. With nothing loaded yet it starts the first song. */
export function toggle() {
  const t = TRACKS[current];
  if (!t) return play(songs()[0] ?? 0);
  if (t.theme) setSound(!isSoundOn());
  else if (audio.paused) {
    if (isSoundOn()) setSound(false);
    current = TRACKS.indexOf(t);
    audio.play().catch(() => emit());
  } else audio.pause();
  emit();
}

/** Start playing (whatever's loaded, or the site's own beat) if nothing is. */
export function resume() {
  if (state().playing) return;
  if (current < 0) play(0);
  else toggle();
}
/** Stop everything (the song and the site beat). */
export function pause() {
  if (!audio.paused) audio.pause();
  if (isSoundOn()) setSound(false);
  emit();
}

/** Next song (wraps around; random while shuffling). */
export function next(auto = false) {
  const list = songs();
  if (!list.length) return;
  let i;
  if (shuffle && list.length > 1) {
    const others = list.filter((x) => x !== current);
    i = others[Math.floor(Math.random() * others.length)];
  } else {
    i = list[(list.indexOf(current) + 1) % list.length];
  }
  if (i === current && auto) { audio.currentTime = 0; audio.play(); return; }
  play(i);
}

/** Back to the start of the song, or (near the start) the previous one. */
export function prev() {
  const t = TRACKS[current];
  if (t && !t.theme && audio.currentTime > 3) { audio.currentTime = 0; return; }
  const list = songs();
  if (!list.length) return;
  if (shuffle && history.length) return play(history.pop(), true);
  const k = list.indexOf(current);
  play(list[(k - 1 + list.length) % list.length]);
}

/** Jump to a point in the song (0..1). */
export function seek(frac) {
  if (TRACKS[current]?.theme || !audio.duration) return;
  audio.currentTime = Math.max(0, Math.min(1, frac)) * audio.duration;
}

export function setVolume(v) {
  v = Math.max(0, Math.min(1, v));
  audio.muted = v === 0;
  if (v > 0) audio.volume = v;
  localStorage.setItem("irumii-volume", String(v || audio.volume));
  setBeatVolume(v);
  emit();
}
let beforeMute = audio.volume;
export function toggleMute() {
  if (audio.muted || audio.volume === 0) setVolume(beforeMute || 0.8);
  else { beforeMute = audio.volume; setVolume(0); }
}

export function setShuffle(on) {
  shuffle = on;
  localStorage.setItem("irumii-shuffle", on ? "on" : "off");
  emit();
}

// ---------------- system media keys / lock screen ----------------
function updateMediaSession() {
  const t = TRACKS[current];
  if (!("mediaSession" in navigator) || !t) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: t.title,
    artist: t.artist,
    album: t.album || "Irumii's tape",
    artwork: t.cover ? [{ src: encodeURI(t.cover), sizes: "600x600", type: "image/jpeg" }] : [],
  });
}
if ("mediaSession" in navigator) {
  const ms = navigator.mediaSession;
  ms.setActionHandler("play", toggle);
  ms.setActionHandler("pause", toggle);
  ms.setActionHandler("nexttrack", () => next());
  ms.setActionHandler("previoustrack", prev);
}

// =====================================================================
//  Colours: each track is colour-coded from its cover, in the browser.
// =====================================================================
const palettes = TRACKS.map(() => null);
let paletteJob = null;

/** Work out every track's colours once (on first use) so no two tracks look alike. */
export function ensurePalettes() {
  if (paletteJob) return paletteJob;
  paletteJob = Promise.all(TRACKS.map((t) => (t.cover && !t.color ? coverColors(encodeURI(t.cover)) : Promise.resolve(null)))).then((found) => {
    const used = [];
    const hueGap = (a, b) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b)) * 360;
    TRACKS.forEach((t, i) => {
      let pal = null;
      if (t.color) pal = hexPalette(t.color);
      else if (!t.cover) pal = hexPalette("#e8202a"); // the site theme uses the site red
      else if (found[i]?.length) {
        // the strongest colour that isn't too close to an earlier track's; otherwise the most different one
        const gapTo = (cand) => Math.min(360, ...used.map((h) => hueGap(cand.h, h)));
        const pick = found[i].find((cand) => gapTo(cand) > 22) || found[i].reduce((a, b) => (gapTo(b) > gapTo(a) ? b : a));
        pal = paletteFrom(pick);
      }
      if (!pal) return;
      if (t.cover) used.push(pal.h); // only the covers need to stay apart from each other
      palettes[i] = pal;
    });
    emit();
  });
  return paletteJob;
}

/** The cover's main colours, strongest first. */
function coverColors(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const N = 40;
      const cv = document.createElement("canvas");
      cv.width = cv.height = N;
      const g = cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data;
      // bucket the colourful pixels by hue
      const bins = Array.from({ length: 24 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
      for (let i = 0; i < d.length; i += 4) {
        const [h, sat, l] = rgbToHsl(d[i], d[i + 1], d[i + 2]);
        if (sat < 0.3 || l < 0.18 || l > 0.85) continue;
        const w = sat * sat * (1 - Math.abs(l - 0.5) * 1.4);
        const bin = bins[Math.floor(h * 24) % 24];
        bin.w += w; bin.r += d[i] * w; bin.g += d[i + 1] * w; bin.b += d[i + 2] * w;
      }
      const ranked = bins.filter((b) => b.w > 0).sort((a, b) => b.w - a.w);
      if (!ranked.length) return resolve([]);
      const top = ranked[0].w;
      resolve(ranked.filter((b) => b.w > top * 0.04).slice(0, 6).map((b) => {
        const [h, sat, l] = rgbToHsl(b.r / b.w, b.g / b.w, b.b / b.w);
        // keep it bold enough to read as a colour, never washed out or muddy
        return { h, s: Math.max(sat, 0.55), l: Math.min(Math.max(l, 0.42), 0.6) };
      }));
    };
    img.onerror = () => resolve([]);
    img.src = src;
  });
}
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const dd = max - min;
  const sat = l > 0.5 ? dd / (2 - max - min) : dd / (max + min);
  const h = max === r ? (g - b) / dd + (g < b ? 6 : 0) : max === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
  return [h / 6, sat, l];
}
function hslToRgb({ h, s: sat, l }) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    return l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}
const css = ({ h, s, l }) => `hsl(${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
/** how bright a colour looks to the eye (0..1) */
const luminance = (a) => hslToRgb(a).reduce((sum, v, i) => sum + [0.2126, 0.7152, 0.0722][i] * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), 0);
/** accent + a deep shade for the cassette shell + a light tint for the label + readable text colour */
function paletteFrom(a) {
  const L = luminance(a);
  const onWhite = 1.05 / (L + 0.05);
  const onInk = (L + 0.05) / 0.056;
  return {
    h: a.h,
    c: css(a),
    dark: css({ h: a.h, s: Math.min(a.s, 0.55), l: 0.17 }),
    soft: css({ h: a.h, s: Math.min(a.s, 0.7), l: 0.92 }),
    ink: onInk > onWhite ? "#111111" : "#ffffff",
  };
}
function hexPalette(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  const [h, sat, l] = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
  return paletteFrom({ h, s: sat, l });
}

/** Put a palette's colours on an element as CSS variables (--c, --c-dark, --c-soft, --c-ink). */
export function paint(el, pal) {
  if (!el || !pal) return;
  el.style.setProperty("--c", pal.c);
  el.style.setProperty("--c-dark", pal.dark);
  el.style.setProperty("--c-soft", pal.soft);
  el.style.setProperty("--c-ink", pal.ink);
}
