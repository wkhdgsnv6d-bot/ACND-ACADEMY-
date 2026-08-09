import Link from "next/link";
import { notFound } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";

import { db, simulatorAttempts } from "@/db";
import { ScenarioRunner } from "@/components/ScenarioRunner";
import { PageHeader, Pill, Section, formatRelative } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS } from "@/lib/mastery";
import { getScenarioBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ScenarioPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;

  const scenario = await getScenarioBySlug(slug);
  if (!scenario) notFound();

  const previous = await db
    .select()
    .from(simulatorAttempts)
    .where(and(eq(simulatorAttempts.userId, user.id), eq(simulatorAttempts.scenarioId, scenario.id)))
    .orderBy(desc(simulatorAttempts.createdAt))
    .limit(5);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow={`${scenario.category} · Difficulty ${scenario.difficulty}/5 · Term ${scenario.termNumber}`}
        title={scenario.title}
        actions={
          <Link href="/simulator" className="btn">
            All scenarios
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-1.5">
        <Pill tone="muted">{DIMENSION_LABELS[scenario.dimension]}</Pill>
        <Pill tone="muted">{(scenario.principles ?? []).length} principles assessed</Pill>
        <Pill tone="warn">{(scenario.traps ?? []).length} traps</Pill>
      </div>

      <Section title="The situation">
        <div className="card card-pad">
          <p className="text-[0.95rem] leading-relaxed">{scenario.situation}</p>
        </div>
      </Section>

      <Section>
        <ScenarioRunner
          scenarioId={scenario.id}
          question={scenario.question}
          followUp={scenario.followUp}
        />
      </Section>

      {previous.length > 0 ? (
        <Section title="Your previous attempts">
          <div className="space-y-2">
            {previous.map((a) => (
              <details key={a.id} className="card card-pad">
                <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                  <span
                    className={`badge num ${a.score >= 80 ? "badge-good" : a.score >= 60 ? "badge-warn" : "badge-danger"}`}
                  >
                    {a.score}%
                  </span>
                  <span className="muted text-xs">{formatRelative(a.createdAt)}</span>
                  <span className="muted text-xs">
                    {(a.principleHits ?? []).length} principles covered
                    {(a.trapsTriggered ?? []).length > 0
                      ? ` · ${(a.trapsTriggered ?? []).length} trap${(a.trapsTriggered ?? []).length === 1 ? "" : "s"}`
                      : ""}
                  </span>
                </summary>
                <div className="mt-3 space-y-3">
                  <div>
                    <p className="eyebrow mb-1">Your decision</p>
                    <p className="lede text-sm">{a.decision}</p>
                  </div>
                  <div>
                    <p className="eyebrow mb-1">Your reasoning</p>
                    <p className="lede text-sm">{a.reasoning}</p>
                  </div>
                  {(a.principleMisses ?? []).length > 0 ? (
                    <div>
                      <p className="eyebrow mb-1">Not covered</p>
                      <ul className="space-y-1">
                        {(a.principleMisses ?? []).map((m, i) => (
                          <li key={i} className="muted text-sm">
                            ○ {m}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </details>
            ))}
          </div>
        </Section>
      ) : null}
    </div>
  );
}
