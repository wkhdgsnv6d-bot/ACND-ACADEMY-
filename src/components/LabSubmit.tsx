"use client";

import { useState, useTransition } from "react";

import { saveLabSubmission } from "@/lib/actions";

const EVIDENCE_LABEL: Record<string, string> = {
  screenshot: "Screenshot (paste a link or describe it)",
  url: "Live URL",
  notes: "Notes",
  diagram: "Architecture diagram (link)",
  repo: "GitHub repository",
  config: "Configuration export or snippet",
  reflection: "Reflection",
  "client-feedback": "Client feedback",
};

export function LabSubmit({
  labId,
  evidenceTypes,
  existing,
}: {
  labId: number;
  evidenceTypes: string[];
  existing: {
    status: string;
    evidence: { type: string; label: string; value: string }[];
    reflection: string;
    whatBroke: string;
    howIFixedIt: string;
    selfScore: number | null;
  } | null;
}) {
  const [evidence, setEvidence] = useState<Record<string, string>>(() => {
    const seed: Record<string, string> = {};
    for (const t of evidenceTypes) seed[t] = "";
    for (const e of existing?.evidence ?? []) seed[e.type] = e.value;
    return seed;
  });
  const [reflection, setReflection] = useState(existing?.reflection ?? "");
  const [whatBroke, setWhatBroke] = useState(existing?.whatBroke ?? "");
  const [howIFixedIt, setHowIFixedIt] = useState(existing?.howIFixedIt ?? "");
  const [selfScore, setSelfScore] = useState(existing?.selfScore ?? 80);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [status, setStatus] = useState(existing?.status ?? "in-progress");
  const [pending, start] = useTransition();

  function save(nextStatus: "in-progress" | "submitted") {
    start(async () => {
      setMessage(null);
      const result = await saveLabSubmission({
        labId,
        status: nextStatus,
        evidence: Object.entries(evidence).map(([type, value]) => ({
          type,
          label: EVIDENCE_LABEL[type] ?? type,
          value,
        })),
        reflection,
        whatBroke,
        howIFixedIt,
        selfScore,
      });
      if (result.ok) {
        setStatus(nextStatus);
        setMessage({
          tone: "ok",
          text:
            nextStatus === "submitted"
              ? "Submitted. Mastery updated and the lab was added to your portfolio."
              : "Draft saved.",
        });
      } else {
        setMessage({ tone: "error", text: result.error ?? "Could not save." });
      }
    });
  }

  return (
    <section className="card card-pad" aria-labelledby="submission">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="submission" className="text-base font-semibold">
          Evidence
        </h2>
        <span className={`badge ${status === "submitted" || status === "passed" ? "badge-good" : "badge-warn"}`}>
          {status === "submitted" || status === "passed" ? "Submitted" : "In progress"}
        </span>
      </div>

      <div className="space-y-4">
        {evidenceTypes.map((type) => (
          <div key={type}>
            <label className="label" htmlFor={`ev-${type}`}>
              {EVIDENCE_LABEL[type] ?? type}
            </label>
            {type === "notes" || type === "reflection" || type === "config" ? (
              <textarea
                id={`ev-${type}`}
                className="textarea"
                value={evidence[type] ?? ""}
                onChange={(e) => setEvidence((prev) => ({ ...prev, [type]: e.target.value }))}
              />
            ) : (
              <input
                id={`ev-${type}`}
                className="input"
                value={evidence[type] ?? ""}
                onChange={(e) => setEvidence((prev) => ({ ...prev, [type]: e.target.value }))}
                placeholder={type === "url" || type === "repo" ? "https://…" : ""}
              />
            )}
          </div>
        ))}

        <hr className="divider" />

        <div>
          <label className="label" htmlFor="whatBroke">
            What broke?
          </label>
          <textarea
            id="whatBroke"
            className="textarea min-h-[5rem]"
            value={whatBroke}
            onChange={(e) => setWhatBroke(e.target.value)}
            placeholder="The symptom you saw — not the cause. Write it the way a client would describe it."
          />
        </div>

        <div>
          <label className="label" htmlFor="howIFixedIt">
            How did you diagnose and fix it?
          </label>
          <textarea
            id="howIFixedIt"
            className="textarea min-h-[5rem]"
            value={howIFixedIt}
            onChange={(e) => setHowIFixedIt(e.target.value)}
            placeholder="The evidence you used, the hypothesis you formed, and how you confirmed it before changing anything."
          />
        </div>

        <div>
          <label className="label" htmlFor="reflection">
            Reflection
          </label>
          <textarea
            id="reflection"
            className="textarea"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="What you'd do differently, what surprised you, and what you still don't understand. This is the part that's worth reading in six months."
          />
          <p className="muted mt-1.5 text-xs">Required to submit — at least a few real sentences.</p>
        </div>

        <div>
          <label className="label" htmlFor="selfScore">
            How well did you actually do this? ({selfScore}%)
          </label>
          <input
            id="selfScore"
            type="range"
            min={0}
            max={100}
            step={5}
            value={selfScore}
            onChange={(e) => setSelfScore(Number(e.target.value))}
            className="w-full"
          />
          <p className="muted mt-1 text-xs">
            This feeds your mastery score. Overrating yourself here only produces a dashboard that lies to you.
          </p>
        </div>
      </div>

      {message ? (
        <div className={`callout mt-4 ${message.tone === "ok" ? "callout-note" : "callout-danger"}`}>
          <p className="text-sm">{message.text}</p>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={pending} onClick={() => save("in-progress")}>
          Save draft
        </button>
        <button type="button" className="btn btn-primary" disabled={pending} onClick={() => save("submitted")}>
          {pending ? "Saving…" : status === "submitted" ? "Update submission" : "Submit lab"}
        </button>
      </div>
    </section>
  );
}
