"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import Logo from "./Logo";
import { DEFAULT_LEVEL, LEVELS, SECTIONS } from "@/lib/content";

export default function Nav() {
  const path = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  const first = path.split("/")[1];
  const level = LEVELS[first] ? first : DEFAULT_LEVEL;
  const on = (href) => (href === "/" ? path === "/" : path.startsWith(href));
  const sec = (k) => ({ href: `/${level}/${k}/`, icon: SECTIONS[k].icon, label: SECTIONS[k].name });
  const practice = { href: `/${level}/flashcards/`, icon: "practice", label: "Practice" };
  const artikel = { href: `/${level}/artikel/`, icon: "artikel", label: "Artikel" };
  const search = { href: `/${level}/search/`, icon: "search", label: "Search" };
  const home = { href: "/", icon: "home", label: "Home" };

  const side = (item) => (
    <Link key={item.href} href={item.href} aria-current={on(item.href) ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-xl px-2 py-1.5 text-sm font-medium transition ${on(item.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100"}`}>
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${on(item.href) ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-500 group-hover:bg-white"}`}><Icon name={item.icon} className="h-[18px] w-[18px]" /></span>
      {item.label}
    </Link>
  );
  const label = (t) => <p className="mt-5 mb-1 px-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{t}</p>;
  const tab = (item, active, onClick) => {
    const inner = (
      <>
        <span className={`flex h-8 w-14 items-center justify-center rounded-full transition ${active ? "bg-indigo-100 text-indigo-700" : "text-slate-500"}`}><Icon name={item.icon} /></span>
        <span className={`text-[11px] ${active ? "font-semibold text-indigo-700" : "text-slate-500"}`}>{item.label}</span>
      </>
    );
    const cls = "flex flex-col items-center gap-0.5 py-2";
    return onClick
      ? <button key={item.label} type="button" onClick={onClick} aria-expanded={more} className={cls}>{inner}</button>
      : <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cls}>{inner}</Link>;
  };
  const extra = [sec("phrases"), sec("stories"), sec("points"), sec("expressions"), search];

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 py-5 lg:block">
        <div className="px-2"><Logo /></div>
        <nav className="mt-6">
          {side(home)}
          {label("Learn")}
          <div className="space-y-0.5">{Object.keys(SECTIONS).map((k) => side(sec(k)))}</div>
          {label("Tools")}
          <div className="space-y-0.5">{side(practice)}{side(artikel)}{side(search)}</div>
        </nav>
        <p className="mt-6 px-2 text-xs text-slate-400">Level {LEVELS[level].name}</p>
      </aside>

      {more && <button type="button" aria-label="Close menu" onClick={() => setMore(false)} className="fixed inset-0 z-20 bg-slate-900/20 lg:hidden" />}
      {more && (
        <div className="fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl lg:hidden">
          {extra.map((item) => (
            <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium ${on(item.href) ? "bg-indigo-50 text-indigo-700" : "bg-slate-50"}`}>
              <Icon name={item.icon} className="h-5 w-5" />{item.label}
            </Link>
          ))}
        </div>
      )}
      <nav className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 grid grid-cols-5 rounded-2xl border border-slate-200 bg-white/90 shadow-lg backdrop-blur lg:hidden">
        {[home, sec("grammar"), { ...sec("vocabulary"), label: "Words" }, practice].map((item) => tab(item, on(item.href) || (item === practice && on(artikel.href))))}
        {tab({ label: "More", icon: "more" }, more || extra.some((i) => on(i.href)), () => setMore(!more))}
      </nav>
    </>
  );
}
