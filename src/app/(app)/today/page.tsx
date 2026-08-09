import Link from "next/link";
import { and, eq, inArray } from "drizzle-orm";

import { db, flashcards as flashcardsTable, labs as labsTable, labSubmissions } from "@/db";
import { PageHeader, Section, Stat, Grid } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS, compositeMastery } from "@/lib/mastery";
import {
  getConfig,
  getDueCount,
  getMasteryByDimension,
  getNextLesson,
  getStudyStats,
  getWeakTopics,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

type Step = {
  n: number;
  title: string;
  body: string;
  href: string;
  cta: string;
  minutes: number;
  done?: boolean;
  optional?: boolean;
};

export default async function TodayPage() {
  const user = await requireUser();

  const [due, next, weak, stats, mastery, config] = await Promise.all([
    getDueCount(user.id),
    getNextLesson(user.id),
    getWeakTopics(user.id, 5),
    getStudyStats(user.id),
    getMasteryByDimension(user.id),
    getConfig(),
  ]);

  // A practical step: the next lab that has not been submitted.
  const submissions = await db
    .select({ labId: labSubmissions.labId, status: labSubmissions.status })
    .from(labSubmissions)
    .where(eq(labSubmissions.userId, user.id));
  const doneLabIds = submissions.filter((x) => x.status !== "in-progress").map((x) => x.labId);
  const allLabs = await db.select().from(labsTable).orderBy(labsTable.orderIndex);
  const nextLab = allLabs.find((l) => !doneLabIds.includes(l.id));

  // Flashcards attached to the current lesson, for the "new cards" step.
  const newCards = next
    ? await db
        .select({ id: flashcardsTable.id })
        .from(flashcardsTable)
        .where(eq(flashcardsTable.lessonId, next.lessonId))
    : [];

  const weakest = Object.entries(mastery).sort((a, b) => a[1] - b[1])[0];
  const goal = config.target_daily_minutes ?? user.dailyGoalMinutes ?? 60;
  const composite = compositeMastery(mastery);

  const steps: Step[] = [];
  let n = 1;

  if (due > 0) {
    steps.push({
      n: n++,
      title: "Clear the revision queue",
      body: `${due} card${due === 1 ? "" : "s"} due. Spaced repetition only works if it happens on schedule — a skipped day compounds into a backlog you avoid.`,
      href: "/revision?start=1",
      cta: `Review ${due}`,
      minutes: Math.max(3, Math.round(due * 0.4)),
    });
  } else {
    steps.push({
      n: n++,
      title: "Revision queue is clear",
      body: "Nothing due. Cards enter the queue when you mark a lesson as read.",
      href: "/revision",
      cta: "Revision dashboard",
      minutes: 0,
      done: true,
    });
  }

  if (next) {
    steps.push({
      n: n++,
      title: `Current lesson — ${next.lessonTitle}`,
      body: `Term ${next.termNumber}, Module ${next.moduleNumber}: ${next.moduleTitle}. Read it, then take the knowledge check at the bottom.`,
      href: `/learn/${next.termSlug}/${next.moduleSlug}/${next.lessonSlug}`,
      cta: "Open lesson",
      minutes: next.lessonMinutes,
    });

    if (newCards.length > 0) {
      steps.push({
        n: n++,
        title: "New flashcards",
        body: `${newCards.length} card${newCards.length === 1 ? "" : "s"} from this lesson enter the queue when you mark it read, due again tomorrow.`,
        href: `/learn/${next.termSlug}/${next.moduleSlug}/${next.lessonSlug}`,
        cta: "In the lesson",
        minutes: 3,
      });
    }

    steps.push({
      n: n++,
      title: "Module quiz",
      body: "Test the whole module, not just the lesson you just read. Exam mode weighs double toward mastery.",
      href: `/quiz/module/${next.moduleSlug}`,
      cta: "Take quiz",
      minutes: 10,
    });
  }

  if (nextLab) {
    steps.push({
      n: n++,
      title: `Practical — ${nextLab.title}`,
      body: nextLab.brief,
      href: `/labs/${nextLab.slug}`,
      cta: "Open lab",
      minutes: nextLab.estimatedMinutes,
    });
  }

  if (weak.length > 0) {
    steps.push({
      n: n++,
      title: "Recommended revision",
      body: `Your weakest topics: ${weak.slice(0, 3).map((w) => w.title).join(", ")}. Drill these rather than re-reading what you already know.`,
      href: "/quiz/weakest/all",
      cta: "Quiz weakest",
      minutes: 8,
      optional: true,
    });
  }

  const totalMinutes = steps.filter((s) => !s.done).reduce((a, s) => a + s.minutes, 0);
  const goalPct = Math.min(100, Math.round((stats.minutesToday / goal) * 100));

  return (
    <>
      <PageHeader
        eyebrow={new Date().toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })}
        title="Today's study"
        description="A generated session: due repetition first, then the current lesson, then something practical. Do it in order — the order is the point."
      />

      <Section>
        <Grid cols={4}>
          <Stat
            label="Today's goal"
            value={`${stats.minutesToday}/${goal}m`}
            sub={goalPct >= 100 ? "Goal met" : `${goalPct}% of today's target`}
            tone={goalPct >= 100 ? "good" : undefined}
          />
          <Stat label="Streak" value={stats.streak === 0 ? "—" : `${stats.streak}d`} sub={`${stats.totalHours}h total`} />
          <Stat label="Session length" value={`~${totalMinutes}m`} sub={`${steps.filter((s) => !s.done).length} steps`} />
          <Stat
            label="Composite mastery"
            value={`${composite}%`}
            sub={weakest ? `Weakest: ${DIMENSION_LABELS[weakest[0] as keyof typeof DIMENSION_LABELS]} ${Math.round(weakest[1])}%` : "No data yet"}
          />
        </Grid>
      </Section>

      <Section title="Your session">
        <ol className="space-y-3">
          {steps.map((step) => (
            <li key={step.n}>
              <div className={`card card-pad ${step.done ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-start gap-4">
                  <span
                    aria-hidden
                    className={`num grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                      step.done
                        ? "bg-[var(--good-soft)] text-[var(--good)]"
                        : "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                    }`}
                  >
                    {step.done ? "✓" : step.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">{step.title}</h3>
                      {step.optional ? <span className="badge badge-muted">Optional</span> : null}
                      {step.minutes > 0 ? (
                        <span className="muted num text-xs">~{step.minutes}m</span>
                      ) : null}
                    </div>
                    <p className="lede mt-1 text-sm">{step.body}</p>
                  </div>
                  <Link
                    href={step.href}
                    className={`btn shrink-0 ${step.n === 1 && !step.done ? "btn-primary" : ""}`}
                  >
                    {step.cta}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section>
        <div className="callout callout-ascend">
          <p className="callout-title">Why this order</p>
          <p className="text-sm">
            Revision first because it decays if deferred and takes the least willpower. New material second, while
            attention is highest. Practical work last because it has no natural end point — it expands to fill
            whatever time remains, which is fine as long as it is not eating the other two.
          </p>
        </div>
      </Section>
    </>
  );
}
