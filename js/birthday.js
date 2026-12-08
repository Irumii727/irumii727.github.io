// =====================================================================
//  Birthday mode: the age on the site counts itself up every year, and
//  on the birthday (SITE.birthday in config.js) the whole book throws a
//  party: a banner, Inku in a Santa hat, and confetti on the profile.
//
//  Preview it any day of the year: add ?birthday to the address,
//  e.g.  http://localhost:5517/?birthday
// =====================================================================
import { SITE } from "./config.js";

const [BY, BM, BD] = SITE.birthday.split("-").map(Number);
const preview = new URLSearchParams(location.search).has("birthday");

/** Today (or the birthday itself, when previewing with ?birthday). */
export function today() {
  const d = new Date();
  return preview ? new Date(d.getFullYear(), BM - 1, BD, 12) : d;
}

export function ageOn(d = today()) {
  const m = d.getMonth() + 1;
  const beforeBirthday = m < BM || (m === BM && d.getDate() < BD);
  return d.getFullYear() - BY - (beforeBirthday ? 1 : 0);
}

export const isBirthday = (d = today()) => d.getMonth() + 1 === BM && d.getDate() === BD;

/** Whole days until the next birthday (0 on the day itself). */
export function daysUntil(d = today()) {
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let next = new Date(d.getFullYear(), BM - 1, BD);
  if (next < start) next = new Date(d.getFullYear() + 1, BM - 1, BD);
  return Math.round((next - start) / 86400000);
}

/** Fill in {age} in text from config.js. */
export const fill = (text) => String(text).replaceAll("{age}", ageOn());

// ---------------- confetti ----------------
const SHAPES = ["rect", "rect", "dot", "tri", "squiggle"];
const COLORS = ["red", "red", "ink", "paper"];
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function piece(cls) {
  const p = document.createElement("span");
  p.className = `confetti ${cls} ${pick(SHAPES)} ${pick(COLORS)}`;
  p.setAttribute("aria-hidden", "true");
  p.style.setProperty("--r", `${Math.round(Math.random() * 360)}deg`);
  p.style.setProperty("--delay", `${(Math.random() * 1.6).toFixed(2)}s`);
  return p;
}

/** Confetti hanging in the air all around an element (the profile picture). */
export function confettiRing(box, n = 28) {
  for (let i = 0; i < n; i++) {
    const p = piece("ring");
    // a ring just outside the frame (it's 170px wide), close enough not to land on the text next to it
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.25;
    const dist = 100 + Math.random() * 22;
    p.style.setProperty("--x", `${(Math.cos(a) * dist).toFixed(0)}px`);
    p.style.setProperty("--y", `${(Math.sin(a) * dist).toFixed(0)}px`);
    p.style.setProperty("--pop", `${(Math.random() * 0.3).toFixed(2)}s`);
    box.append(p);
  }
}

/** A one-off shower of confetti over the whole screen. */
export function confettiRain(n = 70) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("div");
  layer.className = "confetti-rain";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < n; i++) {
    const p = piece("fall");
    p.style.left = `${(Math.random() * 100).toFixed(1)}%`;
    p.style.setProperty("--sway", `${Math.round(Math.random() * 80 - 40)}px`);
    p.style.setProperty("--fall", `${(2.2 + Math.random() * 1.8).toFixed(2)}s`);
    p.style.setProperty("--delay", `${(Math.random() * 0.9).toFixed(2)}s`);
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 5000);
}

/** The party hat drawn on top of the profile picture. */
export const PARTY_HAT = `
<svg class="party-hat" viewBox="0 0 90 110" aria-hidden="true">
  <defs>
    <pattern id="hat-stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
      <rect width="16" height="16" fill="#fff"/><rect width="7" height="16" fill="var(--accent,#e8202a)"/>
    </pattern>
    <pattern id="hat-tone" width="5" height="5" patternUnits="userSpaceOnUse">
      <circle cx="2.5" cy="2.5" r="1.1" fill="#111"/>
    </pattern>
  </defs>
  <path d="M46 14 L80 96 Q46 106 12 96 Z" fill="url(#hat-stripes)" stroke="#111" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M46 14 L60 99 Q36 103 12 96 Z" fill="url(#hat-tone)" opacity="0.35"/>
  <path d="M10 96 Q46 108 82 96" stroke="#111" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M10 96 Q46 108 82 96" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="1 7"/>
  <g stroke="#111" stroke-width="3.5" stroke-linecap="round">
    <path d="M46 4 v-3 M46 24 v3 M36 14 h-3 M56 14 h3 M39 7 l-2 -2 M53 7 l2 -2 M39 21 l-2 2 M53 21 l2 2"/>
  </g>
  <circle cx="46" cy="14" r="9" fill="var(--accent,#e8202a)" stroke="#111" stroke-width="4"/>
</svg>`;
