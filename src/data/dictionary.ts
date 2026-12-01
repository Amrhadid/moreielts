import vocabulary from "./vocabulary.json";

/** One word as it is authored in vocabulary.json. */
export interface DictionaryWord {
  slug: string;
  word: string;
  pos: string;
  band: number;
  definition: string;
  meaning_ar: string;
  example: string;
  collocations: string[];
}

export interface DictionaryTopic {
  slug: string;
  name: string;
  name_ar: string;
  words: DictionaryWord[];
}

/** A word with the topic it belongs to and its letter, for indexes and pages. */
export interface DictionaryEntry extends DictionaryWord {
  topicSlug: string;
  topicName: string;
  topicNameAr: string;
  letter: string;
}

export const DICTIONARY_TOPICS = (vocabulary as { topics: DictionaryTopic[] }).topics;

export const DICTIONARY_ENTRIES: DictionaryEntry[] = DICTIONARY_TOPICS.flatMap((topic) =>
  topic.words.map((word) => ({
    ...word,
    topicSlug: topic.slug,
    topicName: topic.name,
    topicNameAr: topic.name_ar,
    letter: word.word.charAt(0).toUpperCase(),
  })),
);

export const TOTAL_WORDS = DICTIONARY_ENTRIES.length;

const BY_SLUG = new Map(DICTIONARY_ENTRIES.map((entry) => [entry.slug, entry]));
const BY_TOPIC = new Map(DICTIONARY_TOPICS.map((topic) => [topic.slug, topic]));

export function dictionaryEntry(slug: string): DictionaryEntry | null {
  return BY_SLUG.get(slug) ?? null;
}

export function dictionaryTopic(slug: string): DictionaryTopic | null {
  return BY_TOPIC.get(slug) ?? null;
}

/** A–Z index: only the letters that have words, each list in alphabetical order. */
export const DICTIONARY_ALPHABET: Array<{ letter: string; entries: DictionaryEntry[] }> = (() => {
  const groups = new Map<string, DictionaryEntry[]>();
  for (const entry of DICTIONARY_ENTRIES) {
    const list = groups.get(entry.letter) ?? [];
    list.push(entry);
    groups.set(entry.letter, list);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([letter, entries]) => ({
      letter,
      entries: entries.sort((a, b) => a.word.localeCompare(b.word)),
    }));
})();

/** The words around one entry inside its own topic, for previous/next links. */
export function topicNeighbours(slug: string): {
  previous: DictionaryEntry | null;
  next: DictionaryEntry | null;
} {
  const entry = dictionaryEntry(slug);
  if (!entry) return { previous: null, next: null };
  const topic = dictionaryTopic(entry.topicSlug);
  if (!topic) return { previous: null, next: null };
  const i = topic.words.findIndex((word) => word.slug === slug);
  const toEntry = (word: DictionaryWord | undefined): DictionaryEntry | null =>
    word
      ? {
          ...word,
          topicSlug: topic.slug,
          topicName: topic.name,
          topicNameAr: topic.name_ar,
          letter: word.word.charAt(0).toUpperCase(),
        }
      : null;
  return { previous: toEntry(topic.words[i - 1]), next: toEntry(topic.words[i + 1]) };
}

/**
 * Free-text search over the English word, the Arabic meaning and the
 * definition. Ranked so that a word starting with the query comes first, then
 * a word containing it, then a match inside the meaning or the definition.
 */
export function searchDictionary(query: string, limit = 60): DictionaryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored: Array<{ entry: DictionaryEntry; score: number }> = [];
  for (const entry of DICTIONARY_ENTRIES) {
    const word = entry.word.toLowerCase();
    let score = 0;
    if (word === q) score = 5;
    else if (word.startsWith(q)) score = 4;
    else if (word.includes(q)) score = 3;
    else if (entry.meaning_ar.includes(query.trim())) score = 2;
    else if (entry.definition.toLowerCase().includes(q)) score = 1;
    if (score > 0) scored.push({ entry, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.word.localeCompare(b.entry.word))
    .slice(0, limit)
    .map((item) => item.entry);
}
