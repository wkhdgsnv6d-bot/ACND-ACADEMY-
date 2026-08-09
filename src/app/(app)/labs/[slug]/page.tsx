import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";

import { db, labSubmissions, modules as modulesTable, softwareTools, terms as termsTable } from "@/db";
import { LabSubmit } from "@/components/LabSubmit";
import { PageHeader, Pill, Section } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS } from "@/lib/mastery";
import { getLabBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LabPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;

  const lab = await getLabBySlug(slug);
  if (!lab) notFound();

  const [submissionRows, moduleRow, tools] = await Promise.all([
    db
      .select()
      .from(labSubmissions)
      .where(and(eq(labSubmissions.userId, user.id), eq(labSubmissions.labId, lab.id)))
      .limit(1),
    lab.moduleId
      ? db
          .select({
            moduleTitle: modulesTable.title,
            moduleSlug: modulesTable.slug,
            termSlug: termsTable.slug,
            termNumber: termsTable.number,
          })
          .from(modulesTable)
          .innerJoin(termsTable, eq(termsTable.id, modulesTable.termId))
          .where(eq(modulesTable.id, lab.moduleId))
          .limit(1)
      : Promise.resolve([]),
    (lab.toolSlugs ?? []).length > 0
      ? db.select().from(softwareTools).where(inArray(softwareTools.slug, lab.toolSlugs ?? []))
      : Promise.resolve([]),
  ]);

  const submission = submissionRows[0] ?? null;
  const mod = moduleRow[0] ?? null;

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow={`${lab.kind} lab · Difficulty ${lab.difficulty}/5 · ~${lab.estimatedMinutes} min`}
        title={lab.title}
        description={lab.brief}
        actions={
          <Link href="/labs" className="btn">
            All labs
          </Link>
        }
      />

      <div className="mb-7 flex flex-wrap gap-1.5">
        <Pill tone={lab.kind === "break-fix" ? "warn" : "accent"}>{lab.kind}</Pill>
        <Pill tone="muted">{DIMENSION_LABELS[lab.dimension]} mastery</Pill>
        {mod ? (
          <Link href={`/learn/${mod.termSlug}/${mod.moduleSlug}`} className="badge badge-muted no-underline">
            {mod.moduleTitle}
          </Link>
        ) : null}
        {tools.map((t) => (
          <Link key={t.slug} href={`/software/${t.slug}`} className="badge badge-muted no-underline">
            {t.name}
          </Link>
        ))}
      </div>

      <Section title="Steps">
        <ol className="card divide-y divide-[var(--border)]">
          {(lab.steps ?? []).map((step, i) => (
            <li key={i} className="flex items-start gap-3.5 px-4 py-3">
              <span
                aria-hidden
                className="num mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--border)] text-[0.7rem] font-semibold"
              >
                {i + 1}
              </span>
              <span className="text-sm">{step}</span>
            </li>
          ))}
        </ol>
      </Section>

      {(lab.breakScenarios ?? []).length > 0 ? (
        <Section
          title="Deliberate failures"
          description="Introduce these on purpose. Diagnose each from evidence before you fix it — and write down the hypothesis before you test it."
        >
          <div className="space-y-2">
            {(lab.breakScenarios ?? []).map((b, i) => (
              <details key={i} className="card card-pad">
                <summary className="cursor-pointer text-sm font-medium">
                  <span className="muted num mr-2">{i + 1}.</span>
                  {b.symptom}
                </summary>
                <div className="callout callout-warning mt-3">
                  <p className="callout-title">Hidden cause — don&apos;t open this until you&apos;ve diagnosed it</p>
                  <p className="text-sm">{b.hiddenCause}</p>
                </div>
              </details>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="Deliverables">
        <ul className="card divide-y divide-[var(--border)]">
          {(lab.deliverables ?? []).map((d, i) => (
            <li key={i} className="px-4 py-2.5 text-sm">
              {d}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Success criteria" description="You have not finished until every one of these is true.">
        <div className="callout callout-ascend">
          <ul className="space-y-2">
            {(lab.successCriteria ?? []).map((c, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm">
                <span aria-hidden className="mt-[0.15rem] text-xs">
                  ✓
                </span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <LabSubmit
          labId={lab.id}
          evidenceTypes={lab.evidenceTypes ?? ["notes"]}
          existing={
            submission
              ? {
                  status: submission.status,
                  evidence: submission.evidence ?? [],
                  reflection: submission.reflection,
                  whatBroke: submission.whatBroke,
                  howIFixedIt: submission.howIFixedIt,
                  selfScore: submission.selfScore,
                }
              : null
          }
        />
      </Section>
    </div>
  );
}
