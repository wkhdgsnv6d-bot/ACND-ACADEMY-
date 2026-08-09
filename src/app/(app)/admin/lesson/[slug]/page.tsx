import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";

import { db, flashcards, questions } from "@/db";
import { PageHeader, Pill, Section } from "@/components/ui";
import { addFlashcard, addQuestion, deleteFlashcard, deleteQuestion, updateLessonContent } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getLessonBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

const QUESTION_TYPES = [
  "multiple-choice",
  "multi-select",
  "true-false",
  "short-answer",
  "explain",
  "scenario",
  "calculation",
  "workflow-design",
  "troubleshooting",
  "sales-response",
];

const DIMENSIONS = ["knowledge", "practical", "troubleshooting", "sales", "operations"];

export default async function AdminLessonPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;

  const lesson = await getLessonBySlug(slug);
  if (!lesson) notFound();

  const [lessonQuestions, lessonCards] = await Promise.all([
    db.select().from(questions).where(eq(questions.lessonId, lesson.id)),
    db.select().from(flashcards).where(eq(flashcards.lessonId, lesson.id)),
  ]);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="Content admin"
        title={lesson.title}
        description="Edit the lesson's structured fields, question bank and flashcards. Block content (prose, diagrams, tables) is authored in the repository — everything else is editable here."
        actions={
          <Link href="/admin" className="btn">
            Back to admin
          </Link>
        }
      />

      <Section title="Lesson fields">
        <form action={updateLessonContent.bind(null, lesson.id)} className="card card-pad space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
            <div>
              <label className="label" htmlFor="title">
                Title
              </label>
              <input id="title" name="title" className="input" defaultValue={lesson.title} />
            </div>
            <div>
              <label className="label" htmlFor="estimatedMinutes">
                Minutes
              </label>
              <input
                id="estimatedMinutes"
                name="estimatedMinutes"
                type="number"
                className="input"
                defaultValue={lesson.estimatedMinutes}
              />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="summary">
              Summary
            </label>
            <input id="summary" name="summary" className="input" defaultValue={lesson.summary} />
          </div>

          <div>
            <label className="label" htmlFor="objectives">
              Learning objectives (one per line)
            </label>
            <textarea
              id="objectives"
              name="objectives"
              className="textarea"
              defaultValue={(lesson.objectives ?? []).join("\n")}
            />
          </div>

          <div>
            <label className="label" htmlFor="ascendExample">
              Ascend example
            </label>
            <textarea
              id="ascendExample"
              name="ascendExample"
              className="textarea"
              defaultValue={lesson.ascendExample}
            />
          </div>

          <div>
            <label className="label" htmlFor="workedExample">
              Worked example
            </label>
            <textarea
              id="workedExample"
              name="workedExample"
              className="textarea"
              defaultValue={lesson.workedExample}
            />
          </div>

          <div>
            <label className="label" htmlFor="commonMistakes">
              Common mistakes (one per line)
            </label>
            <textarea
              id="commonMistakes"
              name="commonMistakes"
              className="textarea"
              defaultValue={(lesson.commonMistakes ?? []).join("\n")}
            />
          </div>

          <div>
            <label className="label" htmlFor="practicalExercise">
              Practical exercise
            </label>
            <textarea
              id="practicalExercise"
              name="practicalExercise"
              className="textarea"
              defaultValue={lesson.practicalExercise}
            />
          </div>

          <div>
            <label className="label" htmlFor="summaryText">
              Summary text
            </label>
            <textarea
              id="summaryText"
              name="summaryText"
              className="textarea"
              defaultValue={lesson.summaryText}
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Save lesson
          </button>
        </form>
      </Section>

      <Section title={`Questions (${lessonQuestions.length})`}>
        <div className="space-y-2">
          {lessonQuestions.map((q) => (
            <div key={q.id} className="card card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <Pill tone="muted">{q.type}</Pill>
                    <Pill tone="muted">{q.dimension}</Pill>
                    <span className="muted text-xs">difficulty {q.difficulty}</span>
                    {q.isKnowledgeCheck ? <Pill tone="accent">knowledge check</Pill> : null}
                    {q.editedByUser ? <Pill tone="ok">custom</Pill> : null}
                  </div>
                  <p className="text-sm">{q.prompt}</p>
                  {(q.options ?? []).length > 0 ? (
                    <ol className="muted mt-2 space-y-0.5 text-xs">
                      {(q.options ?? []).map((o, i) => (
                        <li key={i}>
                          {String.fromCharCode(65 + i)}. {o}
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </div>
                <form
                  action={async () => {
                    "use server";
                    await deleteQuestion(q.id);
                  }}
                >
                  <button type="submit" className="btn btn-ghost btn-sm">
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>

        <details className="card card-pad mt-3">
          <summary className="cursor-pointer text-sm font-medium">+ Add a question</summary>
          <form action={addQuestion} className="mt-4 space-y-3">
            <input type="hidden" name="lessonId" value={lesson.id} />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="type">
                  Type
                </label>
                <select id="type" name="type" className="select" defaultValue="multiple-choice">
                  {QUESTION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="dimension">
                  Dimension
                </label>
                <select id="dimension" name="dimension" className="select" defaultValue="knowledge">
                  {DIMENSIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="difficulty">
                  Difficulty (1-5)
                </label>
                <input id="difficulty" name="difficulty" type="number" min={1} max={5} className="input" defaultValue={2} />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="prompt">
                Prompt
              </label>
              <textarea id="prompt" name="prompt" className="textarea min-h-[4rem]" required />
            </div>

            <div>
              <label className="label" htmlFor="options">
                Options (one per line — choice questions only)
              </label>
              <textarea id="options" name="options" className="textarea min-h-[5rem]" />
            </div>

            <div>
              <label className="label" htmlFor="correct">
                Correct answer
              </label>
              <input
                id="correct"
                name="correct"
                className="input"
                placeholder="Index for choice (0-based), comma-separated for multi-select, a number for calculation"
              />
            </div>

            <div>
              <label className="label" htmlFor="rubric">
                Rubric points (one per line — free-text questions)
              </label>
              <textarea id="rubric" name="rubric" className="textarea min-h-[5rem]" />
            </div>

            <div>
              <label className="label" htmlFor="explanation">
                Explanation
              </label>
              <textarea id="explanation" name="explanation" className="textarea min-h-[4rem]" required />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isKnowledgeCheck" />
              Show in the lesson&apos;s knowledge check
            </label>

            <button type="submit" className="btn btn-primary btn-sm">
              Add question
            </button>
          </form>
        </details>
      </Section>

      <Section title={`Flashcards (${lessonCards.length})`}>
        <div className="space-y-2">
          {lessonCards.map((c) => (
            <div key={c.id} className="card card-pad">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{c.front}</p>
                  <p className="lede mt-1 text-sm">{c.back}</p>
                  {c.hint ? <p className="muted mt-1 text-xs">Hint: {c.hint}</p> : null}
                </div>
                <form
                  action={async () => {
                    "use server";
                    await deleteFlashcard(c.id);
                  }}
                >
                  <button type="submit" className="btn btn-ghost btn-sm">
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>

        <details className="card card-pad mt-3">
          <summary className="cursor-pointer text-sm font-medium">+ Add a flashcard</summary>
          <form action={addFlashcard} className="mt-4 space-y-3">
            <input type="hidden" name="lessonId" value={lesson.id} />
            <div>
              <label className="label" htmlFor="front">
                Front
              </label>
              <textarea id="front" name="front" className="textarea min-h-[4rem]" required />
            </div>
            <div>
              <label className="label" htmlFor="back">
                Back
              </label>
              <textarea id="back" name="back" className="textarea min-h-[4rem]" required />
            </div>
            <div>
              <label className="label" htmlFor="hint">
                Hint (optional)
              </label>
              <input id="hint" name="hint" className="input" />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Add flashcard
            </button>
          </form>
        </details>
      </Section>
    </div>
  );
}
