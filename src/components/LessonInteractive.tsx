"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { markLessonPractised, markLessonRead, recordKnowledgeCheck } from "@/lib/actions";

/* ------------------------------------------------------------------ */
/* Study timer + mark read                                             */
/* ------------------------------------------------------------------ */

export function LessonProgressBar({
  lessonId,
  status,
  nextHref,
}: {
  lessonId: number;
  status: string;
  nextHref: string | null;
}) {
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(status === "read" || status === "practised");
  const [pending, start] = useTransition();
  const active = useRef(true);

  useEffect(() => {
    // Only count time while the tab is visible — otherwise "hours studied"
    // becomes "hours the tab was open", which is a number worth nothing.
    const onVisibility = () => {
      active.current = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVisibility);
    const timer = setInterval(() => {
      if (active.current) setSeconds((s) => s + 1);
    }, 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(timer);
    };
  }, []);

  const mins = Math.floor(seconds / 60);

  return (
    <div className="sticky bottom-4 z-30 mt-10">
      <div className="card card-pad flex flex-wrap items-center gap-3 shadow-[var(--shadow-lg)]">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">
            {done ? "Marked as read" : "Reading"}
            <span className="muted num ml-2 font-normal">
              {mins > 0 ? `${mins}m ` : ""}
              {seconds % 60}s
            </span>
          </p>
          <p className="muted text-xs">
            {done
              ? "Reading is 60%. Complete the practical exercise below for the rest."
              : "Time is counted only while this tab is visible."}
          </p>
        </div>

        {!done ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={pending}
            onClick={() =>
              start(async () => {
                await markLessonRead(lessonId, seconds);
                setDone(true);
              })
            }
          >
            {pending ? "Saving…" : "Mark as read"}
          </button>
        ) : nextHref ? (
          <a href={nextHref} className="btn btn-primary">
            Next lesson
          </a>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Knowledge check                                                     */
/* ------------------------------------------------------------------ */

export type CheckQuestion = {
  id: number;
  type: string;
  prompt: string;
  context: string;
  options: string[];
  correct: unknown;
  explanation: string;
  unit: string;
};

export function KnowledgeCheck({
  lessonId,
  questions,
  previousScore,
}: {
  lessonId: number;
  questions: CheckQuestion[];
  previousScore: number | null;
}) {
  const [answers, setAnswers] = useState<Record<number, number[] | string>>({});
  const [revealed, setRevealed] = useState(false);
  const [, start] = useTransition();

  if (questions.length === 0) return null;

  function toggle(q: CheckQuestion, index: number) {
    if (revealed) return;
    setAnswers((prev) => {
      if (q.type === "multi-select") {
        const current = (prev[q.id] as number[]) ?? [];
        const next = current.includes(index) ? current.filter((i) => i !== index) : [...current, index];
        return { ...prev, [q.id]: next };
      }
      return { ...prev, [q.id]: [index] };
    });
  }

  function isSelected(q: CheckQuestion, index: number) {
    const value = answers[q.id];
    return Array.isArray(value) && value.includes(index);
  }

  function correctIndices(q: CheckQuestion): number[] {
    if (typeof q.correct === "number") return [q.correct];
    if (Array.isArray(q.correct)) return q.correct.map((c) => Number(c)).filter(Number.isFinite);
    return [];
  }

  function scoreOf(q: CheckQuestion): number {
    const correct = correctIndices(q);
    if (q.type === "calculation" || q.type === "short-answer") {
      const given = String(answers[q.id] ?? "").trim();
      if (q.type === "calculation") {
        const expected = typeof q.correct === "number" ? q.correct : Number(q.correct);
        const num = Number(given.replace(/[$,%\s]/g, ""));
        if (!Number.isFinite(num) || !Number.isFinite(expected)) return 0;
        return Math.abs(num - expected) <= Math.max(0.01, Math.abs(expected) * 0.01) ? 1 : 0;
      }
      return given.length > 10 ? 0.5 : 0;
    }
    const given = (answers[q.id] as number[]) ?? [];
    if (q.type === "multi-select") {
      const hits = given.filter((g) => correct.includes(g)).length;
      const wrong = given.filter((g) => !correct.includes(g)).length;
      return Math.max(0, Math.min(1, correct.length === 0 ? 0 : (hits - wrong) / correct.length));
    }
    return given.length === 1 && correct.includes(given[0]) ? 1 : 0;
  }

  const answeredAll = questions.every((q) => {
    const v = answers[q.id];
    return Array.isArray(v) ? v.length > 0 : String(v ?? "").trim().length > 0;
  });

  const total = questions.reduce((a, q) => a + scoreOf(q), 0);
  const percentage = Math.round((total / questions.length) * 100);

  return (
    <section className="card card-pad" aria-labelledby="knowledge-check">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="knowledge-check" className="text-base font-semibold">
          Quick knowledge check
        </h2>
        {previousScore != null && !revealed ? (
          <span className="badge badge-muted num">Previous: {Math.round(previousScore)}%</span>
        ) : null}
      </div>

      <div className="space-y-6">
        {questions.map((q, qi) => {
          const correct = correctIndices(q);
          return (
            <div key={q.id}>
              <p className="text-sm font-medium">
                <span className="muted num mr-2">{qi + 1}.</span>
                {q.prompt}
              </p>
              {q.context ? <p className="muted mt-1 text-xs">{q.context}</p> : null}

              {q.options.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {q.options.map((option, oi) => {
                    const selected = isSelected(q, oi);
                    const isCorrect = correct.includes(oi);
                    const tone = !revealed
                      ? selected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)]"
                      : isCorrect
                        ? "border-[var(--good)] bg-[var(--good-soft)]"
                        : selected
                          ? "border-[var(--danger)] bg-[var(--danger-soft)]"
                          : "border-[var(--border)] opacity-60";
                    return (
                      <li key={oi}>
                        <button
                          type="button"
                          onClick={() => toggle(q, oi)}
                          disabled={revealed}
                          aria-pressed={selected}
                          className={`w-full rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-left text-sm transition-colors ${tone} ${revealed ? "cursor-default" : "cursor-pointer hover:border-[var(--border-strong)]"}`}
                        >
                          <span className="muted num mr-2">{String.fromCharCode(65 + oi)}</span>
                          {option}
                          {revealed && isCorrect ? (
                            <span className="ml-2 text-xs font-semibold text-[var(--good)]">correct</span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <input
                  className="input mt-3"
                  placeholder={q.type === "calculation" ? `Your answer${q.unit ? ` (${q.unit})` : ""}` : "Your answer"}
                  value={String(answers[q.id] ?? "")}
                  disabled={revealed}
                  onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                />
              )}

              {revealed ? (
                <div className="callout callout-note mt-3">
                  <p className="text-[0.8125rem]">{q.explanation}</p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!revealed ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={!answeredAll}
            onClick={() => {
              setRevealed(true);
              const pct = Math.round((questions.reduce((a, q) => a + scoreOf(q), 0) / questions.length) * 100);
              start(() => {
                void recordKnowledgeCheck(lessonId, pct);
              });
            }}
          >
            Check answers
          </button>
        ) : (
          <>
            <span
              className={`badge ${percentage >= 80 ? "badge-good" : percentage >= 50 ? "badge-warn" : "badge-danger"}`}
            >
              {percentage}%
            </span>
            <span className="muted text-sm">
              {percentage >= 80
                ? "Knowledge check passed. That measures recall, not capability — the practical exercise below is the real test."
                : "Below the competence line. Re-read the section and try the module quiz before moving on."}
            </span>
            <button
              type="button"
              className="btn btn-sm ml-auto"
              onClick={() => {
                setRevealed(false);
                setAnswers({});
              }}
            >
              Retry
            </button>
          </>
        )}
        {!answeredAll && !revealed ? (
          <span className="muted text-xs">Answer every question to check.</span>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Practical exercise evidence                                         */
/* ------------------------------------------------------------------ */

export function PracticeLog({
  lessonId,
  exercise,
  practised,
  existingNotes,
}: {
  lessonId: number;
  exercise: string;
  practised: boolean;
  existingNotes: string;
}) {
  const [value, setValue] = useState(existingNotes);
  const [saved, setSaved] = useState(practised);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <section className="card card-pad" aria-labelledby="practical">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="practical" className="text-base font-semibold">
          Practical exercise
        </h2>
        <span className={`badge ${saved ? "badge-good" : "badge-warn"}`}>
          {saved ? "Practised" : "Worth 40% of this lesson"}
        </span>
      </div>

      <p className="lede text-sm">{exercise}</p>

      <div className="mt-4">
        <label className="label" htmlFor="evidence">
          What did you actually do?
        </label>
        <textarea
          id="evidence"
          className="textarea"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setSaved(false);
          }}
          placeholder="Describe what you built, what broke, what you changed, and what you'd do differently. Include URLs, repo links or figures where they exist."
        />
        <p className="muted mt-1.5 text-xs">
          This is your own record. Vague entries are worth nothing when you re-read them in three months.
        </p>
      </div>

      {error ? (
        <div className="callout callout-danger mt-3">
          <p className="text-sm">{error}</p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const result = await markLessonPractised(lessonId, value);
              if (result.ok) setSaved(true);
              else setError(result.error ?? "Could not save.");
            })
          }
        >
          {pending ? "Saving…" : saved ? "Update evidence" : "Mark as practised"}
        </button>
        {saved ? <span className="muted text-sm">Recorded — practical mastery updated.</span> : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Flashcard preview                                                   */
/* ------------------------------------------------------------------ */

export function FlashcardPreview({ cards }: { cards: { id: number; front: string; back: string; hint: string }[] }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());

  if (cards.length === 0) return null;

  return (
    <div className="space-y-2">
      {cards.map((card) => {
        const isFlipped = flipped.has(card.id);
        return (
          <button
            key={card.id}
            type="button"
            className="card card-pad card-hover w-full text-left"
            onClick={() =>
              setFlipped((prev) => {
                const next = new Set(prev);
                if (next.has(card.id)) next.delete(card.id);
                else next.add(card.id);
                return next;
              })
            }
            aria-expanded={isFlipped}
          >
            <p className="text-sm font-medium">{card.front}</p>
            {isFlipped ? (
              <p className="lede mt-2 text-sm">{card.back}</p>
            ) : (
              <p className="muted mt-1 text-xs">
                {card.hint ? `Hint: ${card.hint}` : "Click to reveal"}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
