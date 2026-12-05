"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEFAULT_LEVEL, LEVELS, SECTIONS } from "@/lib/content";

export default function Nav() {
  const path = usePathname();
  const first = path.split("/")[1];
  const level = LEVELS[first] ? first : DEFAULT_LEVEL;
  const active = (href) => (href === "/" ? path === "/" : path.startsWith(href));
  const side = [["/", "🏠", "Home"], ...Object.entries(SECTIONS).map(([k, s]) => [`/${level}/${k}/`, s.icon, s.name]),
    [`/${level}/flashcards/`, "🃏", "Practice"], [`/${level}/search/`, "🔍", "Search"]];
  const bottom = [["/", "🏠", "Home"], [`/${level}/grammar/`, "📘", "Grammar"], [`/${level}/vocabulary/`, "🔤", "Words"], [`/${level}/flashcards/`, "🃏", "Practice"], [`/${level}/search/`, "🔍", "Search"]];
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block">
        <Link href="/" className="mb-6 block font-bold">🇩🇪 German Learning Hub</Link>
        <nav className="space-y-1">
          {side.map(([href, icon, label]) => (
            <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${active(href) ? "bg-indigo-600 text-white" : "hover:bg-slate-100"}`}>
              <span>{icon}</span>{label}
            </Link>
          ))}
        </nav>
        <p className="mt-6 px-3 text-xs text-slate-400">Level {LEVELS[level].name}</p>
      </aside>
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {bottom.map(([href, icon, label]) => (
          <Link key={href} href={href} className={`flex flex-col items-center py-2 text-xs ${active(href) ? "font-semibold text-indigo-600" : ""}`}><span className="text-xl">{icon}</span>{label}</Link>
        ))}
      </nav>
    </>
  );
}
