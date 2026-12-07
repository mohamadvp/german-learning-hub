"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import TopicFilter from "./TopicFilter";
import VocabCard from "./VocabCard";

const GAP = 16;

export default function Vocabulary({ level, items }) {
  const [topic, setTopic] = useState("All");
  const [view, setView] = useState("slider");
  const [ready, setReady] = useState(false);
  const [pos, setPos] = useState({ index: 0, end: false, vis: 1 });
  const track = useRef(null);
  const pending = useRef(null);
  const shown = useMemo(() => items.filter((i) => topic === "All" || i.topic === topic), [items, topic]);
  const last = shown.length - 1;

  const stepWidth = () => (track.current?.children[0]?.offsetWidth ?? 0) + GAP;
  const measure = () => {
    const el = track.current;
    if (!el) return;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setPos({ index: Math.min(last, Math.round(el.scrollLeft / stepWidth())), end, vis: Math.max(1, Math.round((el.clientWidth + GAP) / stepWidth())) });
  };
  const goTo = (i, smooth = true) => {
    const n = Math.max(0, Math.min(last, i));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current?.scrollTo({ left: n * stepWidth(), behavior: smooth && !calm ? "smooth" : "auto" });
  };

  useEffect(() => {
    try { if (localStorage.getItem("glh-vocab-view") === "grid") setView("grid"); } catch {}
    const fromHash = () => {
      const id = location.hash.slice(1);
      if (!items.some((i) => i.id === id)) return;
      pending.current = id;
      setTopic("All");
      setPos((p) => ({ ...p })); // re-run the effect below even if nothing else changed
    };
    fromHash();
    setReady(true);
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items]);

  useEffect(() => {
    if (!ready) return;
    if (pending.current) {
      const n = shown.findIndex((i) => i.id === pending.current);
      if (n >= 0) {
        if (view === "slider") goTo(n, false);
        else document.getElementById(pending.current)?.scrollIntoView({ block: "center" });
        pending.current = null;
      }
    } else track.current?.scrollTo({ left: 0 });
    measure();
  }, [ready, shown, view]); // eslint-disable-line

  // Loops: Next on the last card returns to the first, Previous on the first goes to the last.
  const step = (dir) => {
    if (dir > 0) goTo(pos.end || pos.index >= last ? 0 : pos.index + 1);
    else goTo(pos.index <= 0 ? last : pos.index - 1);
  };
  const pick = (v) => { setView(v); try { localStorage.setItem("glh-vocab-view", v); } catch {} };
  const onKey = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  };
  const arrow = (dir, hidden) => (
    <button type="button" tabIndex={hidden ? -1 : 0} onClick={() => step(dir)} aria-label={dir > 0 ? "Next word" : "Previous word"}
      className={`absolute top-1/2 z-10 flex max-sm:hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-lg ring-1 ring-slate-200 backdrop-blur transition hover:scale-105 hover:bg-white ${dir > 0 ? "right-0 sm:-right-6" : "left-0 sm:-left-6"} ${hidden ? "pointer-events-none opacity-0" : ""}`}>
      <Icon name={dir > 0 ? "right" : "left"} />
    </button>
  );

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {[["slider", "slider", "Slider"], ["grid", "grid", "Grid"]].map(([v, icon, label]) => (
            <button key={v} type="button" onClick={() => pick(v)} aria-pressed={view === v}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium ${view === v ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600"}`}>
              <Icon name={icon} className="h-4 w-4" />{label}
            </button>
          ))}
        </div>
        <span className="text-sm text-slate-500">{shown.length} {shown.length === 1 ? "word" : "words"}</span>
      </div>
      <TopicFilter topics={[...new Set(items.map((i) => i.topic))]} value={topic} onChange={setTopic} />
      {shown.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}

      {view === "slider" ? shown.length > 0 && (
        <section aria-roledescription="carousel" aria-label="Vocabulary cards">
          <div className="relative">
            <div ref={track} tabIndex={0} onKeyDown={onKey} onScroll={() => requestAnimationFrame(measure)}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto rounded-3xl px-0.5 py-1 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-indigo-400 [&::-webkit-scrollbar]:hidden">
              {shown.map((w, n) => (
                <div key={w.id} role="group" aria-label={`${n + 1} of ${shown.length}`}
                  className={`w-[88%] shrink-0 snap-start transition duration-300 sm:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-2rem)/3)] ${n === pos.index ? "" : "max-sm:scale-95 max-sm:opacity-60"}`}>
                  <VocabCard level={level} word={w} />
                </div>
              ))}
            </div>
            {arrow(-1, last < 1)}
            {arrow(1, last < 1)}
          </div>
          <div className="mt-4 flex items-center justify-center gap-3">
            {last > 0 && <button type="button" onClick={() => step(-1)} aria-label="Previous word (phone)" className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow ring-1 ring-slate-200 sm:hidden"><Icon name="left" className="h-4 w-4" /></button>}
            {shown.length <= 12 && shown.length > 1 && (
              <div className="flex items-center gap-1.5">
                {shown.map((w, n) => <button key={w.id} type="button" onClick={() => goTo(n)} aria-label={`Go to word ${n + 1}`} className={`h-2 rounded-full transition-all ${n === pos.index ? "w-6 bg-indigo-600" : "w-2 bg-slate-300 hover:bg-slate-400"}`} />)}
              </div>
            )}
            <span className="min-w-16 rounded-full bg-slate-100 px-3 py-1 text-center text-xs font-medium text-slate-600 tabular-nums">{pos.vis > 1 ? `${pos.index + 1}–${Math.min(shown.length, pos.index + pos.vis)}` : pos.index + 1} / {shown.length}</span>
            {last > 0 && <button type="button" onClick={() => step(1)} aria-label="Next word (phone)" className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow ring-1 ring-slate-200 sm:hidden"><Icon name="right" className="h-4 w-4" /></button>}
          </div>
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((w) => <VocabCard key={w.id} level={level} word={w} />)}
        </div>
      )}
    </>
  );
}
