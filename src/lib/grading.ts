import type { Dimension, QuestionType } from "@/db/schema";

/**
 * Auto-grading.
 *
 * Choice, true/false and calculation questions grade deterministically.
 * Free-text questions (short answer, explain, scenario, workflow design,
 * troubleshooting, sales response) are graded against a rubric — heuristically
 * here, and by the AI grader when a key is configured. Either way the rubric is
 * shown to the learner so they can see what a strong answer needed.
 */

export type GradableQuestion = {
  id: number;
  type: QuestionType;
  dimension: Dimension;
  options: string[] | null;
  correct: unknown;
  tolerance: number | null;
  rubric: { point: string; weight: number }[] | null;
  explanation: string;
};

export type GradeResult = {
  score: number;
  maxScore: number;
  isCorrect: boolean | null;
  feedback: string;
  /** Rubric points the answer appears to have hit, for free-text questions. */
  hits?: string[];
  misses?: string[];
  needsReview: boolean;
};

const CHOICE_TYPES: QuestionType[] = ["multiple-choice", "multi-select", "true-false"];
export const FREE_TEXT_TYPES: QuestionType[] = [
  "short-answer",
  "explain",
  "scenario",
  "workflow-design",
  "troubleshooting",
  "sales-response",
];

export function isFreeText(type: QuestionType) {
  return FREE_TEXT_TYPES.includes(type);
}

export function gradeQuestion(q: GradableQuestion, response: unknown): GradeResult {
  if (CHOICE_TYPES.includes(q.type)) return gradeChoice(q, response);
  if (q.type === "calculation") return gradeCalculation(q, response);
  return gradeFreeText(q, response);
}

/* ------------------------------- choice ------------------------------- */

function gradeChoice(q: GradableQuestion, response: unknown): GradeResult {
  const correct = normaliseIndices(q.correct);
  const given = normaliseIndices(response);

  if (q.type === "multi-select") {
    // Partial credit: reward correct selections, penalise wrong ones, floor at 0.
    const hits = given.filter((g) => correct.includes(g)).length;
    const wrong = given.filter((g) => !correct.includes(g)).length;
    const raw = correct.length === 0 ? 0 : (hits - wrong) / correct.length;
    const score = Math.max(0, Math.min(1, raw));
    return {
      score,
      maxScore: 1,
      isCorrect: score === 1,
      feedback: q.explanation,
      needsReview: false,
    };
  }

  const ok = given.length === 1 && correct.length === 1 && given[0] === correct[0];
  return { score: ok ? 1 : 0, maxScore: 1, isCorrect: ok, feedback: q.explanation, needsReview: false };
}

function normaliseIndices(v: unknown): number[] {
  if (v == null) return [];
  if (typeof v === "number") return [v];
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? [n] : [];
  }
  if (Array.isArray(v)) {
    return v.map((x) => (typeof x === "number" ? x : Number(x))).filter((n) => Number.isFinite(n));
  }
  return [];
}

/* ---------------------------- calculation ----------------------------- */

function gradeCalculation(q: GradableQuestion, response: unknown): GradeResult {
  const expected = typeof q.correct === "number" ? q.correct : Number(q.correct);
  const given = parseNumber(response);

  if (given == null || !Number.isFinite(expected)) {
    return {
      score: 0,
      maxScore: 1,
      isCorrect: false,
      feedback: `Expected a number. ${q.explanation}`,
      needsReview: false,
    };
  }

  // Tolerance defaults to 1% of the expected value, minimum 0.01.
  const tol = q.tolerance ?? Math.max(0.01, Math.abs(expected) * 0.01);
  const ok = Math.abs(given - expected) <= tol;
  return {
    score: ok ? 1 : 0,
    maxScore: 1,
    isCorrect: ok,
    feedback: ok ? q.explanation : `Not quite — you answered ${given}. ${q.explanation}`,
    needsReview: false,
  };
}

function parseNumber(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const cleaned = v.replace(/[$,%\s]/g, "").replace(/,/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/* ------------------------------ free text ------------------------------ */

const STOPWORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "of", "to", "in", "on", "for",
  "is", "are", "was", "were", "be", "been", "it", "its", "this", "that", "with",
  "as", "at", "by", "from", "you", "your", "i", "we", "they", "not", "do", "does",
  "can", "will", "would", "should", "must", "have", "has", "had", "there", "their",
]);

function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/(ing|ed|s)$/, ""))
      .filter((w) => w.length > 2 && !STOPWORDS.has(w)),
  );
}

/**
 * Heuristic rubric grading.
 *
 * This is deliberately conservative and always flags for self-review: a keyword
 * overlap is evidence that a point was probably addressed, not proof. The
 * learner sees which rubric points appear hit and missed, and can override the
 * score. When an AI grader is configured it replaces this.
 */
export function gradeFreeText(q: GradableQuestion, response: unknown): GradeResult {
  const answer = typeof response === "string" ? response.trim() : "";
  const rubric = q.rubric ?? [];
  const totalWeight = rubric.reduce((a, r) => a + r.weight, 0) || 1;

  if (answer.length < 15) {
    return {
      score: 0,
      maxScore: 1,
      isCorrect: false,
      feedback: "Too short to assess. A useful answer needs at least a couple of sentences.",
      hits: [],
      misses: rubric.map((r) => r.point),
      needsReview: false,
    };
  }

  const answerWords = keywords(answer);
  const hits: string[] = [];
  const misses: string[] = [];
  let earned = 0;

  for (const point of rubric) {
    const pointWords = [...keywords(point.point)];
    if (pointWords.length === 0) continue;
    const overlap = pointWords.filter((w) => answerWords.has(w)).length;
    const ratio = overlap / pointWords.length;
    if (ratio >= 0.34) {
      hits.push(point.point);
      earned += point.weight;
    } else {
      misses.push(point.point);
    }
  }

  const score = rubric.length === 0 ? 0.5 : earned / totalWeight;

  return {
    score: Math.min(1, score),
    maxScore: 1,
    isCorrect: null,
    feedback: q.explanation,
    hits,
    misses,
    // Always true: keyword overlap is a hint, not a judgement.
    needsReview: true,
  };
}

/** Aggregate an attempt's answers into a percentage. */
export function attemptPercentage(answers: { score: number; maxScore: number }[]): number {
  if (answers.length === 0) return 0;
  const earned = answers.reduce((a, x) => a + x.score, 0);
  const possible = answers.reduce((a, x) => a + x.maxScore, 0) || 1;
  return Math.round((earned / possible) * 1000) / 10;
}
