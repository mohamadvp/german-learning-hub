import PageHeader from "@/components/PageHeader";
import Flashcards from "@/components/Flashcards";
import PracticeTabs from "@/components/PracticeTabs";
import { LEVELS, titleOf } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  const words = LEVELS[level].data.vocabulary.map((w) => ({
    id: w.id, topic: w.topic, title: titleOf(w), fa: w.fa, plural: w.plural ?? null, audio: w.audio ?? null, example: w.examples?.[0]?.de ?? null,
  }));
  return <div className="mx-auto max-w-2xl"><PageHeader icon="practice" title="Practice" sub="Tap a card to flip it" /><PracticeTabs level={level} active="flashcards" /><Flashcards words={words} /></div>;
}
