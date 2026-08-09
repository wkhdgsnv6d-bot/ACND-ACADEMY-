import Link from "next/link";
import { notFound } from "next/navigation";

import { Bar, PageHeader, Pill, Section, formatDate } from "@/components/ui";
import { ProjectEvidenceForm } from "@/components/ProjectEvidenceForm";
import { requireUser } from "@/lib/auth";
import { getProjectBySlug, getProjectEvidence } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;

  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const evidence = await getProjectEvidence(user.id, project.id);
  const stages = project.stages ?? [];
  const covered = new Set(evidence.map((e) => e.stage).filter(Boolean));
  const pct = stages.length === 0 ? 0 : Math.round((covered.size / stages.length) * 100);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow={project.kind}
        title={project.title}
        description={project.brief}
        actions={
          <Link href="/projects" className="btn">
            All projects
          </Link>
        }
      />

      <Section>
        <div className="card card-pad">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Evidence coverage</p>
              <p className="muted mt-1 text-sm">
                {covered.size} of {stages.length} stages have recorded evidence
              </p>
            </div>
            <p className="num text-2xl font-semibold">{pct}%</p>
          </div>
          <div className="mt-4">
            <Bar value={pct} tone={pct >= 100 ? "good" : undefined} />
          </div>
        </div>
      </Section>

      <Section title="Requirements" description="Every one of these must be demonstrably true, not merely attempted.">
        <ul className="card divide-y divide-[var(--border)]">
          {(project.requirements ?? []).map((r, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
              <span aria-hidden className="muted mt-[0.15rem] text-xs">
                ○
              </span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </Section>

      {(project.failureInjections ?? []).length > 0 ? (
        <Section
          title="Injected failures"
          description="Once the happy path works, introduce each of these and recover the system. This is the part that turns a demo into a capstone."
        >
          <div className="space-y-2">
            {(project.failureInjections ?? []).map((f, i) => (
              <details key={i} className="card card-pad">
                <summary className="cursor-pointer text-sm font-medium">
                  <span className="muted num mr-2">{i + 1}.</span>
                  {f.symptom}
                </summary>
                <div className="callout callout-danger mt-3">
                  <p className="callout-title">Cause</p>
                  <p className="text-sm">{f.hiddenCause}</p>
                </div>
              </details>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="Assessment rubric">
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Criterion</th>
                <th scope="col">Weight</th>
                <th scope="col">What is assessed</th>
              </tr>
            </thead>
            <tbody>
              {(project.rubric ?? []).map((r, i) => (
                <tr key={i}>
                  <td>{r.criterion}</td>
                  <td className="num">{r.weight}%</td>
                  <td>{r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Stages and evidence">
        <div className="space-y-3">
          {stages.map((stage) => {
            const items = evidence.filter((e) => e.stage === stage);
            return (
              <div key={stage} className="card card-pad">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{stage}</p>
                  <Pill tone={items.length > 0 ? "good" : "muted"}>
                    {items.length > 0 ? `${items.length} item${items.length === 1 ? "" : "s"}` : "No evidence"}
                  </Pill>
                </div>

                {items.length > 0 ? (
                  <ul className="mb-4 space-y-2">
                    {items.map((item) => (
                      <li key={item.id} className="panel p-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium">{item.title}</p>
                            <p className="muted text-xs">
                              {item.kind} · {formatDate(item.createdAt)}
                            </p>
                            {item.body ? <p className="lede mt-1.5 text-sm">{item.body}</p> : null}
                            {item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1.5 inline-block text-xs text-[var(--accent-text)] underline"
                              >
                                {item.url}
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <ProjectEvidenceForm projectId={project.id} stage={stage} />
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
