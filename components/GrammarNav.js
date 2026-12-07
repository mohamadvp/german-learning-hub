"use client";
import Link from "next/link";
import Icon from "./Icon";
import { useRouter } from "next/navigation";

export default function GrammarNav({ level, current, topics }) {
  const router = useRouter();
  const groups = [...new Set(topics.map((t) => t.topic))];
  return (
    <>
      <select aria-label="Grammar topic" className="field mb-4 md:hidden" value={current} onChange={(e) => router.push(`/${level}/grammar/${e.target.value}/`)}>
        {groups.map((g) => <optgroup key={g} label={g}>{topics.filter((t) => t.topic === g).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>)}
      </select>
      <nav className="sticky top-6 hidden w-60 shrink-0 self-start md:block">
        <Link href={`/${level}/grammar/`} className="mb-3 inline-flex items-center gap-1.5 text-sm text-indigo-600"><Icon name="arrowLeft" className="h-4 w-4" />All topics</Link>
        {groups.map((g) => (
          <div key={g} className="mb-3">
            <p className="mb-1 text-xs font-semibold text-slate-400 uppercase">{g}</p>
            {topics.filter((t) => t.topic === g).map((t) => (
              <Link key={t.id} href={`/${level}/grammar/${t.id}/`} className={`block rounded-lg px-3 py-2 text-sm ${t.id === current ? "bg-sky-100 font-semibold text-sky-900" : "hover:bg-slate-100"}`}>{t.title}</Link>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
}
