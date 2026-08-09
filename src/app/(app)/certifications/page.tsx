import Link from "next/link";

import { CertificationGateForm } from "@/components/CertificationGateForm";
import { Bar, Grid, PageHeader, Pill, Section, Stat } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getCertificationStatuses, getGateStatuses } from "@/lib/gates";

export const dynamic = "force-dynamic";

const GATE_ORDER = ["knowledge", "build", "failure", "client-scenario"] as const;

export default async function CertificationsPage() {
  const user = await requireUser();
  const [certs, gates] = await Promise.all([getCertificationStatuses(user.id), getGateStatuses(user.id)]);

  const earned = certs.filter((c) => c.certified).length;
  const mastery = gates.find((g) => g.slug === "ascend-business-mastery");

  return (
    <>
      <PageHeader
        eyebrow="Certification engine"
        title="Certifications"
        description="Every service certification runs the same four gates: Knowledge, Build, Failure & Troubleshooting, then Client Scenario. Passing the knowledge gate alone certifies nothing."
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Certified" value={`${earned}/${certs.length}`} tone={earned > 0 ? "ok" : undefined} />
          <Stat
            label="Gates passed"
            value={certs.reduce((a, c) => a + c.passedGates, 0)}
            sub={`of ${certs.reduce((a, c) => a + c.gates.length, 0)} total`}
          />
          <Stat
            label="Core graduation"
            value={mastery?.passed ? "Achieved" : `${mastery?.metCount ?? 0}/${mastery?.totalCount ?? 0}`}
            sub="ASCEND BUSINESS MASTERY"
            tone={mastery?.passed ? "good" : undefined}
          />
          <Stat label="Milestone gates" value={`${gates.filter((g) => g.passed).length}/${gates.length}`} href="/progress#gates" />
        </Grid>
      </Section>

      <Section title="Service certifications">
        <div className="space-y-3">
          {certs.map((cert) => (
            <div key={cert.slug} className="card card-pad">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{cert.name}</h2>
                    {cert.certified ? (
                      <Pill tone="good">Certified</Pill>
                    ) : (
                      <Pill tone="muted">
                        {cert.passedGates}/{cert.gates.length} gates
                      </Pill>
                    )}
                  </div>
                  <p className="lede text-sm">{cert.summary}</p>
                </div>
                <p className="num shrink-0 text-xl font-semibold">{cert.pct}%</p>
              </div>

              <div className="mt-4">
                <Bar value={cert.pct} tone={cert.certified ? "good" : undefined} />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {GATE_ORDER.map((key) => {
                  const gate = cert.gates.find((g) => g.key === key);
                  if (!gate) return null;
                  return (
                    <div
                      key={key}
                      className={`panel p-3 ${gate.passed ? "border-[var(--good)]" : ""}`}
                      style={gate.passed ? { borderColor: "var(--good)" } : undefined}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[0.8125rem] font-medium">{gate.title}</p>
                        <span aria-hidden className={gate.passed ? "text-[var(--good)]" : "muted"}>
                          {gate.passed ? "●" : "○"}
                        </span>
                      </div>
                      <p className="muted mt-1 text-[0.7rem] leading-snug">{gate.description}</p>
                      <p className="muted mt-2 text-[0.7rem]">
                        Pass mark {gate.passMark}%
                        {gate.attempts > 0 ? ` · best ${Math.round(gate.bestScore)}%` : " · not attempted"}
                      </p>
                      <ul className="muted mt-2 space-y-0.5 text-[0.68rem]">
                        {gate.requires.map((r, i) => (
                          <li key={i}>· {r}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-[var(--accent-text)]">Record a gate attempt</summary>
                <div className="mt-3">
                  <CertificationGateForm
                    certificationId={cert.id}
                    gates={cert.gates.map((g) => ({ key: g.key, title: g.title, passMark: g.passMark }))}
                  />
                </div>
              </details>

              <div className="mt-3 flex flex-wrap gap-2">
                {cert.moduleSlugs.map((m) => (
                  <Link key={m} href={`/quiz/module/${m}?mode=exam`} className="btn btn-sm">
                    Exam: {m.replace(/^t\d-m\d+-/, "").replace(/-/g, " ")}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="How certification works">
        <div className="callout callout-ascend">
          <p className="callout-title">Four gates, in order</p>
          <p className="text-sm">
            <strong>Knowledge</strong> proves you can explain it under exam conditions.{" "}
            <strong>Build</strong> proves you can make it work, with evidence in the portfolio.{" "}
            <strong>Failure</strong> proves you can diagnose and repair it from evidence rather than memory.{" "}
            <strong>Client scenario</strong> proves you can handle the commercial situation around it. A
            certification with three of four gates passed is not a certification — it is a gap you can name.
          </p>
        </div>
      </Section>
    </>
  );
}
