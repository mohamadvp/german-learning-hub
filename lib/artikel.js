// Logic for the article trainer (no React here, so it is easy to check).

export const ARTICLES = ["der", "die", "das"];
export const INTERVALS = [0, 1, 2, 4, 8, 16]; // days until the next review, per box
export const MASTERED = 4;
export const SESSION_SIZE = 20;
export const NEW_PER_SESSION = 10;

// Every vocabulary noun with an article; the same word listed twice counts once.
export function nounsFrom(vocabulary) {
  const seen = new Map();
  for (const w of vocabulary) {
    const accepted = String(w.article ?? "").split("/").filter((a) => ARTICLES.includes(a));
    if (w.type !== "noun" || !accepted.length || !w.word) continue;
    const key = `${w.article}|${w.word}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.set(key, {
      key, id: w.id, word: w.word, article: w.article, accepted, topic: w.topic, fa: w.fa ?? "",
      plural: w.plural ?? null, audio: w.audio ?? null, example: w.examples?.[0] ?? null,
    });
  }
  return [...seen.values()];
}

// ---------- Memory hints ----------

export const RULES = [
  { article: "die", ends: ["ung", "heit", "keit", "schaft", "ion", "tät", "ur", "ei"], strength: "almost always", sample: "die Wohnung, die Freiheit, die Station" },
  { article: "die", ends: ["ik", "ie", "enz", "anz"], strength: "usually", sample: "die Musik, die Familie" },
  { article: "die", ends: ["e"], strength: "usually", sample: "die Lampe, die Jacke", note: "Common exceptions: der Name, der Junge, das Auge, das Ende." },
  { article: "das", ends: ["chen", "lein"], strength: "always", sample: "das Mädchen, das Brötchen" },
  { article: "das", ends: ["ment", "um", "tum"], strength: "usually", sample: "das Dokument, das Zentrum", note: "Exceptions: der Reichtum, der Irrtum." },
  { article: "der", ends: ["ling", "ismus", "or"], strength: "almost always", sample: "der Frühling, der Motor" },
  { article: "der", ends: ["er"], strength: "often", sample: "der Computer, der Lehrer", note: "Exceptions: die Mutter, die Butter, das Fenster, das Zimmer." },
];

export const GROUPS = [
  { article: "der", text: "Days, months, seasons and most weather words", sample: "der Montag, der Mai, der Sommer, der Regen" },
  { article: "die", text: "Female people and most numbers used as nouns", sample: "die Frau, die Lehrerin, die Eins" },
  { article: "das", text: "Verbs used as nouns, and young people or animals", sample: "das Essen, das Lernen, das Baby, das Kind" },
];

// Words that often end a compound noun. Your own nouns are added to this list.
const HEADS = { haus: "das Haus", messe: "die Messe", familie: "die Familie", sprache: "die Sprache", geld: "das Geld", element: "das Element", schuh: "der Schuh", zimmer: "das Zimmer", zeit: "die Zeit", tag: "der Tag", buch: "das Buch", platz: "der Platz" };

// Words that only look as if they had the ending (the "um" in Traum is not the suffix -um).
const FAKE_ENDINGS = { um: /[ae]um$/, chen: /(kuchen|knochen|drachen|rachen)$/ };

export function hintFor(noun, all) {
  const word = noun.word.toLowerCase();
  if (noun.accepted.length > 1) return { kind: "note", text: "Both are correct: der for a man, die for a woman." };

  // 1) Compound noun: the last part decides. Longest matching ending wins.
  const heads = { ...HEADS };
  for (const n of all) if (n.accepted.length === 1) heads[n.word.toLowerCase()] = `${n.article} ${n.word}`;
  const head = Object.keys(heads)
    .filter((h) => h.length >= 3 && word.length - h.length >= 3 && word.endsWith(h) && heads[h].startsWith(noun.article + " "))
    .sort((a, b) => b.length - a.length)[0];
  if (head) return { kind: "rule", text: `Compound noun: the last part decides. It ends in “${heads[head]}”.` };

  // 2) Female "-in" (die Erzieherin).
  if (word.endsWith("erin") && noun.article === "die") return { kind: "rule", text: "A female person ending in -in is always die." };

  // 3) Endings. Longest ending first, so -chen is tried before -e or -er.
  const match = RULES.flatMap((r) => r.ends.map((end) => ({ ...r, end })))
    .filter((r) => word.length >= r.end.length + 2 && word.endsWith(r.end) && !FAKE_ENDINGS[r.end]?.test(word))
    .sort((a, b) => b.end.length - a.end.length)[0];
  if (match) {
    return match.article === noun.article
      ? { kind: "rule", text: `Nouns ending in -${match.end} are ${match.strength} ${match.article}.` }
      : { kind: "exception", text: `Watch out: -${match.end} is ${match.strength} ${match.article}, but this word is ${noun.article}.` };
  }
  if (word.startsWith("ge") && noun.article === "das") return { kind: "rule", text: "Many nouns starting with Ge- are das." };
  return { kind: "none", text: "No reliable rule. Picture it in the article’s colour and say both words together." };
}

// ---------- Spaced repetition ----------

export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);

// New record after one answer. "retry" = the word came back in the same session after a mistake.
export function review(rec, correct, today, retry = false) {
  const r = { box: 0, due: today, seen: 0, wrong: 0, ...rec };
  r.seen += 1;
  if (!correct) return { ...r, box: 0, due: today, wrong: r.wrong + 1 };
  if (retry) return { ...r, box: 1, due: today + INTERVALS[1] };
  // Practising before the word is due must not push it up (no cramming).
  if (r.box > 0 && r.due > today) return r;
  const box = Math.min(INTERVALS.length - 1, r.box + 1);
  return { ...r, box, due: today + INTERVALS[box] };
}

export const isNew = (rec) => !rec?.seen;
export const isDue = (rec, today) => !isNew(rec) && rec.due <= today;
export const isWeak = (rec) => rec?.wrong > 0 && rec.box < 3;

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function buildSession(mode, nouns, progress, today) {
  const of = (n) => progress[n.key];
  if (mode === "weak") return shuffle(nouns.filter((n) => isWeak(of(n)))).slice(0, SESSION_SIZE);
  if (mode === "all") return shuffle(nouns).slice(0, SESSION_SIZE);
  const due = nouns.filter((n) => isDue(of(n), today)).sort((a, b) => of(a).due - of(b).due).slice(0, SESSION_SIZE);
  const fresh = shuffle(nouns.filter((n) => isNew(of(n)))).slice(0, Math.min(NEW_PER_SESSION, SESSION_SIZE - due.length));
  return shuffle([...due, ...fresh]);
}
