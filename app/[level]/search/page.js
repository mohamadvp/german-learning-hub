import Search from "@/components/Search";
import { LEVELS, SECTIONS, allItems, titleOf } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  const entries = allItems(level).map((i) => ({
    id: i.id, section: i.section, title: titleOf(i),
    text: [titleOf(i), i.plural, i.topic, i.fa, i.explanation, i.forms?.perfekt, ...(i.forms?.praesens ?? []), ...(i.examples ?? []).flatMap((e) => [e.de, e.fa])].filter(Boolean).join(" "),
  }));
  return <><h1 className="mb-4 text-2xl font-bold">🔍 Search</h1><Search level={level} entries={entries} sections={SECTIONS} /></>;
}
