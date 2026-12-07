import grammar from "@/content/a2-1/grammar.json";
import vocabulary from "@/content/a2-1/vocabulary.json";
import phrases from "@/content/a2-1/phrases.json";
import stories from "@/content/a2-1/stories.json";
import points from "@/content/a2-1/points.json";
import expressions from "@/content/a2-1/expressions.json";

// New level: add content/<level>/, import it above, add one entry here.
export const LEVELS = {
  "a2-1": { name: "A2.1", data: { grammar, vocabulary, phrases, stories, points, expressions } },
};
export const DEFAULT_LEVEL = "a2-1";

export const SECTIONS = {
  grammar: { name: "Grammar", icon: "grammar", color: "bg-sky-100 text-sky-900" },
  vocabulary: { name: "Vocabulary", icon: "vocabulary", color: "bg-emerald-100 text-emerald-900" },
  phrases: { name: "Phrases", icon: "phrases", color: "bg-violet-100 text-violet-900" },
  stories: { name: "Short Stories", icon: "stories", color: "bg-amber-100 text-amber-900" },
  points: { name: "Points", icon: "points", color: "bg-yellow-100 text-yellow-900" },
  expressions: { name: "Expressions", icon: "expressions", color: "bg-rose-100 text-rose-900" },
};

export const titleOf = (i) => (i.word ? [i.article, i.word].filter(Boolean).join(" ") : i.title);

export function allItems(level) {
  return Object.entries(LEVELS[level].data).flatMap(([section, list]) =>
    list.map((item) => ({ ...item, section }))
  );
}

// Related links work in both directions, so you only declare them once.
export function relatedOf(level, item) {
  return allItems(level)
    .filter((o) => o.id !== item.id && (item.related?.includes(o.id) || o.related?.includes(item.id)))
    .map((o) => ({ id: o.id, section: o.section, title: titleOf(o) }));
}

// Grammar topics and stories have their own page; everything else is an anchor in its section.
export const hrefOf = (level, section, id) =>
  section === "grammar" || section === "stories" ? `/${level}/${section}/${id}/` : `/${level}/${section}/#${id}`;
export const withLinks = (level, section) =>
  LEVELS[level].data[section].map((i) => ({ ...i, section, links: relatedOf(level, i) }));
