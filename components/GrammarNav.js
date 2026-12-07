"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "./Icon";

export default function GrammarNav({ level, current, topics }) {
  const router = useRouter();
  return (
    <>
      <select aria-label="Grammar topic" className="field mb-4 md:hidden" value={current} onChange={(e) => router.push(`/${level}/grammar/${e.target.value}/`)}>
        {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
      </select>
      <nav className="sticky top-6 hidden w-60 shrink-0 self-start md:block">
        <Link href={`/${level}/grammar/`} className="mb-3 inline-flex items-center gap-1.5 text-sm text-indigo-600"><Icon name="arrowLeft" className="h-4 w-4" />All topics</Link>
        {topics.map((t) => (
          <Link key={t.id} href={`/${level}/grammar/${t.id}/`} className={`block rounded-lg px-3 py-2 text-sm ${t.id === current ? "bg-sky-100 font-semibold text-sky-900" : "hover:bg-slate-100"}`}>{t.title}</Link>
        ))}
      </nav>
    </>
  );
}
