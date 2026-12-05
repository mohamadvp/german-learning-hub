"use client";
export default function TopicFilter({ topics, value, onChange }) {
  return (
    <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
      {["All", ...topics].map((t) => (
        <button key={t} type="button" onClick={() => onChange(t)} aria-pressed={value === t}
          className={`shrink-0 rounded-full px-4 py-2 text-sm ${value === t ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white"}`}>{t}</button>
      ))}
    </div>
  );
}
