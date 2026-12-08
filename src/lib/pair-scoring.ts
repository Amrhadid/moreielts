/**
 * Pair-aware marking for "choose TWO letters" items.
 *
 * Cambridge-style papers print one answer box per number, but a pair of boxes
 * (Listening Q15 and Q16, say) shares ONE set of accepted letters and the two
 * may be written in either order. The content models that as one
 * multiple_choice_single question per number, each accepting either letter.
 *
 * Marking each box on its own then lets a candidate write the same letter in
 * both boxes and collect two marks while giving only one of the required
 * answers. These helpers group such questions and credit each accepted letter
 * once, so either order still scores full marks but a repeated letter does not.
 *
 * Import-free on purpose: the Edge Function type-checks under Deno, which
 * needs explicit file extensions, so this module carries its own tiny
 * normaliser instead of reaching into answer-check.
 */

/** One answered box that may belong to a paired set. */
export interface PairItem {
  /** The response row id, which is what the mark is written against. */
  responseId: string;
  /** The item group the question belongs to; pairs never cross groups. */
  groupId: string;
  /** Position of the question inside its group. */
  orderIndex: number;
  acceptedAnswers: string[];
  answer: string;
}

/** Letters compare case-insensitively; " a " is the letter A. */
function letterKey(value: string): string {
  return (value ?? "")
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

/**
 * A pair is the questions in one group that share exactly the same accepted
 * set, so the set itself is part of the key. Questions with their own single
 * answer never join a pair.
 */
export function pairGroupKey(groupId: string, acceptedAnswers: string[]): string {
  const letters = [...new Set(acceptedAnswers.map(letterKey))].sort();
  return `${groupId}|${letters.join(",")}`;
}

/** True when a question is the kind that can share a mark with a neighbour. */
export function isPairQuestion(renderer: string, acceptedAnswers: string[]): boolean {
  if (renderer !== "radio") return false;
  const letters = new Set(acceptedAnswers.map(letterKey).filter(Boolean));
  return letters.size > 1;
}

/**
 * Verdicts for every response that belongs to a group of two or more questions
 * sharing one accepted set. Response ids not in the returned map are not
 * paired: the caller marks those with the ordinary single-answer checker.
 *
 * The first box (in group order) that names an accepted letter takes that
 * letter's mark; a later box naming the same letter gets nothing.
 */
export function pairVerdicts(items: PairItem[]): Map<string, boolean> {
  const groups = new Map<string, PairItem[]>();
  for (const item of items) {
    const key = pairGroupKey(item.groupId, item.acceptedAnswers);
    const members = groups.get(key);
    if (members) members.push(item);
    else groups.set(key, [item]);
  }

  const verdicts = new Map<string, boolean>();
  for (const members of groups.values()) {
    // A lone box is not a pair: one answer of the set still earns its mark.
    if (members.length < 2) continue;

    const accepted = new Set(members[0].acceptedAnswers.map(letterKey).filter(Boolean));
    const credited = new Set<string>();

    for (const member of [...members].sort((a, b) => a.orderIndex - b.orderIndex)) {
      const given = letterKey(member.answer);
      const correct = given !== "" && accepted.has(given) && !credited.has(given);
      if (correct) credited.add(given);
      verdicts.set(member.responseId, correct);
    }
  }
  return verdicts;
}
