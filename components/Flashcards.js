"use client";
import { useState } from "react";
import Icon from "./Icon";
import Speak from "./Speak";
import TopicFilter from "./TopicFilter";

export default function Flashcards({ words }) {
  const [topic, setTopic] = useState("All");
  const [queue, setQueue] = useState(words);
  const [flipped, setFlipped] = useState(false);
  const inTopic = (t) => words.filter((w) => t === "All" || w.topic === t);
  const restart = (t, shuffle) => {
    const list = [...inTopic(t)];
    if (shuffle) for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    setTopic(t); setQueue(list); setFlipped(false);
  };
  const next = (known) => { setQueue(([first, ...rest]) => (known ? rest : [...rest, first])); setFlipped(false); };
  const card = queue[0];
  return (
    <>
      <TopicFilter topics={[...new Set(words.map((w) => w.topic))]} value={topic} onChange={(t) => restart(t)} />
      <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
        <span>{queue.length} of {inTopic(topic).length} left</span>
        <button type="button" onClick={() => restart(topic, true)} className="inline-flex items-center gap-1.5 p-2"><Icon name="shuffle" className="h-4 w-4" /> Shuffle</button>
      </div>
      {card ? (
        <>
          <button type="button" onClick={() => setFlipped(!flipped)} className="flex min-h-64 w-full flex-col items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white p-6 shadow">
            {flipped ? (
              <>
                <span lang="fa" className="w-full !text-center text-3xl">{card.fa}</span>
                {card.example && <span className="text-slate-600">{card.example}</span>}
                {card.plural && <span className="text-sm text-slate-500">Pl. {card.plural}</span>}
              </>
            ) : <span lang="de" className="text-3xl font-bold">{card.title}</span>}
            <span className="text-xs text-slate-400">Tap to flip</span>
          </button>
          <div className="mt-3 flex items-center gap-3">
            <button type="button" onClick={() => next(false)} className="flex-1 rounded-2xl bg-amber-100 p-4 font-semibold">Again</button>
            <Speak text={card.title} audio={card.audio} />
            <button type="button" onClick={() => next(true)} className="flex-1 rounded-2xl bg-emerald-100 p-4 font-semibold">I know it</button>
          </div>
        </>
      ) : (
        <div className="rounded-3xl bg-emerald-100 p-8 text-center">
          <p className="mb-3 flex items-center justify-center gap-2 text-xl font-semibold text-emerald-800"><Icon name="check" /> Sehr gut!</p>
          <button type="button" onClick={() => restart(topic, true)} className="rounded-xl bg-white px-4 py-3">Practice again</button>
        </div>
      )}
    </>
  );
}
