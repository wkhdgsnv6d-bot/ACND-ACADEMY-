import { redirect } from "next/navigation";

import { Shell, type NavItem } from "@/components/Shell";
import { getCurrentUser } from "@/lib/auth";
import { isTerm4Unlocked } from "@/lib/gates";
import { getDueCount } from "@/lib/queries";
import { isSeeded, seed } from "@/db/seed";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // Self-heal: a database that exists but has no curriculum is seeded on first
  // authenticated request rather than failing with empty pages.
  if (!(await isSeeded())) await seed();

  const [dueCount, term4] = await Promise.all([getDueCount(user.id), isTerm4Unlocked(user.id)]);

  const nav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: "◧" },
    { href: "/today", label: "Today's Study", icon: "▶" },
    { href: "/learn", label: "Learn", icon: "▤" },
    { href: "/revision", label: "Revision", icon: "↻", badge: dueCount },
    { href: "/labs", label: "Labs", icon: "⚙" },
    { href: "/projects", label: "Projects", icon: "◈" },
    { href: "/certifications", label: "Certifications", icon: "✦" },
    { href: "/software", label: "Software", icon: "▦" },
    { href: "/portfolio", label: "Portfolio", icon: "▣" },
    { href: "/simulator", label: "Business Simulator", icon: "◉" },
    { href: "/progress", label: "Ascend Progress", icon: "▲" },
    { href: "/tutor", label: "AI Tutor", icon: "✻" },
    {
      href: "/learn/term-4-ceo-future",
      label: "Term 4 · CEO",
      icon: "◇",
      locked: !term4.unlocked,
    },
    { href: "/admin", label: "Content Admin", icon: "✎" },
  ];

  return (
    <Shell user={{ name: user.name, email: user.email }} nav={nav}>
      {children}
    </Shell>
  );
}
