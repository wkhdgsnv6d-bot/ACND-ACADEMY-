# Ascend Business Mastery

A private, single-user learning platform built to take one person from beginner to
commercially competent at building, selling, operating and scaling **Ascend** — an
Australian AI automation, web development and digital systems agency.

This is not a course marketplace and not a school website. It is an internal operating
system for one operator's training, and it is built around a single principle:

> **Reading a lesson is not competence.** The platform tracks "I have read this" and
> "I can actually do this" as separate, unmixed facts.

---

## Running it

### In the browser (GitHub Codespaces)

No local install. From the repository on GitHub: **Code → Codespaces → Create
codespace on this branch**. The devcontainer installs dependencies, starts the
platform and forwards port 3000, so a tab opens on the running app. Works from
Safari, an iPad or a phone.

Note that every mutation here is a Server Action, and Next.js aborts those when the
browser's origin does not match the host it sees — which is exactly what a forwarded
`*.app.github.dev` URL does. `serverActions.allowedOrigins` in `next.config.ts`
permits it; removing those entries breaks sign-in with a 500.

To enable the AI Tutor, add `ANTHROPIC_API_KEY` as a Codespaces secret on the
repository rather than committing it.

### Locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Requires Node 20 or newer. `better-sqlite3` ships prebuilt binaries for macOS,
Windows and Linux, so no compiler toolchain is needed. Keep the terminal running —
`localhost:3000` only answers while the dev server is up.

On first boot the app creates a SQLite database at `data/ascend.db`, applies the
migrations in `drizzle/`, and seeds the curriculum. The first visit to `/login` shows a
one-time owner-account setup form. After that account exists, signup is closed — this
platform is for one person.

```bash
npm run build && npm start   # production
npm run typecheck            # tsc --noEmit
npm run seed                 # re-seed content (safe; see below)
npm run db:generate          # regenerate migrations after editing the schema
```

### Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | No | Enables the AI Tutor, role-play and exam mode. |

Everything except the AI Tutor works without a key; the tutor falls back to a scripted
offline reply that tells you what is missing. **No secrets are stored in source.** Put
the key in `.env.local`, which is gitignored along with `data/`.

---

## Structure

The four-term structure is frozen by design and must not be reorganised.

| Term | Focus | Certifications |
| --- | --- | --- |
| **1** | Foundation + Builder + Risk & Reliability | Website Development, CRM & Lead Management, AI Automation |
| **2** | Seller + Operator | SEO, AI Customer Service |
| **3** | Growth + Near-Term Scale | AI Receptionist / Voice AI |
| **4** | CEO / Future State — **optional, locked** | — |

Two rules encoded in the app, not just the copy:

- **The first paying client does not require SEO or AI Customer Service certification.**
  A website, CRM or automation client can be taken on as soon as the **Technical Client
  Ready** gate passes, which happens in Term 1. Market validation starts in Term 1 too.
- **Term 4 is visually locked** and is not required for core graduation. It unlocks only
  once ASCEND BUSINESS MASTERY is earned *and* the business has ≥10 active clients and
  ≥$8,000 MRR (`isTerm4Unlocked` in `src/lib/gates.ts`). Navigating to it while locked
  redirects to `/learn`. It is deliberately outline-level so it cannot become a
  distraction during early-stage work.

---

## How competence is measured

### Five mastery dimensions

Knowledge, Practical, Troubleshooting, Sales, Operations — scored separately, never
merged into one number by default. Bands: 0–49 Weak, 50–69 Developing, 70–79 Nearly
Competent, 80–89 Competent, 90–100 Strong.

The composite score weights practical ×2 and troubleshooting ×1.5, and then applies the
rule that makes the whole thing honest (`src/lib/mastery.ts`):

```ts
return round(Math.min(weighted, weakest + 15));
```

A composite can never sit more than 15 points above the weakest *tested* dimension. A
high multiple-choice score cannot hide weak practical ability.

### Gates, not lesson counts

Certifications resolve through four sequential gates — Knowledge → Build → Failure /
Troubleshooting → Client Scenario — evaluated against stored evidence rather than
progress percentages. The **Technical Client Ready** gate carries all 17 named
requirements from the spec. Requirement kinds (`certification`, `skill-mastery`,
`dimension`, `labs`, `project`, `gate`, `count`) are resolved in `src/lib/gates.ts`.

### Spaced repetition

