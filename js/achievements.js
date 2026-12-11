// =====================================================================
//  Achievements: saved in the visitor's browser (localStorage).
// =====================================================================
import { sfx } from "./beat.js";
import { say } from "./mascot.js";

export const ACHIEVEMENTS = [
  { id: "start", name: "Chapter One", desc: "Pressed START." },
  { id: "perfect", name: "On The Beat", desc: "Hit a PERFECT on the title screen." },
  { id: "combo", name: "Combo x16", desc: "Kept a 16-hit combo going." },
  { id: "terminal", name: "Hacker Mode", desc: "Opened the terminal." },
  { id: "poke", name: "That Tickles", desc: "Poked Inku 5 times." },
  { id: "shred", name: "Shredder", desc: "Played 12 notes on the fretboard." },
  { id: "reader", name: "Patch Reader", desc: "Read the patch notes." },
  { id: "explorer", name: "Completionist", desc: "Visited every chapter." },
  { id: "konami", name: "Omake Unlocked", desc: "Entered the secret code." },
  { id: "sudo", name: "Nice Try", desc: "Tried to sudo your way in." },
  { id: "maimai", name: "Arcade Regular", desc: "Found the maimai corner." },
  { id: "secret", name: "You Know The Rules", desc: "Pressed the button on the secret page. No regrets." },
  { id: "scare", name: "Ink Stains", desc: "Poked Inku one too many times. Then pressed START anyway." },
];

const KEY = "irumii-achievements";
const got = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));

export const has = (id) => got.has(id);
export const count = () => got.size;

export function unlock(id) {
  if (got.has(id)) return;
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (!a) return;
  got.add(id);
  localStorage.setItem(KEY, JSON.stringify([...got]));
  sfx.unlock();
  toast(`★ ACHIEVEMENT: ${a.name}`, a.desc);
  if (got.size === ACHIEVEMENTS.length) setTimeout(() => say("You got EVERY achievement?! You're a legend."), 1200);
  renderList();
}

export function toast(title, body = "") {
  const box = document.getElementById("toasts");
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `<b></b><span></span>`;
  t.querySelector("b").textContent = title;
  t.querySelector("span").textContent = body;
  box.appendChild(t);
  setTimeout(() => t.classList.add("out"), 3600);
  setTimeout(() => t.remove(), 4200);
}

export function renderList() {
  const ul = document.getElementById("ach-list");
  if (!ul) return;
  ul.innerHTML = "";
  ACHIEVEMENTS.forEach((a) => {
    const li = document.createElement("li");
    const on = got.has(a.id);
    li.className = on ? "got" : "locked";
    li.innerHTML = `<b></b><span></span>`;
    li.querySelector("b").textContent = on ? `★ ${a.name}` : "☆ ???";
    li.querySelector("span").textContent = on ? a.desc : "Keep exploring…";
    ul.appendChild(li);
  });
  const c = document.getElementById("ach-count");
  if (c) c.textContent = `${got.size} / ${ACHIEVEMENTS.length}`;
}
