import Link from "next/link";

export default function PracticeTabs({ level, active }) {
  return (
    <nav aria-label="Practice type" className="mb-4 grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1">
      {[["flashcards", "Words"], ["artikel", "der · die · das"]].map(([key, label]) => (
        <Link key={key} href={`/${level}/${key}/`} aria-current={active === key ? "page" : undefined}
          className={`rounded-xl px-3 py-2.5 text-center text-sm font-semibold ${active === key ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600"}`}>{label}</Link>
      ))}
    </nav>
  );
}
