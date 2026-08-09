"use client";

import { useState, useTransition } from "react";

import { recordCertificationGate } from "@/lib/actions";

export function CertificationGateForm({
  certificationId,
  gates,
}: {
  certificationId: number;
  gates: { key: string; title: string; passMark: number }[];
}) {
  const [gate, setGate] = useState(gates[0]?.key ?? "knowledge");
  const [score, setScore] = useState(80);
  const [evidenceLabel, setEvidenceLabel] = useState("");
  const [evidenceValue, setEvidenceValue] = useState("");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<{ passed: boolean; passMark: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const selected = gates.find((g) => g.key === gate);

  return (
    <div className="panel space-y-3 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`gate-${certificationId}`}>
            Gate
          </label>
          <select
            id={`gate-${certificationId}`}
            className="select"
            value={gate}
            onChange={(e) => setGate(e.target.value)}
          >
            {gates.map((g) => (
              <option key={g.key} value={g.key}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`score-${certificationId}`}>
            Score ({score}%) — pass mark {selected?.passMark ?? 80}%
          </label>
          <input
            id={`score-${certificationId}`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor={`evlabel-${certificationId}`}>
            Evidence label
          </label>
          <input
            id={`evlabel-${certificationId}`}
            className="input"
            value={evidenceLabel}
            onChange={(e) => setEvidenceLabel(e.target.value)}
            placeholder="e.g. Exam attempt, Lab submission"
          />
        </div>
        <div>
          <label className="label" htmlFor={`evvalue-${certificationId}`}>
            Evidence reference
          </label>
          <input
            id={`evvalue-${certificationId}`}
            className="input"
            value={evidenceValue}
            onChange={(e) => setEvidenceValue(e.target.value)}
            placeholder="URL, repo, or attempt reference"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor={`notes-${certificationId}`}>
          Notes
        </label>
        <textarea
          id={`notes-${certificationId}`}
          className="textarea min-h-[5rem]"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="What you demonstrated, and honestly, what was shaky."
        />
      </div>

      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}

      {result ? (
        <div className={`callout ${result.passed ? "callout-note" : "callout-warning"}`}>
          <p className="text-sm">
            {result.passed
              ? `Gate passed at ${score}% (pass mark ${result.passMark}%). Skill mastery updated.`
              : `Recorded as a failed attempt — ${score}% is below the ${result.passMark}% pass mark. Attempts are kept; the record of what you could not do yet is useful.`}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        className="btn btn-primary btn-sm"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await recordCertificationGate({
              certificationId,
              gate: gate as "knowledge" | "build" | "failure" | "client-scenario",
              score,
              evidence: [{ label: evidenceLabel, value: evidenceValue }],
              notes,
            });
            if (res.ok) setResult({ passed: res.passed, passMark: res.passMark });
            else setError(res.error ?? "Could not record.");
          })
        }
      >
        {pending ? "Recording…" : "Record attempt"}
      </button>
    </div>
  );
}
