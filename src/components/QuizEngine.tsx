"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { submitQuiz, type SubmittedAnswer } from "@/lib/actions";

export type QuizQuestion = {
  id: number;
  type: string;
  dimension: string;
  difficulty: number;
  prompt: string;
  context: string;
  options: string[];
  unit: string;
  rubric: { point: string; weight: number }[];
  lessonTitle?: string | null;
};

type Result = {
  questionId: number;
  score: number;
  isCorrect: boolean | null;
  feedback: string;
  hits?: string[];
  misses?: string[];
  needsReview: boolean;
  explanation: string;
};

const FREE_TEXT = new Set([
  "short-answer",
  "explain",
  "scenario",
  "workflow-design",
  "troubleshooting",
  "sales-response",
]);

const TYPE_LABEL: Record<string, string> = {
  "multiple-choice": "Multiple choice",
  "multi-select": "Multi-select",
  "true-false": "True / false",
  "short-answer": "Short answer",
  explain: "Explain in your own words",
  scenario: "Scenario",
  calculation: "Calculation",
  "workflow-design": "Workflow design",
  troubleshooting: "Troubleshooting",
  "sales-response": "Sales response",
};

/** Deterministic given a seed, so the SSR and hydration passes agree on the order. */
function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function QuizEngine({
  questions,
  scope,
  scopeId,
  scopeLabel,
  mode,
  backHref,
  seed,
}: {
  questions: QuizQuestion[];
  scope: string;
  scopeId?: number;
  scopeLabel: string;
  mode: "practice" | "exam";
  backHref: string;
  /**
   * Randomisation seed, generated on the server so the shuffle is identical in the
   * SSR pass and during hydration. Deriving it here from Date.now() would reorder
   * the questions between the two renders and fail hydration.
   */
  seed: number;
}) {
  const ordered = useMemo(() => shuffle(questions, seed), [questions, seed]);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, unknown>>({});
  const [selfScores, setSelfScores] = useState<Record<number, number>>({});
  const [results, setResults] = useState<Result[] | null>(null);
  const [percentage, setPercentage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // Stamped after mount rather than during render: reading the clock while rendering
  // is impure and would differ between the server pass and hydration.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  if (ordered.length === 0) {
    return (
      <div className="card card-pad">
        <p className="text-sm font-medium">No questions available for this scope yet.</p>
        <p className="muted mt-1 text-sm">
          Add questions through Content Admin, or pick a different topic.
        </p>
        <Link href={backHref} className="btn mt-4">
          Back
        </Link>
      </div>
    );
  }

  /* ------------------------------- results ------------------------------- */

  if (results) {
    const needsSelfMark = results.filter((r) => r.needsReview);
    return (
      <div className="space-y-4">
        <div className="card card-pad">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">{mode === "exam" ? "Exam result" : "Practice result"}</p>
              <p className="num mt-1 text-3xl font-semibold">{percentage}%</p>
              <p className="muted mt-1 text-sm">
                {percentage >= 90
                  ? "Strong."
                  : percentage >= 80
                    ? "Competent — this is the line that matters."
                    : percentage >= 70
                      ? "Nearly competent. Close the gap before relying on this in front of a client."
                      : percentage >= 50
                        ? "Developing. Re-read the material and retry."
                        : "Weak. This needs real work, not another attempt."}
              </p>
            </div>
            <div className="flex gap-2">
              <Link href={backHref} className="btn">
                Back
              </Link>
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          </div>
          {needsSelfMark.length > 0 ? (
            <div className="callout callout-note mt-4">
              <p className="text-sm">
                {needsSelfMark.length} free-text answer{needsSelfMark.length === 1 ? " was" : "s were"} graded
                heuristically against the rubric. Read the rubric below and mark yourself honestly — the score is
                only worth what your honesty is.
              </p>
            </div>
          ) : null}
        </div>

        {ordered.map((q, i) => {
          const r = results.find((x) => x.questionId === q.id);
          if (!r) return null;
          const tone =
            r.score >= 0.8 ? "good" : r.score >= 0.5 ? "warn" : "danger";
          return (
            <div key={q.id} className="card card-pad">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="muted num text-xs">Q{i + 1}</span>
                <span className={`badge badge-${tone} num`}>{Math.round(r.score * 100)}%</span>
                <span className="badge badge-muted">{TYPE_LABEL[q.type] ?? q.type}</span>
                {q.lessonTitle ? <span className="muted text-xs">{q.lessonTitle}</span> : null}
              </div>
              <p className="text-sm font-medium">{q.prompt}</p>

              {r.hits && r.hits.length > 0 ? (
                <div className="mt-3">
                  <p className="eyebrow mb-1.5">Rubric points covered</p>
                  <ul className="space-y-1">
                    {r.hits.map((h, n) => (
                      <li key={n} className="text-sm text-[var(--good)]">
                        ✓ {h}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {r.misses && r.misses.length > 0 ? (
                <div className="mt-3">
                  <p className="eyebrow mb-1.5">Not addressed</p>
                  <ul className="space-y-1">
                    {r.misses.map((m, n) => (
                      <li key={n} className="text-sm text-[var(--text-muted)]">
                        ○ {m}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="callout callout-note mt-3">
                <p className="text-[0.8125rem]">{r.explanation || r.feedback}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  /* -------------------------------- taking ------------------------------- */

  const q = ordered[index];
  const isFree = FREE_TEXT.has(q.type);
  const value = answers[q.id];

  function setAnswer(v: unknown) {
    setAnswers((prev) => ({ ...prev, [q.id]: v }));
  }

  function toggleOption(oi: number) {
    if (q.type === "multi-select") {
      const current = Array.isArray(value) ? (value as number[]) : [];
      setAnswer(current.includes(oi) ? current.filter((x) => x !== oi) : [...current, oi]);
    } else {
      setAnswer(oi);
    }
  }

  function isSelected(oi: number) {
    if (q.type === "multi-select") return Array.isArray(value) && (value as number[]).includes(oi);
    return value === oi;
  }

  const answeredCount = ordered.filter((x) => {
    const v = answers[x.id];
    if (v == null) return false;
    if (Array.isArray(v)) return v.length > 0;
    return String(v).trim().length > 0;
  }).length;

  function submit() {
    start(async () => {
      setError(null);
      const payload: SubmittedAnswer[] = ordered.map((x) => ({
        questionId: x.id,
        response: answers[x.id] ?? null,
        selfScore: selfScores[x.id],
      }));
      const res = await submitQuiz({
        scope,
        scopeId,
        scopeLabel,
        mode,
        answers: payload,
        seconds: startedAt.current ? Math.round((Date.now() - startedAt.current) / 1000) : 0,
      });
      if (res.ok) {
        setResults(res.results);
        setPercentage(res.percentage);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        setError(res.error ?? "Could not submit.");
      }
    });
  }

  return (
    <div>
      {/* Progress */}
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="muted num">
            Question {index + 1} of {ordered.length}
          </span>
          <span className="muted num">{answeredCount} answered</span>
        </div>
        <div className="bar">
          <div className="bar-fill" style={{ width: `${((index + 1) / ordered.length) * 100}%` }} />
        </div>
      </div>

      <div className="card card-pad">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="badge badge-muted">{TYPE_LABEL[q.type] ?? q.type}</span>
          <span className="badge badge-muted">{q.dimension}</span>
          <span className="muted text-xs">Difficulty {q.difficulty}/5</span>
          {mode === "exam" ? <span className="badge badge-warn">Exam mode</span> : null}
        </div>

        <p className="text-[0.95rem] font-medium leading-relaxed">{q.prompt}</p>
        {q.context ? <p className="lede mt-2 text-sm">{q.context}</p> : null}

        {q.options.length > 0 ? (
          <ul className="mt-4 space-y-1.5">
            {q.options.map((option, oi) => (
              <li key={oi}>
                <button
                  type="button"
                  onClick={() => toggleOption(oi)}
                  aria-pressed={isSelected(oi)}
                  className={`w-full cursor-pointer rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-left text-sm transition-colors hover:border-[var(--border-strong)] ${
                    isSelected(oi) ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--border)]"
                  }`}
                >
                  <span className="muted num mr-2">{String.fromCharCode(65 + oi)}</span>
                  {option}
                </button>
              </li>
            ))}
            {q.type === "multi-select" ? (
              <li className="muted pt-1 text-xs">Select every option that applies.</li>
            ) : null}
          </ul>
        ) : isFree ? (
          <div className="mt-4">
            <textarea
              className="textarea min-h-[9rem]"
              value={String(value ?? "")}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Write your answer. Reasoning matters more than length — but a single sentence rarely covers a rubric."
            />
            {q.rubric.length > 0 ? (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-[var(--text-muted)]">
                  Show the rubric ({q.rubric.length} points)
                </summary>
                <ul className="mt-2 space-y-1.5">
                  {q.rubric.map((r, n) => (
                    <li key={n} className="text-[0.8125rem]">
                      <span className="muted num mr-2">{r.weight}pt</span>
                      {r.point}
                    </li>
                  ))}
                </ul>
                <div className="mt-3">
                  <label className="label" htmlFor={`self-${q.id}`}>
                    Self-score (0-100%) — overrides the heuristic grade
                  </label>
                  <input
                    id={`self-${q.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round((selfScores[q.id] ?? 0) * 100)}
                    onChange={(e) =>
                      setSelfScores((prev) => ({ ...prev, [q.id]: Number(e.target.value) / 100 }))
                    }
                    className="w-full"
                  />
                  <p className="muted num text-xs">
                    {selfScores[q.id] != null ? `${Math.round(selfScores[q.id] * 100)}%` : "Not self-scored"}
                  </p>
                </div>
              </details>
            ) : null}
          </div>
        ) : (
          <input
            className="input mt-4"
            value={String(value ?? "")}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={q.type === "calculation" ? `Your answer${q.unit ? ` (${q.unit})` : ""}` : "Your answer"}
          />
        )}
      </div>

      {error ? (
        <div className="callout callout-danger mt-4">
          <p className="text-sm">{error}</p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          className="btn"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          ← Previous
        </button>

        <div className="flex gap-2">
          {index < ordered.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => setIndex((i) => i + 1)}>
              Next →
            </button>
          ) : (
            <button type="button" className="btn btn-primary" disabled={pending} onClick={submit}>
              {pending ? "Submitting…" : "Submit"}
            </button>
          )}
          {index === ordered.length - 1 ? null : (
            <button type="button" className="btn btn-ghost" disabled={pending} onClick={submit}>
              Finish early
            </button>
          )}
        </div>
      </div>

      {mode === "exam" ? (
        <p className="muted mt-6 text-xs">
          Exam mode: the AI Tutor will not help with these questions until you submit.
        </p>
      ) : null}
    </div>
  );
}
