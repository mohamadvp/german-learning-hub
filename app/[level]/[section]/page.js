import PageHeader from "@/components/PageHeader";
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
      <PageHeader icon={SECTIONS[section].icon} tone={SECTIONS[section].color} title={SECTIONS[section].name} sub={`${LEVELS[level].name} · ${items.length} ${items.length === 1 ? "item" : "items"}`} />
      {section === "vocabulary" ? <Vocabulary level={level} items={items} /> : <SectionList level={level} section={section} items={items} />}
    </>
  );
}
