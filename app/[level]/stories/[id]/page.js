import DOMPurify from "isomorphic-dompurify";
import Link from "next/link";
import Icon from "@/components/Icon";
import Related from "@/components/Related";
import Speak from "@/components/Speak";
import { LEVELS, relatedOf } from "@/lib/content";
import { cleanHtml } from "@/lib/richtext";

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(LEVELS).flatMap(([level, l]) => l.data.stories.map((s) => ({ level, id: s.id })));

export default async function Page({ params }) {
  const { level, id } = await params;
  const s = LEVELS[level].data.stories.find((x) => x.id === id);
  const words = s.words ?? [];
  const links = relatedOf(level, s);
  return (
    <div className="mx-auto max-w-5xl">
      <Link href={`/${level}/stories/`} className="inline-flex items-center gap-1.5 text-sm text-indigo-600"><Icon name="arrowLeft" className="h-4 w-4" />All stories</Link>
      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <article lang="de" className="rounded-2xl border border-slate-200 bg-white p-5 lg:p-8">
          {s.html ? <div className="rich story" dangerouslySetInnerHTML={{ __html: cleanHtml(DOMPurify, s.html) }} />
            : <div className="rich story"><h2>{s.title}</h2>{s.examples?.map((e) => <p key={e.de}>{e.de}</p>)}</div>}
        </article>
        {words.length > 0 && (
          <aside className="rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-6">
            <h2 className="mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">Words in this story</h2>
            <ul>
              {words.map((w) => (
                <li key={w.de} className="flex items-center gap-2 border-t border-slate-100 py-1.5 first:border-0">
                  <Speak text={w.de} />
                  <span lang="de" className="min-w-0 flex-1 font-medium">{w.de}</span>
                  <span lang="fa" className="text-slate-600">{w.fa}</span>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
      {links.length > 0 && <><h2 className="mt-6 text-xs font-semibold tracking-wider text-slate-400 uppercase">Related</h2><Related level={level} links={links} /></>}
    </div>
  );
}
