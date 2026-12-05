import SectionList from "@/components/SectionList";
import Vocabulary from "@/components/Vocabulary";
import { LEVELS, SECTIONS, withLinks } from "@/lib/content";

// grammar and stories have their own folders next to this one.
const HERE = ["vocabulary", "phrases", "points", "expressions"];
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).flatMap((level) => HERE.map((section) => ({ level, section })));

export default async function Page({ params }) {
  const { level, section } = await params;
  const items = withLinks(level, section);
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold lg:text-3xl">{SECTIONS[section].icon} {SECTIONS[section].name} <span className="text-base text-slate-500">{LEVELS[level].name}</span></h1>
      {section === "vocabulary" ? <Vocabulary level={level} items={items} /> : <SectionList level={level} section={section} items={items} />}
    </>
  );
}
