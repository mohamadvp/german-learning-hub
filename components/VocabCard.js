import Related from "./Related";
import Speak from "./Speak";

const ARTICLE = {
  der: { bar: "bg-blue-500", chip: "bg-blue-100 text-blue-700" },
  die: { bar: "bg-rose-500", chip: "bg-rose-100 text-rose-700" },
  das: { bar: "bg-emerald-500", chip: "bg-emerald-100 text-emerald-700" },
};
const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const TYPE = { noun: "Noun", verb: "Verb", other: "Word" };

// Everything about one word on one card: word, meaning, grammar, examples, links.
export default function VocabCard({ level, word }) {
  const art = ARTICLE[word.article];
  const title = [word.article, word.word].filter(Boolean).join(" ");
  return (
    <article id={word.id} className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className={`h-1.5 ${art?.bar ?? "bg-violet-500"}`} />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs font-medium">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{word.topic}</span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{TYPE[word.type] ?? "Word"}</span>
            {word.case && <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-indigo-700">+ {word.case}</span>}
          </div>
          <Speak text={title} audio={word.audio} />
        </header>

        <div>
          {art && <span className={`mb-1 inline-block rounded-md px-2 py-0.5 text-sm font-bold ${art.chip}`}>{word.article}</span>}
          <h2 lang="de" className="text-3xl leading-tight font-bold break-words">{word.word}</h2>
          {word.plural && <p className="mt-1 text-sm text-slate-500">Plural <span lang="de" className="font-semibold text-slate-700">{word.plural}</span></p>}
        </div>

        <p lang="fa" className="rounded-2xl bg-slate-50 px-4 py-3 text-xl font-semibold text-slate-800">{word.fa}</p>

        {word.forms && (
          <section aria-label="Conjugation">
            <h3 className="mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">Präsens</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {word.forms.praesens.map((f, i) => <div key={i} className="flex gap-1.5"><dt className="text-slate-400">{PERSONS[i]}</dt><dd lang="de" className="font-medium">{f}</dd></div>)}
            </dl>
            {word.forms.perfekt && <p className="mt-2 text-sm"><span className="text-slate-400">Perfekt</span> <span lang="de" className="font-medium">{word.forms.perfekt}</span></p>}
          </section>
        )}

        {word.examples?.length > 0 && (
          <section aria-label="Examples">
            <h3 className="mb-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">Examples</h3>
            <ul className="space-y-2">
              {word.examples.map((ex) => (
                <li key={ex.de} className="flex items-start gap-2 border-s-2 border-indigo-200 ps-3">
                  <div className="min-w-0 flex-1"><p lang="de" className="text-[15px] font-medium">{ex.de}</p><p lang="fa" className="text-sm text-slate-500">{ex.fa}</p></div>
                  <Speak text={ex.de} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {word.links?.length > 0 && <div className="mt-auto"><Related level={level} links={word.links} /></div>}
      </div>
    </article>
  );
}
