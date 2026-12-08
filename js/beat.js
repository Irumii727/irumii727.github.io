// =====================================================================
//  Beat engine: one clock for the whole site + all synthesized sounds.
//  No audio files: everything is made with the Web Audio API.
// =====================================================================
import { SITE } from "./config.js";

const spb = 60 / SITE.bpm; // seconds per beat
const t0 = performance.now() / 1000;
const listeners = new Set();
let lastBeat = -1;

export const now = () => performance.now() / 1000;
export const secondsPerBeat = spb;
export const beatTime = (n) => t0 + n * spb;

/** Which beat is closest to time t, and how far off (seconds, + = late). */
export function nearestBeat(t = now()) {
  const n = Math.round((t - t0) / spb);
  return { n, dt: t - beatTime(n) };
}

export function onBeat(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function tick() {
  const n = Math.floor((now() - t0) / spb);
  if (n !== lastBeat) {
    lastBeat = n;
    listeners.forEach((fn) => fn(n));
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ---------------- audio ----------------
let ctx = null;
let master = null;
let noiseBuf = null;
let soundOn = false;
let nextBeat = 0;
let timer = null;

export function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.32 * beatVol;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  return { ctx, master };
}

/** The player's volume slider also turns the beat up or down (0..1). */
let beatVol = 1;
export function setBeatVolume(v) {
  beatVol = v;
  if (master) master.gain.value = 0.32 * v;
}

export const isSoundOn = () => soundOn;

/** Sound preference: on unless the visitor switched it off before. */
export const soundPreferred = () => localStorage.getItem("irumii-sound") !== "off";

export function setSound(on) {
  soundOn = on;
  localStorage.setItem("irumii-sound", on ? "on" : "off");
  clearTimeout(timer);
  if (on) {
    audio();
    nextBeat = Math.floor((now() - t0) / spb) + 1;
    schedule();
  }
  document.dispatchEvent(new CustomEvent("sound-change", { detail: on }));
}

function schedule() {
  if (!soundOn) return;
  const offset = ctx.currentTime - now();
  const horizon = now() + 0.2;
  while (beatTime(nextBeat) < horizon) {
    const at = beatTime(nextBeat) + offset;
    if (at > ctx.currentTime) playBeat(nextBeat, at); // skip beats we missed (hidden tab)
    nextBeat++;
  }
  timer = setTimeout(schedule, 50);
}

// Am – F – C – G, one chord per bar, lo-fi arpeggio on 8th notes
const CHORDS = [
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [261.63, 329.63, 392.0],
  [196.0, 246.94, 293.66],
];

function playBeat(n, t) {
  const inBar = ((n % 4) + 4) % 4;
  const bar = Math.floor(n / 4);
  if (inBar === 0 || inBar === 2) kick(t);
  else snare(t);
  hat(t, 0.09);
  hat(t + spb / 2, 0.05);
  const chord = CHORDS[((bar % 4) + 4) % 4];
  pluck(chord[inBar % 3] * 2, t, 0.06);
  pluck(chord[(inBar + 1) % 3] * 2, t + spb / 2, 0.045);
  if (inBar === 0) pluck(chord[0] / 2, t, 0.12, 1.6);
}

function env(g, t, peak, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
}

function kick(t) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  env(g, t, 0.9, 0.28);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.3);
}

function noise(t, filterType, freq, peak, decay) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = filterType;
  f.frequency.value = freq;
  const g = ctx.createGain();
  env(g, t, peak, decay);
  s.connect(f).connect(g).connect(master);
  s.start(t);
  s.stop(t + decay + 0.05);
}

const snare = (t) => noise(t, "highpass", 1200, 0.35, 0.16);
const hat = (t, v) => noise(t, "highpass", 7500, v, 0.04);

function pluck(freq, t, peak, decay = 0.5) {
  const o = ctx.createOscillator();
  o.type = "triangle";
  o.frequency.value = freq;
  const f = ctx.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 1800;
  const g = ctx.createGain();
  env(g, t, peak, decay);
  o.connect(f).connect(g).connect(master);
  o.start(t);
  o.stop(t + decay + 0.05);
}

// ---------------- sound effects (follow the sound toggle) ----------------
export const sfx = {
  judge(kind) {
    if (!soundOn) return;
    const t = ctx.currentTime;
    if (kind === "PERFECT") { pluck(1318.5, t, 0.18, 0.25); pluck(1975.5, t + 0.05, 0.12, 0.3); }
    else if (kind === "GREAT") pluck(987.77, t, 0.14, 0.25);
    else noise(t, "lowpass", 400, 0.2, 0.1);
  },
  page() {
    if (!soundOn) return;
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(600, t);
    f.frequency.exponentialRampToValueAtTime(3500, t + 0.25);
    const g = ctx.createGain();
    env(g, t, 0.25, 0.3);
    s.connect(f).connect(g).connect(master);
    s.start(t);
    s.stop(t + 0.35);
  },
  unlock() {
    if (!soundOn) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => pluck(f, t + i * 0.07, 0.15, 0.4));
  },
  blip() {
    if (!soundOn) return;
    pluck(880, ctx.currentTime, 0.08, 0.12);
  },
};

// ---------------- guitar (Karplus–Strong plucked string) ----------------
const stringCache = new Map();
export function guitarNote(freq) {
  const { ctx: c } = audio();
  const key = freq.toFixed(2);
  let buf = stringCache.get(key);
  if (!buf) {
    const sr = c.sampleRate;
    const len = Math.floor(sr * 2.2);
    buf = c.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const N = Math.round(sr / freq);
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    for (let i = N; i < len; i++) d[i] = 0.497 * (d[i - N] + d[i - N - 1 < 0 ? 0 : i - N - 1]);
    stringCache.set(key, buf);
  }
  const s = c.createBufferSource();
  s.buffer = buf;
  const g = c.createGain();
  g.gain.value = 0.7;
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 3200;
  s.connect(f).connect(g).connect(master);
  s.start();
}
