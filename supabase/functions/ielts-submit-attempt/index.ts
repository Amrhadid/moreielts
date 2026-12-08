/**
 * submit-attempt
 *
 * The authoritative marking and scoring pass. This is the only place where
 * responses.is_correct and the score tables are written, and it runs as the
 * service role so the candidate never sees an accepted answer beforehand.
 *
 * It imports the SAME answer-check and scoring modules the app uses, so there
 * is one implementation of "is this correct" and one of the band maths, both
 * covered by the unit tests in src/lib.
 */
import { corsHeaders, json, preflight } from "../_shared/cors.ts";
import { getCaller, serviceClient } from "../_shared/supabase.ts";
import {
  checkAnswer,
  checkMultiAnswer,
  type CheckableQuestion,
} from "../../../src/lib/answer-check.ts";
import { isPairQuestion, pairVerdicts, type PairItem } from "../../../src/lib/pair-scoring.ts";
import { scoreAttempt } from "../_shared/attempt-score.ts";

/**
 * Starts grading now instead of waiting up to a minute for the sweep. The
 * database posts to the worker with the Vault-held key (ielts_kick_grading).
 */
function kickWorker(db: ReturnType<typeof serviceClient>) {
  const call = db.rpc("ielts_kick_grading").then(({ error }) => {
    if (error) console.error("kickWorker failed", error.message);
  });
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime?.waitUntil?.(call);
}

interface SubmitBody {
  attempt_id: string;
  /** Submit one section, or the whole attempt when omitted. */
  section?: "listening" | "reading" | "writing" | "speaking";
}

/** One answered objective box, held until the pair pass has run. */
interface PendingMark {
  responseId: string;
  checkable: CheckableQuestion;
  renderer: string;
  answer: string;
  section: string;
  partNumber: number;
}

