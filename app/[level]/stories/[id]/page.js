import Link from "next/link";
import Related from "@/components/Related";
import Story from "@/components/Story";
import { LEVELS, relatedOf } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () =>
  Object.entries(LEVELS).flatMap(([level, l]) => l.data.stories.map((s) => ({ level, id: s.id })));

export default async function Page({ params }) {
  const { level, id } = await params;
  const s = LEVELS[level].data.stories.find((x) => x.id === id);
  return (
    <div className="mx-auto max-w-4xl">
      <Link href={`/${level}/stories/`} className="text-sm text-indigo-600">← All stories</Link>
      <h1 lang="de" className="my-3 text-2xl font-bold lg:text-3xl">{s.title}</h1>
      <Story sentences={s.examples ?? []} />
      <h2 className="mt-6 text-sm font-semibold text-slate-400 uppercase">Related words and grammar</h2>
      <Related level={level} links={relatedOf(level, s)} />
    </div>
  );
}
