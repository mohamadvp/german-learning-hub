"use client";
import { useState } from "react";
import { hrefOf } from "@/lib/content";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

// "Bahnhofe" finds "Bahnhöfe"; Arabic ي/ك match Persian ی/ک; half-spaces are ignored.
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
  .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/‌/g, " ");

export default function Search({ level, entries, sections }) {
  const [q, setQ] = useState("");
  const needle = norm(q.trim());
  const hits = needle ? entries.filter((e) => norm(e.text).includes(needle)) : [];
  return (
    <>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="German, Persian or topic…" aria-label="Search" dir="auto"
        className="mb-4 w-full rounded-2xl border border-slate-300 bg-white p-4 text-base" />
      {needle && <p className="mb-2 text-sm text-slate-500">{hits.length} result(s)</p>}
      <ul className="grid gap-2 md:grid-cols-2">
        {hits.map((h) => (
          <li key={h.id}>
            <a href={BASE + hrefOf(level, h.section, h.id)} className="block rounded-xl border border-slate-200 bg-white p-3">
              <span className={`mr-2 rounded-full px-2 py-0.5 text-xs ${sections[h.section].color}`}>{sections[h.section].name}</span>
              <span className="font-medium">{h.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
