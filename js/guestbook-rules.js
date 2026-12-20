// Used both in the guestbook and by the publisher. Count Unicode code points.
export const LIMIT = 140;
export const clean = text => text.trim().replace(/\s+/gu, " ");
export function problem(text) {
  const line = clean(text);
  if (!line) return "Write a message first.";
  if ([...line].length > LIMIT) return "Keep it to 140 characters.";
  if (/[<>@\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]|:\/\/|www\.|\b[\w-]+\.[a-z]{2,}\b/iu.test(line))
    return "Plain text only. Skip links, tags and mentions.";
  if (/(.)\1{9}/u.test(line) || !/[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(line))
    return "Try a short note without repeated characters.";
  return "";
}
export const validLogin = name => typeof name === "string" && /^[a-z\d][a-z\d-]{0,38}$/i.test(name);
