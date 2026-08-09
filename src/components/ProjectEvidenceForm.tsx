"use client";

import { useState, useTransition } from "react";

import { addProjectEvidence } from "@/lib/actions";

const KINDS = ["notes", "url", "screenshot", "diagram", "repo", "config", "reflection", "client-feedback"];

export function ProjectEvidenceForm({ projectId, stage }: { projectId: number; stage: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("notes");
  const [url, setUrl] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!open) {
    return (
      <button type="button" className="btn btn-sm" onClick={() => setOpen(true)}>
        + Add evidence
      </button>
    );
  }

  return (
    <div className="panel space-y-3 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="label" htmlFor={`title-${stage}`}>
            Title
          </label>
          <input
            id={`title-${stage}`}
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What is this evidence?"
          />
        </div>
        <div>
          <label className="label" htmlFor={`kind-${stage}`}>
            Kind
          </label>
          <select
            id={`kind-${stage}`}
            className="select"
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="label" htmlFor={`url-${stage}`}>
          URL (optional)
        </label>
        <input
          id={`url-${stage}`}
          className="input"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://…"
        />
      </div>

      <div>
        <label className="label" htmlFor={`body-${stage}`}>
          Detail
        </label>
        <textarea
          id={`body-${stage}`}
          className="textarea"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What you did, what the result was, and any numbers that came out of it."
        />
      </div>

      {error ? <p className="text-sm text-[var(--danger)]">{error}</p> : null}

      <div className="flex gap-2">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              const result = await addProjectEvidence({ projectId, stage, kind, title, url, body });
              if (result.ok) {
                setTitle("");
                setUrl("");
                setBody("");
                setOpen(false);
              } else {
                setError(result.error ?? "Could not save.");
              }
            })
          }
        >
          {pending ? "Saving…" : "Save evidence"}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </div>
  );
}
