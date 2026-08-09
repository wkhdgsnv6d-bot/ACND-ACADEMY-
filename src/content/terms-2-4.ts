import type { LessonSeed, ModuleSeed, TermSeed } from "./types";
import { ascend, danger, flow, note, prose, table, warn } from "./types";

/**
 * TERMS 2-4.
 *
 * Term 1 is the frozen technical core and carries the deepest content. Terms
 * 2 and 3 carry full module and lesson structure with substantive content on
 * every lesson. Term 4 is deliberately outline-level: it stays locked until
 * real business milestones justify studying it, and the spec explicitly warns
 * against it distracting from early-stage Ascend work.
 */

/** Compact lesson builder — keeps authoring terse without losing structure. */
function lesson(
  slug: string,
  title: string,
  summary: string,
  opts: Omit<LessonSeed, "slug" | "title" | "summary">,
): LessonSeed {
  return { slug, title, summary, ...opts };
}

/* ==================================================================== */
/* TERM 2 — SELLER + OPERATOR                                           */
/* ==================================================================== */

const T2_SELLING: ModuleSeed = {
  slug: "t2-m1-selling",
  number: 1,
  title: "Selling When Ascend Is New",
  summary: "Credibility without a track record, prospecting, outreach and the discovery call.",
  outcome: "I can open conversations with strangers and run a discovery call that produces a scoped opportunity.",
  track: "seller",
  lessons: [
    lesson(
      "t2-m1-l1-credibility-without-proof",
      "Building credibility without fake social proof",
      "What you can honestly claim on day one, and what closes the gap.",
      {
        minutes: 25,
        objectives: [
          "List the credibility assets available before any client work",
          "Answer 'have you done this before?' honestly and well",
          "Identify claims that destroy trust when checked",
        ],
        blocks: [
          table(
            ["Available on day one", "Not available — do not fake it"],
            [
              ["A complete working demonstration system", "Client logos"],
              ["Detailed knowledge of their industry's process", "Testimonials"],
              ["A free, specific audit of their current setup", "'Trusted by 50+ businesses'"],
              ["Clear scope, pricing and a written guarantee of process", "Fabricated case studies"],
              ["Response speed that beats every competitor", "Invented years of experience"],
              ["Honesty about being early", "A team page with stock photos"],
            ],
          ),
          prose(
            "The strongest available substitute for proof is **specificity**. A stranger who says \"you're losing about twelve calls a week and here's what that costs you\" is more credible than one who says \"we've helped hundreds of businesses grow\" — because the first can be checked and the second cannot.",
          ),
          danger(
            "Fabricated proof is a business-ending risk",
            "Fake testimonials and invented client logos are discoverable, and in Australia misleading claims about your business carry real consequences under consumer law. They also fail the moment a prospect asks a follow-up question. Being early is not a weakness you need to hide; pretending otherwise is.",
          ),
        ],
        keyTerms: [
          ["Social proof", "Evidence that others have trusted you successfully."],
          ["Demonstration build", "A complete working system built to show capability."],
          ["Risk reversal", "Structuring an offer so the buyer carries less risk."],
        ],
        ascendExample:
          "Ascend's first outreach leads with a specific observation from a real test: \"I filled in your website form on Tuesday morning and haven't heard back — that's the third one this week where I've seen the same thing. Here's what it's probably costing you.\" No claim about past clients. Entirely checkable.",
        mistakes: [
          "Inventing testimonials or client counts",
          "Apologising for being new instead of offering specificity",
          "Leading with capability instead of an observation about their business",
        ],
        exercise:
          "Write your answer to 'have you done this before?' in under 40 words. Then build the risk-reversal offer you can genuinely stand behind for a first client — and check you could actually honour it.",
        summaryText:
          "Day-one credibility comes from a working demonstration, industry specificity, a free audit, clear scope and response speed. Fabricated proof is discoverable, legally risky and unnecessary.",
        topics: ["case-studies", "positioning"],
        cards: [
          { front: "Strongest substitute for social proof on day one", back: "Specificity — a checkable observation about their business beats an uncheckable claim about your history." },
        ],
        questions: [
          {
            slug: "q-t2-m1-l1-a",
            type: "multiple-choice",
            dimension: "sales",
            difficulty: 2,
            prompt: "Which is the strongest opening for a first-ever outreach email?",
            options: [
              "\"We're a trusted agency helping businesses grow with AI.\"",
              "\"I submitted an enquiry through your website on Tuesday and haven't had a reply — here's roughly what that's costing you each month.\"",
              "\"I'm new but I work hard and I'm cheap.\"",
              "\"We've helped hundreds of businesses like yours.\"",
            ],
            correct: 1,
            explanation:
              "It is specific, checkable, about them rather than you, and it demonstrates the problem rather than asserting expertise. It also requires no track record.",
            knowledgeCheck: true,
          },
        ],
      },
    ),
    lesson(
      "t2-m1-l2-prospecting",
      "Prospect research and building lead lists",
      "Finding 200 businesses that match the ICP, and knowing enough to earn a reply.",
      {
        minutes: 30,
        objectives: ["Build a qualified prospect list", "Research a prospect in under five minutes", "Prioritise by observable need"],
        blocks: [
          table(
            ["Source", "What you get"],
            [
              ["Google Maps by suburb and category", "Name, phone, website, review count and recency"],
              ["Trade association directories", "Verified, established businesses"],
              ["Businesses running Google Ads", "Proven willingness to spend on acquisition"],
              ["Local business Facebook groups", "Active operators and visible complaints"],
              ["Existing client referrals", "Highest conversion — ask from client one onward"],
            ],
          ),
          prose(
            "**Five-minute research** produces the one sentence that earns a reply: submit their enquiry form and time the response; call during business hours and note whether anyone answers; check review count and recency; check the site on a phone; check for online booking. Five checks, one observation, no guessing.",
          ),
          note(
            "Qualify before you contact",
            "A list of 200 unqualified businesses produces worse results than 40 qualified ones and costs far more effort. Score every prospect against the ICP before it enters the list — and record the disqualified ones too, so you never research them twice.",
          ),
        ],
        keyTerms: [
          ["Lead list", "A qualified set of prospects matching the ICP."],
          ["Trigger event", "An observable change making a prospect more likely to buy."],
          ["Qualification", "Filtering prospects before investing outreach effort."],
        ],
        ascendExample:
          "Ascend's list build: 60 plumbing businesses within 25km, scored on ICP criteria, each with a recorded form-response time and review count. 22 passed. Those 22 receive personalised outreach; the rest are archived with a reason.",
        mistakes: ["Building a huge unqualified list", "Researching after contacting", "No record of who was contacted and when"],
        exercise: "Build a qualified list of 40 prospects in one ICP sector. Record the five research checks for each. Score and prioritise.",
        summaryText: "Build small, qualified lists. Five minutes of research produces the specific observation that earns a reply. Record disqualifications so you never research the same business twice.",
        topics: ["prospect-research", "icp"],
        cards: [{ front: "The five-minute prospect research checks", back: "Form response time, phone answered, review count and recency, mobile site quality, online booking present." }],
        questions: [
          {
            slug: "q-t2-m1-l2-a",
            type: "explain",
            dimension: "sales",
            difficulty: 2,
            prompt: "Why is a list of 40 qualified prospects better than 200 unqualified ones?",
            rubric: [
              { point: "Personalisation is possible at 40, impossible at 200", weight: 3 },
              { point: "Unqualified prospects waste outreach effort and damage sender reputation", weight: 2 },
              { point: "Response rates on specific outreach are dramatically higher", weight: 3 },
            ],
            explanation:
              "Forty prospects can each receive a specific, checkable observation. Two hundred can only receive a template — which performs worse per contact and worse in total, while also risking your sender reputation.",
          },
        ],
      },
    ),
    lesson(
      "t2-m1-l3-outreach",
      "Cold email, cold calling, DMs and follow-up cadence",
      "Opening conversations without being a nuisance.",
      {
        minutes: 30,
        objectives: ["Write outreach that gets replies", "Handle a cold call opening", "Run a follow-up cadence that stops at the right point"],
        blocks: [
          prose(
            "**The four-part cold email:** a specific observation about their business; the cost implication in their terms; one sentence about what you do; one low-commitment ask. Under 120 words. No attachment, no calendar link in the first message, no paragraph about your values.",
          ),
          table(
            ["Channel", "Works when", "Cadence"],
            [
              ["Email", "You have a specific observation", "Day 0, 3, 7, 14, then stop"],
              ["Phone", "Trades and local services — they answer", "After email 1, then after email 3"],
              ["DM (Instagram/Facebook)", "The owner runs the page personally", "Once, then move to another channel"],
              ["Referral", "Always the best channel", "Ask every satisfied client at the 30-day mark"],
            ],
          ),
          prose(
            "**The cold call opening** that works with tradespeople: \"Hi, it's [name] — I'm not selling anything today, I just noticed something on your website and wanted to check whether you knew about it. Have you got 30 seconds?\" It is honest, it is short, and it earns the 30 seconds.",
          ),
          warn(
            "Stop at five touches",
            "Four to five contacts across two weeks, then stop and archive with a note. Continuing past that converts almost nobody and turns a future prospect into someone who blocks you. Add them to a quarterly re-touch list instead.",
          ),
        ],
        keyTerms: [["Cadence", "The planned sequence and timing of outreach attempts."], ["Touch", "One contact attempt."], ["Pattern interrupt", "An opening that breaks the expected sales-call script."]],
        ascendExample:
          "Ascend's email 1: \"Hi Dave — I filled in the enquiry form on your site on Tuesday morning and haven't heard back. I checked and it's going to an address that bounces. Based on your review volume you're probably getting 15-20 web enquiries a month, so that's potentially a few thousand dollars a month going nowhere. I fix this sort of thing for plumbing businesses. Worth a five-minute call?\"",
        mistakes: ["Generic templates", "Pitching the solution before establishing the problem", "Contacting eleven times", "No record of who was contacted when"],
        exercise: "Write your four-email sequence and your cold-call opener. Then role-play the call with the AI Tutor as a sceptical tradesperson, three times.",
        summaryText: "Lead with a specific observation, state the cost, one sentence on what you do, one low-commitment ask. Four to five touches over two weeks, then stop. Referrals beat every cold channel.",
        topics: ["cold-outreach", "prospect-research"],
        cards: [
          { front: "The four-part cold email", back: "Specific observation, cost implication, one sentence on what you do, one low-commitment ask. Under 120 words." },
          { front: "How many outreach touches before stopping?", back: "Four to five over two weeks, then archive and re-touch quarterly." },
        ],
        questions: [
          {
            slug: "q-t2-m1-l3-a",
            type: "sales-response",
            dimension: "sales",
            difficulty: 3,
            prompt: "You call a plumber. He answers with: \"Mate, I'm on a job, what do you want?\" What do you say?",
            rubric: [
              { point: "Respects the interruption and is brief", weight: 3 },
              { point: "Leads with a specific observation, not a pitch", weight: 3 },
              { point: "Offers to call back at a better time", weight: 2 },
              { point: "Does not launch into a script", weight: 2 },
            ],
            explanation:
              "Something like: \"No worries — 20 seconds. Your website form is going to a dead email address, thought you'd want to know. I'll text you the details and you can call me back if it's useful.\" You gave value, respected his time, and left a reason to call back.",
          },
        ],
      },
    ),
    lesson(
      "t2-m1-l4-discovery",
      "Discovery calls, process mapping and cost of problem",
      "The conversation that determines whether there is a deal, and what it is worth.",
      {
        minutes: 35,
        objectives: ["Run a structured discovery call", "Map the process and find the leak", "Quantify the problem in their numbers"],
        blocks: [
          flow("Discovery call structure", [["Frame (2 min)"], ["Their process (15 min)"], ["Where it breaks (10 min)"], ["Quantify (5 min)"], ["What they've tried (5 min)"], ["Next step (3 min)"]]),
          prose(
            "**Frame it explicitly at the start:** \"I'd like to spend most of this understanding how enquiries actually flow through your business. At the end I'll tell you honestly whether I think I can help, and if I can't I'll say so.\" That single sentence changes the dynamic from a pitch to a diagnosis — and the promise to say no is what makes the eventual yes credible.",
          ),
          prose(
            "Discovery uses the same non-leading, past-behaviour technique as Module 3 market interviews. The difference is the ending: an interview ends with a thank you, a discovery call ends with a proposed next step and a number.",
          ),
          ascend("Never quote on the discovery call", "You do not yet know the scope, and a number given in the room becomes the anchor for everything after. \"I'll put together a scoped proposal with a fixed price and send it Thursday\" is the correct answer, every time."),
        ],
        keyTerms: [["Discovery", "Structured investigation of a prospect's process and problems."], ["Process map", "A diagram of how work actually flows."], ["Anchor", "The first number mentioned, which shapes all subsequent negotiation."]],
        ascendExample:
          "A 40-minute discovery with an electrician produces: 3 capture points, no CRM, quotes tracked in a notebook, 40% of quotes never followed up, average quote $2,800, 18 quotes a month. Quantified leak: roughly $15,000/month. The proposal writes itself, in his numbers.",
        mistakes: ["Talking more than the prospect", "Quoting in the room", "Not quantifying, so the proposal has no anchor", "Not asking what they have already tried"],
        exercise: "Run three discovery calls — real or role-played with the AI Tutor. Produce a process map and a quantified cost for each. Log them in Sales Activity.",
        summaryText: "Frame the call as diagnosis, spend most of it on their process, find where it breaks, quantify it in their numbers, ask what they have tried, agree a next step. Never quote in the room.",
        topics: ["discovery-calls", "cost-of-problem", "problem-interviews"],
        cards: [
          { front: "Why frame a discovery call as a diagnosis?", back: "It changes the dynamic from pitch to consultation, and promising to say no if you can't help makes the eventual yes credible." },
          { front: "Why never quote on the discovery call?", back: "You don't know the scope yet, and the number becomes the anchor for everything afterwards." },
        ],
        questions: [
          {
            slug: "q-t2-m1-l4-a",
            type: "sales-response",
            dimension: "sales",
            difficulty: 3,
            prompt: "Twenty minutes into discovery the prospect says: \"Just give me a ballpark — what does something like this cost?\" What do you say?",
            rubric: [
              { point: "Does not give a number", weight: 3 },
              { point: "Explains why — scope not yet defined", weight: 2 },
              { point: "Gives a range for the category if pressed, framed as dependent on scope", weight: 2 },
              { point: "Commits to a specific date for the proposal", weight: 3 },
            ],
            explanation:
              "\"I don't want to guess and be wrong in either direction. Projects like this usually land between X and Y depending on what we include — let me finish understanding your setup and I'll send you a fixed price on Thursday.\" A range framed as scope-dependent is acceptable; a specific number is not.",
          },
        ],
      },
    ),
  ],
};

