import Link from "next/link";
import { desc, eq } from "drizzle-orm";

import { db, clientProjects, marketInterviews, salesActivities } from "@/db";
import { KnowledgeGraph } from "@/components/KnowledgeGraph";
import { WeeklyReviewButton } from "@/components/WeeklyReviewButton";
import {
  EmptyState,
  Grid,
  MasteryBadge,
  PageHeader,
  Pill,
  Section,
  Stat,
  formatDate,
  formatRelative,
} from "@/components/ui";
import {
  addClientProject,
  addMarketInterview,
  addSalesActivity,
  deleteClientProject,
  deleteMarketInterview,
  deleteSalesActivity,
} from "@/lib/actions";
import { requireUser } from "@/lib/auth";
import { getGateStatuses } from "@/lib/gates";
import { compositeMastery } from "@/lib/mastery";
import {
  getBusinessSnapshot,
  getConfig,
  getPackages,
  getSkillGraph,
  getSkillMastery,
  getWeeklyReviews,
} from "@/lib/queries";
import { financeConfig, packageEconomics, currency } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const WTP_TONE: Record<string, string> = {
  none: "muted",
  curious: "muted",
  "would-pay": "warn",
  "asked-for-quote": "good",
};

export default async function ProgressPage() {
  const user = await requireUser();

  const [gates, snapshot, interviews, sales, clients, reviews, graph, skills, packages, config] =
    await Promise.all([
      getGateStatuses(user.id),
      getBusinessSnapshot(user.id),
      db
        .select()
        .from(marketInterviews)
        .where(eq(marketInterviews.userId, user.id))
        .orderBy(desc(marketInterviews.interviewedAt)),
      db
        .select()
        .from(salesActivities)
        .where(eq(salesActivities.userId, user.id))
        .orderBy(desc(salesActivities.occurredAt))
        .limit(30),
      db.select().from(clientProjects).where(eq(clientProjects.userId, user.id)),
      getWeeklyReviews(user.id, 6),
      getSkillGraph(),
      getSkillMastery(user.id),
      getPackages(),
      getConfig(),
    ]);

  const cfg = financeConfig(config);
  const econ = packages.map((p) => packageEconomics(p, cfg));

  // Interview pattern analysis — the point of recording ten of them.
  const industries = new Map<string, number>();
  const wtp = new Map<string, number>();
  for (const i of interviews) {
    if (i.industry) industries.set(i.industry, (industries.get(i.industry) ?? 0) + 1);
    wtp.set(i.willingnessToPay, (wtp.get(i.willingnessToPay) ?? 0) + 1);
  }
  const wordCounts = new Map<string, number>();
  for (const i of interviews) {
    for (const word of `${i.problems} ${i.bottlenecks}`
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 4)) {
      wordCounts.set(word, (wordCounts.get(word) ?? 0) + 1);
    }
  }
  const commonThemes = [...wordCounts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);

  const activeClients = clients.filter((c) => c.stage !== "offboarded");
  const won = sales.filter((s) => s.outcome === "won").length;
  const conversionRate = sales.length > 0 ? Math.round((won / sales.length) * 100) : 0;

  return (
    <>
      <PageHeader
        eyebrow="Ascend Progress"
        title="Business development"
        description="The commercial half of the platform: gates, market validation, sales activity, clients, and the weekly review that turns all of it into next week's priorities."
      />

      {/* Gates */}
      <Section
        id="gates"
        title="Gates"
        description="Nothing here is self-declared. Every requirement resolves to evidence stored elsewhere in the platform."
      >
        <div className="space-y-3">
          {gates.map((gate) => (
            <div key={gate.slug} className="card card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{gate.name}</h3>
                    <Pill tone={gate.passed ? "good" : "muted"}>
                      {gate.passed ? "Passed" : `${gate.metCount}/${gate.totalCount}`}
                    </Pill>
                  </div>
                  <p className="lede text-sm">{gate.description}</p>
                  {gate.unlocks ? (
                    <p className="muted mt-2 text-xs">
                      <span className="font-medium">Unlocks:</span> {gate.unlocks}
                    </p>
                  ) : null}
                </div>
                <p className="num shrink-0 text-xl font-semibold">{gate.pct}%</p>
              </div>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-[var(--accent-text)]">
                  {gate.totalCount} requirement{gate.totalCount === 1 ? "" : "s"}
                </summary>
                <ul className="mt-3 space-y-1.5">
                  {gate.requirements.map((r) => (
                    <li key={r.key} className="flex items-start gap-2.5 text-sm">
                      <span aria-hidden className={r.met ? "text-[var(--good)]" : "text-[var(--text-muted)]"}>
                        {r.met ? "●" : "○"}
                      </span>
                      <span className="min-w-0">
                        <span className={r.met ? "" : "muted"}>{r.label}</span>
                        <span className="muted block text-xs">{r.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ))}
        </div>
      </Section>

      {/* Market interviews */}
      <Section
        id="interviews"
        title="Market interviews"
        description="Ten real conversations is a Term 1 gate requirement. Record numbers, not impressions — patterns only emerge from consistent data."
      >
        <Grid cols={4}>
          <Stat
            label="Interviews recorded"
            value={`${interviews.length}/10`}
            tone={interviews.length >= 10 ? "good" : interviews.length > 0 ? "ok" : undefined}
          />
          <Stat label="Industries" value={industries.size} sub="Narrow beats broad" />
          <Stat
            label="Asked for a quote"
            value={wtp.get("asked-for-quote") ?? 0}
            sub="The only unambiguous demand signal"
            tone={(wtp.get("asked-for-quote") ?? 0) > 0 ? "good" : undefined}
          />
          <Stat label="Would pay" value={wtp.get("would-pay") ?? 0} sub="Stated, not proven" />
        </Grid>

        {commonThemes.length > 0 ? (
          <div className="card card-pad mt-3">
            <p className="eyebrow mb-2">Recurring language across interviews</p>
            <div className="flex flex-wrap gap-1.5">
              {commonThemes.map(([word, n]) => (
                <span key={word} className="badge badge-muted">
                  {word} <span className="num opacity-60">×{n}</span>
                </span>
              ))}
            </div>
            <p className="muted mt-3 text-xs">
              These are the words your prospects actually use. Reuse them verbatim in outreach and on the website
              — your own phrasing converts worse.
            </p>
          </div>
        ) : null}

        <details className="card card-pad mt-3">
          <summary className="cursor-pointer text-sm font-medium">+ Record an interview</summary>
          <form action={addMarketInterview} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="business">
                  Business
                </label>
                <input id="business" name="business" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="industry">
                  Industry
                </label>
                <input id="industry" name="industry" className="input" placeholder="plumbing, dental…" />
              </div>
              <div>
                <label className="label" htmlFor="contactRole">
                  Who you spoke to
                </label>
                <input id="contactRole" name="contactRole" className="input" placeholder="owner, office manager" />
              </div>
            </div>

            {[
              ["problems", "Problems they described", "In their words, not yours."],
              ["currentSystem", "Current system", "What they use now, however informal."],
              ["bottlenecks", "Bottlenecks", "Where the process actually breaks."],
              ["potentialSolution", "Potential Ascend solution", "What you would build, if anything."],
              ["objections", "Objections raised", "Including what they have already tried and abandoned."],
              ["costOfProblem", "Cost of the problem", "Frequency × loss rate × conversion × value, from their numbers."],
            ].map(([name, label, hint]) => (
              <div key={name}>
                <label className="label" htmlFor={name}>
                  {label}
                </label>
                <textarea id={name} name={name} className="textarea min-h-[4rem]" placeholder={hint} />
              </div>
            ))}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="willingnessToPay">
                  Willingness-to-pay signal
                </label>
                <select id="willingnessToPay" name="willingnessToPay" className="select" defaultValue="none">
                  <option value="none">No signal</option>
                  <option value="curious">Curious only</option>
                  <option value="would-pay">Said they would pay</option>
                  <option value="asked-for-quote">Asked for a quote</option>
                </select>
              </div>
              <div>
                <label className="label" htmlFor="tags">
                  Tags
                </label>
                <input id="tags" name="tags" className="input" placeholder="comma separated" />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="notes">
                Notes
              </label>
              <textarea id="notes" name="notes" className="textarea min-h-[4rem]" />
            </div>

            <button type="submit" className="btn btn-primary">
              Save interview
            </button>
          </form>
        </details>

        {interviews.length > 0 ? (
          <div className="mt-3 space-y-2">
            {interviews.map((i) => (
              <details key={i.id} className="card card-pad">
                <summary className="flex cursor-pointer flex-wrap items-center gap-2">
                  <span className="font-medium">{i.business}</span>
                  {i.industry ? <span className="badge badge-muted">{i.industry}</span> : null}
                  <span className={`badge badge-${WTP_TONE[i.willingnessToPay] ?? "muted"}`}>
                    {i.willingnessToPay.replace(/-/g, " ")}
                  </span>
                  <span className="muted ml-auto text-xs">{formatRelative(i.interviewedAt)}</span>
                </summary>
                <dl className="mt-3 space-y-2 text-sm">
                  {[
                    ["Problems", i.problems],
                    ["Current system", i.currentSystem],
                    ["Bottlenecks", i.bottlenecks],
                    ["Potential solution", i.potentialSolution],
                    ["Objections", i.objections],
                    ["Cost of problem", i.costOfProblem],
                    ["Notes", i.notes],
                  ]
                    .filter(([, v]) => String(v).trim().length > 0)
                    .map(([label, value]) => (
                      <div key={String(label)}>
                        <dt className="eyebrow">{label}</dt>
                        <dd className="lede mt-0.5 whitespace-pre-wrap">{value}</dd>
                      </div>
                    ))}
                </dl>
                <form
                  action={async () => {
                    "use server";
                    await deleteMarketInterview(i.id);
                  }}
                  className="mt-3"
                >
                  <button type="submit" className="btn btn-ghost btn-sm">
                    Delete
                  </button>
                </form>
              </details>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No interviews recorded"
            body="Ten real conversations with businesses in your ICP. Ask about the past, never mention your solution, and end each one with a number."
          />
        )}
      </Section>

      {/* Sales */}
      <Section id="sales" title="Sales activity" description="Every prospecting action, logged. Activity without a next step is a hobby.">
        <Grid cols={4}>
          <Stat label="Actions logged" value={snapshot.salesActivities} />
          <Stat label="Won" value={won} tone={won > 0 ? "good" : undefined} />
          <Stat label="Conversion" value={`${conversionRate}%`} sub="Of logged actions" />
          <Stat
            label="Pipeline value"
            value={currency(sales.filter((s) => s.outcome === "pending" || s.outcome === "meeting").reduce((a, s) => a + s.valueSetup, 0))}
            sub="Open opportunities"
          />
        </Grid>

        <details className="card card-pad mt-3">
          <summary className="cursor-pointer text-sm font-medium">+ Log an action</summary>
          <form action={addSalesActivity} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="prospect">
                  Prospect
                </label>
                <input id="prospect" name="prospect" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="type">
                  Action
                </label>
                <select id="type" name="type" className="select" defaultValue="cold-email">
                  {["research", "cold-email", "cold-call", "dm", "referral", "follow-up", "discovery", "proposal", "negotiation", "close"].map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ),
                  )}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="outcome">
                  Outcome
                </label>
                <select id="outcome" name="outcome" className="select" defaultValue="pending">
                  {["pending", "no-response", "replied", "meeting", "won", "lost"].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="label" htmlFor="valueSetup">
                  Setup value ($)
                </label>
                <input id="valueSetup" name="valueSetup" type="number" className="input" defaultValue={0} />
              </div>
              <div>
                <label className="label" htmlFor="valueMonthly">
                  Monthly ($)
                </label>
                <input id="valueMonthly" name="valueMonthly" type="number" className="input" defaultValue={0} />
              </div>
              <div>
                <label className="label" htmlFor="nextStep">
                  Next step
                </label>
                <input id="nextStep" name="nextStep" className="input" placeholder="Call Thursday" />
              </div>
              <div>
                <label className="label" htmlFor="nextStepAt">
                  When
                </label>
                <input id="nextStepAt" name="nextStepAt" type="date" className="input" />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="salesNotes">
                Notes
              </label>
              <textarea id="salesNotes" name="notes" className="textarea min-h-[4rem]" />
            </div>

            <button type="submit" className="btn btn-primary">
              Log action
            </button>
          </form>
        </details>

        {sales.length > 0 ? (
          <div className="table-wrap mt-3">
            <table className="data">
              <thead>
                <tr>
                  <th scope="col">Prospect</th>
                  <th scope="col">Action</th>
                  <th scope="col">Outcome</th>
                  <th scope="col">Next step</th>
                  <th scope="col">When</th>
                  <th scope="col" />
                </tr>
              </thead>
              <tbody>
                {sales.map((sa) => (
                  <tr key={sa.id}>
                    <td>{sa.prospect}</td>
                    <td className="muted">{sa.type}</td>
                    <td>
                      <span
                        className={`badge ${sa.outcome === "won" ? "badge-good" : sa.outcome === "lost" ? "badge-danger" : sa.outcome === "meeting" ? "badge-ok" : "badge-muted"}`}
                      >
                        {sa.outcome}
                      </span>
                    </td>
                    <td className="muted">
                      {sa.nextStep || "—"}
                      {sa.nextStepAt ? ` (${formatDate(sa.nextStepAt)})` : ""}
                    </td>
                    <td className="muted">{formatRelative(sa.occurredAt)}</td>
                    <td>
                      <form
                        action={async () => {
                          "use server";
                          await deleteSalesActivity(sa.id);
                        }}
                      >
                        <button type="submit" className="btn btn-ghost btn-sm">
                          ✕
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="No sales activity" body="Log every outreach action, discovery call and proposal. Patterns only appear once there is data." />
        )}
      </Section>

      {/* Clients */}
      <Section
        id="clients"
        title="Clients"
        description="Real engagements. The first paying client milestone comes after Technical Client Ready — not after every certification."
      >
        <Grid cols={4}>
          <Stat label="Active clients" value={activeClients.length} />
          <Stat label="MRR" value={currency(snapshot.mrr)} tone={snapshot.mrr > 0 ? "good" : undefined} />
          <Stat
            label="Client concentration"
            value={`${Math.round(snapshot.concentration * 100)}%`}
            sub={snapshot.concentration > 0.25 ? "Above the 25% risk limit" : "Within limits"}
            tone={snapshot.concentration > 0.25 ? "warn" : "good"}
          />
          <Stat
            label="First paying client"
            value={snapshot.hasFirstPayingClient ? "Yes" : "Not yet"}
            tone={snapshot.hasFirstPayingClient ? "good" : undefined}
          />
        </Grid>

        <details className="card card-pad mt-3">
          <summary className="cursor-pointer text-sm font-medium">+ Add a client</summary>
          <form action={addClientProject} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="clientName">
                  Client
                </label>
                <input id="clientName" name="clientName" className="input" required />
              </div>
              <div>
                <label className="label" htmlFor="clientIndustry">
                  Industry
                </label>
                <input id="clientIndustry" name="industry" className="input" />
              </div>
              <div>
                <label className="label" htmlFor="packageSlug">
                  Package
                </label>
                <select id="packageSlug" name="packageSlug" className="select" defaultValue="">
                  <option value="">Custom</option>
                  {packages.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <div>
                <label className="label" htmlFor="setupFee">
                  Setup fee ($)
                </label>
                <input id="setupFee" name="setupFee" type="number" className="input" defaultValue={0} />
              </div>
              <div>
                <label className="label" htmlFor="monthly">
                  Monthly ($)
                </label>
                <input id="monthly" name="monthly" type="number" className="input" defaultValue={0} />
              </div>
              <div>
                <label className="label" htmlFor="estimatedHours">
                  Estimated hours
                </label>
                <input id="estimatedHours" name="estimatedHours" type="number" className="input" defaultValue={0} />
              </div>
              <div>
                <label className="label" htmlFor="stage">
                  Stage
                </label>
                <select id="stage" name="stage" className="select" defaultValue="scoped">
                  {["scoped", "contracted", "onboarding", "building", "qa", "launched", "supporting", "offboarded"].map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="services">
                Services (comma separated)
              </label>
              <input id="services" name="services" className="input" placeholder="website, crm, automation" />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isFirstPayingClient" />
              This is Ascend&apos;s first paying client
            </label>

            <div>
              <label className="label" htmlFor="clientNotes">
                Notes
              </label>
              <textarea id="clientNotes" name="notes" className="textarea min-h-[4rem]" />
            </div>

            <button type="submit" className="btn btn-primary">
              Add client
            </button>
          </form>
        </details>

        {clients.length > 0 ? (
          <div className="mt-3 space-y-2">
            {clients.map((c) => {
              const effectiveRate =
                c.actualHours > 0 ? (c.setupFee + c.monthly * 12) / c.actualHours : null;
              return (
                <div key={c.id} className="card card-pad">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <p className="font-medium">{c.clientName}</p>
                        <Pill tone={c.stage === "launched" || c.stage === "supporting" ? "good" : "muted"}>
                          {c.stage}
                        </Pill>
                        {c.isFirstPayingClient ? <Pill tone="accent">First paying client</Pill> : null}
                      </div>
                      <p className="muted text-sm">
                        {currency(c.setupFee)} setup + {currency(c.monthly)}/mo
                        {c.estimatedHours > 0 ? ` · est ${c.estimatedHours}h` : ""}
                        {c.actualHours > 0 ? ` · actual ${c.actualHours}h` : ""}
                        {effectiveRate != null ? ` · ${currency(effectiveRate)}/hr effective (year one)` : ""}
                      </p>
                      {c.notes ? <p className="lede mt-2 text-sm">{c.notes}</p> : null}
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await deleteClientProject(c.id);
                      }}
                    >
                      <button type="submit" className="btn btn-ghost btn-sm">
                        Remove
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No clients recorded" body="Add an engagement here once it is scoped — tracking actual hours against estimates is how you learn your real effective rate." />
        )}
      </Section>

      {/* Package economics */}
      <Section
        title="Package economics"
        description="Live from your editable assumptions. Change a number in Settings and every check here updates."
        actions={
          <Link href="/settings" className="btn btn-sm">
            Edit assumptions
          </Link>
        }
      >
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Package</th>
                <th scope="col">Price</th>
                <th scope="col">Cost floor</th>
                <th scope="col">Min price</th>
                <th scope="col">Retainer profit</th>
                <th scope="col">Effective rate</th>
                <th scope="col">Checks</th>
              </tr>
            </thead>
            <tbody>
              {econ.map((e) => (
                <tr key={e.slug}>
                  <td>{e.name}</td>
                  <td className="num">
                    {currency(e.setupFee)} + {currency(e.monthlyFee)}/mo
                  </td>
                  <td className="num">{currency(e.costFloor)}</td>
                  <td className="num">{currency(e.minimumPrice)}</td>
                  <td className="num">{currency(e.retainerGrossProfit)}/mo</td>
                  <td className="num">{currency(e.effectiveHourlyRate)}/hr</td>
                  <td>
                    <span className="flex flex-wrap gap-1">
                      <span className={`badge ${e.passesCostFloor ? "badge-good" : "badge-danger"}`}>floor</span>
                      <span className={`badge ${e.passesSupportCheck ? "badge-good" : "badge-danger"}`}>support</span>
                      <span className={`badge ${e.passesRateFloor ? "badge-good" : "badge-warn"}`}>rate</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted mt-2 text-xs">
          A failing check is not a bug — it is the finding. Reduce delivery hours through templates, raise the
          price, or cut the scope.
        </p>
      </Section>

      {/* Weekly review */}
      <Section
        id="weekly"
        title="Weekly review"
        description="Hours, lessons, assessments, practical work, market conversations and revision compliance — then next week's priorities."
        actions={<WeeklyReviewButton />}
      >
        {reviews.length === 0 ? (
          <EmptyState
            title="No weekly review yet"
            body="Generate one at the end of each week. It reads your actual activity rather than asking you how you feel it went."
          />
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="card card-pad">
                <p className="eyebrow mb-3">Week beginning {formatDate(r.weekStart)}</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {Object.entries(r.stats ?? {}).map(([k, v]) => (
                    <div key={k}>
                      <p className="num text-lg font-semibold">{v}</p>
                      <p className="muted text-[0.7rem] capitalize">{k.replace(/([A-Z])/g, " $1").toLowerCase()}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="eyebrow mb-1.5">Strengths</p>
                    <ul className="space-y-1">
                      {(r.strengths ?? []).map((x, i) => (
                        <li key={i} className="text-sm text-[var(--good)]">
                          ✓ {x}
                        </li>
                      ))}
                      {(r.strengths ?? []).length === 0 ? <li className="muted text-sm">—</li> : null}
                    </ul>
                  </div>
                  <div>
                    <p className="eyebrow mb-1.5">Weak areas</p>
                    <ul className="space-y-1">
                      {(r.weaknesses ?? []).map((x, i) => (
                        <li key={i} className="text-sm text-[var(--warn)]">
                          ! {x}
                        </li>
                      ))}
                      {(r.weaknesses ?? []).length === 0 ? <li className="muted text-sm">—</li> : null}
                    </ul>
                  </div>
                  <div>
                    <p className="eyebrow mb-1.5">Next week</p>
                    <ol className="space-y-1">
                      {(r.priorities ?? []).map((x, i) => (
                        <li key={i} className="text-sm">
                          {i + 1}. {x}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Knowledge graph */}
      <Section
        id="graph"
        title="Knowledge graph"
        description="Skills feed other skills. API authentication practised in an n8n lab also raises the CRM, Voice AI and payments skills that depend on it — which is why the same concept is never taught as three unrelated subjects."
      >
        <KnowledgeGraph
          nodes={graph.nodes.map((n) => {
            const m = skills.find((s) => s.slug === n.slug);
            return {
              slug: n.slug,
              title: n.title,
              category: n.category,
              description: n.description,
              mastery: m ? compositeMastery(m.scores) : 0,
              samples: m?.samples ?? 0,
            };
          })}
          edges={graph.edges.map((e) => ({
            from: graph.nodes.find((n) => n.id === e.from)?.slug ?? "",
            to: graph.nodes.find((n) => n.id === e.to)?.slug ?? "",
            label: e.label,
          }))}
        />
      </Section>

      <Section title="Skill mastery">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {skills
            .filter((s) => s.samples > 0)
            .sort((a, b) => a.composite - b.composite)
            .map((s) => (
              <div key={s.slug} className="card card-pad">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{s.title}</p>
                    <p className="muted text-xs">{s.category}</p>
                  </div>
                  <MasteryBadge score={s.composite} samples={s.samples} />
                </div>
              </div>
            ))}
        </div>
        {skills.every((s) => s.samples === 0) ? (
          <EmptyState title="No skill evidence yet" body="Skills accumulate evidence from quizzes, labs, certifications and simulator scenarios." />
        ) : null}
      </Section>
    </>
  );
}
