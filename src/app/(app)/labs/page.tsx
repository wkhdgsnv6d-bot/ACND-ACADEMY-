import Link from "next/link";

import { Grid, PageHeader, Pill, Section, Stat } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS } from "@/lib/mastery";
import { getLabSubmissions, getLabs } from "@/lib/queries";

export const dynamic = "force-dynamic";

const KIND_TONE: Record<string, string> = {
  build: "accent",
  "break-fix": "warn",
  audit: "ok",
  drill: "muted",
};

const KIND_BLURB: Record<string, string> = {
  build: "Build it and prove it works",
  "break-fix": "Break it deliberately, then diagnose from evidence",
  audit: "Find what is wrong in someone else's system",
  drill: "Repeat until it is fast and automatic",
};

export default async function LabsPage() {
  const user = await requireUser();
  const [labs, submissions] = await Promise.all([getLabs(), getLabSubmissions(user.id)]);

  const submitted = [...submissions.values()].filter((s) => s.status !== "in-progress").length;
  const inProgress = [...submissions.values()].filter((s) => s.status === "in-progress").length;
  const breakFix = labs.filter((l) => l.lab.kind === "break-fix").length;
  const totalHours = Math.round(labs.reduce((a, l) => a + l.lab.estimatedMinutes, 0) / 60);

  const byTerm = new Map<number, typeof labs>();
  for (const row of labs) {
    const term = row.termNumber ?? 0;
    byTerm.set(term, [...(byTerm.get(term) ?? []), row]);
  }

  return (
    <>
      <PageHeader
        eyebrow="Practical training"
        title="Labs"
        description="Build labs prove you can make it work. Break-fix labs prove you can make it work again after someone breaks it — which is the harder and more valuable skill."
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Submitted" value={`${submitted}/${labs.length}`} tone={submitted > 0 ? "ok" : undefined} />
          <Stat label="In progress" value={inProgress} />
          <Stat label="Break-fix labs" value={breakFix} sub="Diagnose from evidence, not memory" />
          <Stat label="Total lab time" value={`~${totalHours}h`} sub="If done properly" />
        </Grid>
      </Section>

      {[...byTerm.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([term, rows]) => (
          <Section key={term} title={term === 0 ? "General" : `Term ${term}`}>
            <div className="space-y-2">
              {rows.map(({ lab, moduleTitle }) => {
                const sub = submissions.get(lab.id);
                const done = sub && sub.status !== "in-progress";
                return (
                  <Link key={lab.id} href={`/labs/${lab.slug}`} className="card card-pad card-hover block no-underline">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <Pill tone={KIND_TONE[lab.kind]}>{lab.kind}</Pill>
                          <Pill tone="muted">{DIMENSION_LABELS[lab.dimension]}</Pill>
                          <span className="muted text-xs">Difficulty {lab.difficulty}/5</span>
                          {done ? <span className="badge badge-good">Submitted</span> : null}
                          {sub && sub.status === "in-progress" ? (
                            <span className="badge badge-warn">Draft</span>
                          ) : null}
                        </div>
                        <p className="font-medium">{lab.title}</p>
                        <p className="lede mt-1 text-sm">{lab.brief}</p>
                        <p className="muted mt-2 text-xs">
                          {moduleTitle ?? "General"} · {KIND_BLURB[lab.kind]}
                          {(lab.breakScenarios ?? []).length > 0
                            ? ` · ${(lab.breakScenarios ?? []).length} deliberate failure${(lab.breakScenarios ?? []).length === 1 ? "" : "s"}`
                            : ""}
                        </p>
                      </div>
                      <span className="muted num shrink-0 text-xs">{lab.estimatedMinutes}m</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Section>
        ))}
    </>
  );
}
