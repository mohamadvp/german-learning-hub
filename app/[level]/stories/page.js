import Link from "next/link";
import Icon from "@/components/Icon";
import PageHeader from "@/components/PageHeader";
import { LEVELS } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

const preview = (s) => (s.explanation ?? s.examples?.map((e) => e.de).join(" ") ?? "").replace(s.title, "").trim();

export default async function Page({ params }) {
  const { level } = await params;
  const list = LEVELS[level].data.stories;
  return (
    <>
      <PageHeader icon="stories" tone="bg-amber-100 text-amber-900" title="Short Stories" sub={`${list.length} ${list.length === 1 ? "story" : "stories"}`} />
      {list.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <Link key={s.id} href={`/${level}/stories/${s.id}/`} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between bg-gradient-to-br from-amber-100 to-orange-100 px-5 py-4 text-amber-800">
              <Icon name="stories" className="h-7 w-7" />
              <span className="rounded-full bg-white/70 px-2.5 py-1 text-xs font-medium">{s.words?.length ?? 0} words</span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h2 lang="de" className="font-semibold">{s.title}</h2>
              <p lang="de" className="mt-1 line-clamp-3 text-sm text-slate-600">{preview(s)}</p>
              <span className="mt-3 inline-flex items-center gap-1 pt-1 text-sm font-medium text-indigo-600">Read <Icon name="arrowRight" className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
