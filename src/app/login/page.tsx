import { redirect } from "next/navigation";

import { db, users } from "@/db";
import { anyUserExists, createSession, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { isSeeded, seed } from "@/db/seed";

export const dynamic = "force-dynamic";

async function signIn(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    redirect("/login?error=invalid");
  }
  await createSession(user.id);
  redirect("/dashboard");
}

async function createAccount(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (await anyUserExists()) redirect("/login?error=exists");
  if (!name || !email || password.length < 10) redirect("/login?error=weak");

  const inserted = await db
    .insert(users)
    .values({ name, email, passwordHash: hashPassword(password) })
    .returning({ id: users.id });

  if (!(await isSeeded())) await seed();

  await createSession(inserted[0].id);
  redirect("/dashboard");
}

const ERRORS: Record<string, string> = {
  invalid: "That email and password combination was not recognised.",
  exists: "An account already exists on this platform.",
  weak: "Provide a name, an email, and a password of at least 10 characters.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const setup = !(await anyUserExists());
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-[26rem]">
        <div className="mb-8 text-center">
          <p className="eyebrow mb-2">Private learning platform</p>
          <h1 className="text-[1.7rem] font-semibold tracking-tight">Ascend Business Mastery</h1>
          <p className="lede mt-2 text-sm">
            {setup
              ? "Create the owner account to begin. This platform is for one person."
              : "Sign in to continue your training."}
          </p>
        </div>

        {error && ERRORS[error] ? (
          <div className="callout callout-danger mb-4">
            <p className="text-sm">{ERRORS[error]}</p>
          </div>
        ) : null}

        <form action={setup ? createAccount : signIn} className="card card-pad space-y-4">
          {setup ? (
            <div>
              <label className="label" htmlFor="name">
                Your name
              </label>
              <input id="name" name="name" className="input" required autoComplete="name" />
            </div>
          ) : null}

          <div>
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className="input"
              required
              autoComplete="email"
              autoFocus={!setup}
            />
          </div>

          <div>
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className="input"
              required
              minLength={setup ? 10 : undefined}
              autoComplete={setup ? "new-password" : "current-password"}
            />
            {setup ? (
              <p className="muted mt-1.5 text-xs">
                At least 10 characters. Use a generated password from your password manager — Module 13 will
                hold you to this standard with clients, so start here.
              </p>
            ) : null}
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full">
            {setup ? "Create account and load curriculum" : "Sign in"}
          </button>
        </form>

        <p className="muted mt-6 text-center text-xs">
          Learn → Build → Break → Fix → Explain → Sell → Deliver → Measure → Improve
        </p>
      </div>
    </main>
  );
}
