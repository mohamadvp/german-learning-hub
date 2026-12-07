// Local admin: `npm run admin`. Saves content files and publishes them with your own git login.
// No token is stored anywhere in this project or on the website.
import { createServer } from "node:http";
import { execFile, spawn } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";
import { createRequire } from "node:module";

const run = promisify(execFile);
const SECTIONS = ["grammar", "vocabulary", "phrases", "stories", "points", "expressions"];
const SITE = ["http://localhost:3000", "http://127.0.0.1:3000"];
const PORT = 4600;

const read = (level) => Object.fromEntries(SECTIONS.map((s) => [s, JSON.parse(readFileSync(`content/${level}/${s}.json`, "utf8"))]));

function save(level, data) {
  const ids = new Set();
  for (const s of SECTIONS) {
    if (!Array.isArray(data?.[s])) throw new Error(`Missing section ${s}`);
    for (const i of data[s]) {
      if (!i.id || (s !== "grammar" && !i.topic) || !(i.title || i.word)) throw new Error(`Incomplete item in ${s}`);
      if (ids.has(i.id)) throw new Error(`Duplicate id ${i.id}`);
      ids.add(i.id);
    }
  }
  for (const s of SECTIONS) for (const i of data[s]) for (const r of i.related ?? []) if (!ids.has(r)) throw new Error(`Unknown related id ${r}`);
  for (const s of SECTIONS) writeFileSync(`content/${level}/${s}.json`, JSON.stringify(data[s], null, 1) + "\n");
}

async function publish() {
  if (!existsSync(".git")) throw new Error("This folder is not a git repository yet. See README, “Publish”.");
  await run("git", ["add", "content", "public/audio"]);
  const { stdout } = await run("git", ["status", "--porcelain", "--", "content", "public/audio"]);
  if (stdout.trim()) await run("git", ["commit", "-m", "Update learning materials", "--", "content", "public/audio"]);
  await run("git", ["push"], { timeout: 60000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });
}

createServer(async (req, res) => {
  const reply = (code, body) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(body)); };
  // Only this computer, and only the local admin page, may talk to this server.
  const origin = req.headers.origin;
  if (req.headers.host !== `localhost:${PORT}` || !SITE.includes(origin)) return reply(403, { error: "Forbidden" });
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return reply(200, {});
  try {
    const url = new URL(req.url, "http://localhost");
    const level = url.searchParams.get("level");
    if (req.method === "POST" && req.headers["content-type"] !== "application/json") return reply(415, { error: "JSON only" });
    if (url.pathname === "/publish" && req.method === "POST") { await publish(); return reply(200, { ok: true }); }
    if (url.pathname !== "/content" || !readdirSync("content").includes(level)) return reply(404, { error: "Not found" });
    if (req.method === "GET") return reply(200, read(level));
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > 5e6) throw new Error("Too large"); }
    save(level, JSON.parse(body));
    reply(200, { ok: true });
  } catch (e) {
    reply(400, { error: (e.stderr || e.message).trim() });
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log("\nAdmin page: http://localhost:3000/admin/\n");
  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const env = { ...process.env, NEXT_PUBLIC_BASE_PATH: "" };
  spawn(process.execPath, [next, "dev", "-H", "127.0.0.1", "-p", "3000"], { stdio: "inherit", env }).on("exit", (code) => process.exit(code ?? 0));
});
