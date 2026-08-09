import Link from "next/link";
import { notFound } from "next/navigation";

import { MasteryBadge, PageHeader, Pill, Section, formatDate } from "@/components/ui";
import { StackReviewForm } from "@/components/StackReviewForm";
import { requireUser } from "@/lib/auth";
import { DIMENSION_LABELS, compositeMastery } from "@/lib/mastery";
import { getStackReviews, getToolBySlug, getToolLabs, getToolLessons, getToolSkillMastery } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requireUser();
  const { slug } = await params;

  const tool = await getToolBySlug(slug);
  if (!tool) notFound();

  const [lessons, labs, mastery, reviews] = await Promise.all([
    getToolLessons(tool.id),
    getToolLabs(tool.slug),
    getToolSkillMastery(user.id, tool.id),
    getStackReviews(user.id),
  ]);

  const toolReviews = reviews.filter((r) => r.toolSlug === tool.slug);

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow={`${tool.tier} · ${tool.category}`}
        title={tool.name}
        description={tool.tagline}
        actions={
          <>
            <Link href="/software" className="btn">
              All software
            </Link>
            {tool.docsUrl ? (
              <a href={tool.docsUrl} target="_blank" rel="noopener noreferrer" className="btn">
                Docs ↗
              </a>
            ) : null}
          </>
        }
      />

      <Section>
        <div className="card card-pad">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Current mastery</p>
              <p className="num mt-1 text-2xl font-semibold">
                {mastery.skills.length === 0 ? "—" : `${mastery.composite}%`}
              </p>
            </div>
            <MasteryBadge score={mastery.composite || null} samples={mastery.skills.length} />
          </div>
          {mastery.skills.length > 0 ? (
            <div className="mt-4 space-y-2">
              {mastery.skills.map((s) => (
                <div key={s.title} className="flex items-center justify-between gap-3 text-sm">
                  <span>{s.title}</span>
                  <span className="flex gap-1.5">
                    {Object.entries(s.scores).map(([d, v]) => (
                      <span key={d} className="badge badge-muted num text-[0.65rem]">
                        {DIMENSION_LABELS[d as keyof typeof DIMENSION_LABELS]} {Math.round(v)}
                      </span>
                    ))}
                    {Object.keys(s.scores).length === 0 ? (
                      <span className="muted text-xs">no evidence</span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </Section>

      <Section title="Why Ascend uses it">
        <div className="callout callout-ascend">
          <p className="text-sm">{tool.whyAscendUses}</p>
        </div>
      </Section>

      <Section title="What I need to learn">
        <ul className="card divide-y divide-[var(--border)]">
          {(tool.whatToLearn ?? []).map((item, i) => (
            <li key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
              <span aria-hidden className="muted mt-[0.15rem] text-xs">
                ○
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Section>

      {(tool.underlyingConcepts ?? []).length > 0 ? (
        <Section
          title="The underlying concepts"
          description="These outlive the tool. If it is replaced tomorrow, this is what transfers."
        >
          <div className="callout callout-note">
            <ul className="space-y-2">
              {(tool.underlyingConcepts ?? []).map((c, i) => (
                <li key={i} className="text-sm">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </Section>
      ) : null}

      {lessons.length > 0 ? (
        <Section title="Associated lessons">
          <div className="space-y-2">
            {lessons.map((l) => (
              <Link
                key={l.slug}
                href={`/learn/${l.termSlug}/${l.moduleSlug}/${l.slug}`}
                className="card card-pad card-hover block no-underline"
              >
                <p className="text-sm font-medium">{l.title}</p>
                <p className="muted mt-0.5 text-xs">{l.moduleTitle}</p>
                <p className="lede mt-1 text-sm">{l.summary}</p>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}

      {labs.length > 0 ? (
        <Section title="Labs using this tool">
          <div className="space-y-2">
            {labs.map((lab) => (
              <Link key={lab.slug} href={`/labs/${lab.slug}`} className="card card-pad card-hover block no-underline">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{lab.title}</p>
                    <p className="lede mt-1 text-sm">{lab.brief}</p>
                  </div>
                  <Pill tone={lab.kind === "break-fix" ? "warn" : "accent"}>{lab.kind}</Pill>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}

      {(tool.commonProblems ?? []).length > 0 ? (
        <Section title="Common problems" description="The failures you will actually hit, and what fixes them.">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col">Fix</th>
                </tr>
              </thead>
              <tbody>
                {(tool.commonProblems ?? []).map((p, i) => (
                  <tr key={i}>
                    <td>{p.problem}</td>
                    <td>{p.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {(tool.integrations ?? []).length > 0 ? (
        <Section title="Integrates with">
          <div className="flex flex-wrap gap-1.5">
            {(tool.integrations ?? []).map((i) => (
              <Link key={i} href={`/software/${i}`} className="badge badge-muted no-underline">
                {i}
              </Link>
            ))}
          </div>
        </Section>
      ) : null}

      {(tool.alternatives ?? []).length > 0 ? (
        <Section title="Alternatives" description="And when each one is the better choice.">
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Alternative</th>
                  <th scope="col">When it is the right call</th>
                </tr>
              </thead>
              <tbody>
                {(tool.alternatives ?? []).map((a, i) => (
                  <tr key={i}>
                    <td>{a.name}</td>
                    <td>{a.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      ) : null}

      {tool.costNotes || tool.lockInNotes ? (
        <Section title="Cost and lock-in">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {tool.costNotes ? (
              <div className="card card-pad">
                <p className="eyebrow mb-1.5">Cost</p>
                <p className="lede text-sm">{tool.costNotes}</p>
              </div>
            ) : null}
            {tool.lockInNotes ? (
              <div className="card card-pad">
                <p className="eyebrow mb-1.5">Vendor lock-in</p>
                <p className="lede text-sm">{tool.lockInNotes}</p>
              </div>
            ) : null}
          </div>
        </Section>
      ) : null}

      <Section title="Stack review" description="Is this still the right tool? Answer on a schedule, not on a whim.">
        {toolReviews.length > 0 ? (
          <div className="mb-3 space-y-2">
            {toolReviews.map(({ review }) => (
              <div key={review.id} className="card card-pad">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="muted text-xs">{formatDate(review.reviewedAt)}</span>
                  <div className="flex gap-1.5">
                    <Pill tone={review.stillBest === "yes" ? "good" : review.stillBest === "no" ? "danger" : "warn"}>
                      still best: {review.stillBest}
                    </Pill>
                    <Pill tone="muted">{review.decision}</Pill>
                  </div>
                </div>
                {review.notes ? <p className="lede mt-2 text-sm">{review.notes}</p> : null}
                <p className="muted mt-2 text-xs">Next review due {formatDate(review.nextReviewAt)}</p>
              </div>
            ))}
          </div>
        ) : null}
        <StackReviewForm toolId={tool.id} toolName={tool.name} />
      </Section>
    </div>
  );
}
