import Speak from "./Speak";
import Related from "./Related";
import { titleOf } from "@/lib/content";
const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const ARTICLE = { der: "text-blue-600", die: "text-rose-600", das: "text-emerald-600" };

export default function ItemCard({ level, item, related }) {
  const title = titleOf(item);
  return (
    <article id={item.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h2 lang="de" className="text-lg font-semibold">
          {item.article ? <><span className={ARTICLE[item.article]}>{item.article}</span> {item.word}</> : title}
        </h2>
        <Speak text={title} audio={item.audio} />
      </div>
      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-slate-100 px-2 py-1">{item.topic}</span>
        {item.plural && <span className="rounded-full bg-slate-100 px-2 py-1">Pl. {item.plural}</span>}
        {item.case && <span className="rounded-full bg-indigo-100 px-2 py-1 text-indigo-800">+ {item.case}</span>}
      </div>
      {item.explanation && <p className="mb-2">{item.explanation}</p>}
      {item.fa && <p lang="fa" className="text-slate-700">{item.fa}</p>}
      {item.examples?.map((ex) => (
        <div key={ex.de} className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3">
          <div className="min-w-0 flex-1">
            <p lang="de" className="font-medium">{ex.de}</p>
            <p lang="fa" className="text-slate-600">{ex.fa}</p>
          </div>
          <Speak text={ex.de} />
        </div>
      ))}
      {item.forms && (
        <details className="mt-3 rounded-xl bg-slate-50 p-3">
          <summary className="cursor-pointer font-medium">Konjugation</summary>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {item.forms.praesens.map((form, i) => <div key={i}><span className="text-slate-500">{PERSONS[i]}</span> {form}</div>)}
          </div>
          <p className="mt-2 text-sm"><span className="text-slate-500">Perfekt (er/sie/es):</span> {item.forms.perfekt}</p>
        </details>
      )}
      <Related level={level} links={related} />
    </article>
  );
}
