import Link from "next/link";

import { Bar, PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { isTerm4Unlocked } from "@/lib/gates";
import { completionPct, countProgress, getLessonSpine, getLessonProgressMap, getTerms } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LearnPage() {
  const user = await requireUser();
  const [terms, spine, progress, term4] = await Promise.all([
    getTerms(),
    getLessonSpine(),
    getLessonProgressMap(user.id),
    isTerm4Unlocked(user.id),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Curriculum"
        title="Learn"
        description="Four terms. The structure is frozen — Terms 1 to 3 are the core programme, and Term 4 is optional and stays locked until real business milestones make it relevant."
      />

      <div className="space-y-4">
        {terms.map((term) => {
          const lessons = spine.filter((l) => l.termSlug === term.slug);
          const counts = countProgress(lessons.map((l) => l.lessonId), progress);
          const pct = completionPct(counts);
          const locked = term.isOptional && !term4.unlocked;
          const moduleCount = new Set(lessons.map((l) => l.moduleSlug)).size;

          const card = (
            <div className={`card card-pad ${locked ? "opacity-70" : "card-hover"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <span className="eyebrow">Term {term.number}</span>
                    {term.isOptional ? <Pill tone="muted">Optional</Pill> : null}
                    {locked ? <Pill tone="muted">🔒 Locked</Pill> : null}
                    {term.award ? <Pill tone="accent">{term.award}</Pill> : null}
                  </div>
                  <h2 className="text-lg font-semibold">{term.title}</h2>
                  <p className="muted mt-0.5 text-sm">{term.subtitle}</p>
                  <p className="lede mt-3 text-sm">{term.outcome}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="num text-2xl font-semibold">{pct}%</p>
                  <p className="muted text-xs">
                    {counts.read}/{counts.total} read
                  </p>
                  <p className="muted text-xs">{counts.practised} practised</p>
                </div>
              </div>

              <div className="mt-4">
                <Bar value={pct} tone={pct >= 100 ? "good" : undefined} />
              </div>

              <p className="muted mt-3 text-xs">
                {moduleCount} module{moduleCount === 1 ? "" : "s"} · {counts.total} lessons
              </p>
            </div>
          );

          if (locked) {
            return (
              <div key={term.slug}>
                {card}
                <div className="callout callout-note mt-2">
                  <p className="callout-title">Unlocks on business milestones, not study progress</p>
                  <ul className="mt-2 space-y-1.5">
                    {term4.triggers.map((t) => (
                      <li key={t.label} className="flex items-start gap-2 text-[0.8125rem]">
                        <span aria-hidden className={t.met ? "text-[var(--good)]" : "text-[var(--text-muted)]"}>
                          {t.met ? "●" : "○"}
                        </span>
                        <span>
                          {t.label} <span className="muted">— {t.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          }

          return (
            <Link key={term.slug} href={`/learn/${term.slug}`} className="block no-underline">
              {card}
            </Link>
          );
        })}
      </div>

      <Section className="mt-8">
        <div className="callout callout-ascend">
          <p className="callout-title">The completion rule</p>
          <p className="text-sm">
            Reading a lesson counts for 60% of it. The remaining 40% requires doing the practical exercise and
            recording what you actually did. A term at 60% means every lesson has been read and none has been
            practised — which is exactly the distinction this platform exists to make visible.
          </p>
        </div>
      </Section>
    </>
  );
}
