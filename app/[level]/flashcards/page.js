import Flashcards from "@/components/Flashcards";
import { LEVELS, titleOf } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(LEVELS).map((level) => ({ level }));

export default async function Page({ params }) {
  const { level } = await params;
  const words = LEVELS[level].data.vocabulary.map((w) => ({
    id: w.id, topic: w.topic, title: titleOf(w), fa: w.fa, plural: w.plural ?? null, audio: w.audio ?? null, example: w.examples?.[0]?.de ?? null,
  }));
  return <div className="mx-auto max-w-2xl"><h1 className="mb-4 text-2xl font-bold">🃏 Practice</h1><Flashcards words={words} /></div>;
}
