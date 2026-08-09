import { PageHeader, Pill, Section } from "@/components/ui";
import { updateAllConfig, updatePackage } from "@/lib/actions";
import { aiConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { getConfig, getConfigRows, getPackages } from "@/lib/queries";
import { breakEven, currency, financeConfig, packageEconomics, percent } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const GROUP_LABEL: Record<string, string> = {
  finance: "Finance",
  capacity: "Capacity",
  quality: "Quality standards",
  operations: "Operations",
  study: "Study",
  general: "General",
};

export default async function SettingsPage() {
  const user = await requireUser();
  const [packages, configRows, config] = await Promise.all([getPackages(), getConfigRows(), getConfig()]);

  const cfg = financeConfig(config);
  const econ = packages.map((p) => packageEconomics(p, cfg));

  const groups = new Map<string, typeof configRows>();
  for (const row of configRows) {
    groups.set(row.group, [...(groups.get(row.group) ?? []), row]);
  }

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Assumptions and packages"
        description="Every pricing exercise, worked example and margin check in the platform reads from these numbers. Change a price here and the curriculum's calculations change with it — which is the point."
      />

      <Section
        title="Ascend packages"
        description="The real Essential, Growth and Partner packages. Delivery hours and support hours are estimates you should correct as you learn your actual numbers."
      >
        <div className="space-y-4">
          {packages.map((pkg) => {
            const e = econ.find((x) => x.slug === pkg.slug)!;
            const be = breakEven(e, cfg);
            return (
              <div key={pkg.id} className="card card-pad">
                <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{pkg.name}</h3>
                    <p className="lede mt-0.5 text-sm">{pkg.positioning}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Pill tone={e.passesCostFloor ? "good" : "danger"}>
                      cost floor {e.passesCostFloor ? "pass" : "fail"}
                    </Pill>
                    <Pill tone={e.passesSupportCheck ? "good" : "danger"}>
                      support {e.passesSupportCheck ? "pass" : "fail"}
                    </Pill>
                    <Pill tone={e.passesRateFloor ? "good" : "warn"}>
                      rate {e.passesRateFloor ? "pass" : "below floor"}
                    </Pill>
                  </div>
                </div>

                <form action={updatePackage.bind(null, pkg.id)} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {[
                      ["setupFee", "Setup fee ($)", pkg.setupFee],
                      ["monthlyFee", "Monthly ($)", pkg.monthlyFee],
                      ["deliveryHours", "Delivery hours", pkg.deliveryHours],
                      ["monthlySupportHours", "Support hrs/mo", pkg.monthlySupportHours],
                      ["softwareCostMonthly", "Software $/mo", pkg.softwareCostMonthly],
                      ["contractorCostPerHour", "Contractor $/hr", pkg.contractorCostPerHour],
                    ].map(([name, label, value]) => (
                      <div key={String(name)}>
                        <label className="label text-[0.7rem]" htmlFor={`${pkg.slug}-${name}`}>
                          {label}
                        </label>
                        <input
                          id={`${pkg.slug}-${name}`}
                          name={String(name)}
                          type="number"
                          step="0.5"
                          className="input"
                          defaultValue={Number(value)}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="label" htmlFor={`${pkg.slug}-positioning`}>
                      Positioning
                    </label>
                    <input
                      id={`${pkg.slug}-positioning`}
                      name="positioning"
                      className="input"
                      defaultValue={pkg.positioning}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save {pkg.name}
                  </button>
                </form>

                <div className="mt-5 border-t border-[var(--border)] pt-4">
                  <p className="eyebrow mb-3">Live economics</p>
                  <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    {[
                      ["Cost floor", currency(e.costFloor)],
                      ["Minimum price", currency(e.minimumPrice)],
                      ["Setup margin", percent(e.setupGrossMargin, 1)],
                      ["Retainer profit", `${currency(e.retainerGrossProfit)}/mo`],
                      ["Retainer margin", percent(e.retainerGrossMargin, 1)],
                      ["Year-one revenue", currency(e.yearOneRevenue)],
                      ["Effective rate", `${currency(e.effectiveHourlyRate)}/hr`],
                      ["Max clients at capacity", String(e.maxClientsAtCapacity)],
                      ["Break-even (business)", be.businessOnly === Infinity ? "—" : `${be.businessOnly} clients`],
                      ["Break-even (with income)", be.withIncome === Infinity ? "—" : `${be.withIncome} clients`],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="muted text-[0.7rem]">{label}</p>
                        <p className="num font-medium">{value}</p>
                      </div>
                    ))}
                  </div>
                  {!e.passesCostFloor ? (
                    <div className="callout callout-warning mt-4">
                      <p className="text-sm">
                        This package is priced below its cost floor at the current assumptions. Minimum price at a{" "}
                        {percent(cfg.targetGrossMargin)} target margin is {currency(e.minimumPrice)}. Reduce
                        delivery hours through templates, raise the price, or cut the scope.
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section
        title="Global assumptions"
        description="Used across the finance modules, the capacity model and the launch quality standard."
      >
        <form action={updateAllConfig} className="card card-pad space-y-5">
          {[...groups.entries()].map(([group, rows]) => (
            <div key={group}>
              <p className="eyebrow mb-2">{GROUP_LABEL[group] ?? group}</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((row) => (
                  <div key={row.key}>
                    <label className="label text-[0.75rem]" htmlFor={`cfg_${row.key}`}>
                      {row.label}
                      {row.unit ? <span className="muted"> ({row.unit})</span> : null}
                    </label>
                    <input
                      id={`cfg_${row.key}`}
                      name={`cfg_${row.key}`}
                      type="number"
                      step="any"
                      className="input"
                      defaultValue={typeof row.value === "number" ? row.value : 0}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button type="submit" className="btn btn-primary">
            Save assumptions
          </button>
        </form>
      </Section>

      <Section title="Account">
        <div className="card card-pad">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="muted">Name</dt>
              <dd className="font-medium">{user.name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="muted">Email</dt>
              <dd className="font-medium">{user.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="muted">Timezone</dt>
              <dd className="font-medium">{user.timezone}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="muted">AI Tutor</dt>
              <dd className="font-medium">
                {aiConfigured() ? (
                  <span className="badge badge-good">Connected</span>
                ) : (
                  <span className="badge badge-muted">Not configured</span>
                )}
              </dd>
            </div>
          </dl>
          {!aiConfigured() ? (
            <p className="muted mt-4 text-xs">
              Set <code>ANTHROPIC_API_KEY</code> in the environment to enable the AI Tutor, role-play simulations
              and exam mode. Everything else in the platform works without it.
            </p>
          ) : null}
        </div>
      </Section>
    </>
  );
}
