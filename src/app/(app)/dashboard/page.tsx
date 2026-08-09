import Link from "next/link";

import { Grid, MasteryBadge, PageHeader, ProgressRow, Section, Stat } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getCertificationStatuses, getGateStatuses } from "@/lib/gates";
import { DIMENSIONS, DIMENSION_BLURB, DIMENSION_LABELS, compositeMastery } from "@/lib/mastery";
import {
  completionPct,
  countProgress,
  getBusinessSnapshot,
  getDueCount,
  getMasteryByDimension,
  getNextLesson,
  getOverallProgress,
  getStudyStats,
  getWeakTopics,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();

  const [overall, mastery, weak, stats, due, certs, gates, business] = await Promise.all([
    getOverallProgress(user.id),
    getMasteryByDimension(user.id),
    getWeakTopics(user.id, 5),
    getStudyStats(user.id),
    getDueCount(user.id),
    getCertificationStatuses(user.id),
    getGateStatuses(user.id),
    getBusinessSnapshot(user.id),
  ]);

  const next = await getNextLesson(user.id);
  const composite = compositeMastery(mastery);
  const clientReady = gates.find((g) => g.slug === "technical-client-ready");
  const earnedCerts = certs.filter((c) => c.certified).length;

  // Module-level progress for the current term.
  const currentTermSlug = next?.termSlug ?? overall.spine[0]?.termSlug;
  const currentTermLessons = overall.spine.filter((l) => l.termSlug === currentTermSlug);
  const moduleProgress = new Map<string, { title: string; number: number; ids: number[] }>();
  for (const l of currentTermLessons) {
    const entry = moduleProgress.get(l.moduleSlug) ?? {
      title: l.moduleTitle,
      number: l.moduleNumber,
      ids: [],
    };
    entry.ids.push(l.lessonId);
    moduleProgress.set(l.moduleSlug, entry);
  }

  return (
    <>
      <PageHeader
        eyebrow={`Welcome back, ${user.name.split(" ")[0]}`}
        title="Dashboard"
        description="Reading a lesson is 60% of its completion. The other 40% requires doing the practical exercise and recording evidence — the platform will not confuse the two."
        actions={
          <Link href="/today" className="btn btn-primary btn-lg">
            Start today&apos;s session
          </Link>
        }
      />

      {/* Headline stats */}
      <Section>
        <Grid cols={4}>
          <Stat
            label="Core completion"
            value={`${overall.corePct}%`}
            sub={`${overall.coreCounts.read}/${overall.coreCounts.total} lessons read · ${overall.coreCounts.practised} practised`}
            href="/learn"
          />
          <Stat
            label="Study streak"
            value={stats.streak === 0 ? "—" : `${stats.streak}d`}
            sub={`${stats.totalHours}h total · ${stats.hoursThisWeek}h this week · ${stats.minutesToday} min today`}
          />
          <Stat
            label="Revision due"
            value={due}
            sub={due === 0 ? "Nothing due — good" : "Cards waiting in the queue"}
            tone={due > 30 ? "warn" : due > 0 ? "ok" : "good"}
            href="/revision"
          />
          <Stat
            label="Certifications"
            value={`${earnedCerts}/${certs.length}`}
            sub="Knowledge → Build → Failure → Client scenario"
            href="/certifications"
          />
        </Grid>
      </Section>

      {/* Current position */}
      <Section title="Where you are" description="Your current position in the frozen four-term structure.">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="card card-pad lg:col-span-2">
            {next ? (
              <>
                <p className="eyebrow">
                  Term {next.termNumber} · Module {next.moduleNumber}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold">{next.lessonTitle}</h3>
                <p className="muted mt-1 text-sm">
                  {next.moduleTitle} — {next.termTitle}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/learn/${next.termSlug}/${next.moduleSlug}/${next.lessonSlug}`}
                    className="btn btn-primary"
                  >
                    Continue lesson
                  </Link>
                  <Link href={`/learn/${next.termSlug}/${next.moduleSlug}`} className="btn">
                    View module
                  </Link>
                  <span className="btn btn-ghost pointer-events-none">~{next.lessonMinutes} min</span>
                </div>
              </>
            ) : (
              <>
                <p className="eyebrow">Core curriculum</p>
                <h3 className="mt-1.5 text-lg font-semibold">Every core lesson has been read</h3>
                <p className="lede mt-1 text-sm">
                  Reading is the smaller half. Move to Labs, Projects and Certifications — those are where
                  competence is actually demonstrated.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/labs" className="btn btn-primary">
                    Open labs
                  </Link>
                  <Link href="/certifications" className="btn">
                    Certifications
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="card card-pad">
            <p className="eyebrow">Client readiness</p>
            {clientReady ? (
              <>
                <p className="mt-1.5 text-sm font-semibold">
                  {clientReady.passed ? "CLIENT READY" : "Not yet client ready"}
                </p>
                <p className="num mt-3 text-2xl font-semibold">
                  {clientReady.metCount}
                  <span className="muted text-base font-normal">/{clientReady.totalCount}</span>
                </p>
                <p className="muted mt-0.5 text-xs">gate requirements met</p>
                <div className="mt-3">
                  <ProgressRowInline value={clientReady.pct} />
                </div>
                <Link href="/progress#gates" className="btn btn-sm mt-4 w-full">
                  View gate requirements
                </Link>
              </>
            ) : null}
          </div>
        </div>
      </Section>

      {/* Mastery */}
      <Section
        title="Mastery"
        description="Five separate dimensions. A high multiple-choice score cannot hide weak practical ability."
        actions={<span className="badge badge-accent">Composite {composite}%</span>}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {DIMENSIONS.map((d) => {
            const score = mastery[d];
            return (
              <div key={d} className="card card-pad">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{DIMENSION_LABELS[d]}</p>
                </div>
                <p className="num mt-2 text-2xl font-semibold">
                  {score == null ? "—" : `${Math.round(score)}%`}
                </p>
                <div className="mt-2">
                  <MasteryBadge score={score ?? null} samples={score == null ? 0 : 1} />
                </div>
                <p className="muted mt-2 text-[0.7rem] leading-snug">{DIMENSION_BLURB[d]}</p>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Weak topics + module progress */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section
          title="Weak topics"
          description="Lowest measured mastery, hardest first."
          actions={
            <Link href="/revision" className="btn btn-sm">
              Quiz me
            </Link>
          }
        >
          {weak.length === 0 ? (
            <div className="card card-pad">
              <p className="muted text-sm">
                No mastery data yet. Complete a lesson knowledge check or a quiz and this fills in.
              </p>
            </div>
          ) : (
            <div className="card divide-y divide-[var(--border)]">
              {weak.map((t) => (
                <div key={t.topicId} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="muted text-xs">
                      {DIMENSION_LABELS[t.dimension]} · {t.samples} sample{t.samples === 1 ? "" : "s"}
                    </p>
                  </div>
                  <MasteryBadge score={t.score} samples={t.samples} />
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Current term progress" description="Module by module.">
          <div className="space-y-2">
            {[...moduleProgress.entries()].slice(0, 7).map(([slug, m]) => {
              const counts = countProgress(m.ids, overall.progress);
              const pct = completionPct(counts);
              return (
                <ProgressRow
                  key={slug}
                  label={`${m.number}. ${m.title}`}
                  value={pct}
                  right={`${counts.read}/${counts.total}`}
                  href={`/learn/${currentTermSlug}/${slug}`}
                  tone={pct >= 100 ? "good" : undefined}
                />
              );
            })}
          </div>
        </Section>
      </div>

      {/* Business development */}
      <Section
        title="Ascend business activity"
        description="Market validation begins during Term 1 — not after it."
        actions={
          <Link href="/progress" className="btn btn-sm">
            Open tracker
          </Link>
        }
      >
        <Grid cols={4}>
          <Stat
            label="Market interviews"
            value={`${business.interviews}/10`}
            sub="Term 1 gate requirement"
            tone={business.interviews >= 10 ? "good" : business.interviews > 0 ? "ok" : undefined}
            href="/progress#interviews"
          />
          <Stat
            label="Sales activity"
            value={business.salesActivities}
            sub="Logged prospecting and pipeline actions"
            href="/progress#sales"
          />
          <Stat
            label="Clients"
            value={business.clients}
            sub={business.hasFirstPayingClient ? "First paying client recorded" : "No paying client yet"}
            tone={business.hasFirstPayingClient ? "good" : undefined}
            href="/progress#clients"
          />
          <Stat
            label="MRR"
            value={`$${business.mrr.toLocaleString()}`}
            sub={
              business.mrr > 0
                ? `Largest client is ${Math.round(business.concentration * 100)}% of revenue`
                : "Recurring revenue is the business"
            }
            tone={business.concentration > 0.25 ? "warn" : undefined}
            href="/progress#clients"
          />
        </Grid>
      </Section>
    </>
  );
}

function ProgressRowInline({ value }: { value: number }) {
  return (
    <div className="bar">
      <div className="bar-fill" style={{ width: `${value}%` }} />
    </div>
  );
}
