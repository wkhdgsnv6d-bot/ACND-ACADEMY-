import type { LessonBlock } from "@/db/schema";
import { Markdown } from "./Markdown";

const CALLOUT_LABEL: Record<string, string> = {
  note: "Note",
  warning: "Watch out",
  danger: "Critical",
  ascend: "Ascend",
};

const CALLOUT_ICON: Record<string, string> = {
  note: "◈",
  warning: "▲",
  danger: "●",
  ascend: "A",
};

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: LessonBlock }) {
  switch (block.kind) {
    case "prose":
      return <Markdown>{block.body}</Markdown>;

    case "callout":
      return (
        <div className={`callout callout-${block.tone}`}>
          <p className="callout-title">
            <span aria-hidden className="text-[0.7rem] opacity-70">
              {CALLOUT_ICON[block.tone]}
            </span>
            {block.title}
            <span className="sr-only"> ({CALLOUT_LABEL[block.tone]})</span>
          </p>
          <Markdown className="text-[0.9rem]">{block.body}</Markdown>
        </div>
      );

    case "diagram":
      return (
        <figure className="panel p-5">
          <figcaption className="eyebrow mb-4 text-center">{block.title}</figcaption>
          <div className="scroll-x">
            <div className="flow min-w-fit">
              {block.nodes.map((rank, i) => (
                <div key={i}>
                  <div className="flow-rank">
                    {rank.map((node, j) => (
                      <div key={j} className="flow-node">
                        {node}
                      </div>
                    ))}
                  </div>
                  {i < block.nodes.length - 1 ? (
                    <div className="flow-arrow" aria-hidden>
                      ↓
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          {block.caption ? (
            <p className="muted mt-4 text-center text-xs leading-relaxed">{block.caption}</p>
          ) : null}
        </figure>
      );

    case "table":
      return (
        <div>
          {block.title ? <p className="eyebrow mb-2">{block.title}</p> : null}
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case "code":
      return (
        <figure>
          <div className="scroll-x rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg-sunken)]">
            <pre className="p-4 text-[0.8125rem] leading-relaxed">
              <code>{block.body}</code>
            </pre>
          </div>
          {block.caption ? <figcaption className="muted mt-2 text-xs">{block.caption}</figcaption> : null}
        </figure>
      );

    default:
      return null;
  }
}
