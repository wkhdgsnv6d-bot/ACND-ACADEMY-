import Link from "next/link";

import { Grid, PageHeader, Pill, Section, Stat, formatRelative } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getScenarioAttempts, getScenarios } from "@/lib/queries";

export const dynamic = "force-dynamic";

const CATEGORY_TONE: Record<string, string> = {
  client: "accent",
  technical: "ok",
  financial: "warn",
  people: "muted",
  security: "danger",
  vendor: "muted",
};

export default async function SimulatorPage() {
  const user = await requireUser();
  const [scenarios, attempts] = await Promise.all([getScenarios(), getScenarioAttempts(user.id)]);

  const bestByScenario = new Map<number, number>();
  for (const a of attempts) {
    const current = bestByScenario.get(a.scenarioId) ?? -1;
    if (a.score > current) bestByScenario.set(a.scenarioId, a.score);
  }

  const attempted = bestByScenario.size;
  const avg =
    attempts.length > 0 ? Math.round(attempts.reduce((a, x) => a + x.score, 0) / attempts.length) : 0;
  const strong = [...bestByScenario.values()].filter((s) => s >= 80).length;

  const byTerm = new Map<number, typeof scenarios>();
  for (const sc of scenarios) {
    byTerm.set(sc.termNumber, [...(byTerm.get(sc.termNumber) ?? []), sc]);
  }

  return (
    <>
      <PageHeader
        eyebrow="Business simulator"
        title="Scenarios"
        description="Realistic Ascend situations with no single objectively correct answer. You are scored on the trade-offs your reasoning covers and the traps it avoids — not on picking a 'right' option."
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Scenarios attempted" value={`${attempted}/${scenarios.length}`} />
          <Stat label="Average score" value={attempts.length > 0 ? `${avg}%` : "—"} tone={avg >= 80 ? "good" : undefined} />
          <Stat label="Handled well" value={strong} sub="Scored 80% or above" />
          <Stat label="Total attempts" value={attempts.length} />
        </Grid>
      </Section>

      {[...byTerm.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([term, rows]) => (
          <Section key={term} title={`Term ${term} scenarios`}>
            <div className="space-y-2">
              {rows.map((sc) => {
                const best = bestByScenario.get(sc.id);
                const lastAttempt = attempts.find((a) => a.scenarioId === sc.id);
                return (
                  <Link
                    key={sc.slug}
                    href={`/simulator/${sc.slug}`}
                    className="card card-pad card-hover block no-underline"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <Pill tone={CATEGORY_TONE[sc.category]}>{sc.category}</Pill>
                          <span className="muted text-xs">Difficulty {sc.difficulty}/5</span>
                          {best != null ? (
                            <span
                              className={`badge num ${best >= 80 ? "badge-good" : best >= 60 ? "badge-warn" : "badge-danger"}`}
                            >
                              best {best}%
                            </span>
                          ) : null}
                        </div>
                        <p className="font-medium">{sc.title}</p>
                        <p className="lede mt-1 line-clamp-2 text-sm">{sc.situation}</p>
                        {lastAttempt ? (
                          <p className="muted mt-2 text-xs">Last attempted {formatRelative(lastAttempt.createdAt)}</p>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Section>
        ))}

      <Section>
        <div className="callout callout-ascend">
          <p className="callout-title">How scoring works</p>
          <p className="text-sm">
            Each scenario has weighted principles a good response should weigh, and traps a poor one falls into.
            Your score is the weight of principles covered minus a penalty per trap. A scenario answered
            confidently and wrongly scores worse than one answered carefully with an acknowledged uncertainty —
            which is exactly how these situations work in practice.
          </p>
        </div>
      </Section>
    </>
  );
}
