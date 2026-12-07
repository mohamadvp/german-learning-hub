import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import Icon from "@/components/Icon";
import GrammarNav from "@/components/GrammarNav";
import Related from "@/components/Related";
import Speak from "@/components/Speak";
import { LEVELS, relatedOf } from "@/lib/content";
import { cleanHtml } from "@/lib/richtext";

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(LEVELS).flatMap(([level, l]) => l.data.grammar.map((g) => ({ level, id: g.id })));

export default async function Page({ params }) {
  const { level, id } = await params;
  const list = LEVELS[level].data.grammar;
  const n = list.findIndex((g) => g.id === id);
  const g = list[n];
  const step = (item, label) => item ? <Link href={`/${level}/grammar/${item.id}/`} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium">{label}</Link> : <span />;
  return (
    <div className="md:flex md:gap-8">
      <GrammarNav level={level} current={id} topics={list.map(({ id, title, topic }) => ({ id, title, topic }))} />
      <div className="min-w-0 flex-1 space-y-4">
        <h1 lang="de" className="text-2xl font-bold lg:text-3xl">{g.title}</h1>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 text-sm font-semibold text-slate-400 uppercase">Explanation</h2>
          {g.html
            ? <div className="rich" dangerouslySetInnerHTML={{ __html: cleanHtml(DOMPurify, g.html) }} />
            : <p className="whitespace-pre-line">{g.explanation}</p>}
          {g.fa && <p lang="fa" className="mt-3 rounded-xl bg-sky-50 p-3 whitespace-pre-line">{g.fa}</p>}
        </section>
        {g.examples?.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-2 text-sm font-semibold text-slate-400 uppercase">Examples</h2>
            {g.examples.map((ex) => (
              <div key={ex.de} className="flex items-center gap-3 border-t border-slate-100 py-3">
                <Speak text={ex.de} />
                <div className="grid min-w-0 flex-1 gap-1 lg:grid-cols-2 lg:gap-6"><p lang="de" className="font-medium">{ex.de}</p><p lang="fa" className="text-slate-600">{ex.fa}</p></div>
              </div>
            ))}
          </section>
        )}
        <Related level={level} links={relatedOf(level, g)} />
        <div className="flex justify-between gap-3 pt-2">{step(list[n - 1], <><Icon name="arrowLeft" className="h-4 w-4" />Previous</>)}{step(list[n + 1], <>Next<Icon name="arrowRight" className="h-4 w-4" /></>)}</div>
      </div>
    </div>
  );
}
