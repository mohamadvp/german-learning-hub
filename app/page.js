import Link from "next/link";
import Icon from "@/components/Icon";
import { LEVELS, SECTIONS, hrefOf, titleOf } from "@/lib/content";

export default function Home() {
  return Object.entries(LEVELS).map(([level, { name, data }]) => (
    <section key={level} className="mb-10">
      <div className="mb-4 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white lg:p-10">
        <h1 className="text-3xl font-bold lg:text-4xl">Deutsch {name}</h1>
        <p className="mt-1 opacity-90">Our course materials in one place.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/${level}/flashcards/`} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-indigo-700"><Icon name="practice" />Practice words</Link>
          <Link href={`/${level}/artikel/`} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 font-semibold text-indigo-700"><Icon name="artikel" />der · die · das</Link>
          <Link href={`/${level}/search/`} className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3"><Icon name="search" />Search everything</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4">
        {Object.entries(SECTIONS).map(([key, s]) => (
          <Link key={key} href={`/${level}/${key}/`} className={`rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-md lg:p-6 ${s.color}`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/70"><Icon name={s.icon} className="h-6 w-6" /></span>
            <div className="mt-2 font-semibold">{s.name}</div>
            <div className="text-sm opacity-70">{data[key].length} {data[key].length === 1 ? "item" : "items"}</div>
          </Link>
        ))}
      </div>
      {/* {data.grammar.length > 0 && (
        <>
          <h2 className="mt-8 mb-3 text-lg font-semibold">Grammar topics</h2>
          <div className="flex flex-wrap gap-2">
            {data.grammar.map((g) => <Link key={g.id} href={hrefOf(level, "grammar", g.id)} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm">{titleOf(g)}</Link>)}
          </div>
        </>
      )} */}
    </section>
  ));
}
