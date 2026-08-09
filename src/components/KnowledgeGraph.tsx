"use client";

import { useMemo, useState } from "react";

type Node = {
  slug: string;
  title: string;
  category: string;
  description: string;
  mastery: number;
  samples: number;
};

type Edge = { from: string; to: string; label: string };

const CATEGORY_LABEL: Record<string, string> = {
  technical: "Technical",
  reliability: "Reliability",
  commercial: "Commercial",
  operational: "Operational",
  judgement: "Judgement",
};

/**
 * The graph is rendered as a focused view rather than a hairball: pick a skill
 * and see exactly what feeds it and what it feeds. With ~60 skills and ~85
 * edges, a force-directed blob would be decorative; this is readable.
 */
export function KnowledgeGraph({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [category, setCategory] = useState<string>("all");

  const bySlug = useMemo(() => new Map(nodes.map((n) => [n.slug, n])), [nodes]);

  const incoming = useMemo(
    () => (selected ? edges.filter((e) => e.to === selected) : []),
    [edges, selected],
  );
  const outgoing = useMemo(
    () => (selected ? edges.filter((e) => e.from === selected) : []),
    [edges, selected],
  );

  const degrees = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of edges) {
      map.set(e.from, (map.get(e.from) ?? 0) + 1);
      map.set(e.to, (map.get(e.to) ?? 0) + 1);
    }
    return map;
  }, [edges]);

  const categories = ["all", ...new Set(nodes.map((n) => n.category))];
  const visible = nodes
    .filter((n) => category === "all" || n.category === category)
    .sort((a, b) => (degrees.get(b.slug) ?? 0) - (degrees.get(a.slug) ?? 0));

  const node = selected ? bySlug.get(selected) : null;

  function tone(mastery: number, samples: number) {
    if (samples === 0) return "badge-muted";
    if (mastery >= 80) return "badge-good";
    if (mastery >= 70) return "badge-ok";
    if (mastery >= 50) return "badge-warn";
    return "badge-danger";
  }

  return (
    <div className="card card-pad">
      <div className="mb-4 flex flex-wrap gap-1.5">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`btn btn-sm ${category === c ? "btn-primary" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c === "all" ? "All" : CATEGORY_LABEL[c] ?? c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <p className="eyebrow mb-2">
            Skills {category !== "all" ? `· ${CATEGORY_LABEL[category] ?? category}` : ""}
          </p>
          <div className="scroll-x max-h-[26rem] overflow-y-auto pr-1">
            <ul className="space-y-1">
              {visible.map((n) => (
                <li key={n.slug}>
                  <button
                    type="button"
                    onClick={() => setSelected(n.slug === selected ? null : n.slug)}
                    className={`flex w-full items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-left text-sm transition-colors ${
                      selected === n.slug
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-transparent hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <span className="min-w-0 truncate">{n.title}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="muted num text-[0.65rem]">{degrees.get(n.slug) ?? 0} links</span>
                      <span className={`badge num ${tone(n.mastery, n.samples)}`}>
                        {n.samples === 0 ? "—" : Math.round(n.mastery)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          {node ? (
            <div>
              <div className="panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">{node.title}</h3>
                  <span className={`badge num ${tone(node.mastery, node.samples)}`}>
                    {node.samples === 0 ? "Untested" : `${Math.round(node.mastery)}%`}
                  </span>
                </div>
                <p className="lede mt-1.5 text-sm">{node.description}</p>
              </div>

              <div className="mt-3 space-y-3">
                <div>
                  <p className="eyebrow mb-1.5">Fed by ({incoming.length})</p>
                  {incoming.length === 0 ? (
                    <p className="muted text-sm">Nothing feeds this — it is a foundation skill.</p>
                  ) : (
                    <ul className="space-y-1">
                      {incoming.map((e, i) => {
                        const src = bySlug.get(e.from);
                        if (!src) return null;
                        return (
                          <li key={i}>
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-[var(--bg-hover)]"
                              onClick={() => setSelected(src.slug)}
                            >
                              <span aria-hidden className="muted text-xs">
                                ↑
                              </span>
                              <span className="min-w-0 flex-1 truncate">{src.title}</span>
                              <span className={`badge num ${tone(src.mastery, src.samples)}`}>
                                {src.samples === 0 ? "—" : Math.round(src.mastery)}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div>
                  <p className="eyebrow mb-1.5">Contributes to ({outgoing.length})</p>
                  {outgoing.length === 0 ? (
                    <p className="muted text-sm">This is a terminal skill — nothing depends on it.</p>
                  ) : (
                    <ul className="space-y-1">
                      {outgoing.map((e, i) => {
                        const dst = bySlug.get(e.to);
                        if (!dst) return null;
                        return (
                          <li key={i}>
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-[var(--bg-hover)]"
                              onClick={() => setSelected(dst.slug)}
                            >
                              <span aria-hidden className="text-xs text-[var(--accent)]">
                                ↓
                              </span>
                              <span className="min-w-0 flex-1 truncate">{dst.title}</span>
                              <span className={`badge num ${tone(dst.mastery, dst.samples)}`}>
                                {dst.samples === 0 ? "—" : Math.round(dst.mastery)}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                {node.samples === 0 && outgoing.length > 2 ? (
                  <div className="callout callout-warning">
                    <p className="text-sm">
                      This skill is untested and {outgoing.length} other skills depend on it. That is a gap worth
                      closing before the dependent work.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="panel flex h-full min-h-[12rem] items-center justify-center p-6 text-center">
              <p className="muted text-sm">
                Select a skill to see what feeds it and what depends on it.
                <br />
                {edges.length} connections across {nodes.length} skills.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
