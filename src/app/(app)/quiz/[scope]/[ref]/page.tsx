import { notFound } from "next/navigation";
import { eq, inArray } from "drizzle-orm";

import { db, lessons as lessonsTable, modules as modulesTable, questions as questionsTable, topics } from "@/db";
import { QuizEngine, type QuizQuestion } from "@/components/QuizEngine";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getWeakTopics } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Quiz routes:
 *   /quiz/module/<module-slug>   — everything in a module
 *   /quiz/lesson/<lesson-slug>   — one lesson
 *   /quiz/topic/<topic-slug>     — one topic
 *   /quiz/weakest/all            — the weakest-topic drill
 *
 * Add ?mode=exam for exam conditions (double mastery weight, tutor locked out).
 */
export default async function QuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ scope: string; ref: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const user = await requireUser();
  const { scope, ref } = await params;
  const { mode } = await searchParams;
  const examMode = mode === "exam" ? "exam" : "practice";

  let rows: (typeof questionsTable.$inferSelect)[] = [];
  let label = "";
  let scopeId: number | undefined;
  let backHref = "/learn";

  if (scope === "module") {
    const mod = (await db.select().from(modulesTable).where(eq(modulesTable.slug, ref)).limit(1))[0];
    if (!mod) notFound();
    rows = await db.select().from(questionsTable).where(eq(questionsTable.moduleId, mod.id));
    label = mod.title;
    scopeId = mod.id;
    backHref = `/learn`;
  } else if (scope === "lesson") {
    const lesson = (await db.select().from(lessonsTable).where(eq(lessonsTable.slug, ref)).limit(1))[0];
    if (!lesson) notFound();
    rows = await db.select().from(questionsTable).where(eq(questionsTable.lessonId, lesson.id));
    label = lesson.title;
    scopeId = lesson.id;
  } else if (scope === "topic") {
    const topic = (await db.select().from(topics).where(eq(topics.slug, ref)).limit(1))[0];
    if (!topic) notFound();
    rows = await db.select().from(questionsTable).where(eq(questionsTable.topicId, topic.id));
    label = topic.title;
    scopeId = topic.id;
    backHref = "/revision";
  } else if (scope === "weakest") {
    const weak = await getWeakTopics(user.id, 8);
    const ids = weak.map((w) => w.topicId);
    rows = ids.length > 0 ? await db.select().from(questionsTable).where(inArray(questionsTable.topicId, ids)) : [];
    label = "Weakest topics";
    backHref = "/revision";
  } else {
    notFound();
  }

  // Exam mode pulls the harder questions; practice takes a spread.
  const filtered = examMode === "exam" ? rows.filter((q) => q.difficulty >= 2) : rows;
  const selected = (filtered.length >= 4 ? filtered : rows).slice(0, examMode === "exam" ? 20 : 12);

  const lessonIds = [...new Set(selected.map((q) => q.lessonId).filter((x): x is number => x != null))];
  const lessonTitles = new Map<number, string>();
  if (lessonIds.length > 0) {
    const ls = await db
      .select({ id: lessonsTable.id, title: lessonsTable.title })
      .from(lessonsTable)
      .where(inArray(lessonsTable.id, lessonIds));
    for (const l of ls) lessonTitles.set(l.id, l.title);
  }

  const questions: QuizQuestion[] = selected.map((q) => ({
    id: q.id,
    type: q.type,
    dimension: q.dimension,
    difficulty: q.difficulty,
    prompt: q.prompt,
    context: q.context,
    options: q.options ?? [],
    unit: q.unit,
    rubric: q.rubric ?? [],
    lessonTitle: q.lessonId ? lessonTitles.get(q.lessonId) ?? null : null,
  }));

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow={examMode === "exam" ? "Exam conditions" : "Practice quiz"}
        title={label}
        description={
          examMode === "exam"
            ? "Exam mode weighs double toward mastery and the AI Tutor will not help until you submit."
            : "Questions are randomised. Free-text answers are graded against a rubric you can read afterwards."
        }
      />
      <QuizEngine
        questions={questions}
        scope={scope}
        scopeId={scopeId}
        scopeLabel={label}
        mode={examMode}
        backHref={backHref}
        // Generated per request in this Server Component so the SSR and hydration
        // passes shuffle identically; a fresh attempt gets a fresh order.
        // eslint-disable-next-line react-hooks/purity
        seed={Math.floor(Math.random() * 2147483647)}
      />
    </div>
  );
}
