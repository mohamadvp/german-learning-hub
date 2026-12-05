"use client";
import { useEffect, useState } from "react";
import { readAll, toJson, writeFile } from "@/lib/admin";

const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const PREFIX = { grammar: "g", vocabulary: "v", phrases: "p", stories: "s", points: "n", expressions: "e" };
const EMPTY = { id: "", topic: "", title: "", word: "", type: "noun", article: "", plural: "", fa: "", explanation: "", case: "", audio: "", praesens: ["", "", "", "", "", ""], perfekt: "", examples: "", related: [] };
const nameOf = (i) => [i.article, i.word].filter(Boolean).join(" ") || i.title;
const slug = (s) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const toForm = (i) => ({ ...EMPTY, ...i, praesens: i.forms?.praesens ?? EMPTY.praesens, perfekt: i.forms?.perfekt ?? "",
  examples: (i.examples ?? []).map((e) => `${e.de} | ${e.fa}`).join("\n"), related: i.related ?? [] });

// Turns the form into the JSON item. Unknown fields of an existing item are kept.
function toItem(form, section, original) {
  const item = { ...original, id: form.id, topic: form.topic.trim() };
  const set = (key, value) => { if (value && value.length) item[key] = value; else delete item[key]; };
  const vocab = section === "vocabulary";
  if (!item.topic) throw new Error("Please enter a topic.");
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
    set("explanation", form.explanation.trim());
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
  const [cfg, setCfg] = useState({ owner: "", repo: "", branch: "main", token: "" });
  const [remember, setRemember] = useState(false);
  const [connected, setConnected] = useState(false);
  const [level, setLevel] = useState(Object.keys(levels)[0]);
  const [section, setSection] = useState("vocabulary");
  const [data, setData] = useState(levels[Object.keys(levels)[0]]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState([]);

  useEffect(() => {
    const guess = { owner: location.hostname.endsWith(".github.io") ? location.hostname.split(".")[0] : "", repo: (process.env.NEXT_PUBLIC_BASE_PATH || "").slice(1) || "german-learning-hub" };
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("glh-admin") || "{}"); } catch {}
    setCfg((c) => ({ ...c, ...guess, ...saved }));
    setRemember(Boolean(saved.token));
  }, []);

  const reset = () => { setEditing(null); setForm(EMPTY); };
  const up = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const run = async (fn) => { setBusy(true); setStatus("Working…"); try { await fn(); } catch (e) { setStatus("⚠️ " + e.message); } setBusy(false); };
  const plain = (files) => Object.fromEntries(names.map((s) => [s, files[s].items]));

  const connect = (e) => { e.preventDefault(); run(async () => {
    setData(plain(await readAll(cfg, level, names)));
    setConnected(true); setChanged([]); reset();
    try { if (remember) localStorage.setItem("glh-admin", JSON.stringify(cfg)); else localStorage.removeItem("glh-admin"); } catch {}
    setStatus("✅ Connected. Changes are published to GitHub.");
  }); };

  const disconnect = () => {
    try { localStorage.removeItem("glh-admin"); } catch {}
    setCfg((c) => ({ ...c, token: "" })); setConnected(false); setRemember(false); setStatus("Token removed from this device.");
  };

  const changeLevel = (next) => { setLevel(next); setData(levels[next]); setConnected(false); setChanged([]); reset(); setStatus(""); };

  const newId = (item, all) => {
    const base = `${PREFIX[section]}-${slug(item.word || item.title) || "item"}`;
    const used = new Set(names.flatMap((s) => all[s].map((i) => i.id)));
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    return id;
  };

  const save = (e) => { e.preventDefault(); run(async () => {
    const item = toItem(form, section, editing ?? {});
    const files = connected ? await readAll(cfg, level, names) : null;
    const all = files ? plain(files) : data;
    if (!editing) item.id = newId(item, all);
    else if (!all[section].some((i) => i.id === editing.id)) throw new Error("This item no longer exists. Reload the page.");
    const items = editing ? all[section].map((i) => (i.id === editing.id ? item : i)) : [...all[section], item];
    if (connected) await writeFile(cfg, level, section, items, files[section].sha, `${editing ? "Update" : "Add"} ${item.id}`);
    else setChanged((c) => [...new Set([...c, section])]);
    setData({ ...all, [section]: items });
    reset();
    setStatus(connected ? `✅ Published “${nameOf(item)}”. The site updates in a few minutes.` : `Saved “${nameOf(item)}” in this tab only. Download the file below.`);
  }); };

  // Links to the deleted item are removed first, so every commit stays valid.
  const remove = () => {
    if (!confirm(`Delete “${nameOf(editing)}”?`)) return;
    run(async () => {
      const files = connected ? await readAll(cfg, level, names) : null;
      const next = { ...(files ? plain(files) : data) };
      const touched = [];
      for (const s of names) {
        if (!next[s].some((i) => i.related?.includes(editing.id))) continue;
        next[s] = next[s].map((i) => (i.related ? { ...i, related: i.related.filter((r) => r !== editing.id) } : i));
        touched.push(s);
        if (connected) files[s].sha = (await writeFile(cfg, level, s, next[s], files[s].sha, `Unlink ${editing.id}`)).content.sha;
      }
      next[section] = next[section].filter((i) => i.id !== editing.id);
      if (connected) await writeFile(cfg, level, section, next[section], files[section].sha, `Delete ${editing.id}`);
      else setChanged((c) => [...new Set([...c, ...touched, section])]);
      setData(next); reset();
      setStatus(connected ? "✅ Deleted." : "Deleted in this tab only. Download the changed files below.");
    });
  };

  const download = (s) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toJson(data[s])], { type: "application/json" }));
    a.download = `${s}.json`; a.click(); URL.revokeObjectURL(a.href);
  };

  const vocab = section === "vocabulary";
  const others = names.flatMap((s) => data[s].map((i) => ({ ...i, s }))).filter((i) => i.id !== editing?.id);
  const text = (key, label, props = {}) => <Field label={label}><input className="field" value={form[key]} onChange={up(key)} {...props} /></Field>;
  const area = (key, label, props = {}) => <Field label={label}><textarea className="field" rows={3} value={form[key]} onChange={up(key)} dir="auto" {...props} /></Field>;

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold lg:text-3xl">🛠️ Admin</h1>
      <details className="mb-4 rounded-2xl border border-slate-200 bg-white p-4" open={!connected}>
        <summary className="cursor-pointer font-semibold">{connected ? "Connected to GitHub" : "Connect to GitHub to publish"}</summary>
        <form onSubmit={connect} className="mt-3 grid gap-3 sm:grid-cols-2">
          {[["owner", "GitHub username"], ["repo", "Repository"], ["branch", "Branch"], ["token", "Fine-grained access token"]].map(([k, label]) => (
            <Field key={k} label={label}><input className="field" required type={k === "token" ? "password" : "text"} autoCapitalize="off" autoComplete="off" value={cfg[k]} onChange={(e) => { setCfg({ ...cfg, [k]: e.target.value.trim() }); setConnected(false); }} /></Field>
          ))}
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember on this device (only on your own phone or computer)</label>
          <div className="flex gap-2 sm:col-span-2">
            <button disabled={busy} className="rounded-xl bg-indigo-600 px-4 py-2.5 text-white">Connect</button>
            <button type="button" onClick={disconnect} className="rounded-xl border border-slate-300 px-4 py-2.5">Forget token</button>
          </div>
        </form>
      </details>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select aria-label="Level" className="field !w-auto" value={level} onChange={(e) => changeLevel(e.target.value)}>
          {Object.keys(levels).map((l) => <option key={l} value={l}>{l.toUpperCase().replace("-", ".")}</option>)}
        </select>
        {names.map((s) => (
          <button key={s} type="button" disabled={busy} onClick={() => { setSection(s); reset(); setStatus(""); }} aria-pressed={s === section} className={`rounded-full px-4 py-2 text-sm ${s === section ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white"}`}>{sections[s].icon} {sections[s].name}</button>
        ))}
      </div>
      <p role="status" className="mb-3 min-h-6 text-sm">{status}</p>

      <div className="grid items-start gap-4 lg:grid-cols-[1fr_18rem]">
        <form onSubmit={save} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{editing ? `Edit: ${nameOf(editing)}` : "New item"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {vocab ? text("word", "German word (without article)", { lang: "de" }) : text("title", "Title (German)", { lang: "de" })}
            {text("topic", "Topic (e.g. Familie)", { list: "topics" })}
            <datalist id="topics">{[...new Set(others.map((i) => i.topic))].map((t) => <option key={t} value={t} />)}</datalist>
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
          {!vocab && area("explanation", "Explanation (optional)")}
          {area("fa", vocab ? "Persian meaning" : "Persian translation / explanation")}
          {section !== "points" && area("examples", section === "stories" ? "Story: one sentence per line — German | Persian" : "Examples: one per line — German | Persian", { rows: section === "stories" ? 8 : 3 })}
          {text("audio", "Audio file in public/audio (optional)")}
          <details className="rounded-xl bg-slate-50 p-3">
            <summary className="cursor-pointer text-sm font-medium">Related materials ({form.related.length})</summary>
            <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto sm:grid-cols-2">
              {others.map((o) => (
                <label key={o.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.related.includes(o.id)} onChange={(e) => setForm({ ...form, related: e.target.checked ? [...form.related, o.id] : form.related.filter((r) => r !== o.id) })} />
                  {sections[o.s].icon} {nameOf(o)}
                </label>
              ))}
            </div>
          </details>
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:opacity-50">{connected ? "Publish" : "Save draft"}</button>
            {editing && <button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-4 py-3">Cancel</button>}
            {editing && <button type="button" disabled={busy} onClick={remove} className="ml-auto rounded-xl px-4 py-3 text-rose-600">Delete</button>}
          </div>
        </form>

        <aside className="rounded-2xl border border-slate-200 bg-white p-3">
          <h2 className="mb-2 font-semibold">Existing ({data[section].length})</h2>
          <ul className="max-h-[32rem] overflow-y-auto">
            {data[section].map((i) => <li key={i.id}><button type="button" disabled={busy} onClick={() => { setEditing(i); setForm(toForm(i)); setStatus(""); }} className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-100">✏️ {nameOf(i)}</button></li>)}
          </ul>
          {changed.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="mb-2 text-sm text-slate-600">Replace these in content/{level}/:</p>
              {changed.map((s) => <button key={s} type="button" onClick={() => download(s)} className="mr-2 mb-2 rounded-lg bg-emerald-100 px-3 py-2 text-sm">⬇ {s}.json</button>)}
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
