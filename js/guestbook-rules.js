// The same checks run again in guestbook/Code.gs, so nobody can skip them. Keep the two in step.
// Lengths count Unicode code points.
export const LIMIT = 140;
export const NAME_LIMIT = 24;
export const clean = text => String(text ?? "").trim().replace(/\s+/gu, " ");
const unsafe = /[<>@\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]|:\/\/|www\.|\b[\w-]+\.[a-z]{2,}\b/iu;

export function problem(text) {
  const line = clean(text);
  if (!line) return "Write a message first.";
  if ([...line].length > LIMIT) return "Keep it to 140 characters.";
  if (unsafe.test(line)) return "Plain text only. Skip links, tags and mentions.";
  if (/(.)\1{9}/u.test(line) || !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(line))
    return "Try a short note without repeated characters.";
  return "";
}
export function nameProblem(text) {
  const name = clean(text);
  if ([...name].length > NAME_LIMIT) return "Keep your name to 24 characters.";
  return unsafe.test(name) ? "Names are plain text only: no links or @." : "";
}
