// One allowlist for pasted, saved and displayed grammar HTML.
const TAGS = ["p", "div", "br", "h2", "h3", "h4", "b", "strong", "i", "em", "u", "s", "strike", "sub", "sup", "span", "font", "mark",
  "ul", "ol", "li", "blockquote", "hr", "table", "caption", "colgroup", "col", "thead", "tbody", "tfoot", "tr", "th", "td", "a"];
const ATTRS = ["style", "colspan", "rowspan", "dir", "lang", "href", "color", "align"];
const STYLES = ["color", "background-color", "font-weight", "font-style", "text-decoration", "text-decoration-line", "text-align", "vertical-align", "direction"];

export function cleanHtml(purify, html) {
  purify.removeAllHooks();
  purify.addHook("afterSanitizeAttributes", (node) => {
    const style = node.getAttribute?.("style");
    if (!style) return;
    const kept = style.split(";").map((d) => d.trim()).filter((d) => {
      const [name, ...value] = d.split(":");
      return STYLES.includes(name.trim().toLowerCase()) && !/url|expression|[\\<>]/i.test(value.join(":"));
    });
    if (kept.length) node.setAttribute("style", kept.join("; "));
    else node.removeAttribute("style");
  });
  const out = purify.sanitize(html, { ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ATTRS, ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false });
  purify.removeAllHooks();
  return out;
}

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const textToHtml = (text) => text.split("\n").map((l) => `<p>${escape(l) || "<br>"}</p>`).join("");

// For copies that arrive as plain text: Markdown or tab-separated tables become real tables.
export function plainToHtml(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const cells = (l) => (l.includes("\t") ? l.split("\t") : l.trim().replace(/^\||\|$/g, "").split("|")).map((c) => c.trim());
  const isRow = (l) => l?.includes("\t") || /^\s*\|.*\|\s*$/.test(l ?? "");
  const inline = (s) => escape(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  let out = "";
  for (let i = 0; i < lines.length; i++) {
    if (isRow(lines[i])) {
      const rows = [];
      while (isRow(lines[i])) rows.push(cells(lines[i++]));
      i--;
      const body = rows.filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
      out += "<table><tbody>" + body.map((r, n) => "<tr>" + r.map((c) => (n ? `<td>${inline(c)}</td>` : `<th>${inline(c)}</th>`)).join("") + "</tr>").join("") + "</tbody></table><p><br></p>";
    } else {
      const heading = lines[i].match(/^#{1,4}\s+(.*)/);
      out += heading ? `<h3>${inline(heading[1])}</h3>` : `<p>${inline(lines[i]) || "<br>"}</p>`;
    }
  }
  return out;
}
