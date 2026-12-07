import { readdirSync, readFileSync } from "node:fs";
let errors = 0;
const fail = (m) => { console.error("✗ " + m); errors++; };
for (const level of readdirSync("content")) {
  const items = [];
  for (const file of readdirSync(`content/${level}`)) {
    try { items.push(...JSON.parse(readFileSync(`content/${level}/${file}`, "utf8")).map((i) => ({ ...i, file: `${level}/${file}` }))); }
    catch (e) { fail(`${level}/${file}: invalid JSON (${e.message})`); }
  }
  const ids = new Set();
  for (const i of items) {
    const needsTopic = !i.file.endsWith("grammar.json"); // grammar has no topics
    if (!i.id || (needsTopic && !i.topic) || !(i.title || i.word)) fail(`${i.file}: every item needs id, ${needsTopic ? "topic and " : ""}title/word (${i.id})`);
    if (ids.has(i.id)) fail(`${i.file}: duplicate id ${i.id}`);
    ids.add(i.id);
    if (
      i.forms?.praesens?.length > 0 &&
      i.forms.praesens.length !== 6
    ) {
    fail(`${i.id}: praesens needs 6 forms`);
  }
  }
  for (const i of items) for (const r of i.related ?? []) if (!ids.has(r)) fail(`${i.id}: unknown related id ${r}`);
  console.log(`${level}: ${items.length} items checked`);
}
if (errors) process.exit(1);
