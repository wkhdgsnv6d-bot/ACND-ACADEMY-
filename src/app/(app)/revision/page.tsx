import Link from "next/link";

import { ReviewSession } from "@/components/ReviewSession";
import { EmptyState, Grid, MasteryBadge, PageHeader, Section, Stat, formatRelative } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS } from "@/lib/mastery";
import {
  getDueCards,
  getDueCount,
  getFailedQuestions,
  getRecentAttempts,
  getReviewForecast,
  getWeakTopics,
} from "@/lib/queries";
import { LADDER } from "@/lib/srs";

export const dynamic = "force-dynamic";

export default async function RevisionPage({
  searchParams,
}: {
  searchParams: Promise<{ start?: string }>;
}) {
  const user = await requireUser();
  const { start } = await searchParams;

  const [due, dueCount, weak, forecast, failed, attempts] = await Promise.all([
    getDueCards(user.id, 40),
    getDueCount(user.id),
    getWeakTopics(user.id, 10),
    getReviewForecast(user.id, 14),
    getFailedQuestions(user.id, 12),
    getRecentAttempts(user.id, 6),
  ]);

  if (start === "1") {
    return (
      <div className="max-w-2xl">
        <PageHeader
          eyebrow="Spaced repetition"
          title="Review session"
          description="Grade yourself honestly. Again shortens the interval; Easy extends it. The ladder is 0 → 1 → 3 → 7 → 14 → 30 → 60 → 90 days."
          actions={
            <Link href="/revision" className="btn">
              Exit
            </Link>
          }
        />
        <ReviewSession cards={due} />
      </div>
    );
  }

  const maxBucket = Math.max(1, ...forecast.buckets.map((b) => b.count));

  return (
    <>
      <PageHeader
        eyebrow="Revision"
        title="Revision dashboard"
        description="What is due, what is weakest, and what you got wrong. Revision compliance is tracked in the weekly review because an ignored queue compounds."
        actions={
          dueCount > 0 ? (
            <Link href="/revision?start=1" className="btn btn-primary btn-lg">
              Review {dueCount} card{dueCount === 1 ? "" : "s"}
            </Link>
          ) : (
            <Link href="/quiz/weakest/all" className="btn btn-primary">
              Quiz me on my weakest topics
            </Link>
          )
        }
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Due now" value={dueCount} tone={dueCount > 30 ? "warn" : dueCount > 0 ? "ok" : "good"} />
          <Stat label="Overdue" value={forecast.overdue} tone={forecast.overdue > 0 ? "warn" : "good"} />
          <Stat
            label="Weak topics"
            value={weak.filter((w) => w.score < 70).length}
            sub="Below the nearly-competent line"
          />
          <Stat label="Failed questions" value={failed.length} sub="Scored 50% or less" />
        </Grid>
      </Section>

      <Section title="Upcoming load" description="Cards falling due over the next fortnight.">
        <div className="card card-pad">
          <div className="flex items-end gap-1.5" style={{ height: "7rem" }}>
            {forecast.buckets.map((b, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div
                  className="w-full rounded-t-sm bg-[var(--accent)] transition-all"
                  style={{
                    height: `${(b.count / maxBucket) * 100}%`,
                    minHeight: b.count > 0 ? "3px" : "0",
                    opacity: b.count > 0 ? 1 : 0.15,
                  }}
                  title={`${b.count} card${b.count === 1 ? "" : "s"}`}
                />
                <span className="muted num text-[0.6rem]">{i === 0 ? "today" : `+${i}`}</span>
              </div>
            ))}
          </div>
          <p className="muted mt-4 text-xs">
            Interval ladder: {LADDER.map((d) => (d === 0 ? "same day" : `${d}d`)).join(" → ")}
          </p>
        </div>
      </Section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Section
          title="Weakest skills"
          description="Ordered by measured mastery, lowest first."
          actions={
            <Link href="/quiz/weakest/all" className="btn btn-sm">
              Drill these
            </Link>
          }
        >
          {weak.length === 0 ? (
            <EmptyState
              title="No mastery data yet"
              body="Complete a knowledge check or a quiz and weak topics will surface here automatically."
            />
          ) : (
            <div className="card divide-y divide-[var(--border)]">
              {weak.map((t) => (
                <div key={t.topicId} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="muted text-xs">{DIMENSION_LABELS[t.dimension]}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <MasteryBadge score={t.score} samples={t.samples} />
                    <Link href={`/quiz/topic/${t.slug}`} className="btn btn-sm">
                      Quiz
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Recently failed questions" description="Scored 50% or below on the most recent attempt.">
          {failed.length === 0 ? (
            <EmptyState title="Nothing failed recently" body="Take a quiz and anything you get wrong will collect here." />
          ) : (
            <div className="card divide-y divide-[var(--border)]">
              {failed.map((f) => (
                <div key={`${f.questionId}-${f.answeredAt}`} className="px-4 py-3">
                  <p className="text-sm">{f.prompt}</p>
                  <p className="muted mt-1 text-xs">
                    {f.lessonTitle ?? "—"} · {DIMENSION_LABELS[f.dimension]} · scored{" "}
                    <span className="num">{Math.round(f.score * 100)}%</span> · {formatRelative(f.answeredAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>

      <Section title="Recent assessments">
        {attempts.length === 0 ? (
          <EmptyState title="No assessments yet" body="Module quizzes and exam-mode attempts appear here with their scores." />
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Scope</th>
                  <th scope="col">Mode</th>
                  <th scope="col">Score</th>
                  <th scope="col">When</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => {
                  const pct = a.total > 0 ? Math.round((a.score / a.total) * 100) : 0;
                  return (
                    <tr key={a.id}>
                      <td>{a.scopeLabel}</td>
                      <td>
                        <span className={`badge ${a.mode === "exam" ? "badge-warn" : "badge-muted"}`}>{a.mode}</span>
                      </td>
                      <td>
                        <span
                          className={`badge num ${pct >= 80 ? "badge-good" : pct >= 50 ? "badge-warn" : "badge-danger"}`}
                        >
                          {pct}%
                        </span>
                      </td>
                      <td className="muted">{formatRelative(a.startedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </>
  );
}
