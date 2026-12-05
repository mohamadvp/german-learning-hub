// Browser-only helpers: read and write content files through the GitHub API.
const decode = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, "")), (c) => c.charCodeAt(0)));
const encode = (text) => btoa(Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join(""));

async function api(cfg, path, options = {}) {
  const res = await fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`, {
    cache: "no-store", ...options,
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${cfg.token}` },
  });
  if (res.ok) return res.json();
  const why = { 401: "The token is wrong or expired.", 403: "The token may not write to this repository.", 404: "Repository, branch or file not found (check the token's repository access).", 409: "The file changed meanwhile. Press Publish again." };
  throw new Error(why[res.status] || `GitHub error ${res.status}`);
}

export async function readAll(cfg, level, sections) {
  const files = await Promise.all(sections.map(async (s) => {
    const f = await api(cfg, `content/${level}/${s}.json?ref=${encodeURIComponent(cfg.branch)}`);
    return [s, { items: JSON.parse(decode(f.content)), sha: f.sha }];
  }));
  return Object.fromEntries(files);
}

export const toJson = (items) => JSON.stringify(items, null, 1) + "\n";

export const writeFile = (cfg, level, section, items, sha, message) =>
  api(cfg, `content/${level}/${section}.json`, { method: "PUT", body: JSON.stringify({ message, content: encode(toJson(items)), sha, branch: cfg.branch }) });
