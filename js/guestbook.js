import { $ } from "./util.js";
import { mountMascot } from "./mascot.js";
import { clean, LIMIT, problem, validLogin } from "./guestbook-rules.js";

const feed = "https://raw.githubusercontent.com/Irumii727/irumii727.github.io/guestbook/guestbook.json";
let notes = [], pending, loadedAt = 0, lastAttempt = 0;

function readMail() {
  if (pending) return pending;
  if (Date.now() - loadedAt < 60000) return Promise.resolve(notes);
  lastAttempt = Date.now();
  pending = fetch(feed, { credentials: "omit", cache: "no-cache", signal: AbortSignal.timeout(8000) })
    .then(response => {
      if (!response.ok) throw new Error("Mail unavailable");
      return response.json();
    }).then(list => {
      if (!Array.isArray(list)) throw new Error("Invalid feed");
      notes = list.slice(0, 24).filter(n => validLogin(n?.name) && typeof n.text === "string"
        && !problem(n.text) && /^\d{4}-\d\d-\d\d$/.test(n.date));
      loadedAt = Date.now();
      return notes;
    }).catch(() => { notes = []; return null; })
    .finally(() => { pending = null; });
  return pending;
}

const hints = [
  "Got a song for me? Sign the guestbook!",
  "Tap to the beat. Can you hit a PERFECT?",
  "Psst… you can play guitar in Chapter 3!",
  "I got dibs on the headphones!",
  "There’s a whole arcade hiding in Chapter 4!",
  "One more episode? You bring the snacks!",
];
let timer, hideTimer, nextTip = 0, nextGuest = 0, featureGuest = true;

export function quietCover() {
  clearTimeout(timer);
  clearTimeout(hideTimer);
  $("#cover-chat").hidden = true;
}

export function coverMail(delay = 2600) {
  quietCover();
  const title = $("#title");
  if (title.hidden || title.classList.contains("leaving") || document.hidden) return;
  if (Date.now() - lastAttempt > 300000) readMail();
  timer = setTimeout(() => {
    if (title.hidden || title.classList.contains("leaving") || document.hidden) return;
    if (!$("#secret-page").hidden || document.querySelector(".scare-layer") || $("#key-trail").childElementCount) {
      coverMail(5000);
      return;
    }
    const bubble = $("#cover-chat");
    const guest = featureGuest && notes.length ? notes[nextGuest++ % notes.length] : null;
    featureGuest = !guest;
    $("b", bubble).textContent = guest ? "@" + guest.name : "Inku";
    const words = guest ? [...guest.text] : [];
    $("span", bubble).textContent = guest
      ? words.slice(0, 66).join("").trimEnd() + (words.length > 66 ? "…" : "")
      : hints[nextTip++ % hints.length];
    bubble.hidden = false;
    hideTimer = setTimeout(() => { bubble.hidden = true; }, 6400);
    timer = setTimeout(() => coverMail(0), 16500 + Math.random() * 6500);
  }, delay);
}

function letter({ name, text, date }) {
  const entry = document.createElement("li");
  const quote = document.createElement("blockquote");
  quote.className = "mail-bubble";
  quote.textContent = text;
  const by = document.createElement("b");
  by.textContent = "@" + name;
  const when = document.createElement("time");
  when.dateTime = date;
  when.textContent = new Date(date + "T00:00:00Z").toLocaleDateString("en-US",
    { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  entry.append(quote, by, when);
  return entry;
}

async function paintMail() {
  const list = await readMail();
  $("#mail-list").replaceChildren(...(list || []).map(letter));
  $("#mail-count").textContent = list?.length ? String(list.length).padStart(2, "0") : "";
  $("#mail-status").textContent = !list ? "Reader mail is unavailable. You can still sign on GitHub."
    : list.length ? "" : "Be the first to sign this volume!";
  $("#mail-retry").hidden = !!list;
}

export function initGuestbook() {
  mountMascot($("#mail-inku"));
  const draft = $("#mail-draft"), copy = $("#mail-copy"), help = $("#mail-help");
  function update() {
    const n = [...clean(draft.value)].length;
    const error = problem(draft.value);
    $("#mail-counter").textContent = n + " / " + LIMIT;
    copy.disabled = !!error;
    help.textContent = n ? error : "";
    draft.setAttribute("aria-invalid", String(!!(n && error)));
    copy.textContent = "1. Copy note";
  }
  draft.addEventListener("input", update);
  update();
  copy.addEventListener("click", async () => {
    const message = clean(draft.value);
    if (problem(message)) return;
    try {
      await navigator.clipboard.writeText(message);
      if (clean(draft.value) !== message) return;
      copy.textContent = "Copied ✓";
      help.textContent = "Paste your note in the GitHub thread and click Comment.";
    } catch {
      draft.focus();
      draft.select();
      help.textContent = "Copy the selected text, then paste it in the GitHub thread.";
    }
  });
  $("#mail-retry").addEventListener("click", paintMail);
  function sync() {
    coverMail();
    if (!document.hidden && !$("#app").hidden && !$("#ch8").hidden) paintMail();
  }
  document.addEventListener("visibilitychange", sync);
  const observer = new MutationObserver(sync);
  for (const el of [$("#ch8"), $("#title")]) observer.observe(el, { attributeFilter: ["hidden"] });
  setInterval(() => {
    if (!document.hidden && !$("#app").hidden && !$("#ch8").hidden) paintMail();
  }, 300000);
  sync();
}
