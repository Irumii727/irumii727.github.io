import { $ } from "./util.js";
import { mountMascot } from "./mascot.js";
import { SITE } from "./config.js";
import { clean, LIMIT, nameProblem, problem } from "./guestbook-rules.js";

// The mailbox is a Google Apps Script web app (guestbook/Code.gs). It only ever returns notes Irumii approved.
const box = SITE.guestbookUrl;
let notes = [], pending, loadedAt = 0, lastAttempt = 0;

function readMail() {
  if (!box) return Promise.resolve([]);
  if (pending) return pending;
  if (Date.now() - loadedAt < 60000) return Promise.resolve(notes);
  lastAttempt = Date.now();
  pending = fetch(box, { credentials: "omit", signal: AbortSignal.timeout(12000) })
    .then(response => {
      if (!response.ok) throw new Error("Mail unavailable");
      return response.json();
    }).then(data => {
      if (!Array.isArray(data?.notes)) throw new Error("Invalid feed");
      notes = data.notes.slice(0, 24).filter(n => typeof n?.name === "string" && !nameProblem(n.name)
        && typeof n.text === "string" && !problem(n.text) && /^\d{4}-\d\d-\d\d$/.test(n.date));
      loadedAt = Date.now();
      return notes;
    }).catch(() => { notes = []; return null; })
    .finally(() => { pending = null; });
  return pending;
}

// A plain text body keeps this a "simple" request: Apps Script can't answer the browser's preflight check.
async function sendMail(note) {
  const response = await fetch(box, {
    method: "POST", credentials: "omit", signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(note),
  });
  return response.json();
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
    $("b", bubble).textContent = guest ? guest.name : "Inku";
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
  by.textContent = name;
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
  $("#mail-status").textContent = !list ? "Reader mail didn’t load. Give it another try."
    : list.length ? "" : "Be the first to sign this volume!";
  $("#mail-retry").hidden = !!list;
}

export function initGuestbook() {
  mountMascot($("#mail-inku"));
  const name = $("#mail-name"), draft = $("#mail-draft"), send = $("#mail-send"), help = $("#mail-help");
  let sending = false;
  function update() {
    const n = [...clean(draft.value)].length;
    const badName = nameProblem(name.value), badText = problem(draft.value);
    $("#mail-counter").textContent = n + " / " + LIMIT;
    send.disabled = !box || sending || !!badName || !!badText;
    help.textContent = !box ? "The mailbox is closed for now. Come back soon!" : badName || (n ? badText : "");
    help.classList.toggle("bad", !!box && !!help.textContent);
    name.setAttribute("aria-invalid", String(!!badName));
    draft.setAttribute("aria-invalid", String(!!(n && badText)));
  }
  name.addEventListener("input", update);
  draft.addEventListener("input", update);
  update();
  $("#mail-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (send.disabled) return;
    sending = true;
    send.disabled = true;
    send.textContent = "Sending…";
    let result;
    try {
      result = await sendMail({ name: clean(name.value), text: clean(draft.value), website: $("#mail-website").value });
    } catch {
      result = { ok: false, error: "That didn’t send. Your note is still here, so try again." };
    }
    sending = false;
    send.textContent = "Send it";
    if (result?.ok) draft.value = "";
    update();
    help.classList.toggle("bad", !result?.ok);
    help.textContent = result?.ok ? "Got it! Your note shows up once Irumii approves it." : result?.error || "That didn’t send. Try again.";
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
