import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";

import { db, flashcards as flashcardsTable, lessonProgress, lessonTopics, topics } from "@/db";
import { LessonBlocks } from "@/components/LessonBlocks";
import {
  FlashcardPreview,
  KnowledgeCheck,
  LessonProgressBar,
  PracticeLog,
  type CheckQuestion,
} from "@/components/LessonInteractive";
import { Markdown } from "@/components/Markdown";
import { PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import {
  getKnowledgeCheck,
  getLessonBySlug,
  getLessonSpine,
  getModuleBySlug,
  getTermBySlug,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ termSlug: string; moduleSlug: string; lessonSlug: string }>;
}) {
  const user = await requireUser();
  const { termSlug, moduleSlug, lessonSlug } = await params;

  const [term, mod, lesson] = await Promise.all([
    getTermBySlug(termSlug),
    getModuleBySlug(moduleSlug),
    getLessonBySlug(lessonSlug),
  ]);
  if (!term || !mod || !lesson) notFound();

  const [checkQuestions, cards, progressRows, spine, lessonTopicRows] = await Promise.all([
    getKnowledgeCheck(lesson.id),
    db.select().from(flashcardsTable).where(eq(flashcardsTable.lessonId, lesson.id)),
    db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.lessonId, lesson.id)))
      .limit(1),
    getLessonSpine(),
    db
      .select({ title: topics.title, slug: topics.slug })
      .from(lessonTopics)
      .innerJoin(topics, eq(topics.id, lessonTopics.topicId))
      .where(eq(lessonTopics.lessonId, lesson.id)),
  ]);

  const progress = progressRows[0];
  const index = spine.findIndex((l) => l.lessonSlug === lesson.slug);
  const prev = index > 0 ? spine[index - 1] : null;
  const next = index >= 0 && index < spine.length - 1 ? spine[index + 1] : null;

  const check: CheckQuestion[] = checkQuestions.map((q) => ({
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    context: q.context,
    options: q.options ?? [],
    correct: q.correct,
    explanation: q.explanation,
    unit: q.unit,
  }));

  return (
    <article className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="muted flex flex-wrap items-center gap-1.5 text-xs">
          <li>
            <Link href="/learn" className="hover:text-[var(--text)]">
              Learn
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/learn/${term.slug}`} className="hover:text-[var(--text)]">
              Term {term.number}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link href={`/learn/${term.slug}/${mod.slug}`} className="hover:text-[var(--text)]">
              Module {mod.number}
            </Link>
          </li>
        </ol>
      </nav>

      <PageHeader
        eyebrow={`Lesson ${lesson.number} · ${lesson.estimatedMinutes} min`}
        title={lesson.title}
        description={lesson.summary}
      />

      {lessonTopicRows.length > 0 ? (
        <div className="mb-7 flex flex-wrap gap-1.5">
          {lessonTopicRows.map((t) => (
            <Pill key={t.slug} tone="muted">
              {t.title}
            </Pill>
          ))}
        </div>
      ) : null}

      {/* 1. Learning objectives */}
      {(lesson.objectives ?? []).length > 0 ? (
        <section className="panel mb-8 p-5">
          <p className="eyebrow mb-3">Learning objectives</p>
          <ul className="space-y-2">
            {(lesson.objectives ?? []).map((o, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <span aria-hidden className="mt-[0.3rem] text-[0.5rem] text-[var(--accent)]">
                  ●
                </span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 2 & 3. Explanation + diagrams */}
      <section className="mb-8">
        <LessonBlocks blocks={lesson.blocks ?? []} />
      </section>

      {/* 4. Key terminology */}
      {(lesson.keyTerms ?? []).length > 0 ? (
        <Section title="Key terminology">
          <div className="card divide-y divide-[var(--border)]">
            {(lesson.keyTerms ?? []).map((kt, i) => (
              <div key={i} className="px-4 py-3">
                <p className="text-sm font-semibold">{kt.term}</p>
                <p className="lede mt-0.5 text-sm">{kt.definition}</p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* 5. Ascend example */}
      {lesson.ascendExample ? (
        <Section title="Ascend example">
          <div className="callout callout-ascend">
            <Markdown className="text-[0.9rem]">{lesson.ascendExample}</Markdown>
          </div>
        </Section>
      ) : null}

      {/* 6. Worked example */}
      {lesson.workedExample ? (
        <Section title="Worked example">
          <div className="card card-pad">
            <Markdown className="text-[0.9rem]">{lesson.workedExample}</Markdown>
          </div>
        </Section>
      ) : null}

      {/* 7. Common mistakes */}
      {(lesson.commonMistakes ?? []).length > 0 ? (
        <Section title="Common mistakes">
          <div className="callout callout-warning">
            <ul className="space-y-2">
              {(lesson.commonMistakes ?? []).map((m, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <span aria-hidden className="mt-[0.15rem] text-xs">
                    ✕
                  </span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}

      {/* 8. Knowledge check */}
      {check.length > 0 ? (
        <Section>
          <KnowledgeCheck
            lessonId={lesson.id}
            questions={check}
            previousScore={progress?.knowledgeCheckScore ?? null}
          />
        </Section>
      ) : null}

      {/* 9. Practical exercise */}
      {lesson.practicalExercise ? (
        <Section>
          <PracticeLog
            lessonId={lesson.id}
            exercise={lesson.practicalExercise}
            practised={progress?.status === "practised"}
            existingNotes={progress?.notes ?? ""}
          />
        </Section>
      ) : null}

      {/* 10. Summary */}
      {lesson.summaryText ? (
        <Section title="Summary">
          <div className="panel p-5">
            <Markdown className="text-[0.9rem]">{lesson.summaryText}</Markdown>
          </div>
        </Section>
      ) : null}

      {/* 11. Flashcards */}
      {cards.length > 0 ? (
        <Section
          title="Flashcards"
          description="These enter your spaced repetition queue once the lesson is marked as read."
        >
          <FlashcardPreview
            cards={cards.map((c) => ({ id: c.id, front: c.front, back: c.back, hint: c.hint }))}
          />
        </Section>
      ) : null}

      {/* 12. Further study */}
      {(lesson.furtherStudy ?? []).length > 0 ? (
        <Section title="Further study">
          <ul className="space-y-1.5">
            {(lesson.furtherStudy ?? []).map((f, i) => (
              <li key={i} className="text-sm">
                {f.url ? (
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-text)] underline">
                    {f.label}
                  </a>
                ) : (
                  <span className="lede">{f.label}</span>
                )}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {/* Navigation */}
      <nav className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6">
        {prev ? (
          <Link
            href={`/learn/${prev.termSlug}/${prev.moduleSlug}/${prev.lessonSlug}`}
            className="btn max-w-[45%] truncate"
          >
            ← {prev.lessonTitle}
          </Link>
        ) : (
          <span />
        )}
        <Link href={`/tutor?lesson=${lesson.slug}`} className="btn btn-ghost">
          Ask the tutor about this
        </Link>
        {next ? (
          <Link
            href={`/learn/${next.termSlug}/${next.moduleSlug}/${next.lessonSlug}`}
            className="btn max-w-[45%] truncate"
          >
            {next.lessonTitle} →
          </Link>
        ) : (
          <span />
        )}
      </nav>

      <LessonProgressBar
        lessonId={lesson.id}
        status={progress?.status ?? "not-started"}
        nextHref={next ? `/learn/${next.termSlug}/${next.moduleSlug}/${next.lessonSlug}` : null}
      />
    </article>
  );
}
