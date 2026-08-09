"use client";

import { useState, useTransition } from "react";

import { submitScenario } from "@/lib/actions";

type Outcome = {
  score: number;
  hits: string[];
  misses: string[];
  trapsTriggered: string[];
  strongAnswerPoints: string[];
  debrief: string;
  followUp: string;
};

export function ScenarioRunner({
  scenarioId,
  question,
  followUp,
}: {
  scenarioId: number;
  question: string;
  followUp: string;
}) {
  const [decision, setDecision] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (outcome) {
    return (
      <div className="space-y-4">
        <div className="card card-pad">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow">Score</p>
              <p className="num mt-1 text-3xl font-semibold">{outcome.score}%</p>
            </div>
            <span
              className={`badge ${outcome.score >= 80 ? "badge-good" : outcome.score >= 60 ? "badge-warn" : "badge-danger"}`}
            >
              {outcome.score >= 80
                ? "Handled well"
                : outcome.score >= 60
                  ? "Partially covered"
                  : "Significant gaps"}
            </span>
          </div>
        </div>

        {outcome.hits.length > 0 ? (
          <div className="card card-pad">
            <p className="eyebrow mb-2">Principles you covered</p>
            <ul className="space-y-1.5">
              {outcome.hits.map((h, i) => (
                <li key={i} className="text-sm text-[var(--good)]">
                  ✓ {h}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {outcome.misses.length > 0 ? (
          <div className="card card-pad">
            <p className="eyebrow mb-2">Principles you did not address</p>
            <ul className="space-y-1.5">
              {outcome.misses.map((m, i) => (
                <li key={i} className="muted text-sm">
                  ○ {m}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {outcome.trapsTriggered.length > 0 ? (
          <div className="callout callout-danger">
            <p className="callout-title">Traps your answer fell into</p>
            <ul className="space-y-1.5">
              {outcome.trapsTriggered.map((t, i) => (
                <li key={i} className="text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {outcome.strongAnswerPoints.length > 0 ? (
          <div className="card card-pad">
            <p className="eyebrow mb-2">What a strong answer does</p>
            <ul className="space-y-1.5">
              {outcome.strongAnswerPoints.map((p, i) => (
                <li key={i} className="text-sm">
                  · {p}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="callout callout-ascend">
          <p className="callout-title">Debrief</p>
          <p className="text-sm">{outcome.debrief}</p>
        </div>

        {outcome.followUp ? (
          <div className="callout callout-warning">
            <p className="callout-title">Follow-up</p>
            <p className="text-sm">{outcome.followUp}</p>
            <p className="muted mt-2 text-xs">
              Answer this one for yourself before you leave the page — the follow-up is usually where the real
              decision is.
            </p>
          </div>
        ) : null}

        <div className="flex gap-2">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setOutcome(null);
              setDecision("");
              setReasoning("");
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card card-pad">
      <h2 className="text-base font-semibold">{question}</h2>
      <p className="muted mt-1 text-sm">
        Both fields are scored. The reasoning carries the weight — a good decision with no reasoning tells you
        nothing about whether you would repeat it.
      </p>

      <div className="mt-5 space-y-4">
        <div>
          <label className="label" htmlFor="decision">
            Your decision
          </label>
          <textarea
            id="decision"
            className="textarea min-h-[5rem]"
            value={decision}
            onChange={(e) => setDecision(e.target.value)}
            placeholder="What you actually do, concretely and in order."
          />
        </div>

        <div>
          <label className="label" htmlFor="reasoning">
            Your reasoning
          </label>
          <textarea
            id="reasoning"
            className="textarea min-h-[10rem]"
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            placeholder="Why. What you traded off, what you considered and rejected, what you are uncertain about, and what would change your mind."
          />
        </div>
      </div>

      {error ? (
        <div className="callout callout-danger mt-4">
          <p className="text-sm">{error}</p>
        </div>
      ) : null}

      <button
        type="button"
        className="btn btn-primary mt-5"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError(null);
            const res = await submitScenario({ scenarioId, decision, reasoning });
            if (res.ok) {
              setOutcome({
                score: res.score,
                hits: res.hits,
                misses: res.misses,
                trapsTriggered: res.trapsTriggered,
                strongAnswerPoints: res.strongAnswerPoints,
                debrief: res.debrief,
                followUp: res.followUp,
              });
              window.scrollTo({ top: 0, behavior: "smooth" });
            } else {
              setError(res.error ?? "Could not submit.");
            }
          })
        }
      >
        {pending ? "Scoring…" : "Submit response"}
      </button>
      {followUp ? (
        <p className="muted mt-3 text-xs">This scenario has a follow-up question after you submit.</p>
      ) : null}
    </div>
  );
}