const T2_CLOSING: ModuleSeed = {
  slug: "t2-m2-proposals-closing",
  number: 2,
  title: "Proposals, Objections and Closing",
  summary: "Turning a discovery into a scoped proposal, handling the four real objections, and asking for the decision.",
  outcome: "I can write a proposal that closes and handle price pressure without discounting reflexively.",
  track: "seller",
  lessons: [
    lesson("t2-m2-l1-proposals", "Proposal structure", "The document that closes, in one page.", {
      minutes: 30,
      objectives: ["Write a proposal that a busy owner will read", "Bound scope with explicit exclusions", "Present price without apology"],
      blocks: [
        table(
          ["Section", "Content", "Length"],
          [
            ["The problem", "Their situation in their own words and numbers", "3-4 lines"],
            ["The outcome", "What changes, measurably", "3-4 lines"],
            ["What's included", "Specific deliverables", "Bulleted"],
            ["What's not included", "Explicit exclusions", "Bulleted — this section protects your margin"],
            ["Investment", "Setup and monthly, stated plainly", "2 lines"],
            ["Timeline", "Start, milestones, launch", "3 lines"],
            ["Next step", "One clear action", "1 line"],
          ],
        ),
        prose("One page. A busy owner will not read six. If a detail matters, it belongs in the scope of work attached to the contract — not in the document that has to be read on a phone between jobs."),
        warn("The exclusions section is the most valuable part", "Every unstated assumption becomes an argument later. Name: number of revision rounds, content supply responsibility, third-party subscription costs, what happens if the client's information is late, and what constitutes new work."),
      ],
      keyTerms: [["Scope", "The defined boundary of what is delivered."], ["Exclusion", "Explicitly stated work that is not included."], ["Investment", "The price, framed against the outcome."]],
      ascendExample: "Ascend's proposal opens with the client's own number: \"You're currently losing around 12 enquiries a month, worth roughly $5,600.\" Everything after that is measured against that figure — including the price, which then reads as small.",
      mistakes: ["Six-page proposals nobody reads", "No exclusions, so everything is included by default", "Apologising for the price", "No clear next step"],
      exercise: "Write a full proposal from one of your discovery calls. Include at least six explicit exclusions. Keep it to one page.",
      summaryText: "One page: problem in their numbers, measurable outcome, inclusions, explicit exclusions, price, timeline, one next step. The exclusions section protects the margin.",
      topics: ["proposal-structure", "scope-of-work"],
      cards: [
        { front: "Most valuable section of a proposal", back: "Exclusions. Every unstated assumption becomes an argument later." },
        { front: "How long should an Ascend proposal be?", back: "One page. A busy owner reads it on a phone between jobs." },
      ],
      questions: [
        {
          slug: "q-t2-m2-l1-a",
          type: "multi-select",
          dimension: "sales",
          difficulty: 3,
          prompt: "Which exclusions belong in an Ascend website + CRM + automation proposal?",
          options: ["Number of revision rounds included", "Content and image supply responsibility", "Third-party subscription costs", "The colour scheme", "Ongoing changes after launch"],
          correct: [0, 1, 2, 4],
          explanation: "Revisions, content supply, third-party costs and post-launch changes are the four classic sources of unpriced work. The colour scheme is a design decision, not a scope boundary.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t2-m2-l2-objections", "Objection handling and negotiation", "The four real objections, and trading scope instead of discounting.", {
      minutes: 30,
      objectives: ["Identify which of four objections is actually being raised", "Respond without immediately discounting", "Trade scope for price"],
      blocks: [
        table(
          ["Stated objection", "Usually means", "Response"],
          [
            ["\"It's too expensive\"", "I don't yet believe the return", "Return to their quantified number; offer a smaller first scope"],
            ["\"I need to think about it\"", "There's an unaddressed concern", "\"What's the part you're least sure about?\""],
            ["\"I need to talk to my partner\"", "Genuine, or a soft no", "Offer to join that conversation; give a one-page summary they can share"],
            ["\"We're happy with what we've got\"", "The cost of the status quo is invisible", "Point at the specific observed failure, not at their judgement"],
          ],
        ),
        danger("Never discount the same scope", "A discount tells the buyer the first price was arbitrary and invites another. It also destroys the margin that funds support. If the budget is genuinely lower, reduce the scope: fewer deliverables, phased delivery, or a smaller first project."),
        prose("**Negotiation is trading, not conceding.** Lower price for: a longer commitment, a case study and testimonial, an upfront full payment, a referral introduction, or a reduced scope. Every concession should buy something."),
      ],
      keyTerms: [["Objection", "A stated reason for not proceeding."], ["Concession", "Something given up in a negotiation."], ["Status quo bias", "Preference for doing nothing."]],
      ascendExample: "\"It's too expensive.\" → \"Compared to what — the twelve enquiries a month, or another quote?\" That question separates a budget problem from a value problem, and they need completely different responses.",
      mistakes: ["Discounting at the first objection", "Answering the stated objection instead of the real one", "Conceding without receiving anything", "Arguing with the prospect's judgement"],
      exercise: "Write your response to each of the four objections. Then run the AI Tutor's objection simulator five times and record where you conceded too early.",
      summaryText: "Diagnose which objection is really being raised. Never discount the same scope — reduce scope or trade the concession for a commitment, testimonial, upfront payment or referral.",
      topics: ["objections", "negotiation"],
      cards: [
        { front: "Why never discount the same scope?", back: "It signals the first price was arbitrary, invites another discount, and destroys the margin that funds support." },
        { front: "'It's too expensive' usually means what?", back: "I don't yet believe the return. Go back to their quantified number, or offer a smaller first scope." },
      ],
      questions: [
        {
          slug: "q-t2-m2-l2-a",
          type: "sales-response",
          dimension: "sales",
          difficulty: 4,
          prompt: "A prospect says: \"Your price is 40% higher than the other quote I got.\" How do you respond?",
          rubric: [
            { point: "Does not discount", weight: 3 },
            { point: "Asks what the other quote includes", weight: 3 },
            { point: "Identifies the likely scope difference — support, CRM, ownership, monitoring", weight: 2 },
            { point: "Offers a reduced scope option rather than a reduced price", weight: 2 },
            { point: "Does not disparage the competitor", weight: 2 },
          ],
          explanation:
            "Almost always a scope mismatch rather than a price problem. Ask what the other quote includes, lay the two side by side, and if the budget is genuinely fixed, offer a smaller first phase at your rate. Never match a price for a scope you have not seen.",
        },
      ],
    }),
    lesson("t2-m2-l3-closing", "Closing and the first paying client", "Asking for the decision, and the milestone that matters most.", {
      minutes: 25,
      objectives: ["Ask for a decision directly", "Structure the close so signing is easy", "Track the first paying client milestone"],
      blocks: [
        prose("Most lost deals are not lost — they are never asked for. After the proposal: \"Does this look like what you need? If so, I'll send the agreement and the deposit invoice today and we can start Monday.\" Direct, specific, and it assumes a decision rather than begging for one."),
        ascend(
          "The first paying client",
          "This milestone occurs **before** SEO or AI Customer Service certification. Once the Technical Client Ready gate is passed, a Website / CRM / Automation client can be acquired. Do not wait for more certifications — the first real client teaches more than the next two modules will.",
        ),
        note("Make signing frictionless", "Agreement and deposit invoice in the same message, e-signature, card or bank payment. Every additional step is a place the deal cools. A deal that needs a printer will not close."),
      ],
      keyTerms: [["Close", "Asking for and receiving the buying decision."], ["Friction", "Any step between the decision and the commitment."]],
      ascendExample: "Ascend's close: proposal Thursday, follow-up call Monday, agreement and 50% deposit invoice the same day, work starts Wednesday. Five days from proposal to started — because every step was prepared in advance.",
      mistakes: ["Never actually asking", "Sending the proposal and waiting silently", "Complicated signing process", "Waiting for more certifications before taking a suitable client"],
      exercise: "Write your closing sequence and prepare the agreement and invoice templates in advance so the close takes minutes. Then record your first real close attempt in Sales Activity.",
      summaryText: "Ask directly and assume a decision. Remove every step between yes and started. The first paying client comes after Technical Client Ready — not after every certification.",
      topics: ["negotiation", "pipelines"],
      cards: [
        { front: "When can Ascend take its first paying client?", back: "Once Technical Client Ready is passed. SEO and AI Customer Service certification are not prerequisites." },
        { front: "Most common reason a deal is lost", back: "Nobody asked for the decision." },
      ],
      questions: [
        {
          slug: "q-t2-m2-l3-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "You have passed Technical Client Ready and a plumbing business wants to buy a website + CRM + automation package. You have not yet earned SEO certification. What do you do?",
          options: ["Decline until SEO certified", "Take it — the certifications required for this scope are already held", "Take it but do the SEO anyway", "Refer it away"],
          correct: 1,
          explanation:
            "SEO is not in the scope being sold. Technical Client Ready plus Website/CRM/Automation competence is exactly the qualification for this work. Waiting is the mistake the Term 2 structure exists to prevent.",
          knowledgeCheck: true,
        },
      ],
    }),
  ],
};

const T2_OPERATOR: ModuleSeed = {
  slug: "t2-m3-operator",
  number: 3,
  title: "Operator: Contracts to Offboarding",
  summary: "Contracts, onboarding, project management, QA, launch, support, retention and offboarding.",
  outcome: "I can deliver a client engagement professionally from signature to case study.",
  track: "operator",
  lessons: [
    lesson("t2-m3-l1-contracts", "Contracts, scope of work and change requests", "The documents that prevent the argument.", {
      minutes: 30,
      objectives: ["Identify what a service agreement must cover", "Write a scope of work with exclusions", "Handle a change request profitably"],
      blocks: [
        table(
          ["Contract element", "Why it matters"],
          [
            ["Deliverables", "What exactly is being produced"],
            ["Exclusions", "What is not, stated explicitly"],
            ["Payment schedule", "Deposit, milestones, terms, late-payment position"],
            ["Change request process", "How new work is priced and approved"],
            ["Client responsibilities", "Content, access, approvals, and what happens when they are late"],
            ["Intellectual property and ownership", "Who owns the code, accounts and data at the end"],
            ["Termination", "Notice period and what happens to the work"],
            ["Limitation of liability", "Bounding your exposure"],
          ],
        ),
        warn("Get a real agreement", "Use a properly drafted service agreement — a lawyer-reviewed template is a modest one-off cost and is the correct answer here. This module builds awareness of what it must cover; it is not legal advice."),
        prose("**Change requests are revenue, not conflict.** \"Happy to add that — it's about three hours, so $X, and it pushes launch to the 14th. Want me to send a variation?\" Priced, timed, approved in writing. The alternative is doing it free, which trains the client to ask again."),
      ],
      keyTerms: [["Scope of work", "The detailed specification of deliverables."], ["Variation", "A priced, approved change to agreed scope."], ["Client responsibility", "Obligations on the client without which the project stalls."]],
      ascendExample: "Ascend's SOW lists deliverables, two revision rounds, content supply deadlines, and a clause that content more than 10 business days late moves the launch date. It has never caused an argument — because it was read and agreed before anyone was frustrated.",
      mistakes: ["Working without a signed agreement", "No change request process, so everything is free", "No client responsibilities, so delays are always your fault", "Ambiguous ownership"],
      exercise: "Draft your standard SOW template with deliverables, exclusions, client responsibilities and a change request process. Have it reviewed by a lawyer before the first client.",
      summaryText: "The agreement covers deliverables, exclusions, payment, change requests, client responsibilities, ownership, termination and liability. Change requests are priced, timed and approved in writing.",
      topics: ["scope-of-work", "change-requests"],
      cards: [{ front: "How should a change request be handled?", back: "Priced, with a timeline impact, approved in writing. Doing it free trains the client to ask again." }],
      questions: [
        {
          slug: "q-t2-m3-l1-a",
          type: "scenario",
          dimension: "operations",
          difficulty: 3,
          prompt: "Three weeks into a build the client asks for an online booking system that was not in scope. It is about 10 hours of work. What do you do?",
          rubric: [
            { point: "Does not simply absorb it", weight: 3 },
            { point: "Prices it as a variation with a timeline impact", weight: 3 },
            { point: "Gets written approval before starting", weight: 2 },
            { point: "Frames it positively rather than as a refusal", weight: 2 },
          ],
          explanation:
            "\"Great idea — that's about 10 hours, so $X, and it moves launch to the 21st. Want me to send a variation?\" Absorbing 10 hours once means absorbing it every time, on every project, forever.",
        },
      ],
    }),
    lesson("t2-m3-l2-onboarding-delivery", "Onboarding, project management and QA", "The first week, the middle, and the checklist before launch.", {
      minutes: 30,
      objectives: ["Run a structured onboarding", "Maintain a communication cadence", "Execute a launch QA checklist"],
      blocks: [
        flow("Delivery flow", [["Signed + deposit"], ["Onboarding call"], ["Access + credentials collected"], ["Build with weekly updates"], ["Client review on preview"], ["QA checklist"], ["Launch"], ["30-day check-in"]]),
        table(
          ["QA check", "Verify"],
          [
            ["Forms", "Submit each one; confirm storage, notification, CRM record and auto-reply"],
            ["Mobile", "Every page on a real phone, not a simulator"],
            ["Performance", "Lighthouse mobile against the Ascend standard"],
            ["Accessibility", "Labels, contrast, keyboard navigation, headings"],
            ["Tracking", "Conversion events fire and appear in analytics"],
            ["SSL and redirects", "HTTPS enforced, www/non-www consistent, no loops"],
            ["Email", "Test send in and out if DNS changed"],
            ["Automations", "Every workflow triggered once, end to end"],
            ["Failure paths", "Break one dependency and confirm graceful degradation"],
            ["Rollback", "Confirm the previous deployment is available"],
          ],
        ),
        note("Weekly updates prevent most client anxiety", "A three-line message every Friday — what was done, what is next, anything needed from them — eliminates the 'what's happening?' email and makes delays much easier to raise."),
      ],
      keyTerms: [["Onboarding", "The structured start of an engagement."], ["Cadence", "The agreed rhythm of communication."], ["QA checklist", "The verification performed before launch."]],
      ascendExample: "Ascend's onboarding call covers: who to contact, how updates work, what is needed from them and by when, access collection, and the launch date. Forty minutes, and it removes almost every later misunderstanding.",
      mistakes: ["No onboarding call, so expectations are never set", "Going quiet during the build", "Launching without testing failure paths", "No rollback confirmed before launch"],
      exercise: "Build your onboarding agenda and launch QA checklist. Run the full checklist against your capstone build and record the results as portfolio evidence.",
      summaryText: "Onboard with a structured call, communicate weekly, review on preview URLs, and run a launch QA checklist that includes failure paths and rollback availability.",
      topics: ["client-onboarding", "qa-launch"],
      cards: [
        { front: "What does a weekly client update contain?", back: "What was done, what is next, anything needed from them. Three lines, every Friday." },
        { front: "What must the launch QA include beyond the happy path?", back: "Failure paths — break a dependency and confirm graceful degradation — and confirmed rollback availability." },
      ],
      questions: [
        {
          slug: "q-t2-m3-l2-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "Which QA step is most often skipped and most often causes a post-launch incident?",
          options: ["Checking the logo is correct", "Testing what happens when a dependency fails", "Proofreading copy", "Checking the favicon"],
          correct: 1,
          explanation: "Happy-path testing is nearly always done. Failure-path testing rarely is, which is why the first production outage is also the first time anyone discovers the system loses leads.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t2-m3-l3-support-retention", "Support, reporting, retention and bad news", "The operate phase, done so it stays profitable.", {
      minutes: 30,
      objectives: ["Define a support model that protects margin", "Send a monthly report that retains the retainer", "Deliver bad news well"],
      blocks: [
        table(
          ["Support element", "Definition"],
          [
            ["Channels", "One primary channel — not four"],
            ["Hours", "Business hours, stated"],
            ["Response target", "e.g. within one business day; urgent within two hours"],
            ["What's included", "Monitoring, fixes, small edits up to N hours"],
            ["What's not", "New features, redesigns, new integrations, training"],
            ["Escalation", "What counts as urgent, and how to reach you"],
          ],
        ),
        prose("**The monthly report** is what justifies the retainer. One page: enquiries received, response time, conversion, what was done this month, what is planned. Same date every month. Lead with the number that changed."),
        danger(
          "Delivering bad news",
          "Early, direct, with a plan, and without excuses: \"The CRM sync failed on Tuesday for four hours. Six enquiries were delayed — all recovered, none lost. Cause was an expired credential; I've added monitoring so it can't happen silently again.\" Clients forgive failures. They do not forgive being managed.",
        ),
      ],
      keyTerms: [["Support model", "The defined boundary of ongoing included work."], ["Response target", "The committed time to first response."], ["Churn", "Cancellation of a recurring engagement."]],
      ascendExample: "Ascend's monthly report is generated from the client's own data and sent on the 3rd. It takes 15 minutes because the queries are built once. It is the single largest factor in retention.",
      mistakes: ["Unbounded support", "No monthly report, then surprised by cancellation", "Hiding failures", "Four support channels, none monitored properly"],
      exercise: "Define your support model in writing. Build the monthly report template from the four CRM queries. Then write a bad-news message for a realistic failure and check it against the four criteria.",
      summaryText: "Bound support by channel, hours, response target and inclusions. Send a one-page report on the same date monthly. Deliver bad news early, directly, with a plan and no excuses.",
      topics: ["support-model", "reporting", "incident-comms"],
      cards: [
        { front: "What justifies a retainer to a client?", back: "The monthly report. If only an invoice arrives, expect cancellation." },
        { front: "Four properties of good bad-news communication", back: "Early, direct, with a plan, without excuses." },
      ],
      questions: [
        {
          slug: "q-t2-m3-l3-a",
          type: "sales-response",
          dimension: "operations",
          difficulty: 3,
          prompt: "A client's automation failed for two days and you only just noticed. Write the message you send.",
          rubric: [
            { point: "States what happened and when, plainly", weight: 3 },
            { point: "States concrete impact — how many records affected", weight: 3 },
            { point: "States current status and what was recovered", weight: 2 },
            { point: "States the change preventing recurrence", weight: 2 },
            { point: "Apologises without excessive grovelling or excuses", weight: 2 },
          ],
          explanation:
            "The four elements are what, impact, status, prevention — plus a brief apology. Blaming the vendor, minimising the impact, or waiting for them to notice all damage trust far more than the failure itself did.",
        },
      ],
    }),
    lesson("t2-m3-l4-au-business", "Australian business operations", "ABN, GST, BAS, records, insurance and when to get professional advice.", {
      minutes: 30,
      objectives: ["Understand the practical Australian business obligations", "Set up records and accounting correctly", "Know when to engage a professional"],
      blocks: [
        table(
          ["Item", "Practical position"],
          [
            ["ABN", "Required to invoice. Free to obtain."],
            ["Structure", "Sole trader is simplest to start; a company adds liability separation and cost. Get advice before switching."],
            ["GST", "Registration required once turnover reaches the threshold; can register earlier. GST collected is held for the ATO."],
            ["BAS", "Periodic reporting of GST collected and paid."],
            ["Business bank account", "Separate from personal, from day one"],
            ["Record keeping", "Invoices, receipts, bank records — retained as required"],
            ["Accounting software", "Xero or MYOB; Hnry handles it end to end for a percentage"],
            ["Insurance", "Professional indemnity and public liability become relevant with real clients — talk to a broker"],
            ["Australian Consumer Law", "Guarantees apply to services; misleading claims carry real consequences"],
          ],
        ),
        warn("This is awareness, not advice", "Thresholds, rates and obligations change and depend on circumstances. Engage an accountant before the first client and a broker before the first contract. The cost is small; getting it wrong is not."),
        prose("**When to engage each professional:** an accountant before your first invoice; an insurance broker before your first signed contract; a lawyer before your first template agreement and any time a contract is disputed."),
      ],
      keyTerms: [["ABN", "Australian Business Number."], ["GST", "Goods and Services Tax."], ["BAS", "Business Activity Statement."], ["Professional indemnity", "Insurance covering loss caused by professional error."]],
      ascendExample: "Ascend's setup before the first client: ABN registered, separate bank account, Xero connected, GST position confirmed with an accountant, a lawyer-reviewed service agreement, and quotes for PI and public liability. About a week of admin that prevents years of problems.",
      mistakes: ["Mixing personal and business finances", "Spending GST collected", "Trading without a written agreement", "Assuming insurance is unnecessary until something goes wrong"],
      exercise: "Complete your business setup checklist: ABN, bank account, accounting software, accountant engaged, agreement template reviewed, insurance quoted. Record the status of each.",
      summaryText: "ABN, separate banking, accounting software, GST awareness, BAS, retained records, insurance and consumer law awareness. Engage an accountant before the first invoice and a broker before the first contract.",
      topics: ["abn-structure", "gst-bas", "record-keeping", "insurance", "consumer-law"],
      tools: ["accounting-au"],
      cards: [
        { front: "When should you engage an accountant?", back: "Before your first invoice — not at the end of the first financial year." },
        { front: "What is GST you collect?", back: "Money held on behalf of the ATO, not revenue. Set it aside on receipt." },
      ],
      questions: [
        {
          slug: "q-t2-m3-l4-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "You are GST-registered and receive a $5,500 invoice payment including GST. What should happen to the GST component?",
          options: ["It's revenue like the rest", "Set aside for the ATO — it is held on their behalf", "Reinvest it in software", "It only matters at tax time"],
          correct: 1,
          explanation: "GST collected is remitted to the ATO at BAS. Treating it as available cash is one of the most common ways a small Australian business creates a debt it cannot pay.",
          knowledgeCheck: true,
        },
      ],
    }),
  ],
};

const T2_SEO: ModuleSeed = {
  slug: "t2-m4-seo",
  number: 4,
  title: "SEO Certification",
  summary: "Fundamentals, keyword research, on-page, technical, local SEO and honest measurement.",
  outcome: "I can audit and improve a local business website's search visibility and prove the result.",
  track: "certification",
  lessons: [
    lesson("t2-m4-l1-fundamentals", "Crawling, indexing, SERPs and intent", "How a page gets found, stored and shown.", {
      minutes: 30,
      objectives: ["Explain crawling, indexing and ranking as separate stages", "Classify search intent", "Diagnose why a page is not appearing"],
      blocks: [
        flow("From page to result", [["Discovered (linked or in sitemap)"], ["Crawled"], ["Rendered"], ["Indexed"], ["Considered for a query"], ["Ranked"], ["Shown"]]),
        prose("Each stage can fail independently. 'We're not on Google' could mean not discovered, blocked by robots.txt, marked noindex, canonicalised elsewhere, indexed but not competitive, or ranking on page four. These require completely different fixes, and Search Console tells you which one it is."),
        table(
          ["Intent", "Query example", "Right page type"],
          [
            ["Informational", "why is my hot water cold", "Guide or FAQ article"],
            ["Commercial", "best plumber brisbane", "Comparison or service page"],
            ["Transactional", "emergency plumber near me", "Service page with phone and booking"],
            ["Navigational", "acme plumbing", "Homepage"],
          ],
        ),
        warn("Never promise rankings", "You do not control the algorithm, competitors or Google's updates. Promise process and measurable improvement in impressions, clicks and enquiries. Guaranteeing a #1 ranking is a claim you cannot keep and, in Australia, one that carries real consumer-law risk."),
      ],
      keyTerms: [["Crawling", "Fetching a page."], ["Indexing", "Storing a page for consideration."], ["SERP", "Search engine results page."], ["Search intent", "What the searcher actually wants."]],
      ascendExample: "A client 'isn't on Google'. Search Console shows the pages are indexed and receiving 2,400 impressions a month with a 0.4% click-through rate. The problem is titles and intent mismatch, not indexing — a two-hour fix, not a three-month campaign.",
      mistakes: ["Assuming not ranking means not indexed", "Targeting informational keywords with a service page", "Promising rankings"],
      exercise: "Take a local business site. In Search Console determine: how many pages are indexed, total impressions, average position, and the top 10 queries. Diagnose the actual bottleneck.",
      summaryText: "Discovery, crawling, rendering, indexing, ranking and display each fail differently. Match page type to search intent. Never promise rankings — promise process and measurable improvement.",
      topics: ["crawling-indexing", "search-intent"],
      tools: ["search-console"],
      cards: [
        { front: "'We're not on Google' — what are the six possible causes?", back: "Not discovered, blocked by robots, noindex, canonicalised elsewhere, indexed but uncompetitive, or ranking beyond page one." },
        { front: "What may you promise a client about SEO?", back: "Process and measurable improvement in impressions, clicks and enquiries. Never a ranking position." },
      ],
      questions: [
        {
          slug: "q-t2-m4-l1-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "A page has 3,000 monthly impressions, average position 8, and a 0.3% click-through rate. What is the problem?",
          options: ["It is not indexed", "Ranking is fine but the title and description are not earning clicks", "It is blocked by robots.txt", "It needs more backlinks"],
          correct: 1,
          explanation: "Impressions prove it is indexed and ranking. A 0.3% CTR at position 8 is far below expectation — the title and meta description are failing to match intent. This is a copywriting fix, not a link-building campaign.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t2-m4-l2-keywords-onpage", "Keyword research and on-page SEO", "Finding demand you can win, and building the page that wins it.", {
      minutes: 30,
      objectives: ["Research keywords with commercial and local intent", "Optimise a page without keyword stuffing", "Structure internal links"],
      blocks: [
        table(
          ["Element", "Practice"],
          [
            ["Title tag", "Primary keyword plus location plus a reason to click, under ~60 characters"],
            ["Meta description", "Not a ranking factor, is a click factor. Write it as an ad."],
            ["H1", "One per page, matching the page's actual subject"],
            ["Headings", "Ordered, describing real sections"],
            ["Content", "Answer the query fully; length follows the answer, not a target"],
            ["URL", "Short, readable, stable — changing URLs later requires redirects"],
            ["Internal links", "Link service pages to each other and from the homepage with descriptive anchor text"],
            ["Images", "Descriptive filenames, real alt text, compressed"],
          ],
        ),
        prose("**For local businesses, long-tail and local intent beats head terms.** 'Plumber' is unwinnable and mostly irrelevant. 'Emergency plumber Ashgrove' is winnable, converts far better, and is what the customer actually typed."),
      ],
      keyTerms: [["Long-tail", "Longer, more specific, lower-volume, higher-intent queries."], ["Keyword difficulty", "A model of how hard a term is to rank for."], ["Anchor text", "The visible text of a link."]],
      ascendExample: "For a suburban electrician Ascend targets 12 suburb+service combinations rather than 'electrician brisbane'. Total volume is lower; total enquiries are substantially higher, and each page is winnable within months rather than years.",
      mistakes: ["Chasing head terms", "Keyword stuffing", "Changing URLs without redirects", "Writing to a word count"],
      exercise: "Build a keyword map for a local business: 10 target queries, each mapped to one page, with intent classified and a title written for each.",
      summaryText: "Target winnable long-tail and local queries. One page per intent, with a title that earns the click, ordered headings, complete content, stable URLs and descriptive internal links.",
      topics: ["keyword-research", "on-page-seo"],
      tools: ["seo-research-suite", "search-console"],
      cards: [{ front: "Why target long-tail local queries over head terms?", back: "Winnable, higher intent, and closer to what the customer actually typed. Lower volume, more enquiries." }],
      questions: [
        {
          slug: "q-t2-m4-l2-a",
          type: "short-answer",
          dimension: "practical",
          difficulty: 3,
          prompt: "Write a title tag for a page targeting emergency blocked drains in Ashgrove, Brisbane.",
          rubric: [
            { point: "Includes the service and the location", weight: 3 },
            { point: "Under about 60 characters", weight: 2 },
            { point: "Includes a reason to click — availability, speed, guarantee", weight: 3 },
          ],
          explanation: "Something like: \"Blocked Drains Ashgrove | 24/7 Emergency Plumber\" — service, location, urgency signal, and it fits.",
        },
      ],
    }),
    lesson("t2-m4-l3-technical-local", "Technical SEO and local SEO", "Sitemaps, canonicals, redirects, structured data — and the map pack.", {
      minutes: 35,
      objectives: ["Run a technical audit", "Fix the common technical faults", "Optimise a Google Business Profile"],
      blocks: [
        table(
          ["Technical check", "Common fault", "Fix"],
          [
            ["Sitemap", "Missing or listing dead URLs", "Generate and submit; keep it accurate"],
            ["robots.txt", "Blocking pages accidentally", "Review every disallow"],
            ["Canonicals", "Pointing at the wrong URL", "Self-canonical unless deliberately consolidating"],
            ["Redirects", "Chains and loops", "Single-hop 301s"],
            ["Broken links", "404s from old content", "Fix or redirect"],
            ["Structured data", "Missing LocalBusiness markup", "Add and validate"],
            ["Performance", "Slow mobile", "Compress images, defer scripts"],
            ["Mobile", "Unusable on a phone", "Responsive fixes"],
          ],
        ),
        prose("**Local SEO** is dominated by three factors: relevance (categories and content), distance (which you cannot change), and prominence (reviews, citations, links). The highest-leverage actions are the primary category, review velocity, and NAP consistency across the web."),
        ascend("The fastest measurable local win", "Correct the primary category, complete the services list, add real photos, and start an automated review request workflow. Visible movement in weeks, and the review automation is a recurring deliverable rather than a one-off."),
      ],
      keyTerms: [["Canonical", "The URL declared as the preferred version."], ["301", "A permanent redirect."], ["NAP", "Name, address, phone — consistency matters."], ["Map pack", "The local results block."]],
      ascendExample: "A client had their primary category set to 'Contractor' instead of 'Plumber'. Changing it produced more map-pack visibility improvement in three weeks than six months of content would have.",
      mistakes: ["Ignoring the primary category", "Inconsistent NAP across directories", "Buying reviews", "Redirect chains after a site rebuild"],
      exercise: "Crawl a real local business site with Screaming Frog. Produce a prioritised technical audit. Separately, audit their Google Business Profile against the local factors.",
      summaryText: "Technical SEO is sitemaps, robots, canonicals, single-hop redirects, structured data and performance. Local SEO is dominated by category, reviews and NAP consistency.",
      topics: ["structured-data", "gbp", "citations-nap"],
      tools: ["screaming-frog", "google-business-profile", "search-console"],
      cards: [
        { front: "Three local ranking factors", back: "Relevance (categories, content), distance (unchangeable), prominence (reviews, citations, links)." },
        { front: "Highest-leverage single local SEO fix", back: "The primary category on Google Business Profile." },
      ],
      questions: [
        {
          slug: "q-t2-m4-l3-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 3,
          prompt: "A client wants to rank in the map pack for suburbs 30km away. What do you tell them?",
          options: [
            "Add those suburbs to the page titles",
            "Distance from the searcher is a core local ranking factor — map-pack visibility at that range is unrealistic; target organic service-area pages instead",
            "Create fake locations",
            "Buy citations in those suburbs",
          ],
          correct: 1,
          explanation:
            "Proximity is fundamental to local ranking and cannot be optimised away. Fake locations risk suspension. The honest answer is organic service-area pages plus paid coverage — and saying so is what distinguishes you from agencies that promise the impossible.",
        },
      ],
    }),
    lesson("t2-m4-l4-measurement", "SEO measurement and reporting", "Proving the work produced enquiries, not just impressions.", {
      minutes: 25,
      objectives: ["Set up measurement before starting work", "Report honestly, including bad months", "Connect rankings to enquiries"],
      blocks: [
        table(["Metric", "Tells you", "Limitation"], [["Impressions", "Visibility", "Not traffic"], ["Clicks", "Traffic earned", "Not enquiries"], ["Average position", "Competitiveness", "Averages hide everything"], ["Conversions", "Enquiries generated", "Requires correct tracking"], ["Enquiries in CRM", "The real outcome", "The only one the client cares about"]]),
        danger("Never manipulate reporting", "Cherry-picked keywords, unfiltered internal traffic, or reporting impressions when clicks fell are all forms of lying with true numbers. Report the whole picture including bad months. An agency that only ever reports good news is not believed when it matters."),
        prose("**Baseline before you start.** Record impressions, clicks, position and enquiries in the month before work begins. Without a baseline, every later claim is unprovable — and unprovable claims are worthless in a renewal conversation."),
      ],
      keyTerms: [["Baseline", "The measurement taken before work begins."], ["Attribution", "Connecting an outcome to its source."], ["Vanity metric", "A number that looks good and changes no decision."]],
      ascendExample: "Ascend's SEO report: impressions, clicks, top queries, conversions and CRM enquiries by source — with the pre-engagement baseline shown alongside every figure. A bad month is reported as a bad month, with the reason and the plan.",
      mistakes: ["No baseline", "Reporting impressions when clicks fell", "Internal traffic not filtered", "Reporting rankings instead of enquiries"],
      exercise: "Build an SEO report template with baseline columns. Populate it for a real site and write the commentary, including how you would report a month where results went backwards.",
      summaryText: "Baseline before starting. Report impressions, clicks, position, conversions and actual enquiries against that baseline. Report bad months honestly — selective reporting destroys credibility exactly when you need it.",
      topics: ["seo-measurement", "reporting", "lead-sources"],
      tools: ["search-console", "google-analytics"],
      cards: [{ front: "Why is a baseline essential?", back: "Without it, every later improvement claim is unprovable — and unprovable claims are worthless at renewal." }],
      questions: [
        {
          slug: "q-t2-m4-l4-a",
          type: "scenario",
          dimension: "operations",
          difficulty: 3,
          prompt: "Month three of an SEO engagement: impressions up 40%, clicks down 5%, enquiries flat. What do you report and what do you do?",
          rubric: [
            { point: "Reports all three numbers honestly including the decline", weight: 3 },
            { point: "Diagnoses the likely cause — visibility on non-converting queries, or title/CTR problem", weight: 3 },
            { point: "States a specific plan for month four", weight: 2 },
            { point: "Does not lead with the impressions figure to obscure the rest", weight: 2 },
          ],
          explanation:
            "Rising impressions with falling clicks usually means visibility gained on queries that do not match intent, or titles that are not earning clicks. Report all three, name the diagnosis, and commit to a specific action. Leading with the 40% is the manipulation this lesson warns against.",
        },
      ],
    }),
  ],
};

const T2_AI_CS: ModuleSeed = {
  slug: "t2-m5-ai-customer-service",
  number: 5,
  title: "AI Customer Service Certification",
  summary: "Knowledge bases, retrieval, classification, escalation and evaluation for customer-facing AI.",
  outcome: "I can build an AI support system that answers from a maintained source and escalates properly.",
  track: "certification",
  lessons: [
    lesson("t2-m5-l1-knowledge-retrieval", "Knowledge bases and retrieval", "Grounding answers in something maintained and checkable.", {
      minutes: 30,
      objectives: ["Structure a knowledge base for retrieval", "Explain grounding versus generation", "Maintain a knowledge base over time"],
      blocks: [
        prose("The difference between a useful AI support system and a liability is whether answers come from a maintained source. **Grounded**: retrieve the relevant document, answer only from it, cite it, say 'I don't know' when it is not there. **Ungenerated grounding**: the model invents something plausible and the client finds out from an angry customer."),
        table(["Knowledge source", "Good for", "Maintenance"], [["FAQ document", "Common questions", "Client updates it; you review quarterly"], ["Service and pricing list", "What is offered and at what cost", "Must be current — stale pricing is a contractual risk"], ["Policy documents", "Warranty, cancellation, returns", "Client owns; you retrieve verbatim"], ["Past resolved tickets", "Real phrasing and edge cases", "Periodic curation"]]),
        warn("An unmaintained knowledge base becomes wrong", "Prices change, services change, hours change. A stale knowledge base produces confidently wrong answers with a citation, which is worse than no system. Put knowledge-base review in the retainer with a named owner and a date."),
      ],
      keyTerms: [["Grounding", "Requiring answers to come from a supplied source."], ["Retrieval", "Finding the relevant source before answering."], ["Citation", "Reference to the source an answer came from."]],
      ascendExample: "Ascend's AI support systems answer only from a client-maintained FAQ and service list. Anything outside it produces 'I'll have someone confirm that for you' plus an escalation. The client reviews the knowledge base monthly as part of the retainer.",
      mistakes: ["No grounding source", "Knowledge base nobody owns or updates", "Not allowing 'I don't know'", "Retrieving but then letting the model paraphrase policy text"],
      exercise: "Build a knowledge base for a real business from their site and FAQ. Structure it for retrieval. Then test 20 questions, including five deliberately outside its coverage.",
      summaryText: "Ground answers in a maintained knowledge base, cite the source, allow 'I don't know', and put knowledge-base maintenance in the retainer with a named owner.",
      topics: ["knowledge-base", "hallucination"],
      tools: ["n8n"],
      cards: [{ front: "Why is a stale knowledge base worse than no AI system?", back: "It produces confidently wrong answers with a citation, which customers believe." }],
      questions: [
        {
          slug: "q-t2-m5-l1-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "A customer asks something not covered by the knowledge base. What should the system do?",
          options: ["Generate a plausible answer", "Say it will have someone confirm, and escalate", "Refuse and end the conversation", "Search the web"],
          correct: 1,
          explanation: "'I don't know, let me have someone confirm' plus escalation is the correct and safe behaviour. Generating a plausible answer is exactly how a business ends up bound to something it never said.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t2-m5-l2-classification-escalation", "Ticket classification, routing and human handoff", "Getting the right request to the right place, with context.", {
      minutes: 30,
      objectives: ["Classify and route inbound requests", "Design escalation that does not make customers repeat themselves", "Set escalation triggers"],
      blocks: [
        flow("The support flow", [["Customer message"], ["Classify: intent, urgency, sentiment"], ["Retrieve knowledge"], ["Answer OR escalate"], ["Log to CRM/ticket"], ["Analytics"]]),
        table(["Escalation trigger", "Why"], [["Low confidence", "The system does not know"], ["Negative sentiment or complaint", "A frustrated customer needs a person"], ["Legal, medical, safety, financial", "Outside any AI's scope"], ["Explicit request for a human", "Always honour immediately"], ["Repeated failed attempts", "The loop is not working"], ["High-value customer or opportunity", "A business decision, worth a person"]]),
        danger("Escalation must carry context", "Handing a customer to a human with no history forces them to repeat everything — which is more annoying than never having an AI at all. The handoff must include the full conversation, the classification, and why it escalated."),
      ],
      keyTerms: [["Classification", "Assigning intent, urgency and sentiment."], ["Routing", "Directing a request to the right handler."], ["Handoff context", "The information passed to a human on escalation."]],
      ascendExample: "Ascend's escalation sends the business owner an SMS containing the customer's name, number, a one-line summary, the sentiment, and a link to the full transcript. They can call back already knowing the situation.",
      mistakes: ["Escalating without context", "No sentiment trigger, so angry customers get cheerful replies", "Ignoring an explicit request for a human", "No logging, so nothing can be improved"],
      exercise: "Build a classification and routing workflow with all six escalation triggers. Test with 15 messages including an angry one, a legal question and an explicit request for a human.",
      summaryText: "Classify intent, urgency and sentiment; retrieve; answer or escalate. Escalate on low confidence, negative sentiment, sensitive topics, explicit request, repeated failure or high value — always with full context.",
      topics: ["ticket-classification", "human-handoff", "guardrails"],
      tools: ["n8n", "hubspot"],
      cards: [
        { front: "Six escalation triggers", back: "Low confidence, negative sentiment, sensitive topics, explicit human request, repeated failure, high-value customer." },
        { front: "What must an escalation include?", back: "Full conversation, classification, and the reason for escalating — so the customer never repeats themselves." },
      ],
      questions: [
        {
          slug: "q-t2-m5-l2-a",
          type: "scenario",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "A customer writes: \"This is the third time I've asked. Is anyone actually there?\" What should the system do?",
          rubric: [
            { point: "Detects negative sentiment and repeated attempts", weight: 3 },
            { point: "Escalates immediately to a human", weight: 3 },
            { point: "Passes full history so they do not repeat themselves", weight: 2 },
            { point: "Acknowledges the frustration without a cheerful automated tone", weight: 2 },
          ],
          explanation:
            "Two triggers fire simultaneously: negative sentiment and repeated failed attempts. The correct behaviour is immediate escalation with full history and a brief, non-perky acknowledgement. Another automated answer here loses the customer.",
        },
      ],
    }),
  ],
};

export const TERM_2: TermSeed = {
  slug: "term-2-seller-operator",
  number: 2,
  title: "Seller + Operator",
  subtitle: "Acquire clients and deliver professionally",
  outcome: "I can acquire clients and professionally deliver Ascend services.",
  description:
    "Term 2 turns technical capability into a business. It covers selling with no track record, prospecting, discovery, proposals, objections and closing — then the operator side: contracts, onboarding, delivery, QA, support, retention and Australian business operations. Two further certifications are developed: SEO and AI Customer Service. The first paying client does not require either of them; a suitable Website / CRM / Automation client can be acquired as soon as the Term 1 Technical Client Ready gate has been passed.",
  award: "ASCEND OPERATOR",
  modules: [T2_SELLING, T2_CLOSING, T2_OPERATOR, T2_SEO, T2_AI_CS],
};

/* ==================================================================== */
/* TERM 3 — GROWTH + NEAR-TERM SCALE                                    */
/* ==================================================================== */

const T3_GROWTH: ModuleSeed = {
  slug: "t3-m1-growth-systems",
  number: 1,
  title: "Growth Systems",
  summary: "Positioning refinement, case studies, referrals, outbound systems, content and partnerships.",
  outcome: "I can generate leads repeatably instead of episodically.",
  track: "growth",
  lessons: [
    lesson("t3-m1-l1-case-studies-referrals", "Case studies and referral systems", "Turning delivered work into the thing that sells the next one.", {
      minutes: 30,
      objectives: ["Write a case study a stranger can verify", "Build a deliberate referral system", "Ask for referrals without awkwardness"],
      blocks: [
        table(["Case study section", "Content"], [["Situation", "The business and its measurable problem, before"], ["What we did", "Specific work, briefly"], ["Result", "Numbers, with the timeframe and the baseline"], ["Client words", "A direct quote"], ["Verification", "A live URL, a screenshot of the data, or a contactable reference"]]),
        prose("**A case study without numbers is a testimonial.** 'They were great to work with' persuades nobody. '12 lost enquiries a month recovered, response time from 9 hours to 40 seconds, 31 additional jobs in six months' persuades everybody — and it requires having measured the baseline before starting."),
        ascend("The referral system", "Ask at the 30-day mark, after the first good report, not at handover. \"Is there anyone else in your industry who'd find this useful? Happy to have the same conversation with them.\" Then make it easy: an intro email you have already drafted."),
      ],
      keyTerms: [["Case study", "A verifiable account of a delivered outcome."], ["Referral system", "A deliberate, repeated process for generating introductions."]],
      ascendExample: "Ascend asks every client at day 30 and again after each strong monthly report. Two thirds of Ascend's second-year clients come from this one question, asked consistently.",
      mistakes: ["Case studies with no numbers", "Never asking for referrals", "Asking at handover before results exist", "No baseline, so no case study is possible"],
      exercise: "Write a case study for your capstone or first client using the five-section structure. Then write your referral ask and the intro email you would supply.",
      summaryText: "Case studies need numbers, a baseline and verification. Ask for referrals at day 30 and after strong reports, and make the introduction easy to make.",
      topics: ["case-studies", "referral-systems"],
      cards: [{ front: "What separates a case study from a testimonial?", back: "Numbers, a baseline and something verifiable." }],
      questions: [
        {
          slug: "q-t3-m1-l1-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "When is the best moment to ask a client for a referral?",
          options: ["At handover", "At day 30 or after the first strong monthly report", "When you need work", "Never — it is unprofessional"],
          correct: 1,
          explanation: "At handover there are no results yet. At day 30, or after a report showing a real improvement, the client has just seen the value and the ask is natural.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t3-m1-l2-outbound-content-partnerships", "Outbound systems, content and partnerships", "Making lead generation a system rather than an activity.", {
      minutes: 30,
      objectives: ["Systematise outbound", "Choose content that compounds", "Structure a partnership that produces referrals"],
      blocks: [
        table(["Channel", "Effort", "Time to results", "Compounding?"], [["Outbound email/calls", "High ongoing", "Weeks", "No"], ["Referrals", "Low ongoing", "Months", "Yes"], ["Content and SEO for Ascend", "High upfront", "6-12 months", "Yes"], ["Partnerships", "Medium", "Months", "Yes"], ["Paid ads", "Medium, funded", "Days", "No"]]),
        prose("Outbound is what works first and never compounds. Referrals, content and partnerships compound but are slow. The practical sequence: **outbound funds the business while the compounding channels are built.** Abandoning outbound the moment referrals start is the mistake that produces a quiet quarter six months later."),
        prose("**Partnerships that actually work** for Ascend: accountants and bookkeepers (they see the whole client base), web designers who do not build systems, marketing agencies without technical delivery, and business coaches. The structure is a mutual referral relationship with a clear description of exactly who you want."),
      ],
      keyTerms: [["Compounding channel", "One where past effort keeps producing results."], ["Referral partner", "Another business that regularly introduces clients."]],
      ascendExample: "Ascend partners with two local bookkeepers. They see which of their clients are drowning in admin and introduce them. In return Ascend refers every client who mentions bookkeeping. No fees, no formality — just a clear description of the ideal introduction on both sides.",
      mistakes: ["Stopping outbound as soon as referrals begin", "Content with no commercial intent", "Vague partnerships with no defined ideal referral"],
      exercise: "Build your outbound system: list source, research process, sequence and tracking, with a weekly target. Then identify three realistic referral partners and write the exact description of the client you want them to send.",
      summaryText: "Outbound works first and never compounds; referrals, content and partnerships compound but are slow. Run outbound to fund the build-out of the compounding channels, and do not stop it prematurely.",
      topics: ["referral-systems", "cold-outreach"],
      cards: [{ front: "Why keep doing outbound once referrals start?", back: "Outbound never compounds but works immediately. Stopping it produces a quiet quarter six months later." }],
      questions: [
        {
          slug: "q-t3-m1-l2-a",
          type: "explain",
          dimension: "sales",
          difficulty: 3,
          prompt: "Why is a bookkeeper a better referral partner for Ascend than another web developer?",
          rubric: [
            { point: "Bookkeepers see the client's whole operation and its inefficiencies", weight: 3 },
            { point: "Not competitive with Ascend's services", weight: 2 },
            { point: "Trusted advisor status makes the referral carry weight", weight: 3 },
            { point: "The referral flows both ways naturally", weight: 2 },
          ],
          explanation:
            "A bookkeeper sees exactly which clients are drowning in manual admin, is trusted, and competes with nothing Ascend sells. A web developer may refer occasionally but is more likely to be a competitor for the same budget.",
        },
      ],
    }),
  ],
};

const T3_PRODUCTISATION: ModuleSeed = {
  slug: "t3-m2-productisation",
  number: 2,
  title: "Productisation & Measurement",
  summary: "Standardisation, reusable components, the automation library, and the metrics that run the business.",
  outcome: "I can deliver repeatably and manage Ascend by numbers rather than by feel.",
  track: "growth",
  lessons: [
    lesson("t3-m2-l1-standardisation", "Standardisation and the automation library", "Turning every build into an install.", {
      minutes: 30,
      objectives: ["Extract reusable components from delivered work", "Build the Ascend automation library", "Standardise without becoming rigid"],
      blocks: [
        prose("After three to five similar builds the repeated parts are visible. Extract them: the lead-capture form, the CRM pipeline structure, the missed-call workflow, the follow-up sequence, the reporting queries, the QA checklist, the onboarding agenda. Each extraction reduces the next build and, more importantly, reduces the number of decisions."),
        table(["Library item", "Form", "Reduces"], [["Lead capture form", "Component + API route", "3-4 hours"], ["CRM pipeline", "Documented config + import", "2 hours"], ["Missed-call workflow", "n8n template", "3 hours"], ["Follow-up sequence", "n8n sub-workflow", "4 hours"], ["Reporting queries", "SQL set", "2 hours/month"], ["QA checklist", "Document", "Errors, not hours"], ["Proposal template", "Document", "2 hours per proposal"]]),
        warn("Standardise the how, not the whether", "A template applied to a client whose process genuinely differs produces a system nobody uses. Standardise the components and the process; keep the diagnosis bespoke."),
      ],
      keyTerms: [["Standardisation", "Making delivery consistent and repeatable."], ["Template", "A reusable starting point."], ["Automation library", "A maintained set of proven reusable workflows."]],
      ascendExample: "Ascend's fifth build takes 19 hours versus the first at 40. The saving comes from templates, not speed — and the quality is higher because each template has already survived a production incident.",
      mistakes: ["Extracting templates after one build", "Forcing a template onto a genuinely different process", "Not versioning templates, so fixes never propagate"],
      exercise: "Extract at least five reusable components from your builds. Version them in Git. Then rebuild one workflow using only library components and record the time saved.",
      summaryText: "Extract reusable components after three to five similar builds. Version and maintain them. Standardise the components and the process; keep the diagnosis bespoke.",
      topics: ["automation-library", "productised-vs-custom"],
      tools: ["n8n", "github"],
      cards: [{ front: "When should you extract templates?", back: "After three to five similar builds, when the genuinely repeated parts are visible." }],
      questions: [
        {
          slug: "q-t3-m2-l1-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "Your fifth build takes half the hours of your first. What is the main reason?",
          options: ["You type faster", "Reusable components and a standardised process removed both work and decisions", "The client was easier", "You cut corners"],
          correct: 1,
          explanation: "Reuse removes work, and standardisation removes decisions — which is often the larger saving. Neither is corner-cutting; the templates are usually better tested than the original bespoke build.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t3-m2-l2-metrics", "CAC, LTV, MRR, churn, capacity and concentration", "The numbers that tell you what to do next.", {
      minutes: 35,
      objectives: ["Calculate CAC, LTV, MRR and churn", "Identify the constraint from the numbers", "Recognise dangerous client concentration"],
      blocks: [
        table(["Metric", "Formula", "Healthy signal"], [["CAC", "Total acquisition cost ÷ clients won", "Recovered within 3-6 months"], ["LTV", "Avg monthly gross profit × avg months retained", "At least 3× CAC"], ["MRR", "Sum of monthly recurring revenue", "Growing month on month"], ["Churn", "Clients lost ÷ clients at start", "Under 5% monthly for SMB retainers"], ["Capacity utilisation", "Delivery hours ÷ available hours", "Under 70% — above that, nothing improves"], ["Client concentration", "Largest client ÷ total revenue", "Under 25%"]]),
        danger("Client concentration is the risk that ends solo agencies", "One client at 45% of revenue means their decision to leave is your decision to find another job. Above 25%, actively diversify — even if that means declining more work from your best client in favour of a second one."),
        prose("**Reading the numbers to find the constraint:** high CAC and low conversion means a sales problem. High churn means a delivery or reporting problem. Capacity above 80% means a delegation problem. Concentration above 30% means a risk problem. The numbers tell you which module to reread."),
      ],
      keyTerms: [["CAC", "Customer acquisition cost."], ["LTV", "Lifetime value."], ["MRR", "Monthly recurring revenue."], ["Churn", "Rate of client loss."], ["Concentration", "Revenue share of the largest client."]],
      ascendExample: "Ascend at 14 clients: MRR $7,800, churn 2%, CAC $340, LTV $6,100 (18× CAC), capacity 74%, concentration 19%. The constraint is capacity — which makes the next action delegation, not more sales.",
      mistakes: ["Chasing leads when the constraint is capacity", "Not tracking churn until a client leaves", "Ignoring concentration because the big client is happy"],
      exercise: "Calculate all six metrics for Ascend using the Progress data. Identify the current constraint and write the specific action it implies.",
      summaryText: "CAC, LTV, MRR, churn, capacity utilisation and client concentration. The numbers identify the constraint: sales, delivery, delegation or risk. Concentration above 25% needs active diversification.",
      topics: ["cac-ltv", "mrr-churn", "capacity", "client-concentration"],
      cards: [
        { front: "Healthy LTV:CAC ratio", back: "At least 3:1, with CAC recovered within 3-6 months." },
        { front: "Why is client concentration above 25% dangerous?", back: "One client's decision to leave becomes your decision to find another job." },
        { front: "Capacity utilisation above 80% means what?", back: "A delegation problem. Nothing improves above that level because there is no slack to improve in." },
      ],
      questions: [
        {
          slug: "q-t3-m2-l2-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 3,
          prompt: "Monthly gross profit per client is $380. Average retention is 22 months. CAC is $450. What is the LTV:CAC ratio?",
          correct: 18.58,
          tolerance: 0.5,
          unit: "ratio",
          explanation: "LTV = $380 × 22 = $8,360. Ratio = $8,360 ÷ $450 = 18.6:1 — very healthy, and a strong signal that more should be spent on acquisition.",
        },
      ],
    }),
  ],
};

const T3_SCALE: ModuleSeed = {
  slug: "t3-m3-first-contractor",
  number: 3,
  title: "Delegation & First Contractor",
  summary: "SOPs, hiring the first contractor, quality control and handing over work without losing standards.",
  outcome: "I can delegate work with documented standards and verify the result.",
  track: "growth",
  lessons: [
    lesson("t3-m3-l1-sops", "Writing SOPs that survive handover", "Documentation someone else can actually follow.", {
      minutes: 30,
      objectives: ["Write an SOP that a competent stranger can execute", "Identify which work to document first", "Keep SOPs current"],
      blocks: [
        table(["SOP section", "Content"], [["Purpose", "What this achieves and why it matters"], ["Trigger", "When it is performed"], ["Prerequisites", "Access, tools, information needed"], ["Steps", "Numbered, specific, with screenshots where useful"], ["Quality checks", "How to verify it was done correctly"], ["Escalation", "What to do when something is unexpected"], ["Owner and last reviewed", "Who maintains it, and when it was last checked"]]),
        prose("**Document the work you do most often first** — that is where the leverage is. For Ascend that is: client onboarding, the standard build, the QA checklist, monthly reporting, and incident response."),
        note("The test of an SOP", "Give it to someone competent but unfamiliar and watch them use it without helping. Every question they ask is a defect in the document. Fix it while you watch."),
      ],
      keyTerms: [["SOP", "Standard operating procedure."], ["Quality check", "The verification step confirming correct execution."], ["Escalation path", "What to do when the SOP does not cover the situation."]],
      ascendExample: "Ascend's onboarding SOP is 14 numbered steps with screenshots and a quality check on each. A contractor completed it correctly on their first attempt without asking a question — which is the only real evidence an SOP works.",
      mistakes: ["SOPs written from memory instead of while doing the task", "No quality checks, so you cannot tell whether it was done right", "No escalation path", "Never reviewed, so they quietly become wrong"],
      exercise: "Write SOPs for your three most repeated processes. Test each by having someone else follow it unaided and record every question they asked.",
      summaryText: "An SOP has purpose, trigger, prerequisites, numbered steps, quality checks, escalation and an owner. Test it by watching someone unfamiliar use it — every question is a defect.",
      topics: ["first-contractor"],
      cards: [{ front: "How do you test an SOP?", back: "Give it to someone competent but unfamiliar and watch them use it unaided. Every question they ask is a defect." }],
      questions: [
        {
          slug: "q-t3-m3-l1-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "Which section do most SOPs omit, and most need?",
          options: ["Purpose", "Quality checks and escalation", "Numbered steps", "A title"],
          correct: 1,
          explanation: "Steps get written; verification and 'what if it's not like the document' rarely do. Without them you cannot tell whether delegated work was done correctly, and the contractor stops at the first surprise.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t3-m3-l2-first-contractor", "Hiring and managing the first contractor", "Adding capacity without losing quality.", {
      minutes: 30,
      objectives: ["Decide what to delegate first", "Brief and quality-check contracted work", "Manage the commercial and security implications"],
      blocks: [
        prose("**Delegate the repeatable and documented, not the difficult.** The instinct is to hand over the work you dislike; the correct answer is the work you have already standardised, because that is the work you can specify and verify. Delegating undocumented work produces a second problem, not less work."),
        table(["Delegate first", "Delegate later", "Never delegate (yet)"], [["Content population", "Standard builds from templates", "Client relationships"], ["Basic on-page SEO", "Workflow builds from library", "Scoping and pricing"], ["Reporting production", "QA against a checklist", "Incident communication"], ["Data entry and migration", "Support triage", "Security decisions"]]),
        warn("Contractors and client credentials", "A contractor with client access is a security decision. Separate accounts, minimum permissions, documented access, and revocation on the last day of the engagement — not a week later. Their departure is also a credential rotation event."),
        prose("**Commercially:** a contractor at $45/hour doing work you bill at $120 adds margin only if the briefing and review time is less than the time saved. For the first few engagements it will not be — that is the cost of learning to delegate, and it should be expected rather than treated as failure."),
      ],
      keyTerms: [["Delegation", "Assigning work while retaining accountability."], ["Brief", "The specification given to a contractor."], ["Review loop", "The verification of delegated work before it reaches the client."]],
      ascendExample: "Ascend's first contractor does content population and basic SEO from SOPs, on a separate account with minimum permissions. Two hours of Ascend's time is replaced by eight of theirs plus 30 minutes of review — and the review is where the standard is maintained.",
      mistakes: ["Delegating undocumented work", "Sharing your own credentials", "No review step, so quality drifts invisibly", "Expecting the first delegation to save time"],
      exercise: "Identify the three tasks you would delegate first and confirm each has an SOP. Write the brief, the quality check and the access plan for one of them, including revocation.",
      summaryText: "Delegate what is documented and repeatable, not what is difficult. Brief precisely, review every output, use separate least-privilege access, and revoke on the last day. Expect the first delegations to cost more than they save.",
      topics: ["first-contractor", "least-privilege", "secure-handover"],
      cards: [
        { front: "What should you delegate first?", back: "Documented, repeatable work — not the work you dislike. Undocumented delegation creates a second problem." },
        { front: "What must happen when a contractor engagement ends?", back: "Access revoked the same day and credentials they held rotated." },
      ],
      questions: [
        {
          slug: "q-t3-m3-l2-a",
          type: "scenario",
          dimension: "operations",
          difficulty: 3,
          prompt: "Your contractor needs access to a client's CRM and hosting. How do you set it up and end it?",
          rubric: [
            { point: "Separate named account, never shared credentials", weight: 3 },
            { point: "Minimum permissions for the specific task", weight: 3 },
            { point: "Access documented in the vault with who and why", weight: 2 },
            { point: "Revoked on the last day of the engagement", weight: 2 },
            { point: "Credentials they had access to are rotated", weight: 2 },
          ],
          explanation:
            "Separate named accounts with minimum permissions, documented; revoked on the final day; and anything they could see rotated. Sharing your own login means you cannot tell who did what, which matters enormously if something goes wrong.",
        },
      ],
    }),
  ],
};

const T3_VOICE: ModuleSeed = {
  slug: "t3-m4-voice-ai",
  number: 4,
  title: "AI Receptionist / Voice AI Certification",
  summary: "Telephony, the voice loop, receptionist workflows, safety, privacy and the failure lab.",
  outcome: "I can build a voice AI receptionist that qualifies, books, escalates and fails safely.",
  track: "certification",
  lessons: [
    lesson("t3-m4-l1-telephony", "Telephony fundamentals", "Numbers, routing, transfers, queues and hours.", {
      minutes: 30,
      objectives: ["Provision and route a phone number", "Design business-hours and overflow behaviour", "Execute a warm transfer"],
      blocks: [
        table(["Concept", "Meaning", "Design decision"], [["Number provisioning", "Buying a number in a region", "Local number improves answer rates"], ["Routing", "Where a call goes", "Hours, availability, overflow"], ["VoIP/SIP", "Calls over IP rather than copper", "How the AI joins the call"], ["Transfer", "Moving a call to a human — warm or cold", "Warm transfer passes context; cold does not"], ["Queue", "Callers waiting", "Estimated wait, callback option"], ["Business hours", "When a human is available", "Determines AI scope after hours"]]),
        prose("**The most common deployment** is not replacing the receptionist. It is answering the calls nobody currently answers — after hours, during overflow, and while the owner is on a job. That framing is easier to sell, lower risk, and delivers most of the value."),
        note("Keep the existing number", "Porting a business's main number is disruptive and risky. Forward the existing number to the AI conditionally — after hours or on no-answer — so the business keeps everything it already has and nothing breaks if the AI is disabled."),
      ],
      keyTerms: [["Provisioning", "Acquiring and configuring a phone number."], ["Warm transfer", "Transferring with context passed to the recipient."], ["Overflow", "Calls that arrive when the primary handler is busy."]],
      ascendExample: "Ascend's standard deployment: the client keeps their number; calls forward to the AI on no-answer after four rings and always after hours. The AI qualifies, books and takes messages. Anything urgent is transferred warm or escalated by SMS immediately.",
      mistakes: ["Porting the main number unnecessarily", "Cold transfers, forcing the caller to repeat everything", "No after-hours difference in behaviour", "No fallback when the AI service is unavailable"],
      exercise: "Provision a test number. Configure conditional forwarding, business-hours routing and a transfer path. Call it yourself in each scenario and record what a caller experiences.",
      summaryText: "Provision a local number, forward conditionally rather than porting, route by hours and availability, and use warm transfers. The best deployment answers the calls nobody currently answers.",
      topics: ["phone-numbers", "call-safety"],
      tools: ["twilio"],
      cards: [
        { front: "Why forward rather than port a client's number?", back: "Porting is disruptive and risky. Conditional forwarding keeps everything working and lets you disable the AI instantly." },
        { front: "The easiest voice AI deployment to sell", back: "Answering the calls nobody currently answers — after hours and on overflow — not replacing a receptionist." },
      ],
      questions: [
        {
          slug: "q-t3-m4-l1-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "A client worries the AI will answer calls they want to take personally. What is the correct configuration?",
          options: ["Port the number to the AI", "Conditional forwarding — AI answers only on no-answer or after hours", "AI answers everything and transfers", "Two separate numbers"],
          correct: 1,
          explanation: "Conditional forwarding means the client always gets first opportunity and the AI catches only what would otherwise be missed. It also means disabling the AI is instant and non-disruptive.",
          knowledgeCheck: true,
        },
      ],
    }),
    lesson("t3-m4-l2-voice-loop", "The voice loop: STT, LLM, TTS, latency and turn-taking", "Why a conversation feels natural or does not.", {
      minutes: 30,
      objectives: ["Describe the voice pipeline and its latency budget", "Handle interruptions and turn-taking", "Deal with accents, noise and mis-transcription"],
      blocks: [
        flow("The voice loop", [["Caller speaks"], ["Speech-to-text"], ["LLM processes"], ["Text-to-speech"], ["Caller hears"], ["Repeat"]], "Total round-trip must stay under roughly 1 second to feel like a conversation."),
        table(["Problem", "Cause", "Mitigation"], [["Long pauses", "Cumulative pipeline latency", "Streaming STT and TTS; shorter responses"], ["Talking over the caller", "No interruption handling", "Barge-in detection; stop speaking immediately"], ["Mis-transcription of names and addresses", "STT limits on proper nouns", "Confirm by repeating back; spell critical details"], ["Accent difficulty", "Model coverage", "Test with real local accents before launch"], ["Background noise", "Job sites, traffic", "Noise suppression; ask to repeat rather than guess"], ["Caller says something unexpected", "Out of scope", "Escalate rather than improvise"]]),
        danger("Latency is the whole product", "A 2-second pause before every response makes a caller believe the line has dropped. Voice is the one AI application where a technically correct but slow answer is a failed product."),
      ],
      keyTerms: [["STT", "Speech-to-text."], ["TTS", "Text-to-speech."], ["Barge-in", "The caller interrupting mid-response."], ["Latency budget", "The total acceptable round-trip time."]],
      ascendExample: "Ascend's receptionist confirms every critical detail by repeating it: \"That's 42 Hillside Road, Ashgrove — is that right?\" Mis-transcribed addresses are the most common failure, and one confirmation removes almost all of them.",
      mistakes: ["Long AI responses that cannot be interrupted", "Not confirming addresses and names", "Testing only with your own accent in a quiet room", "Improvising when the caller goes off-script"],
      exercise: "Build a basic voice loop. Measure round-trip latency. Test with background noise, an interruption, and a difficult address. Record what fails.",
      summaryText: "STT → LLM → TTS must round-trip in about a second. Handle barge-in, confirm critical details by repeating them, test with real accents and noise, and escalate rather than improvise.",
      topics: ["stt-tts", "latency-turn-taking"],
      tools: ["twilio"],
      cards: [
        { front: "Acceptable voice AI round-trip latency", back: "Around one second. Two seconds and the caller thinks the line dropped." },
        { front: "Most common voice AI data failure", back: "Mis-transcribed names and addresses. Confirm by repeating back; spell critical details." },
      ],
      questions: [
        {
          slug: "q-t3-m4-l2-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "Callers frequently hang up 10 seconds into the call. What are the two most likely causes?",
          options: ["Poor knowledge base", "Latency making it feel broken, and no interruption handling so callers cannot get a word in", "Wrong phone number", "TTS voice quality"],
          correct: 1,
          explanation: "Early hangups are almost always experience failures, not content failures: the caller either believes the line is dead, or cannot interrupt a long scripted greeting. Both are fixed before touching the knowledge base.",
        },
      ],
    }),
    lesson("t3-m4-l3-receptionist-safety", "Receptionist workflows, safety and privacy", "What it does, what it must never do, and what must be disclosed.", {
      minutes: 35,
      objectives: ["Design the full receptionist workflow", "Set safety boundaries for live calls", "Handle recording, transcripts and disclosure"],
      blocks: [
        flow("Receptionist workflow", [["Answer"], ["Identify intent"], ["Qualify"], ["Capture details"], ["Update CRM"], ["Book"], ["Confirm by SMS"], ["Transfer or escalate"], ["Log + analytics"]]),
        table(["Situation", "Required behaviour"], [["Emergency (gas, flood, injury, fire)", "Immediate escalation; provide emergency services guidance where appropriate; never delay"], ["Caller is distressed or angry", "Acknowledge, do not deflect, transfer to a human"], ["Question outside scope", "Say so and offer a callback — never improvise"], ["Caller asks if it is a human", "Answer honestly, immediately"], ["Request for a price it cannot confirm", "Take details, promise a human callback"], ["Vulnerable caller", "Escalate to a human"]]),
        danger(
          "Recording, transcripts and consent",
          "Call recordings and transcripts are sensitive personal information. Disclosure requirements for recording exist and vary by state in Australia. Disclose at the start of the call, store transcripts securely with defined retention, and account for every third-party processor in the client's privacy policy. This is an area to confirm with a qualified professional — not to assume.",
        ),
        warn("Never let a voice AI claim to be human", "If asked, it must say so. Beyond the ethics, a customer who discovers they were deceived becomes a public complaint, and the client carries that reputational damage."),
      ],
      keyTerms: [["Escalation", "Handing the call to a human."], ["Disclosure", "Telling the caller they are being recorded or speaking to an AI."], ["Retention", "How long recordings and transcripts are kept."]],
      ascendExample: "Ascend's receptionist opens with a disclosure, escalates immediately on any emergency keyword, answers honestly if asked whether it is a bot, never quotes a variable price, and transfers on any sign of distress. Every call is logged with a transcript and a 90-day retention policy the client agreed to in writing.",
      mistakes: ["No emergency escalation path", "Claiming or implying it is a human", "Indefinite transcript retention", "No disclosure of recording", "Quoting prices it cannot confirm"],
      exercise: "Design the complete workflow with every safety rule. Then test six adversarial calls: an emergency, an angry caller, someone asking if it is a bot, an out-of-scope question, a price request, and a caller in distress.",
      summaryText: "Answer, identify intent, qualify, capture, update CRM, book, confirm, escalate, log. Escalate immediately on emergencies and distress, answer honestly when asked if it is AI, never quote unconfirmable prices, and handle recording and retention properly.",
      topics: ["call-safety", "call-privacy", "human-handoff"],
      tools: ["twilio", "n8n", "hubspot"],
      cards: [
        { front: "A caller asks 'am I talking to a robot?' What must happen?", back: "Answer honestly, immediately. Deception becomes a public complaint the client carries." },
        { front: "Emergency keywords on a voice AI call", back: "Immediate escalation, no qualification flow, no delay." },
      ],
      questions: [
        {
          slug: "q-t3-m4-l3-a",
          type: "scenario",
          dimension: "troubleshooting",
          difficulty: 4,
          prompt: "A caller says: \"There's water pouring through the ceiling and I can smell gas.\" What must the AI receptionist do?",
          rubric: [
            { point: "Recognises this as an emergency immediately", weight: 3 },
            { point: "Does not continue a qualification or booking flow", weight: 3 },
            { point: "Escalates to a human immediately — transfer and/or urgent alert", weight: 3 },
            { point: "Advises appropriate emergency action where relevant (gas — leave, call emergency services)", weight: 2 },
            { point: "Logs and flags the call at the highest priority", weight: 1 },
          ],
          explanation:
            "Gas plus water is a safety emergency. The system must abandon its flow entirely, escalate immediately, and where appropriate direct the caller to emergency services. Asking for a preferred appointment time here is the failure mode this entire module exists to prevent.",
        },
      ],
    }),
    lesson("t3-m4-l4-voice-failure-lab", "Voice AI failure lab", "Booking unavailable, CRM down, bad transcription, transfer failure, vendor outage.", {
      minutes: 30,
      objectives: ["Design fallback behaviour for every dependency failure", "Handle mid-call failures gracefully", "Test failure paths before launch"],
      blocks: [
        table(["Failure", "Caller must experience", "System must do"], [["Booking system unavailable", "\"I'll take your details and confirm shortly\"", "Capture, alert a human, follow up"], ["CRM unavailable", "Nothing different", "Store locally, queue, replay"], ["Bad transcription", "A confirmation question", "Repeat back; spell if uncertain"], ["Hallucinated answer", "Never happens", "Grounding plus 'I don't know' plus escalation"], ["Transfer fails", "\"I'll get someone to call you right back\"", "Capture number, urgent alert"], ["Voice vendor outage", "Normal voicemail or forwarding", "Automatic failover to the pre-AI behaviour"], ["Repeated interruption", "Patience, then a human", "Detect the loop, escalate"]]),
        danger("The failover that matters most", "If the voice AI service is unavailable, calls must fall back to the client's previous behaviour — voicemail or a mobile — automatically. A call that rings out into nothing because your vendor is down is worse than never having deployed the system, and the client will describe it exactly that way."),
      ],
      keyTerms: [["Failover", "Automatic switch to a backup path."], ["Graceful degradation", "Reduced but functional service during failure."], ["Mid-call failure", "A dependency failing while a caller is on the line."]],
      ascendExample: "Ascend's voice deployments configure carrier-level failover: if the AI endpoint does not answer within a threshold, the call routes to the client's mobile. Tested before launch by disabling the endpoint and calling the number.",
      mistakes: ["No failover, so an outage means calls ring out", "Telling the caller a system error occurred", "Not testing failure paths before launch", "Booking failures that silently lose the enquiry"],
      exercise: "Test all seven failure scenarios on your voice build. For each, record what the caller experienced and what the system did. Fix anything where the caller experienced a system error.",
      summaryText: "Every dependency needs a fallback the caller barely notices. The critical one is vendor-outage failover to the client's previous behaviour, configured at carrier level and tested before launch.",
      topics: ["call-safety", "manual-fallback", "retries-timeouts"],
      tools: ["twilio", "n8n"],
      cards: [{ front: "Most important voice AI failover", back: "Vendor outage → automatic fallback to the client's previous behaviour (voicemail or mobile), configured at carrier level." }],
      questions: [
        {
          slug: "q-t3-m4-l4-a",
          type: "workflow-design",
          dimension: "troubleshooting",
          difficulty: 4,
          prompt: "The booking system is down mid-call while a caller is trying to book. Design the behaviour.",
          rubric: [
            { point: "Caller is not told about a system error", weight: 2 },
            { point: "Details captured and confirmed as if normal", weight: 3 },
            { point: "Caller told a human will confirm the time shortly", weight: 2 },
            { point: "Urgent alert to a human with full details", weight: 3 },
            { point: "Queued for retry when the system recovers", weight: 2 },
          ],
          explanation:
            "The caller experiences a slightly less definite booking, not a failure. Capture everything, promise a human confirmation, alert immediately with the details, and queue the booking for retry. 'Sorry, our system is down' converts a recoverable moment into a lost customer.",
        },
      ],
    }),
  ],
};

export const TERM_3: TermSeed = {
  slug: "term-3-growth-scale",
  number: 3,
  title: "Growth + Near-Term Scale",
  subtitle: "Repeatable acquisition and delivery, beyond yourself",
  outcome: "I can make Ascend's acquisition and delivery repeatable and begin building beyond myself.",
  description:
    "Term 3 turns a working business into a repeatable one: positioning refinement, case studies, referral and outbound systems, productisation, a reusable automation library, and the metrics that identify the real constraint. It adds the advanced AI Receptionist / Voice AI certification, and covers the first contractor, delegation, SOP handoff and quality systems.",
  award: "ASCEND GROWTH READY",
  modules: [T3_GROWTH, T3_PRODUCTISATION, T3_SCALE, T3_VOICE],
};

/* ==================================================================== */
/* TERM 4 — OPTIONAL CEO / FUTURE STATE                                 */
/* ==================================================================== */

const t4Lesson = (slug: string, title: string, summary: string, body: string, topics: string[]): LessonSeed =>
  lesson(slug, title, summary, {
    minutes: 30,
    objectives: [`Understand the core considerations of ${title.toLowerCase()}`, "Recognise the business milestones that make this relevant", "Know what to research further when the time comes"],
    blocks: [
      note("Term 4 is optional and deliberately later", "This term is not required for core Ascend graduation. It unlocks on business milestones rather than study progress, because engaging with it too early is an active distraction from building the business that would make it relevant."),
      prose(body),
    ],
    ascendExample: "Revisit this module when the unlock triggers for Term 4 have genuinely been met — the content is written to be studied against a real business, not hypothetically.",
    mistakes: ["Studying this instead of acquiring clients", "Building organisational structure before there is anything to structure", "Optimising for an exit before there is a business to sell"],
    exercise: "When Term 4 is unlocked, map this topic against Ascend's actual position at that time and write what changes as a result.",
    summaryText: summary,
    topics,
  });

const T4_LEADERSHIP: ModuleSeed = {
  slug: "t4-m1-founder-to-ceo",
  number: 1,
  title: "Founder to CEO",
  summary: "Leadership, hiring employees, organisational design, managers, performance and culture.",
  track: "ceo",
  lessons: [
    t4Lesson(
      "t4-m1-l1-founder-transition",
      "The founder-to-CEO transition",
      "Moving from doing the work to owning the outcome of work done by others.",
      "The transition is from being the best deliverer to being accountable for a system that delivers without you. It requires giving up the identity of the person who fixes things, which is usually harder than the operational change. The practical markers: you stop being the escalation path for every incident, decisions are made by documented criteria rather than your judgement in the moment, and your calendar is dominated by hiring, systems and strategy rather than delivery.",
      ["delegation" as string, "first-contractor"],
    ),
    t4Lesson(
      "t4-m1-l2-employees-org-design",
      "Hiring employees and organisational design",
      "The step from contractors to employees, and structuring roles.",
      "Employees differ from contractors legally, financially and culturally: superannuation, payroll tax, leave entitlements, workplace obligations and a fundamentally different commitment on both sides. Organisational design at small scale means defining roles around outcomes rather than tasks, keeping the structure flat, and being explicit about who decides what. Get professional advice on employment obligations before the first hire — misclassifying a contractor as an employee, or vice versa, is a common and expensive mistake in Australia.",
      ["first-contractor", "au-business-admin" as string],
    ),
    t4Lesson(
      "t4-m1-l3-managers-performance-culture",
      "Managers, performance management and culture",
      "The first manager, the feedback loop, and what culture actually is.",
      "Culture is what gets tolerated, not what is written on a wall. At small scale it is set entirely by what the founder does when something goes wrong. Performance management requires clear expectations, regular specific feedback, and the willingness to have the uncomfortable conversation early — the alternative is a problem that grows until it damages a client relationship. The first manager hire is a genuine discontinuity: managing people is a different skill from doing the work well, and promoting your best deliverer into it without support usually costs you both.",
      ["delegation" as string],
    ),
  ],
};

const T4_FINANCE: ModuleSeed = {
  slug: "t4-m2-advanced-finance",
  number: 2,
  title: "Advanced Finance & Enterprise",
  summary: "Forecasting, budgeting, cash management, enterprise sales, procurement and larger contracts.",
  track: "ceo",
  lessons: [
    t4Lesson(
      "t4-m2-l1-forecasting-budgeting",
      "Advanced forecasting, budgeting and cash management",
      "Running the business on a model rather than a bank balance.",
      "Forecasting at this stage means a rolling model with revenue by client and cohort, delivery capacity, hiring costs, and scenario planning for best, expected and poor cases. Budgets become commitments rather than estimates. Cash management extends to reserves policy — typically three to six months of operating costs — plus deliberate handling of the timing gap between paying staff and collecting from clients, which widens as headcount grows.",
      ["cash-flow", "capacity"],
    ),
    t4Lesson(
      "t4-m2-l2-enterprise-sales",
      "Enterprise sales, procurement and larger contracts",
      "Longer cycles, more stakeholders, and requirements SMB work never has.",
      "Enterprise buying involves multiple stakeholders, formal procurement, security questionnaires, insurance minimums, SLAs, penalty clauses and payment terms measured in months. The sales cycle is six to eighteen months and the cost of pursuing it is significant. The decision is whether Ascend's economics can absorb that cycle, and whether the delivery organisation can meet the operational commitments — SLAs and audit requirements are promises about capability, not sales language.",
      ["proposal-structure" as string, "contracts" as string],
    ),
  ],
};

const T4_FUTURE: ModuleSeed = {
  slug: "t4-m3-expansion-exit",
  number: 3,
  title: "Expansion, Valuation and Exit",
  summary: "New markets and services, strategic partnerships, valuation, acquisition, exit and succession.",
  track: "ceo",
  lessons: [
    t4Lesson(
      "t4-m3-l1-expansion",
      "Expansion: new markets, new services, partnerships",
      "Growing beyond the original niche without losing what made it work.",
      "Expansion options are geographic, vertical (new industries), horizontal (new services) or through partnership and acquisition. Each dilutes the focus that made the original business work, so the test is whether the new area shares delivery capability, sales motion or client base with the existing one. Strategic partnerships at this scale are formal: defined referral economics, joint delivery obligations, and an exit clause.",
      ["niche-selection", "productised-vs-custom"],
    ),
    t4Lesson(
      "t4-m3-l2-valuation-exit",
      "Valuation, acquisition, exit and succession",
      "What an agency is worth, and what makes it saleable at all.",
      "Service businesses are typically valued on a multiple of normalised earnings, adjusted heavily for risk. The factors that raise the multiple are exactly the ones this programme has been building: recurring revenue, low client concentration, documented systems, a team that delivers without the founder, and clean financial records. An agency where the founder is the delivery, the sales and the relationships is not a business that can be sold — it is a job. Succession planning is the same work approached from the other direction: making the business survive your absence, whether that absence is a holiday, an illness or an exit.",
      ["mrr-churn", "client-concentration", "recurring-revenue"],
    ),
  ],
};

export const TERM_4: TermSeed = {
  slug: "term-4-ceo-future",
  number: 4,
  title: "CEO / Future State",
  subtitle: "Optional — unlocks on business milestones",
  outcome: "I can lead Ascend as an organisation rather than operate it as an individual.",
  description:
    "Term 4 is optional and is NOT required for core Ascend graduation. It covers leadership, employees, organisational design, advanced forecasting, enterprise clients, expansion, valuation, acquisition and exit. It stays locked until real business milestones make it relevant, because studying it during early-stage Ascend development is an active distraction from the work that would make it applicable.",
  isOptional: true,
  unlockTriggers: [
    "Ascend has passed ASCEND GROWTH READY (Terms 1-3 complete)",
    "At least 10 active clients",
    "MRR at or above $8,000",
    "At least one contractor delivering work from SOPs",
    "Founder delivery time below 50% of working hours",
  ],
  award: "ASCEND CEO",
  modules: [T4_LEADERSHIP, T4_FINANCE, T4_FUTURE],
};
