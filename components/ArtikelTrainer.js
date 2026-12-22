"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import Speak from "./Speak";
import TopicFilter from "./TopicFilter";
import { ARTICLES, GROUPS, INTERVALS, MASTERED, RULES, buildSession, dayNumber, hintFor, isDue, isNew, isWeak, review } from "@/lib/artikel";

const COLOR = {
  der: { solid: "bg-blue-600 text-white border-blue-600", soft: "bg-blue-50 border-blue-200 text-blue-700", text: "text-blue-600" },
  die: { solid: "bg-rose-600 text-white border-rose-600", soft: "bg-rose-50 border-rose-200 text-rose-700", text: "text-rose-600" },
  das: { solid: "bg-emerald-600 text-white border-emerald-600", soft: "bg-emerald-50 border-emerald-200 text-emerald-700", text: "text-emerald-600" },
  "der/die": { solid: "bg-violet-600 text-white border-violet-600", soft: "bg-violet-50 border-violet-200 text-violet-700", text: "text-violet-600" },
};
const PANEL = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm";

// One level can have its own words; progress is stored per level, on this device only.
export default function ArtikelTrainer({ level, nouns }) {
  const store = `glh-artikel-${level}`;
  const [progress, setProgress] = useState(null);
  const [view, setView] = useState("practice");
  const [topic, setTopic] = useState("All");
  const [session, setSession] = useState(null);

  useEffect(() => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(store)) || {}; } catch {}
    setProgress(saved);
  }, [store]);

  const update = (change) => setProgress((old) => {
    const next = change(old);
    try { localStorage.setItem(store, JSON.stringify(next)); } catch {}
    return next;
  });

  if (!progress) return <p className="text-slate-500">Loading your progress…</p>;
  if (!nouns.length) return <p className="text-slate-500">Add nouns with an article to the vocabulary to practise here.</p>;

  const today = dayNumber();
  const inTopic = nouns.filter((n) => topic === "All" || n.topic === topic);
  const start = (mode, list) => {
    const words = list ?? buildSession(mode, inTopic, progress, today);
    if (words.length) setSession({ id: Date.now(), words });
  };

  if (session) return <Quiz key={session.id} level={level} words={session.words} nouns={nouns} progress={progress} update={update} onExit={() => setSession(null)} onAgain={(list) => start(null, list)} />;

  return (
    <>
      <div className="mb-4 flex gap-4 border-b border-slate-200 text-sm font-medium">
        {[["practice", "Practice"], ["words", "My words"], ["rules", "Rules"]].map(([key, label]) => (
          <button key={key} type="button" onClick={() => setView(key)} aria-pressed={view === key}
            className={`-mb-px border-b-2 px-1 py-2 ${view === key ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500"}`}>{label}</button>
        ))}
      </div>
      {view !== "rules" && <TopicFilter topics={[...new Set(nouns.map((n) => n.topic))]} value={topic} onChange={setTopic} />}
      {view === "practice" && <Start words={inTopic} progress={progress} today={today} start={start} />}
      {view === "words" && <WordList level={level} words={inTopic} progress={progress} today={today} onReset={() => {
        if (window.confirm("Delete all article progress and memory notes on this device?")) update(() => ({}));
      }} />}
      {view === "rules" && <Rules />}
    </>
  );
}

function Start({ words, progress, today, start }) {
  const count = (test) => words.filter((w) => test(progress[w.key])).length;
  const due = count((r) => isDue(r, today));
  const fresh = count(isNew);
  const weak = count(isWeak);
  const mastered = count((r) => r?.box >= MASTERED);
  const planned = buildSession("today", words, progress, today).length;
  const percent = words.length ? Math.round((mastered / words.length) * 100) : 0;
  return (
    <>
      <div className={PANEL}>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[[due, "to review"], [fresh, "new"], [mastered, "mastered"]].map(([n, label]) => (
            <div key={label}><p className="text-3xl font-bold tabular-nums">{n}</p><p className="text-xs text-slate-500">{label}</p></div>
          ))}
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Words mastered" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-indigo-600" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <button type="button" disabled={!planned} onClick={() => start("today")} className="mt-3 w-full rounded-2xl bg-indigo-600 p-4 font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500">
        {planned ? `Start today’s practice (${planned})` : "Done for today. Sehr gut!"}
      </button>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <button type="button" disabled={!weak} onClick={() => start("weak")} className="rounded-2xl bg-amber-100 p-3 text-sm font-semibold disabled:opacity-50">My mistakes ({weak})</button>
        <button type="button" disabled={!words.length} onClick={() => start("all")} className="rounded-2xl border border-slate-200 bg-white p-3 text-sm font-semibold">Free practice</button>
      </div>
      <p className="mt-3 text-sm text-slate-500">A few minutes every day works best. A word is mastered after you get it right on several different days. Progress is saved on this device.</p>
    </>
  );
}

