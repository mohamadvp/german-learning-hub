"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import PageHeader from "./PageHeader";
import DOMPurify from "dompurify";
import RichEditor from "./RichEditor";
import { cleanHtml, textToHtml } from "@/lib/richtext";

const SERVER = "http://localhost:4600";
async function call(path, body) {
  const res = await fetch(SERVER + path, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" })
    .catch(() => { throw new Error("Admin server not running. Start it with: npm run admin"); });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error);
  return json;
}

const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const PREFIX = { grammar: "g", vocabulary: "v", phrases: "p", stories: "s", points: "n", expressions: "e" };
const EMPTY = { id: "", topic: "", title: "", word: "", type: "noun", article: "", plural: "", fa: "", explanation: "", html: "", case: "", audio: "", praesens: ["", "", "", "", "", ""], perfekt: "", examples: "", words: [{ de: "", fa: "" }], related: [] };
const nameOf = (i) => [i.article, i.word].filter(Boolean).join(" ") || i.title;
const slug = (s) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Stories saved with the old sentence format open as story text.
const legacyStory = (i) => i.id?.startsWith("s-") && !i.html && i.examples?.length ? `<h2>${i.title}</h2>` + i.examples.map((e) => `<p>${e.de}</p>`).join("") : null;
const toForm = (i) => ({ ...EMPTY, ...i, html: i.html ?? legacyStory(i) ?? (i.explanation ? textToHtml(i.explanation) : ""), words: i.words?.length ? i.words : EMPTY.words, praesens: i.forms?.praesens ?? EMPTY.praesens, perfekt: i.forms?.perfekt ?? "",
  examples: (i.examples ?? []).map((e) => `${e.de} | ${e.fa}`).join("\n"), related: i.related ?? [] });

// Turns the form into the JSON item. Unknown fields of an existing item are kept.
const blockText = (html) => new DOMParser().parseFromString(html.replace(/<(p|div|h\d|li|tr|table|blockquote)[\s>]/gi, "\n$&").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(td|th)>/gi, "$& "), "text/html").body.textContent.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);

// A story is exactly: rich German text, German words, Persian translations. The first line is its title.
function storyItem(form, original) {
  const html = cleanHtml(DOMPurify, form.html);
  const lines = blockText(html);
  if (!lines.length) throw new Error("Please write the German story text.");
  const words = form.words.map((w) => ({ de: w.de.trim(), fa: w.fa.trim() })).filter((w) => w.de || w.fa);
  for (const w of words) {
    if (!w.de) throw new Error(`A Persian translation (${w.fa}) has no German word.`);
    if (!w.fa) throw new Error(`Add the Persian translation for “${w.de}”.`);
  }
  const item = { ...original, id: form.id, topic: original.topic || "Geschichten", title: lines[0].slice(0, 70), html, explanation: lines.join(" "), words, related: form.related };
  for (const key of ["examples", "fa", "audio"]) delete item[key];
  return item;
}

