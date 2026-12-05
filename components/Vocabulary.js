"use client";
import { useEffect, useRef, useState } from "react";
import ItemCard from "./ItemCard";
import Speak from "./Speak";
import TopicFilter from "./TopicFilter";
import { titleOf } from "@/lib/content";

const ARTICLE = { der: "border-t-blue-500", die: "border-t-rose-500", das: "border-t-emerald-500" };

function FlipCard({ word, onDetails }) {
  const [on, setOn] = useState(false);
  const face = `face absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-t-4 border-slate-200 bg-white p-3 text-center shadow-sm ${ARTICLE[word.article] || "border-t-violet-500"}`;
  return (
    <div>
      <button type="button" onClick={() => setOn(!on)} aria-pressed={on} className="flip block h-40 w-full">
        <span className={`flip-inner relative block h-full w-full ${on ? "on" : ""}`}>
          <span className={face} aria-hidden={on}><span lang="de" className="text-xl font-bold break-words">{titleOf(word)}</span><span className="mt-2 text-xs text-slate-400">{word.topic} · tap to flip</span></span>
          <span className={`${face} face-back`} aria-hidden={!on}><span lang="fa" className="w-full !text-center text-xl">{word.fa}</span>{word.plural && <span className="mt-2 text-xs text-slate-500">Pl. {word.plural}</span>}</span>
        </span>
      </button>
      <div className="mt-1 flex items-center justify-between">
        <Speak text={titleOf(word)} audio={word.audio} />
        <button type="button" onClick={onDetails} className="p-2 text-sm text-indigo-600">Details →</button>
      </div>
    </div>
  );
}

export default function Vocabulary({ level, items }) {
  const [topic, setTopic] = useState("All");
  const [view, setView] = useState("grid");
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);

  useEffect(() => {
    try { setView(localStorage.getItem("glh-view") || "grid"); } catch {}
    const fromHash = () => setOpen(items.find((i) => i.id === location.hash.slice(1)) || null);
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items]);
  useEffect(() => { if (open) dialog.current.showModal(); else dialog.current.close(); }, [open]);

  const pick = (v) => { setView(v); try { localStorage.setItem("glh-view", v); } catch {} };
  const close = () => { setOpen(null); history.replaceState(null, "", location.pathname); };
  const shown = items.filter((i) => topic === "All" || i.topic === topic);

  return (
    <>
      <div className="mb-3 inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {[["grid", "▦ Cards"], ["list", "☰ List"]].map(([v, label]) => (
          <button key={v} type="button" onClick={() => pick(v)} aria-pressed={view === v} className={`rounded-lg px-4 py-2 text-sm ${view === v ? "bg-indigo-600 text-white" : ""}`}>{label}</button>
        ))}
      </div>
      <TopicFilter topics={[...new Set(items.map((i) => i.topic))]} value={topic} onChange={setTopic} />
      {items.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}
      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {shown.map((w) => <FlipCard key={w.id} word={w} onDetails={() => setOpen(w)} />)}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {shown.map((w) => (
            <li key={w.id} className="flex items-center gap-3 px-3 py-2">
              <Speak text={titleOf(w)} audio={w.audio} />
              <button type="button" onClick={() => setOpen(w)} className="grid min-w-0 flex-1 grid-cols-2 items-center gap-2 py-1 text-left md:grid-cols-4">
                <span lang="de" className="font-semibold break-words">{titleOf(w)}</span>
                <span lang="fa">{w.fa}</span>
                <span className="hidden text-sm text-slate-500 md:block">{w.plural || w.forms?.perfekt}</span>
                <span className="hidden text-sm text-slate-500 md:block">{[w.topic, w.case].filter(Boolean).join(" · ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog ref={dialog} onClose={close} onClick={(e) => e.target === dialog.current && close()} className="m-auto max-h-[85dvh] w-[min(34rem,calc(100%-2rem))] rounded-2xl bg-white p-2 backdrop:bg-black/50">
        {open && (
          <>
            <button type="button" onClick={close} className="ml-auto block px-3 py-2 text-sm">✕ Close</button>
            <ItemCard level={level} item={{ ...open, id: undefined }} related={open.links} />
          </>
        )}
      </dialog>
    </>
  );
}
