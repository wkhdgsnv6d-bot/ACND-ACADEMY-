"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

export type NavItem = {
  href: string;
  label: string;
  icon: string;
  badge?: number;
  locked?: boolean;
};

export function Shell({
  user,
  nav,
  children,
}: {
  user: { name: string; email: string };
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer whenever the route changes. Adjusting state during
  // render (rather than in an effect) avoids a second render pass with the
  // drawer still open over the new page.
  const [drawerPath, setDrawerPath] = useState(pathname);
  if (drawerPath !== pathname) {
    setDrawerPath(pathname);
    setOpen(false);
  }

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen">
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 lg:hidden">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden>{open ? "✕" : "☰"}</span>
        </button>
        <span className="truncate text-sm font-semibold tracking-tight">Ascend Business Mastery</span>
        <div className="ml-auto">
          <ThemeToggle compact />
        </div>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      ) : null}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[16.5rem] flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-[var(--border)] px-4">
          <span
            aria-hidden
            className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-[var(--accent)] text-[0.8rem] font-bold text-white"
          >
            A
          </span>
          <span className="truncate text-[0.9rem] font-semibold tracking-tight">Ascend Mastery</span>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Main">
          {nav.map((item) =>
            item.locked ? (
              <span key={item.href} className="nav-link" data-locked="true" title="Locked">
                <span aria-hidden className="w-4 shrink-0 text-center">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
                <span aria-hidden className="ml-auto text-xs">
                  🔒
                </span>
              </span>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="nav-link"
                data-active={isActive(item.href)}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                <span aria-hidden className="w-4 shrink-0 text-center">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
                {item.badge ? (
                  <span className="badge badge-accent ml-auto num">{item.badge > 99 ? "99+" : item.badge}</span>
                ) : null}
              </Link>
            ),
          )}
        </nav>

        <div className="shrink-0 border-t border-[var(--border)] p-3">
          <div className="mb-2 flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-[0.8125rem] font-medium">{user.name}</p>
              <p className="muted truncate text-[0.6875rem]">{user.email}</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex gap-1.5">
            <Link href="/settings" className="btn btn-sm flex-1">
              Settings
            </Link>
            <form action="/api/signout" method="post" className="flex-1">
              <button type="submit" className="btn btn-sm w-full">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-5 pb-16 pt-[4.5rem] lg:pl-[17.75rem] lg:pr-8 lg:pt-8">
        <div className="mx-auto max-w-6xl fade-in">{children}</div>
      </main>
    </div>
  );
}

/**
 * The chosen theme lives in localStorage, which an inline script in the document
 * head applies before first paint. Reading it through useSyncExternalStore keeps
 * React subscribed to that external store instead of syncing it in an effect, and
 * gives the server pass a defined "system" snapshot to render.
 */
type Theme = "system" | "dark" | "light";

let themeListeners: Array<() => void> = [];

function subscribeTheme(onChange: () => void) {
  themeListeners.push(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    themeListeners = themeListeners.filter((l) => l !== onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readTheme(): Theme {
  const stored = localStorage.getItem("ascend-theme");
  return stored === "dark" || stored === "light" ? stored : "system";
}

const readServerTheme = (): Theme => "system";

function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, readServerTheme);

  function apply(next: Theme) {
    if (next === "system") {
      localStorage.removeItem("ascend-theme");
      document.documentElement.removeAttribute("data-theme");
    } else {
      localStorage.setItem("ascend-theme", next);
      document.documentElement.setAttribute("data-theme", next);
    }
    for (const listener of themeListeners) listener();
  }

  const next = theme === "dark" ? "light" : theme === "light" ? "system" : "dark";
  const icon = theme === "dark" ? "🌙" : theme === "light" ? "☀️" : "◐";

  return (
    <button
      type="button"
      className={`btn btn-ghost ${compact ? "btn-sm" : "btn-sm"}`}
      onClick={() => apply(next)}
      aria-label={`Theme: ${theme}. Switch to ${next}.`}
      title={`Theme: ${theme}`}
    >
      <span aria-hidden>{icon}</span>
    </button>
  );
}