An SM-2 variant on a fixed ladder: same day → 1 → 3 → 7 → 14 → 30 → 60 → 90 days, graded
Again / Hard / Good / Easy. "Again" drops to stage 0, records a lapse, lowers the ease
factor and re-shows the card in 10 minutes. See `src/lib/srs.ts`.

### Business simulator

Twelve scenarios requiring both a decision **and** its reasoning. Scoring rewards
principles and trade-offs rather than pretending one answer is objectively correct.

### Exam mode

The AI Tutor's exam mode cannot provide direct answers, and the system prompt explicitly
treats hypotheticals, "just checking my reasoning" and "a similar problem" as requests
for the answer, declining them the same way.

---

## Pricing is live, not hard-coded

The Essential / Growth / Partner packages and 14 global assumptions live in the database
and are editable at `/settings`. Every pricing exercise, worked example and margin check
reads from them, so **pricing exercises update automatically when Ascend changes its
prices**.

The finance engine (`src/lib/pricing.ts`) computes the minimum price correctly:

```ts
minimumPrice = costFloor / (1 - targetGrossMargin)   // not costFloor * (1 + margin)
```

It also computes break-even both with and without a living wage, and models the cost of
a client's problem as frequency × loss rate × conversion × value.

---

## Content management

Course content is **not** hard-coded into UI components. It is authored as structured
data under `src/content/` and seeded into the database, which then becomes the source of
truth. `/admin` edits lessons, question banks and flashcards in place.

Re-running the seed upserts by slug and **skips any row flagged `editedByUser`**, so your
edits survive content updates.

---

## Architecture

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 App Router, React 19, TypeScript strict |
| Styling | Tailwind CSS v4 with design tokens in `globals.css` |
| Data | Drizzle ORM + better-sqlite3, schema written to map 1:1 onto Postgres/Supabase |
| Auth | scrypt password hashing + DB-backed session cookies (httpOnly, sameSite lax) |
| AI | Anthropic SDK, streaming, prompt caching, graceful offline fallback |

```
src/
  content/    curriculum as data — terms, modules, lessons, labs, gates, scenarios
  db/         schema, connection, idempotent seeder
  lib/        srs · mastery · grading · pricing · gates · ai · actions · queries · auth
  components/ Shell, QuizEngine, ReviewSession, ScenarioRunner, KnowledgeGraph, TutorChat…
  app/        (app)/ authenticated routes · login · api/tutor · api/signout
```

Dark and light mode are both first-class: the light palette is defined on bare `:root`,
dark is redefined under `prefers-color-scheme` *and* under `[data-theme="dark"]`, with a
pre-paint script to avoid a flash. Markdown is rendered through a custom renderer that
emits React elements — no `dangerouslySetInnerHTML`, so there is no XSS surface.

---

## Safety principles the platform enforces

These are taught as rules and reflected in the product's behaviour:

Never blindly trust AI-generated code · Never expose client credentials · Never store
secrets in source · Never make unrealistic SEO promises · Never promise AI is infallible
· Never automate a process simply because it can be automated · Never accept work outside
demonstrated competence without appropriate help · Never hide production failures from
clients · Never manipulate ROI reporting · Never use client data irresponsibly · Never
confuse a successful demo with a production-ready system.

Payments are taught at the integration level only — **raw card details are never
handled directly**. The platform is not legal advice, and it teaches when professional
accounting advice is required.

Every 3–6 months the platform prompts a **Stack Review**. It does not automatically
recommend replacing tools; it teaches how to evaluate the decision.

---

## Content depth, stated honestly

- **Term 1** — 18 modules, ~85 lessons, the deepest treatment in the platform.
- **Terms 2–3** — complete structure, modules, labs, gates and certifications, with
  substantive but lighter lesson bodies than Term 1.
- **Term 4** — deliberately outline-level and locked, per the requirement not to be
  distracted by it during early-stage Ascend development.

Lesson bodies are meant to be extended through `/admin` as the business teaches you
things the curriculum did not.

---

## Verification

- `npm run build` — 28 routes compile.
- Unit tests over the four engines correctness depends on (SRS, grading, mastery,
  pricing): 37 checks passing.
- Playwright walkthrough: all routes 200, Term 4 lock redirects, no page or network
  errors, and the full loop — read → practise → cards scheduled → graded → quiz scored →
  lab submitted with mastery update and portfolio entry → simulator scored.

---

This platform is not optimised for finishing lessons quickly. It is optimised for real
Ascend business competence.
