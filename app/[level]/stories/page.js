import Link from "next/link";
import { LEVELS } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  const list = LEVELS[level].data.stories;
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold lg:text-3xl">📖 Short Stories</h1>
      {list.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <Link key={s.id} href={`/${level}/stories/${s.id}/`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-md">
            <div className="bg-gradient-to-br from-amber-200 to-orange-200 p-6 text-4xl">📖</div>
            <div className="p-4">
              <h2 lang="de" className="font-semibold">{s.title}</h2>
              <p lang="de" className="mt-1 line-clamp-2 text-sm text-slate-600">{s.examples?.map((e) => e.de).join(" ")}</p>
              <p className="mt-2 text-xs text-slate-400">{s.topic} · {s.examples?.length ?? 0} sentences</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
