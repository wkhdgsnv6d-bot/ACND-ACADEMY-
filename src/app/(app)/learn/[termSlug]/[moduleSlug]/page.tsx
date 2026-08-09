import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";

import { db, labs as labsTable } from "@/db";
import { Bar, PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import {
  completionPct,
  countProgress,
  getLessonProgressMap,
  getLessonsForModule,
  getModuleBySlug,
  getQuestionsForModule,
  getTermBySlug,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, { label: string; tone: string }> = {
  "not-started": { label: "Not started", tone: "muted" },
  reading: { label: "In progress", tone: "warn" },
  read: { label: "Read", tone: "ok" },
  practised: { label: "Practised", tone: "good" },
};

export default async function ModulePage({
  params,
}: {
  params: Promise<{ termSlug: string; moduleSlug: string }>;
}) {
  const user = await requireUser();
  const { termSlug, moduleSlug } = await params;

  const [term, mod] = await Promise.all([getTermBySlug(termSlug), getModuleBySlug(moduleSlug)]);
  if (!term || !mod) notFound();

  const [lessons, progress, questions, moduleLabs] = await Promise.all([
    getLessonsForModule(mod.id),
    getLessonProgressMap(user.id),
    getQuestionsForModule(mod.id),
    db.select().from(labsTable).where(eq(labsTable.moduleId, mod.id)),
  ]);

  const counts = countProgress(lessons.map((l) => l.id), progress);
  const pct = completionPct(counts);
  const totalMinutes = lessons.reduce((a, l) => a + l.estimatedMinutes, 0);

  return (
    <>
      <PageHeader
        eyebrow={`Term ${term.number} · Module ${mod.number}`}
        title={mod.title}
        description={mod.summary}
        actions={
          <>
            <Link href={`/learn/${term.slug}`} className="btn">
              Term {term.number}
            </Link>
            {questions.length > 0 ? (
              <Link href={`/quiz/module/${mod.slug}`} className="btn btn-primary">
                Module quiz
              </Link>
            ) : null}
          </>
        }
      />

      <Section>
        <div className="card card-pad">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              {mod.outcome ? (
                <>
                  <p className="eyebrow">Outcome</p>
                  <p className="mt-1 max-w-2xl text-sm font-medium">{mod.outcome}</p>
                </>
              ) : null}
            </div>
            <div className="text-right">
              <p className="num text-xl font-semibold">{pct}%</p>
              <p className="muted text-xs">
                {counts.read} read · {counts.practised} practised · ~{Math.round(totalMinutes / 60)}h of material
              </p>
            </div>
          </div>
          <div className="mt-3">
            <Bar value={pct} tone={pct >= 100 ? "good" : undefined} />
          </div>
        </div>
      </Section>

      <Section title="Lessons">
        <ol className="space-y-2">
          {lessons.map((lesson) => {
            const p = progress.get(lesson.id);
            const status = STATUS_LABEL[p?.status ?? "not-started"];
            return (
              <li key={lesson.id}>
                <Link
                  href={`/learn/${term.slug}/${mod.slug}/${lesson.slug}`}
                  className="card card-pad card-hover flex items-start gap-4 no-underline"
                >
                  <span
                    aria-hidden
                    className="num mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--border)] text-xs font-semibold"
                  >
                    {lesson.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{lesson.title}</span>
                      <span className={`badge badge-${status.tone}`}>{status.label}</span>
                      {p?.knowledgeCheckScore != null ? (
                        <span className="badge badge-muted num">Check {Math.round(p.knowledgeCheckScore)}%</span>
                      ) : null}
                    </span>
                    <span className="lede mt-1 block text-sm">{lesson.summary}</span>
                  </span>
                  <span className="muted num shrink-0 text-xs">{lesson.estimatedMinutes}m</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Section>

      {moduleLabs.length > 0 ? (
        <Section title="Labs for this module" description="Where the reading becomes competence.">
          <div className="space-y-2">
            {moduleLabs.map((lab) => (
              <Link key={lab.id} href={`/labs/${lab.slug}`} className="card card-pad card-hover block no-underline">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <Pill tone={lab.kind === "break-fix" ? "warn" : lab.kind === "audit" ? "ok" : "accent"}>
                        {lab.kind}
                      </Pill>
                      <span className="muted text-xs">Difficulty {lab.difficulty}/5</span>
                    </div>
                    <p className="font-medium">{lab.title}</p>
                    <p className="lede mt-1 text-sm">{lab.brief}</p>
                  </div>
                  <span className="muted num shrink-0 text-xs">{lab.estimatedMinutes}m</span>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}
