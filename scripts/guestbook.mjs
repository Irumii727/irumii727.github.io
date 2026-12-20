import { writeFile } from "node:fs/promises";
import { clean, problem, validLogin } from "../js/guestbook-rules.js";

// A heart on the current revision by the repository owner is the only approval.
// A visitor editing an approved comment must never replace the published text.
export function selectMail(comments, owner) {
  const entries = [], people = new Set(), lines = new Set();
  for (const c of comments) {
    const name = c.author?.login;
    if (c.isMinimized || c.author?.__typename !== "User" || !validLogin(name) ||
        typeof c.body !== "string" || problem(c.body)) continue;
    const revision = Date.parse(c.lastEditedAt || c.createdAt);
    if (!c.reactions.nodes.some(r => r.user?.login === owner && Date.parse(r.createdAt) > revision)) continue;
    const text = clean(c.body);
    const key = text.normalize("NFKC").toLowerCase();
    if (people.has(name) || lines.has(key)) continue;
    entries.push({ name, text, date: c.createdAt.slice(0, 10) });
    people.add(name);
    lines.add(key);
    if (entries.length === 24) break;
  }
  return entries;
}

async function publish() {
  const [owner, name] = process.env.GITHUB_REPOSITORY.split("/");
  const query = `query ReaderMail($owner: String!, $name: String!, $before: String) {
    repository(owner: $owner, name: $name) {
      issue(number: 1) {
        comments(last: 100, before: $before) {
          pageInfo { startCursor hasPreviousPage }
          nodes {
            author { __typename login }
            body createdAt lastEditedAt isMinimized
            reactions(first: 100, content: HEART) { nodes { user { login } createdAt } }
          }
        }
      }
    }
  }`;
  const comments = [];
  let before, entries;
  do {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { Authorization: "Bearer " + process.env.GITHUB_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { owner, name, before } }),
    });
    if (!res.ok) throw new Error("Guestbook read failed: " + res.status);
    const { errors, data } = await res.json();
    if (errors?.length) throw new Error(errors[0].message);
    const page = data.repository.issue.comments;
    comments.push(...page.nodes.reverse());
    entries = selectMail(comments, owner);
    before = page.pageInfo.hasPreviousPage ? page.pageInfo.startCursor : null;
  } while (before && entries.length < 24 && comments.length < 1000);
  await writeFile(process.argv[2], JSON.stringify(entries, null, 2) + "\n");
  console.log(entries.length + " approved notes");
}

if (process.argv[2]) await publish();