function toItem(form, section, original) {
  if (section === "stories") return storyItem(form, original);
  const item = { ...original, id: form.id, topic: form.topic.trim() };
  if (section === "grammar") delete item.topic; // grammar has no topic
  const set = (key, value) => { if (value && value.length) item[key] = value; else delete item[key]; };
  const vocab = section === "vocabulary";
  if (!item.topic && section !== "grammar") throw new Error("Please enter a topic.");
  if (vocab) {
    if (!form.word.trim()) throw new Error("Please enter the German word.");
    if (!form.fa.trim()) throw new Error("Please enter the Persian meaning.");
    item.type = form.type; item.word = form.word.trim();
    set("article", form.type === "noun" ? form.article : "");
    set("plural", form.type === "noun" ? form.plural.trim() : "");
    set("case", form.type === "noun" ? "" : form.case);
    const forms = form.praesens.map((f) => f.trim());
    const filled = forms.filter(Boolean).length;
    if (form.type === "verb" && (filled || form.perfekt.trim())) {
      if (filled !== 6) throw new Error("Fill in all six Präsens forms, or leave the conjugation empty.");
      item.forms = { praesens: forms, perfekt: form.perfekt.trim() };
    } else delete item.forms;
  } else {
    if (!form.title.trim()) throw new Error("Please enter a title.");
    item.title = form.title.trim();
    if (section === "grammar") {
      // "html" is what readers see; "explanation" is its plain text for previews and search.
      const html = cleanHtml(DOMPurify, form.html);
      const box = new DOMParser().parseFromString(html.replace(/<\/(p|div|h\d|li|tr|td|th)>|<br>/g, "$& "), "text/html");
      const plain = box.body.textContent.replace(/\s+/g, " ").trim();
      set("html", plain ? html : "");
      set("explanation", plain);
    } else set("explanation", form.explanation.trim());
  }
  set("fa", form.fa.trim());
  set("audio", form.audio.trim());
  const examples = form.examples.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
    const [de, ...rest] = line.split("|");
    if (!rest.join("").trim()) throw new Error(`Example needs "German | Persian": ${line}`);
    return { de: de.trim(), fa: rest.join("|").trim() };
  });
  set("examples", examples);
  if (section === "stories" && !examples.length) throw new Error("A story needs at least one sentence.");
  item.related = form.related;
  return item;
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span>{children}</label>;
}

