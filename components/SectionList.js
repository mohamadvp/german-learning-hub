"use client";
import { useEffect, useState } from "react";
import ItemCard from "./ItemCard";
import TopicFilter from "./TopicFilter";

// Layout per section: phrases in two columns, points as a note wall, expressions as a tile grid.
const LAYOUT = {
  phrases: "grid items-start gap-4 md:grid-cols-2",
  points: "gap-4 md:columns-2 xl:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid [&>*]:!bg-yellow-50",
  expressions: "grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3",
};

export default function SectionList({ level, section, items }) {
  const [topic, setTopic] = useState("All");
  useEffect(() => {
    const go = () => { setTopic("All"); setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 0); };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  const shown = items.filter((i) => topic === "All" || i.topic === topic);
  return (
    <>
      <TopicFilter topics={[...new Set(items.map((i) => i.topic))]} value={topic} onChange={setTopic} />
      {items.length === 0 && <p className="text-slate-500">Nothing here yet.</p>}
      <div className={LAYOUT[section]}>{shown.map((i) => <ItemCard key={i.id} level={level} item={i} related={i.links} />)}</div>
    </>
  );
}
