import ArtikelTrainer from "@/components/ArtikelTrainer";
import PageHeader from "@/components/PageHeader";
import PracticeTabs from "@/components/PracticeTabs";
import { nounsFrom } from "@/lib/artikel";
import { LEVELS } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader icon="artikel" title="Artikel Trainer" sub="der, die or das?" />
      <PracticeTabs level={level} active="artikel" />
      <ArtikelTrainer level={level} nouns={nounsFrom(LEVELS[level].data.vocabulary)} />
    </div>
  );
}
