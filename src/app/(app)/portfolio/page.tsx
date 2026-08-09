import { EmptyState, Grid, PageHeader, Pill, Section, Stat, formatDate } from "@/components/ui";
import { deletePortfolioItem, addPortfolioItem } from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getPortfolio } from "@/lib/queries";

export const dynamic = "force-dynamic";

const KINDS = ["build", "case-study", "automation", "audit", "diagram", "sop", "document"];

export default async function PortfolioPage() {
  const user = await requireUser();
  const items = await getPortfolio(user.id);

  const fromLabs = items.filter((i) => i.sourceType === "lab").length;
  const caseStudies = items.filter((i) => i.kind === "case-study").length;
  const withMetrics = items.filter((i) => i.outcomeMetrics.trim().length > 0).length;

  return (
    <>
      <PageHeader
        eyebrow="Ascend Portfolio"
        title="Portfolio"
        description="Everything you can show a prospect. Submitted labs land here automatically; case studies with real numbers are what actually close deals."
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Items" value={items.length} />
          <Stat label="From labs" value={fromLabs} sub="Added automatically on submission" />
          <Stat label="Case studies" value={caseStudies} tone={caseStudies > 0 ? "good" : undefined} />
          <Stat
            label="With outcome metrics"
            value={withMetrics}
            sub="A case study without numbers is a testimonial"
            tone={withMetrics === 0 && items.length > 0 ? "warn" : undefined}
          />
        </Grid>
      </Section>

      <Section title="Add an item">
        <details className="card card-pad">
          <summary className="cursor-pointer text-sm font-medium">Record something new</summary>
          <form action={addPortfolioItem} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <label className="label" htmlFor="title">
                  Title
                </label>
                <input id="title" name="title" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="kind">
                  Kind
                </label>
                <select id="kind" name="kind" className="select" defaultValue="build">
                  {KINDS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="summary">
                Summary
              </label>
              <input id="summary" name="summary" className="input" placeholder="One sentence a stranger would understand." />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="url">
                  Live URL
                </label>
                <input id="url" name="url" className="input" placeholder="https://…" />
              </div>
              <div>
                <label className="label" htmlFor="repoUrl">
                  Repository
                </label>
                <input id="repoUrl" name="repoUrl" className="input" placeholder="https://github.com/…" />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="outcomeMetrics">
                Outcome metrics
              </label>
              <input
                id="outcomeMetrics"
                name="outcomeMetrics"
                className="input"
                placeholder="e.g. response time 9h → 40s; 31 additional jobs in 6 months"
              />
              <p className="muted mt-1.5 text-xs">
                Numbers with a baseline. Without one, no later improvement is provable.
              </p>
            </div>

            <div>
              <label className="label" htmlFor="body">
                Detail
              </label>
              <textarea id="body" name="body" className="textarea" />
            </div>

            <div>
              <label className="label" htmlFor="tags">
                Tags (comma separated)
              </label>
              <input id="tags" name="tags" className="input" placeholder="n8n, hubspot, trades" />
            </div>

            <button type="submit" className="btn btn-primary">
              Add to portfolio
            </button>
          </form>
        </details>
      </Section>

      <Section title="Portfolio">
        {items.length === 0 ? (
          <EmptyState
            title="Nothing recorded yet"
            body="Submit a lab and it appears here automatically, or add an item manually above."
          />
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="card card-pad">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <Pill tone={item.kind === "case-study" ? "good" : "muted"}>{item.kind}</Pill>
                      {item.sourceType !== "manual" ? <Pill tone="muted">from {item.sourceType}</Pill> : null}
                      <span className="muted text-xs">{formatDate(item.createdAt)}</span>
                    </div>
                    <h3 className="font-medium">{item.title}</h3>
                    {item.summary ? <p className="lede mt-1 text-sm">{item.summary}</p> : null}
                    {item.outcomeMetrics ? (
                      <p className="mt-2 text-sm font-medium text-[var(--good)]">{item.outcomeMetrics}</p>
                    ) : null}
                    {item.body ? <p className="lede mt-2 whitespace-pre-wrap text-sm">{item.body}</p> : null}
                    <div className="mt-2 flex flex-wrap gap-3 text-xs">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-text)] underline">
                          Live site ↗
                        </a>
                      ) : null}
                      {item.repoUrl ? (
                        <a href={item.repoUrl} target="_blank" rel="noopener noreferrer" className="text-[var(--accent-text)] underline">
                          Repository ↗
                        </a>
                      ) : null}
                    </div>
                    {(item.tags ?? []).length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(item.tags ?? []).map((t) => (
                          <span key={t} className="badge badge-muted">
                            {t}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <form
                    action={async () => {
                      "use server";
                      await deletePortfolioItem(item.id);
                    }}
                  >
                    <button type="submit" className="btn btn-ghost btn-sm">
                      Remove
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
