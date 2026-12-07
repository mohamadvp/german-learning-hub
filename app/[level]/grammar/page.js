import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { LEVELS } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  const list = LEVELS[level].data.grammar;
  return (
    <>
      <PageHeader icon="grammar" tone="bg-sky-100 text-sky-900" title="Grammar" sub={`${list.length} topics`} />
      {list.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((g, n) => (
          <Link key={g.id} href={`/${level}/grammar/${g.id}/`} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-400 hover:shadow-md">
            <span className="rounded-full bg-sky-100 px-2 py-1 text-xs text-sky-900">{n + 1} · {g.topic}</span>
            <h2 lang="de" className="mt-3 text-lg font-semibold">{g.title}</h2>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{g.explanation}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