function Quiz({ level, words, nouns, progress, update, onExit, onAgain }) {
  const [queue, setQueue] = useState(() => words.map((noun) => ({ noun, retry: false })));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // first answer to the current card
  const [fixed, setFixed] = useState(false); // tapped the right article after a mistake
  const [missed, setMissed] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const card = queue[index];
  const noun = card?.noun;
  const right = picked !== null && noun.accepted.includes(picked);
  const canContinue = right || fixed;

  const answer = (article) => {
    if (!card || canContinue) return;
    const ok = noun.accepted.includes(article);
    if (picked !== null) { // second step: the learner repeats the correct article
      if (ok) setFixed(true);
      return;
    }
    setPicked(article);
    update((old) => ({ ...old, [noun.key]: { ...old[noun.key], ...review(old[noun.key], ok, dayNumber(), card.retry) } }));
    if (ok) {
      setStreak(streak + 1);
      if (!card.retry) setScore(score + 1);
    } else {
      setStreak(0);
      if (!missed.some((m) => m.key === noun.key)) setMissed([...missed, noun]);
      // Bring it back after three other cards.
      setQueue((q) => [...q.slice(0, index + 4), { noun, retry: true }, ...q.slice(index + 4)]);
    }
  };
  const next = () => { setIndex(index + 1); setPicked(null); setFixed(false); };

  // Keyboard: 1 = der, 2 = die, 3 = das, Enter = next.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea, select") || e.ctrlKey || e.metaKey || e.altKey) return;
      const article = ARTICLES[Number(e.key) - 1];
      if (article) answer(article);
      else if (e.key === "Enter" && canContinue && !e.target.closest?.("button, a")) next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!card) {
    return (
      <div className={PANEL}>
        <h2 className="text-xl font-bold">{missed.length ? "Good work!" : "Perfekt!"}</h2>
        <p className="mt-1 text-slate-600">{score} of {words.length} right on the first try.</p>
        {missed.length > 0 && (
          <>
            <h3 className="mt-4 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">Say these out loud once more</h3>
            <ul className="space-y-2">
              {missed.map((m) => (
                <li key={m.key} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 py-2 ps-4 pe-2">
                  <span lang="de" className="font-semibold"><span className={COLOR[m.article].text}>{m.article}</span> {m.word}</span>
                  <Speak text={`${m.accepted[0]} ${m.word}`} audio={m.audio} />
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="mt-5 flex gap-3">
          {missed.length > 0 && <button type="button" onClick={() => onAgain(missed)} className="flex-1 rounded-2xl bg-amber-100 p-4 font-semibold">Practise mistakes</button>}
          <button type="button" onClick={onExit} className="flex-1 rounded-2xl bg-indigo-600 p-4 font-semibold text-white">Finish</button>
        </div>
      </div>
    );
  }

  const answered = picked !== null;
  const color = COLOR[noun.article];
  const hint = answered ? hintFor(noun, nouns) : null;
  const note = progress[noun.key]?.note ?? "";

  return (
    <>
      <div className="mb-2 flex items-center justify-between text-sm text-slate-500">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1 py-2 pe-3"><Icon name="x" className="h-4 w-4" /> Stop</button>
        <span className="tabular-nums">{index + 1} / {queue.length}{streak >= 3 ? ` · ${streak} in a row` : ""}</span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-indigo-600 transition-all" style={{ width: `${(index / queue.length) * 100}%` }} /></div>

      <div className={`rounded-3xl border-2 p-6 text-center shadow-sm ${answered ? color.soft : "border-slate-200 bg-white"}`}>
        {card.retry && <p className="mb-1 text-xs font-semibold text-amber-700">Once more</p>}
        <p lang="de" className="text-3xl font-bold break-words text-slate-900">
          <span className={answered ? color.text : "text-slate-300"}>{answered ? noun.article : "___"}</span> {noun.word}
        </p>
        <p lang="fa" className="mt-2 !text-center text-xl text-slate-600">{noun.fa}</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {ARTICLES.map((a, i) => {
          const isAnswer = answered && noun.accepted.includes(a);
          const isWrongPick = answered && a === picked && !right;
          return (
            <button key={a} type="button" onClick={() => answer(a)} disabled={canContinue}
              className={`rounded-2xl border-2 py-4 text-xl font-bold ${isAnswer ? COLOR[a].solid : answered ? "border-slate-200 bg-white text-slate-400" : COLOR[a].soft} ${isWrongPick ? "line-through" : ""}`}>
              {a}<span className="ms-2 hidden text-xs font-normal opacity-50 lg:inline">{i + 1}</span>
            </button>
          );
        })}
      </div>

      {canContinue && <button type="button" onClick={next} className="mt-3 w-full rounded-2xl bg-indigo-600 p-4 font-semibold text-white">{index + 1 === queue.length ? "See result" : "Next"}</button>}

      <div aria-live="polite">
        {answered && (
          <div className={`mt-3 ${PANEL}`}>
            <div className="flex items-center justify-between gap-3">
              <p className={`font-bold ${right ? "text-emerald-700" : "text-rose-700"}`}>
                {right ? "Richtig!" : fixed ? "Good. It will come back soon." : `Not quite. Tap “${noun.accepted.join("” or “")}” to lock it in.`}
              </p>
              <Speak text={`${noun.accepted[0]} ${noun.word}`} audio={noun.audio} />
            </div>
            <p className={`mt-3 rounded-2xl px-4 py-3 text-sm ${hint.kind === "exception" ? "bg-amber-100" : "bg-slate-50"}`}>{hint.text}</p>
            {noun.plural && <p className="mt-3 text-sm text-slate-500">Plural <span lang="de" className="font-semibold text-slate-700">{noun.plural}</span></p>}
            {noun.example && (
              <div className="mt-3 border-s-2 border-indigo-200 ps-3">
                <p lang="de" className="font-medium">{noun.example.de}</p>
                <p lang="fa" className="text-sm text-slate-500">{noun.example.fa}</p>
              </div>
            )}
            <label className="mt-3 block text-sm text-slate-500">
              My memory trick
              <input key={noun.key} className="field mt-1 text-slate-900" dir="auto" maxLength={140} value={note}
                placeholder={`e.g. a picture of this word, all in ${noun.article === "der" ? "blue" : noun.article === "die" ? "red" : noun.article === "das" ? "green" : "purple"}`}
                onChange={(e) => update((old) => ({ ...old, [noun.key]: { ...old[noun.key], note: e.target.value } }))} />
            </label>
          </div>
        )}
      </div>

    </>
  );
}

function WordList({ level, words, progress, today, onReset }) {
  // Hardest first, then words you are learning, then new ones.
  const rank = (w) => { const r = progress[w.key]; return isNew(r) ? 100 : r.box * 10 - r.wrong / 100; };
  const list = [...words].sort((a, b) => rank(a) - rank(b));
  return (
    <>
      <ul className="space-y-2">
        {list.map((w) => {
          const r = progress[w.key];
          const wait = isNew(r) ? null : r.due - today;
          return (
            <li key={w.key} className="rounded-2xl border border-slate-200 bg-white p-3">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/${level}/vocabulary/#${w.id}`} lang="de" className="min-w-0 font-semibold break-words"><span className={COLOR[w.article].text}>{w.article}</span> {w.word}</Link>
                <span className="flex shrink-0 gap-1" role="img" aria-label={`Strength ${r?.box ?? 0} of ${INTERVALS.length - 1}`}>
                  {INTERVALS.slice(1).map((_, i) => <span key={i} className={`h-2 w-2 rounded-full ${i < (r?.box ?? 0) ? "bg-indigo-600" : "bg-slate-200"}`} />)}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {wait === null ? "New" : wait <= 0 ? "Review today" : wait === 1 ? "Next review tomorrow" : `Next review in ${wait} days`}
                {r?.wrong > 0 && ` · ${r.wrong} ${r.wrong === 1 ? "mistake" : "mistakes"}`}
              </p>
              {r?.note && <p dir="auto" className="mt-1 text-sm text-slate-700">{r.note}</p>}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={onReset} className="mt-4 inline-flex items-center gap-1.5 py-2 text-sm text-slate-500"><Icon name="trash" className="h-4 w-4" /> Reset my progress</button>
    </>
  );
}

function Rules() {
  return (
    <div className="space-y-3">
      {ARTICLES.map((a) => (
        <section key={a} className={`rounded-3xl border p-4 ${COLOR[a].soft}`}>
          <h2 className="mb-2 text-2xl font-bold">{a}</h2>
          <ul className="space-y-3 text-slate-800">
            {RULES.filter((r) => r.article === a).map((r) => (
              <li key={r.ends[0]}>
                <p><span className="font-semibold">{r.ends.map((e) => `-${e}`).join(", ")}</span> <span className="text-sm text-slate-500">({r.strength})</span></p>
                <p lang="de" className="text-sm">{r.sample}</p>
                {r.note && <p className="text-sm text-slate-500">{r.note}</p>}
              </li>
            ))}
            {GROUPS.filter((g) => g.article === a).map((g) => (
              <li key={g.text}><p className="font-semibold">{g.text}</p><p lang="de" className="text-sm">{g.sample}</p></li>
            ))}
          </ul>
        </section>
      ))}
      <p className="rounded-2xl bg-white p-4 text-sm text-slate-600">In a compound noun the last part decides: die Kinder + das Zimmer = <b lang="de">das Kinderzimmer</b>.</p>
    </div>
  );
}
