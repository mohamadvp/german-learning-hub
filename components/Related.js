import Icon from "./Icon";
import { SECTIONS, hrefOf } from "@/lib/content";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function Related({ level, links }) {
  if (!links?.length) return null;
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {links.map((r) => (
        <a key={r.id} href={BASE + hrefOf(level, r.section, r.id)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${SECTIONS[r.section].color}`}><Icon name={SECTIONS[r.section].icon} className="h-4 w-4" />{r.title}</a>
      ))}
    </div>
  );
}
