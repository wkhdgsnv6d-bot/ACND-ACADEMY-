import Link from "next/link";

import { Grid, MasteryBadge, PageHeader, Section, Stat, formatDate } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { compositeMastery } from "@/lib/mastery";
import { getConfig, getSkillMastery, getStackReviews, getTools } from "@/lib/queries";

export const dynamic = "force-dynamic";

const TIER_ORDER = ["MASTER", "LEARN", "UNDERSTAND", "OPTIONAL"] as const;

const TIER_INFO: Record<string, { title: string; blurb: string; tone: string }> = {
  MASTER: {
    title: "Master — core Ascend stack",
    blurb: "Substantial practical training. These are the tools Ascend delivers with every day.",
    tone: "accent",
  },
  LEARN: {
    title: "Learn — important service software",
    blurb: "Learn well enough to deliver a specific service competently.",
    tone: "ok",
  },
  UNDERSTAND: {
    title: "Understand — alternatives",
    blurb:
      "Not to master. Learn the strengths, weaknesses, cost, lock-in and appropriate use cases so you can evaluate and advise.",
    tone: "muted",
  },
  OPTIONAL: { title: "Optional / later", blurb: "Revisit when the business needs them.", tone: "muted" },
};

export default async function SoftwarePage() {
  const user = await requireUser();
  const [tools, skills, reviews, config] = await Promise.all([
    getTools(),
    getSkillMastery(user.id),
    getStackReviews(user.id),
    getConfig(),
  ]);

  const skillBySlug = new Map(skills.map((s) => [s.slug, s]));
  const reviewMonths = config.stack_review_months ?? 4;
  const lastReviewByTool = new Map<string, number>();
  for (const r of reviews) {
    const existing = lastReviewByTool.get(r.toolSlug);
    if (!existing || r.review.reviewedAt > existing) lastReviewByTool.set(r.toolSlug, r.review.reviewedAt);
  }

  // Server Component rendered per request (force-dynamic), so reading the clock
  // here is intended — the stack-review due dates are relative to "now".
  // eslint-disable-next-line react-hooks/purity
  const nowSeconds = Date.now() / 1000;
  const dueForReview = tools.filter((t) => {
    const last = lastReviewByTool.get(t.slug);
    if (!last) return t.tier === "MASTER";
    return nowSeconds - last > reviewMonths * 30 * 86400;
  });

  const masterCount = tools.filter((t) => t.tier === "MASTER").length;

  return (
    <>
      <PageHeader
        eyebrow="Ascend Software Lab"
        title="Software"
        description="Tools change. Concepts do not. Every tool page names the underlying principle as well as the interface, so the skill survives the tool being replaced."
        actions={
          <Link href="/software#stack-review" className="btn">
            Stack review
          </Link>
        }
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Master tier" value={masterCount} sub="Substantial practical training" />
          <Stat label="Total tools" value={tools.length} sub="Across four tiers" />
          <Stat
            label="Due for stack review"
            value={dueForReview.length}
            sub={`Reviewed every ${reviewMonths} months`}
            tone={dueForReview.length > 3 ? "warn" : undefined}
          />
          <Stat label="Reviews recorded" value={reviews.length} />
        </Grid>
      </Section>

      {TIER_ORDER.map((tier) => {
        const rows = tools.filter((t) => t.tier === tier);
        if (rows.length === 0) return null;
        const info = TIER_INFO[tier];
        return (
          <Section key={tier} title={info.title} description={info.blurb}>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {rows.map((tool) => {
                const scores = (tool.slug === "seo-research-suite" ? ["seo-content"] : [])
                  .concat([])
                  .map((s) => skillBySlug.get(s))
                  .filter(Boolean);
                const composite =
                  scores.length > 0
                    ? Math.round(
                        scores.reduce((a, s) => a + compositeMastery(s!.scores), 0) / scores.length,
                      )
                    : null;
                const last = lastReviewByTool.get(tool.slug);

                return (
                  <Link
                    key={tool.slug}
                    href={`/software/${tool.slug}`}
                    className="card card-pad card-hover block no-underline"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium">{tool.name}</p>
                        <p className="muted mt-0.5 text-xs">{tool.category}</p>
                      </div>
                      <span className={`badge badge-${info.tone}`}>{tier}</span>
                    </div>
                    <p className="lede mt-2 text-sm">{tool.tagline}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {composite != null ? <MasteryBadge score={composite} /> : null}
                      <span className="muted text-[0.7rem]">
                        {last ? `Reviewed ${formatDate(last)}` : "Never stack-reviewed"}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </Section>
        );
      })}

      <Section
        title="Stack review"
        description="Every three to six months, ask the same questions about each core tool. The answer is usually 'keep' — the point is that it becomes a decision instead of a default."
      >
        <div id="stack-review" className="card card-pad">
          <p className="text-sm font-medium">The six questions</p>
          <ol className="lede mt-3 space-y-1.5 text-sm">
            <li>1. Is this still the best tool for what Ascend actually does?</li>
            <li>2. Has the pricing changed in a way that affects margin?</li>
            <li>3. Has the functionality changed — gained or lost?</li>
            <li>4. Is there a better alternative now?</li>
            <li>5. Is the tool becoming unreliable?</li>
            <li>6. Is Ascend overly dependent on one vendor?</li>
          </ol>
          <p className="muted mt-4 text-xs">
            Record a review on any tool&apos;s page. Do not replace a tool because a review surfaced a concern —
            replace it because the concern outweighs the cost of migrating every client who depends on it.
          </p>
        </div>

        {reviews.length > 0 ? (
          <div className="table-wrap mt-3">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Tool</th>
                  <th scope="col">Still best?</th>
                  <th scope="col">Decision</th>
                  <th scope="col">Reviewed</th>
                  <th scope="col">Next due</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map(({ review, toolName }) => (
                  <tr key={review.id}>
                    <td>{toolName}</td>
                    <td>
                      <span
                        className={`badge ${review.stillBest === "yes" ? "badge-good" : review.stillBest === "no" ? "badge-danger" : "badge-warn"}`}
                      >
                        {review.stillBest}
                      </span>
                    </td>
                    <td>{review.decision}</td>
                    <td className="muted">{formatDate(review.reviewedAt)}</td>
                    <td className="muted">{formatDate(review.nextReviewAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </Section>
    </>
  );
}
