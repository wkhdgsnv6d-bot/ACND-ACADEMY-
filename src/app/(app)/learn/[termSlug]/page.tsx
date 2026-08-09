import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { Bar, PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { isTerm4Unlocked } from "@/lib/gates";
import {
  completionPct,
  countProgress,
  getLessonProgressMap,
  getLessonSpine,
  getModulesForTerm,
  getTermBySlug,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const TRACK_LABEL: Record<string, string> = {
  core: "Core",
  seller: "Seller",
  operator: "Operator",
  certification: "Certification",
  growth: "Growth",
  ceo: "CEO",
};

export default async function TermPage({ params }: { params: Promise<{ termSlug: string }> }) {
  const user = await requireUser();
  const { termSlug } = await params;

  const term = await getTermBySlug(termSlug);
  if (!term) notFound();

  if (term.isOptional) {
    const term4 = await isTerm4Unlocked(user.id);
    if (!term4.unlocked) redirect("/learn");
  }

  const [modules, spine, progress] = await Promise.all([
    getModulesForTerm(term.id),
    getLessonSpine(),
    getLessonProgressMap(user.id),
  ]);

  const termLessons = spine.filter((l) => l.termSlug === term.slug);
  const termCounts = countProgress(termLessons.map((l) => l.lessonId), progress);

  return (
    <>
      <PageHeader
        eyebrow={`Term ${term.number}${term.isOptional ? " · Optional" : ""}`}
        title={term.title}
        description={term.description}
        actions={
          <Link href="/learn" className="btn">
            All terms
          </Link>
        }
      />

      <Section>
        <div className="card card-pad">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="eyebrow">Outcome</p>
              <p className="mt-1 max-w-2xl text-sm font-medium">{term.outcome}</p>
            </div>
            <div className="text-right">
              <p className="num text-2xl font-semibold">{completionPct(termCounts)}%</p>
              <p className="muted text-xs">
                {termCounts.read} read · {termCounts.practised} practised · {termCounts.total} total
              </p>
            </div>
          </div>
          <div className="mt-4">
            <Bar value={completionPct(termCounts)} />
          </div>
          {term.award ? (
            <p className="muted mt-3 text-xs">
              Completing this term earns <span className="font-medium text-[var(--accent-text)]">{term.award}</span>.
            </p>
          ) : null}
        </div>
      </Section>

      <Section title="Modules">
        <div className="space-y-2">
          {modules.map((mod) => {
            const lessons = termLessons.filter((l) => l.moduleSlug === mod.slug);
            const counts = countProgress(lessons.map((l) => l.lessonId), progress);
            const pct = completionPct(counts);

            return (
              <Link
                key={mod.slug}
                href={`/learn/${term.slug}/${mod.slug}`}
                className="card card-pad card-hover block no-underline"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="eyebrow">Module {mod.number}</span>
                      {mod.track !== "core" ? <Pill tone="muted">{TRACK_LABEL[mod.track] ?? mod.track}</Pill> : null}
                    </div>
                    <h3 className="font-semibold">{mod.title}</h3>
                    <p className="lede mt-1 text-sm">{mod.summary}</p>
                    {mod.outcome ? (
                      <p className="muted mt-2 text-xs italic">Outcome: {mod.outcome}</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="num text-lg font-semibold">{pct}%</p>
                    <p className="muted text-xs">
                      {counts.read}/{counts.total}
                    </p>
                  </div>
                </div>
                <div className="mt-3">
                  <Bar value={pct} tone={pct >= 100 ? "good" : undefined} />
                </div>
              </Link>
            );
          })}
        </div>
      </Section>
    </>
  );
}
