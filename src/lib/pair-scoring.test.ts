import { describe, expect, it } from "vitest";
import { isPairQuestion, pairGroupKey, pairVerdicts, type PairItem } from "./pair-scoring";

/** Cambridge 17 Test 1 Listening Q15/Q16: one set of two letters, either order. */
function listeningPair(answers: [string, string]): PairItem[] {
  return [
    {
      responseId: "r15",
      groupId: "lg-2",
      orderIndex: 0,
      acceptedAnswers: ["A", "D"],
      answer: answers[0],
    },
    {
      responseId: "r16",
      groupId: "lg-2",
      orderIndex: 1,
      acceptedAnswers: ["A", "D"],
      answer: answers[1],
    },
  ];
}

describe("paired choose-TWO questions", () => {
  it("accepts the two letters in either order", () => {
    expect(pairVerdicts(listeningPair(["A", "D"]))).toEqual(
      new Map([
        ["r15", true],
        ["r16", true],
      ]),
    );
    expect(pairVerdicts(listeningPair(["D", "A"]))).toEqual(
      new Map([
        ["r15", true],
        ["r16", true],
      ]),
    );
  });

  it("does not pay twice for the same letter", () => {
    expect(pairVerdicts(listeningPair(["A", "A"]))).toEqual(
      new Map([
        ["r15", true],
        ["r16", false],
      ]),
    );
  });

  it("credits the correct letter even when the other box is wrong", () => {
    expect(pairVerdicts(listeningPair(["B", "D"]))).toEqual(
      new Map([
        ["r15", false],
        ["r16", true],
      ]),
    );
  });

  it("gives no mark for a blank or missing letter", () => {
    expect(pairVerdicts(listeningPair(["", "A"]))).toEqual(
      new Map([
        ["r15", false],
        ["r16", true],
      ]),
    );
  });

  it("compares letters case-insensitively and ignores surrounding space", () => {
    expect(pairVerdicts(listeningPair([" a ", "d"]))).toEqual(
      new Map([
        ["r15", true],
        ["r16", true],
      ]),
    );
  });

  it("leaves a lone box to the ordinary single-answer checker", () => {
    const [first] = listeningPair(["A", ""]);
    expect(pairVerdicts([first]).size).toBe(0);
  });

  it("keeps separate pairs independent", () => {
    const items: PairItem[] = [
      ...listeningPair(["A", "A"]),
      {
        responseId: "r17",
        groupId: "lg-2",
        orderIndex: 2,
        acceptedAnswers: ["B", "C"],
        answer: "A",
      },
      {
        responseId: "r18",
        groupId: "lg-2",
        orderIndex: 3,
        acceptedAnswers: ["B", "C"],
        answer: "C",
      },
    ];
    const verdicts = pairVerdicts(items);
    expect(verdicts.get("r15")).toBe(true);
    expect(verdicts.get("r16")).toBe(false);
    expect(verdicts.get("r17")).toBe(false);
    expect(verdicts.get("r18")).toBe(true);
  });

  it("does not pair questions from different groups", () => {
    const items: PairItem[] = [
      {
        responseId: "a",
        groupId: "lg-2",
        orderIndex: 0,
        acceptedAnswers: ["A", "D"],
        answer: "A",
      },
      {
        responseId: "b",
        groupId: "rg-2",
        orderIndex: 1,
        acceptedAnswers: ["A", "D"],
        answer: "A",
      },
    ];
    expect(pairVerdicts(items).size).toBe(0);
  });

  it("only treats single-choice questions with more than one letter as pairable", () => {
    expect(isPairQuestion("radio", ["A", "D"])).toBe(true);
    expect(isPairQuestion("radio", ["A"])).toBe(false);
    expect(isPairQuestion("radio", ["A", "A"])).toBe(false);
    expect(isPairQuestion("checkbox", ["A", "D"])).toBe(false);
    expect(isPairQuestion("text_input", ["A", "D"])).toBe(false);
  });

  it("keys a pair on its group and its set, not on the order the set is written", () => {
    expect(pairGroupKey("lg-2", ["A", "D"])).toBe(pairGroupKey("lg-2", ["D", "A"]));
    expect(pairGroupKey("lg-2", ["A", "D"])).not.toBe(pairGroupKey("lg-3", ["A", "D"]));
  });
});
