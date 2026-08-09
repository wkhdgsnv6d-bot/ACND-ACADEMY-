"use client";

import { useState } from "react";

import { recordStackReview } from "@/lib/actions";

const QUESTIONS: { name: string; label: string; placeholder: string }[] = [
  {
    name: "pricingChanged",
    label: "Has the pricing changed?",
    placeholder: "New tiers, price rises, or a change that affects margin per client.",
  },
  {
    name: "functionalityChanged",
    label: "Has the functionality changed?",
    placeholder: "Features gained or removed since the last review.",
  },
  {
    name: "betterAlternative",
    label: "Is there a better alternative now?",
    placeholder: "Name it, and say what would have to be true to justify migrating.",
  },
  {
    name: "reliabilityConcerns",
    label: "Is it becoming unreliable?",
    placeholder: "Outages, breaking API changes, degraded support.",
  },
  {
    name: "vendorDependencyRisk",
    label: "Is Ascend overly dependent on this vendor?",
    placeholder: "How many clients would be affected if this disappeared tomorrow?",
  },
];

export function StackReviewForm({ toolId, toolName }: { toolId: number; toolName: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" className="btn" onClick={() => setOpen(true)}>
        Record a stack review for {toolName}
      </button>
    );
  }

  return (
    <form action={recordStackReview} className="card card-pad space-y-4">
      <input type="hidden" name="toolId" value={toolId} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="stillBest">
            Is this still the best tool for what Ascend does?
          </label>
          <select id="stillBest" name="stillBest" className="select" defaultValue="yes">
            <option value="yes">Yes</option>
            <option value="unsure">Unsure</option>
            <option value="no">No</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="decision">
            Decision
          </label>
          <select id="decision" name="decision" className="select" defaultValue="keep">
            <option value="keep">Keep</option>
            <option value="trial-alternative">Trial an alternative</option>
            <option value="reduce-dependency">Reduce dependency</option>
            <option value="replace">Replace</option>
          </select>
        </div>
      </div>

      {QUESTIONS.map((q) => (
        <div key={q.name}>
          <label className="label" htmlFor={q.name}>
            {q.label}
          </label>
          <textarea id={q.name} name={q.name} className="textarea min-h-[4.5rem]" placeholder={q.placeholder} />
        </div>
      ))}

      <div>
        <label className="label" htmlFor="notes">
          Notes
        </label>
        <textarea id="notes" name="notes" className="textarea min-h-[4.5rem]" />
      </div>

      <div className="callout callout-warning">
        <p className="text-sm">
          Do not replace a tool because a review surfaced a concern. Replace it because the concern outweighs the
          cost of migrating every client who depends on it.
        </p>
      </div>

      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary">
          Save review
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
