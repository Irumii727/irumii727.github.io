/**
 * Mailbox for the guestbook on irumii727.github.io. Setup steps: SETUP.md
 *
 * Lives inside a Google Sheet. Visitors' notes land in the sheet and stay private
 * until you tick the "Show" box on their row. Untick it to take a note down.
 *
 * @OnlyCurrentDoc  <- limits this script to this one sheet, nothing else in your Drive
 */
const TAB = "Guestbook";
const HEAD = ["Show", "Name", "Message", "Date"];
const MAX_WAITING = 300;  // stop accepting mail when this many notes are waiting for you
const MAX_PER_MINUTE = 8; // for the whole site

/** Run this once from the editor. It makes the tab and asks for permission. */
function setup() {
  sheet_();
}

function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let tab = book.getSheetByName(TAB);
  if (!tab) {
    tab = book.insertSheet(TAB);
    tab.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold");
    tab.setFrozenRows(1);
    tab.setColumnWidth(3, 520);
  }
  return tab;
}

function rows_(tab) {
  const n = tab.getLastRow() - 1;
  return n > 0 ? tab.getRange(2, 1, n, HEAD.length).getValues() : [];
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

const clean_ = (text) => String(text == null ? "" : text).trim().replace(/\s+/gu, " ");
const UNSAFE = /[<>@\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|:\/\/|www\.|\b[\w-]+\.[a-z]{2,}\b/iu;

/** The site reads this: only ticked notes, newest first. */
function doGet() {
  const notes = rows_(sheet_())
    .filter((r) => r[0] === true)
    .reverse()
    .slice(0, 24)
    .map((r) => ({
      name: String(r[1]),
      text: String(r[2]),
      date: r[3] instanceof Date ? Utilities.formatDate(r[3], "Asia/Manila", "yyyy-MM-dd") : String(r[3]).slice(0, 10),
    }));
  return json_({ ok: true, notes });
}

/** The site posts new notes here. */
function doPost(e) {
  let note;
  try {
    note = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "That didn't arrive in one piece. Try again." });
  }
  if (!note || typeof note !== "object") return json_({ ok: false, error: "That didn't arrive in one piece. Try again." });
  if (note.website) return json_({ ok: true }); // hidden field: only bots fill it in

  const text = clean_(note.text);
  const name = clean_(note.name) || "Anonymous";
  if (!text || Array.from(text).length > 140 || UNSAFE.test(text) || /(.)\1{9}/u.test(text) ||
      !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(text))
    return json_({ ok: false, error: "Short plain text only, please: no links or tags." });
  if (Array.from(name).length > 24 || UNSAFE.test(name))
    return json_({ ok: false, error: "That name won't fit. Try a shorter plain one." });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return json_({ ok: false, error: "The mailbox is busy. Try again in a moment." });
  try {
    const cache = CacheService.getScriptCache();
    const key = "m" + Math.floor(Date.now() / 60000);
    const sent = Number(cache.get(key) || 0);
    if (sent >= MAX_PER_MINUTE) return json_({ ok: false, error: "The mailbox is busy. Try again in a minute." });

    const tab = sheet_();
    const all = rows_(tab);
    if (all.some((r) => clean_(r[2]).toLowerCase() === text.toLowerCase()))
      return json_({ ok: false, error: "Someone already sent that exact note." });
    if (all.filter((r) => r[0] !== true).length >= MAX_WAITING)
      return json_({ ok: false, error: "The mailbox is full right now. Come back soon!" });

    cache.put(key, String(sent + 1), 120);
    const row = tab.getLastRow() + 1;
    // The leading ' keeps Sheets from running a note that starts with = as a formula.
    tab.getRange(row, 2, 1, 3).setValues([["'" + name, "'" + text, new Date()]]);
    tab.getRange(row, 1).insertCheckboxes();
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