export default function Admin({ levels, sections }) {
  const names = Object.keys(sections);
  const [level, setLevel] = useState(Object.keys(levels)[0]);
  const [section, setSection] = useState("grammar");
  const [data, setData] = useState(levels[Object.keys(levels)[0]]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [version, setVersion] = useState(0); // remounts the rich editor
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(true);

  const open = (item) => { setEditing(item); setForm(item ? toForm(item) : EMPTY); setVersion((v) => v + 1); };
  const reset = () => open(null);
  const wordInputs = useRef([]);
  const setWord = (n, key, value) => setForm((f) => ({ ...f, words: f.words.map((w, i) => (i === n ? { ...w, [key]: value } : w)) }));
  const addWord = (after) => { setForm((f) => ({ ...f, words: [...f.words.slice(0, after + 1), { de: "", fa: "" }, ...f.words.slice(after + 1)] })); setTimeout(() => wordInputs.current[after + 1]?.focus(), 0); };
  const removeWord = (n) => setForm((f) => ({ ...f, words: f.words.length > 1 ? f.words.filter((_, i) => i !== n) : [{ de: "", fa: "" }] }));
  const up = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const run = async (fn) => { setBusy(true); setStatus("Working…"); try { await fn(); } catch (e) { setStatus("⚠️ " + e.message); } setBusy(false); };
  const load = (l) => call(`/content?level=${l}`);

  useEffect(() => { run(async () => { setData(await load(level)); setStatus(""); }); }, [level]); // eslint-disable-line

  const newId = (item, all) => {
    const base = `${PREFIX[section]}-${slug(item.word || item.title) || "item"}`;
    const used = new Set(names.flatMap((s) => all[s].map((i) => i.id)));
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    return id;
  };

  const save = (e) => { e.preventDefault(); run(async () => {
    const item = toItem(form, section, editing ?? {});
    const all = await load(level);
    if (!editing) item.id = newId(item, all);
    else if (!all[section].some((i) => i.id === editing.id)) throw new Error("This item no longer exists. Reload the page.");
    const next = { ...all, [section]: editing ? all[section].map((i) => (i.id === editing.id ? item : i)) : [...all[section], item] };
    await call(`/content?level=${level}`, next);
    setData(next); reset();
    setStatus(`✅ Saved “${nameOf(item)}” on your computer. Press “Publish to GitHub” when ready.`);
  }); };

  const remove = () => {
    if (!confirm(`Delete “${nameOf(editing)}”?`)) return;
    run(async () => {
      const all = await load(level);
      const next = Object.fromEntries(names.map((s) => [s, all[s].filter((i) => i.id !== editing.id)
        .map((i) => (i.related ? { ...i, related: i.related.filter((r) => r !== editing.id) } : i))]));
      await call(`/content?level=${level}`, next);
      setData(next); reset();
      setStatus("✅ Deleted on your computer. Publish to update the website.");
    });
  };

  const publish = () => run(async () => {
    await call("/publish", {});
    setStatus("✅ Pushed to GitHub. The website updates in a few minutes.");
  });

  const vocab = section === "vocabulary";
  const others = names.flatMap((s) => data[s].map((i) => ({ ...i, s }))).filter((i) => i.id !== editing?.id);
  const text = (key, label, props = {}) => <Field label={label}><input className="field" value={form[key]} onChange={up(key)} {...props} /></Field>;
  const area = (key, label, props = {}) => <Field label={label}><textarea className="field" rows={3} value={form[key]} onChange={up(key)} dir="auto" {...props} /></Field>;

  return (
    <>
      <PageHeader icon="admin" title="Admin" sub="Runs only on your computer" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-sm text-slate-600">Save stores changes on this computer. Publish sends them to the website.</p>
        <button type="button" disabled={busy} onClick={publish} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-semibold text-white disabled:opacity-50"><Icon name="upload" className="h-4 w-4" />Publish to GitHub</button>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select aria-label="Level" className="field !w-auto" value={level} onChange={(e) => { setLevel(e.target.value); reset(); }}>
          {Object.keys(levels).map((l) => <option key={l} value={l}>{l.toUpperCase().replace("-", ".")}</option>)}
        </select>
        {names.map((s) => (
          <button key={s} type="button" disabled={busy} onClick={() => { setSection(s); reset(); setStatus(""); }} aria-pressed={s === section} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm ${s === section ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white"}`}><Icon name={sections[s].icon} className="h-4 w-4" />{sections[s].name}</button>
        ))}
      </div>
      <p role="status" className="mb-3 min-h-6 text-sm">{status}</p>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_18rem]">
        <form onSubmit={save} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{editing ? `Edit: ${nameOf(editing)}` : "New item"}</h2>
          {section === "stories" ? (
            <>
              <div>
                <h3 className="text-sm font-semibold">1 · German story text</h3>
                <p className="mb-2 text-xs text-slate-500">Format it like a grammar explanation. The first line becomes the story title.</p>
                <RichEditor key={version} initial={form.html} onChange={(html) => setForm((f) => ({ ...f, html }))} />
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <h3 className="text-sm font-semibold">2 · German words</h3>
                <p className="mb-2 text-xs text-slate-500">Words used in the story. Press Enter for the next word.</p>
                {form.words.map((w, n) => (
                  <div key={n} className="mb-2 flex gap-2">
                    <input ref={(el) => { wordInputs.current[n] = el; }} lang="de" aria-label={`German word ${n + 1}`} autoCapitalize="off" placeholder="e.g. der See" className="field" value={w.de}
                      onChange={(e) => setWord(n, "de", e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addWord(n); } }} />
                    <button type="button" aria-label={`Remove word ${n + 1}`} onClick={() => removeWord(n)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-400 hover:bg-white hover:text-rose-600"><Icon name="trash" className="h-4 w-4" /></button>
                  </div>
                ))}
                <button type="button" onClick={() => addWord(form.words.length - 1)} className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-sm font-medium"><Icon name="plus" className="h-4 w-4" />Add word</button>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <h3 className="text-sm font-semibold">3 · Persian translations</h3>
                <p className="mb-2 text-xs text-slate-500">One translation for each German word above.</p>
                {form.words.every((w) => !w.de.trim()) && <p className="text-sm text-slate-400">Add German words first.</p>}
                {form.words.map((w, n) => w.de.trim() && (
                  <label key={n} className="mb-2 grid items-center gap-2 sm:grid-cols-[12rem_1fr]">
                    <span lang="de" className="text-sm font-medium break-words">{w.de}</span>
                    <input lang="fa" dir="rtl" aria-label={`Persian translation of ${w.de}`} className="field" value={w.fa} onChange={(e) => setWord(n, "fa", e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />
                  </label>
                ))}
              </div>
            </>
          ) : (
          <>
          <div className="grid gap-3 sm:grid-cols-2">
            {vocab ? text("word", "German word (without article)", { lang: "de" }) : text("title", "Title (German)", { lang: "de" })}
            {section !== "grammar" && text("topic", "Topic (e.g. Familie)", { list: "topics" })}
            <datalist id="topics">{[...new Set(others.map((i) => i.topic).filter(Boolean))].map((t) => <option key={t} value={t} />)}</datalist>
            {vocab && <Field label="Word type"><select className="field" value={form.type} onChange={up("type")}>{["noun", "verb", "other"].map((t) => <option key={t}>{t}</option>)}</select></Field>}
            {vocab && form.type === "noun" && <Field label="Article"><select className="field" value={form.article} onChange={up("article")}>{["", "der", "die", "das"].map((t) => <option key={t} value={t}>{t || "—"}</option>)}</select></Field>}
            {vocab && form.type === "noun" && text("plural", "Plural (with die)")}
            {vocab && form.type !== "noun" && <Field label="Case"><select className="field" value={form.case} onChange={up("case")}>{["", "Akkusativ", "Dativ", "Dativ + Akkusativ"].map((t) => <option key={t} value={t}>{t || "—"}</option>)}</select></Field>}
          </div>
          {vocab && form.type === "verb" && (
            <fieldset className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-3">
              <legend className="text-sm font-medium">Präsens (optional)</legend>
              {PERSONS.map((p, n) => <input key={p} aria-label={p} placeholder={p} autoCapitalize="off" className="field" value={form.praesens[n]} onChange={(e) => setForm({ ...form, praesens: form.praesens.map((v, i) => (i === n ? e.target.value : v)) })} />)}
              <input aria-label="Perfekt" placeholder="Perfekt: hat …" autoCapitalize="off" className="field col-span-full" value={form.perfekt} onChange={up("perfekt")} />
            </fieldset>
          )}
          {section === "grammar" && (
            <div>
              <span className="mb-1 block text-sm font-medium">Explanation</span>
              <RichEditor key={version} initial={form.html} onChange={(html) => setForm((f) => ({ ...f, html }))} />
            </div>
          )}
          {!vocab && section !== "grammar" && area("explanation", "Explanation (optional)")}
          {area("fa", vocab ? "Persian meaning" : "Persian translation / explanation")}
          {section !== "points" && area("examples", section === "stories" ? "Story: one sentence per line — German | Persian" : "Examples: one per line — German | Persian", { rows: section === "stories" ? 8 : 3 })}
          {text("audio", "Audio file in public/audio (optional)")}
          <details className="rounded-xl bg-slate-50 p-3">
            <summary className="cursor-pointer text-sm font-medium">Related materials ({form.related.length})</summary>
            <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
              {others.map((o) => (
                <label key={o.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.related.includes(o.id)} onChange={(e) => setForm({ ...form, related: e.target.checked ? [...form.related, o.id] : form.related.filter((r) => r !== o.id) })} />
                  <Icon name={sections[o.s].icon} className="h-4 w-4" />{nameOf(o)}
                </label>
              ))}
            </div>
          </details>
          </>
          )}
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:opacity-50">Save</button>
            {editing && <button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-4 py-3">Cancel</button>}
            {editing && <button type="button" disabled={busy} onClick={remove} className="ml-auto rounded-xl px-4 py-3 text-rose-600">Delete</button>}
          </div>
        </form>

        <aside className="rounded-2xl border border-slate-200 bg-white p-3">
          <h2 className="mb-2 font-semibold">Existing ({data[section].length})</h2>
          <ul className="max-h-[32rem] overflow-y-auto">
            {data[section].map((i) => <li key={i.id}><button type="button" disabled={busy} onClick={() => { open(i); setStatus(""); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100"><Icon name="pen" className="h-4 w-4 text-slate-400" />{nameOf(i)}</button></li>)}
          </ul>
        </aside>
      </div>
    </>
  );
}
