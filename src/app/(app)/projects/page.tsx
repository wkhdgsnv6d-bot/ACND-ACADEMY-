import Link from "next/link";
import { eq } from "drizzle-orm";

import { db, projectEvidence } from "@/db";
import { Bar, PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getProjects } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await requireUser();
  const [projects, evidence] = await Promise.all([
    getProjects(),
    db.select().from(projectEvidence).where(eq(projectEvidence.userId, user.id)),
  ]);

  return (
    <>
      <PageHeader
        eyebrow="Capstones"
        title="Projects"
        description="One capstone per core term. Each is assessed on evidence across every stage — a project with evidence on two of eight stages is 25% complete, regardless of how much work it felt like."
      />

      <div className="space-y-3">
        {projects.map(({ project, termNumber }) => {
          const mine = evidence.filter((e) => e.projectId === project.id);
          const stages = project.stages ?? [];
          const covered = new Set(mine.map((e) => e.stage).filter(Boolean));
          const pct = stages.length === 0 ? 0 : Math.round((covered.size / stages.length) * 100);

          return (
            <Link key={project.id} href={`/projects/${project.slug}`} className="card card-pad card-hover block no-underline">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    {termNumber ? <span className="eyebrow">Term {termNumber}</span> : null}
                    <Pill tone="accent">{project.kind}</Pill>
                    {(project.failureInjections ?? []).length > 0 ? (
                      <Pill tone="warn">{(project.failureInjections ?? []).length} injected failures</Pill>
                    ) : null}
                  </div>
                  <h2 className="font-semibold">{project.title}</h2>
                  <p className="lede mt-1.5 text-sm">{project.brief}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="num text-xl font-semibold">{pct}%</p>
                  <p className="muted text-xs">
                    {covered.size}/{stages.length} stages
                  </p>
                  <p className="muted text-xs">{mine.length} evidence items</p>
                </div>
              </div>
              <div className="mt-4">
                <Bar value={pct} tone={pct >= 100 ? "good" : undefined} />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
