import Link from "next/link";
import type { ReactNode } from "react";

import { BAND_TONE, type Band, bandFor, bandLabel } from "@/lib/mastery";

/* ------------------------------------------------------------------ */
/* Layout primitives                                                   */
/* ------------------------------------------------------------------ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <p className="eyebrow mb-1.5">{eyebrow}</p> : null}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{title}</h1>
        {description ? <div className="lede mt-2 max-w-3xl text-sm">{description}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function Section({
  id,
  title,
  description,
  actions,
  children,
  className = "",
}: {
  id?: string;
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`mb-8 scroll-mt-20 ${className}`}>
      {title ? (
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">{title}</h2>
            {description ? <p className="muted mt-0.5 text-[0.8125rem]">{description}</p> : null}
          </div>
          {actions}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Grid({ cols = 3, children }: { cols?: 2 | 3 | 4; children: ReactNode }) {
  const cls =
    cols === 2
      ? "sm:grid-cols-2"
      : cols === 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";
  return <div className={`grid grid-cols-1 gap-3 ${cls}`}>{children}</div>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="card card-pad text-center">
      <p className="font-medium">{title}</p>
      <p className="muted mx-auto mt-1.5 max-w-md text-sm">{body}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Data display                                                        */
/* ------------------------------------------------------------------ */

export function Stat({
  label,
  value,
  sub,
  tone,
  href,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: "good" | "ok" | "warn" | "danger";
  href?: string;
}) {
  const toneClass =
    tone === "good"
      ? "text-[var(--good)]"
      : tone === "ok"
        ? "text-[var(--ok)]"
        : tone === "warn"
          ? "text-[var(--warn)]"
          : tone === "danger"
            ? "text-[var(--danger)]"
            : "";

  const body = (
    <>
      <p className="eyebrow">{label}</p>
      <p className={`num mt-1.5 text-2xl font-semibold ${toneClass}`}>{value}</p>
      {sub ? <p className="muted mt-1 text-[0.75rem] leading-snug">{sub}</p> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className="card card-pad card-hover block no-underline">
        {body}
      </Link>
    );
  }
  return <div className="card card-pad">{body}</div>;
}

export function Bar({ value, tone }: { value: number; tone?: string }) {
  const colour =
    tone === "good"
      ? "var(--good)"
      : tone === "ok"
        ? "var(--ok)"
        : tone === "warn"
          ? "var(--warn)"
          : tone === "danger"
            ? "var(--danger)"
            : "var(--accent)";
  return (
    <div className="bar" role="presentation">
      <div className="bar-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: colour }} />
    </div>
  );
}

export function MasteryBadge({ score, samples = 1 }: { score: number | null | undefined; samples?: number }) {
  const band: Band = bandFor(score, samples);
  return (
    <span className={`badge badge-${BAND_TONE[band] === "muted" ? "muted" : BAND_TONE[band]}`}>
      {bandLabel(band)}
      {band !== "untested" && score != null ? ` · ${Math.round(score)}%` : ""}
    </span>
  );
}

export function ProgressRow({
  label,
  value,
  right,
  tone,
  href,
}: {
  label: ReactNode;
  value: number;
  right?: ReactNode;
  tone?: string;
  href?: string;
}) {
  const inner = (
    <>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-medium">{label}</span>
        <span className="num shrink-0 text-xs text-[var(--text-muted)]">{right ?? `${Math.round(value)}%`}</span>
      </div>
      <Bar value={value} tone={tone} />
    </>
  );
  if (href) {
    return (
      <Link href={href} className="card card-pad card-hover block no-underline">
        {inner}
      </Link>
    );
  }
  return <div className="card card-pad">{inner}</div>;
}

export function KeyValue({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-[var(--border)]">
      {items.map(([k, v]) => (
        <div key={k} className="flex items-start justify-between gap-4 py-2 first:pt-0 last:pb-0">
          <dt className="shrink-0 text-[0.8125rem] text-[var(--text-muted)]">{k}</dt>
          <dd className="text-right text-[0.8125rem] font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: string }) {
  return <span className={`badge${tone ? ` badge-${tone}` : ""}`}>{children}</span>;
}

export function LockedNotice({ title, body, triggers }: { title: string; body: string; triggers?: { label: string; met: boolean; detail: string }[] }) {
  return (
    <div className="card card-pad">
      <div className="flex items-start gap-3">
        <span aria-hidden className="text-lg">🔒</span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{title}</p>
          <p className="lede mt-1 text-sm">{body}</p>
          {triggers?.length ? (
            <ul className="mt-4 space-y-2">
              {triggers.map((t) => (
                <li key={t.label} className="flex items-start gap-2.5 text-sm">
                  <span aria-hidden className={t.met ? "text-[var(--good)]" : "text-[var(--text-muted)]"}>
                    {t.met ? "●" : "○"}
                  </span>
                  <span className="min-w-0">
                    <span className={t.met ? "" : "muted"}>{t.label}</span>
                    <span className="muted block text-xs">{t.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatDate(unixSeconds: number | null | undefined): string {
  if (!unixSeconds) return "—";
  return new Date(unixSeconds * 1000).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatRelative(unixSeconds: number | null | undefined): string {
  if (!unixSeconds) return "—";
  const diff = Math.floor(Date.now() / 1000) - unixSeconds;
  const abs = Math.abs(diff);
  const future = diff < 0;
  const unit =
    abs < 60
      ? "just now"
      : abs < 3600
        ? `${Math.floor(abs / 60)}m`
        : abs < 86400
          ? `${Math.floor(abs / 3600)}h`
          : abs < 2592000
            ? `${Math.floor(abs / 86400)}d`
            : `${Math.floor(abs / 2592000)}mo`;
  if (unit === "just now") return unit;
  return future ? `in ${unit}` : `${unit} ago`;
}