/** Single-question marking: the ordinary path, and the fallback for a lone box. */
function markOne(mark: PendingMark): boolean {
  if (mark.renderer === "checkbox") {
    let selected: string[] = [];
    try {
      const parsed = JSON.parse(mark.answer || "[]");
      selected = Array.isArray(parsed) ? parsed : [];
    } catch {
      selected = mark.answer.split(",").map((s: string) => s.trim());
    }
    return checkMultiAnswer(selected, mark.checkable).correct;
  }
  return checkAnswer(mark.answer, mark.checkable).correct;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight();

  try {
    const user = await getCaller(req);
    if (!user) return json({ error: "unauthorized" }, 401);

    const { attempt_id, section }: SubmitBody = await req.json();
    if (!attempt_id) return json({ error: "attempt_id_required" }, 400);

    const db = serviceClient();

    const { data: attempt, error: attemptError } = await db
      .from("ielts_attempts")
      .select("id, user_id, form_id, status")
      .eq("id", attempt_id)
      .single();

    if (attemptError || !attempt) return json({ error: "attempt_not_found" }, 404);
    if (attempt.user_id !== user.id) return json({ error: "forbidden" }, 403);

    // ---------------------------------------------------------------- mark
    // Pull every objective question on the form together with its answers.
    const { data: questions, error: questionsError } = await db
      .from("ielts_questions")
      .select(
        `id, type_code, accepted_answers, word_limit, spelling_policy,
         accepts_plural, case_sensitive, scoring_rules, order_index,
         item_groups:ielts_item_groups!inner (
           id,
           part_number,
           test_sections:ielts_test_sections!inner ( section, form_id )
         ),
         question_types:ielts_question_types!inner ( renderer )`,
      )
      .eq("item_groups.test_sections.form_id", attempt.form_id);

    if (questionsError) throw questionsError;

    const { data: responses } = await db
      .from("ielts_responses")
      .select("id, question_id, answer")
      .eq("attempt_id", attempt_id);

    const responseByQuestion = new Map(
      (responses ?? []).map((r) => [r.question_id, r]),
    );

    const pending: PendingMark[] = [];
    // Boxes that may share one accepted set ("choose TWO letters") are held
    // here so a repeated letter cannot be paid for twice.
    const pairItems: PairItem[] = [];

    for (const question of questions ?? []) {
      // deno-lint-ignore no-explicit-any
      const group = (question as any).item_groups;
      const sectionCode = group.test_sections.section as string;
      if (sectionCode !== "listening" && sectionCode !== "reading") continue;

      const response = responseByQuestion.get(question.id);
      if (!response) continue;

      const acceptedAnswers = question.accepted_answers ?? [];
      // deno-lint-ignore no-explicit-any
      const renderer = (question as any).question_types.renderer as string;

      if (isPairQuestion(renderer, acceptedAnswers)) {
        pairItems.push({
          responseId: response.id,
          groupId: group.id as string,
          orderIndex: question.order_index ?? 0,
          acceptedAnswers,
          answer: response.answer ?? "",
        });
      }

      pending.push({
        responseId: response.id,
        checkable: {
          acceptedAnswers,
          wordLimit: question.word_limit,
          spellingPolicy: question.spelling_policy,
          acceptsPlural: question.accepts_plural,
          caseSensitive: question.case_sensitive,
          scoringRules: question.scoring_rules ?? {},
        },
        renderer,
        answer: response.answer ?? "",
        section: sectionCode,
        partNumber: group.part_number,
      });
    }

    // Paired boxes are settled together; everything else is marked on its own.
    const pairScores = pairVerdicts(pairItems);

    const marked: Array<{
      id: string;
      is_correct: boolean;
      section: string;
      part_number: number;
    }> = pending.map((mark) => ({
      id: mark.responseId,
      is_correct: pairScores.has(mark.responseId)
        ? pairScores.get(mark.responseId) === true
        : markOne(mark),
      section: mark.section,
      part_number: mark.partNumber,
    }));

    // Persist the marks. Only the service role may write this column.
    for (const row of marked) {
      await db.from("ielts_responses").update({ is_correct: row.is_correct }).eq("id", row.id);
    }

    // ---------------------------------------------------- mistake notebook
    // Wrong objective answers go into the learner's spaced-repetition deck.
    if (!section) {
      const wrong = marked.filter((m) => !m.is_correct);
      if (wrong.length) {
        const answerById = new Map((responses ?? []).map((r) => [r.id, r]));
        await db.from("ielts_mistakes").upsert(
          wrong.map((m) => ({
            user_id: user.id,
            question_id: answerById.get(m.id)!.question_id,
            last_answer: answerById.get(m.id)!.answer,
            box: 1,
            due_at: new Date(Date.now() + 86_400_000).toISOString(),
            source: "mock",
          })),
          // A card answered wrong again goes back to box 1.
          { onConflict: "user_id,question_id" },
        );
      }
    }

    // ------------------------------------------------------ queue AI grading
    // Writing and Speaking are graded in the background by grading-worker;
    // the candidate never waits on the model. One job per task and part.
    if (!section) {
      const { data: aiGroups } = await db
        .from("ielts_item_groups")
        .select("part_number, test_sections:ielts_test_sections!inner ( section, form_id )")
        .eq("test_sections.form_id", attempt.form_id)
        .in("test_sections.section", ["writing", "speaking"]);

      const jobs = (aiGroups ?? []).map((g) => ({
        // deno-lint-ignore no-explicit-any
        kind: (g as any).test_sections.section as "writing" | "speaking",
        attempt_id,
        part_number: g.part_number,
        user_id: user.id,
      }));
      if (jobs.length) {
        const { error: jobError } = await db
          .from("ielts_grading_jobs")
          .upsert(jobs, { onConflict: "attempt_id,kind,part_number", ignoreDuplicates: true });
        if (jobError) throw jobError;
        kickWorker(db);
      }
    }

    // ------------------------------------------------------ section order
    // A submitted section is recorded so ielts_start_section can refuse to
    // reopen it or to start a later section before its predecessors. The
    // service role is the only writer of sections_done (timing trigger).
    if (section) {
      const { data: current } = await db
        .from("ielts_attempts")
        .select("sections_done")
        .eq("id", attempt_id)
        .single();
      const done = new Set<string>((current?.sections_done as string[] | null) ?? []);
      done.add(section);
      const { error: doneError } = await db
        .from("ielts_attempts")
        .update({ sections_done: [...done] })
        .eq("id", attempt_id);
      if (doneError) throw doneError;
    }

    // --------------------------------------------------------------- score
    const score = await scoreAttempt(db, attempt_id, { close: !section });
    const { listening, reading, overall, complete } = score;
    const writingBand = score.writingBand;
    const speakingBandValue = score.speakingBand;

    return json({
      attempt_id,
      marked: marked.length,
      listening,
      reading,
      writing_band: writingBand,
      speaking_band: speakingBandValue,
      overall,
      status: complete ? "completed" : "awaiting_speaking",
    });
  } catch (error) {
    console.error("submit-attempt failed", error);
    return new Response(
      JSON.stringify({ error: String((error as Error).message ?? error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
