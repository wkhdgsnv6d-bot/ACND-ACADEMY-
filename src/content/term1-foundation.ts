import type { ModuleSeed } from "./types";
import { ascend, code, danger, flow, note, prose, table, warn } from "./types";

/**
 * TERM 1 — Modules 1-3
 * Foundations, finance & pricing, early market validation.
 */

export const MODULE_1: ModuleSeed = {
  slug: "t1-m1-ascend-foundations",
  number: 1,
  title: "Ascend Foundations",
  summary:
    "What Ascend is, who it serves, how a service business actually makes money, and how to tell a valuable problem from an interesting one.",
  outcome: "I can explain what Ascend sells, to whom, and why they would pay for it.",
  lessons: [
    {
      slug: "t1-m1-l1-what-ascend-is",
      title: "What Ascend is",
      summary: "Defining the business precisely enough that you can explain it in one sentence and defend it in ten.",
      minutes: 20,
      objectives: [
        "State what Ascend does in a single sentence a non-technical business owner understands",
        "Distinguish Ascend from a web design studio, an IT provider and a marketing agency",
        "Name the boundary of what Ascend does not do",
      ],
      blocks: [
        prose(
          "Ascend is an AI automation, web development and digital systems agency. In plain terms: Ascend builds the systems a small business uses to get enquiries, respond to them, track them, and follow them up — and then keeps those systems running.\n\nThat definition matters more than it looks. A business that cannot say what it does in one sentence cannot be recommended by anyone. Referrals only travel through sentences people can repeat.",
        ),
        prose(
          "There are three service pillars, and they compound:\n\n1. **Websites** — the front door. Conversion-focused, fast, measurable.\n2. **CRM and lead management** — where an enquiry goes so it does not get lost.\n3. **AI automation** — the work that happens without anyone remembering to do it: instant responses, qualification, follow-up, reminders, reviews, reactivation.\n\nSold separately, each of these is a commodity someone will undercut. Sold together, they form a system, and a system is much harder to replace.",
        ),
        flow(
          "Ascend's core value chain",
          [["Enquiry"], ["Website / Call / Form"], ["CRM record"], ["AI qualification + instant response"], ["Follow-up automation"], ["Booking"], ["Measured outcome"]],
          "Everything Ascend sells lives somewhere on this chain. If a proposed service does not sit on it, question whether it belongs.",
        ),
        note(
          "The one-sentence version",
          "\"I build the websites and automated systems that make sure a small business never loses an enquiry — and I can show you the numbers afterwards.\"",
        ),
        prose(
          "Ascend is deliberately *not*: a general IT support company, a print/branding studio, a paid-ads agency, or an enterprise software consultancy. Each of those is a legitimate business. None of them is this one. Saying no to them is what keeps the offer coherent and the delivery repeatable.",
        ),
      ],
      keyTerms: [
        ["Agency", "A business that delivers a service to clients on an ongoing or project basis, using the agency's own people and systems."],
        ["Digital system", "A connected set of tools — website, CRM, automation — that performs a business process end to end."],
        ["Service pillar", "One of the coherent groups of offers a business sells. Ascend has three."],
        ["Scope boundary", "The explicit line between what a business will and will not deliver."],
      ],
      ascendExample:
        "A local plumber gets 40 enquiries a month: 25 phone calls, 10 form submissions, 5 Facebook messages. Roughly 12 of the calls go unanswered because he is under a house. Nothing is written down. Ascend's system: website that captures enquiries properly, a CRM so every enquiry becomes a record, a missed-call-to-SMS automation, an AI qualification step, and a follow-up sequence. He does not buy 'a website'. He buys 'stop losing twelve jobs a month'.",
      workedExample:
        "Take the plumber above. Twelve missed calls a month, roughly a third would have converted, average job value $450. That is 4 × $450 = $1,800/month in recovered revenue from one automation. Ascend charging a $2,500 setup and $250/month is an easy conversation. Ascend charging $2,500 for 'a website' is a hard one. Same work, different frame.",
      mistakes: [
        "Describing Ascend by its tools ('I use n8n and Next.js') instead of its outcome — nobody buys a tool list",
        "Widening the offer to whatever the prospect asks for, which destroys repeatability and margin",
        "Confusing 'what I can build' with 'what Ascend sells' — capability is not an offer",
      ],
      exercise:
        "Write Ascend's one-sentence description three ways: for a tradesperson, for a clinic manager, and for another agency owner. Each must be under 25 words, contain no tool names, and name a specific outcome. Save the best version — you will use it in outreach in Term 2.",
      summaryText:
        "Ascend builds and maintains the website + CRM + automation system that captures, responds to and follows up every enquiry for a small business. The three pillars compound into a system that is hard to replace. The boundary — what Ascend does not do — is as important as the offer.",
      further: [{ label: "Revisit after Module 3 — your interviews will sharpen this sentence" }],
      topics: ["ascend-identity", "value-proposition"],
      cards: [
        { front: "Ascend's three service pillars", back: "Websites, CRM & lead management, AI automation." },
        { front: "Why sell the three pillars together rather than separately?", back: "Separately they are commodities. Together they form a system, which is harder to replace and worth more." },
        { front: "Test of a good one-sentence business description", back: "Someone else can repeat it accurately to a third person. Referrals only travel through repeatable sentences." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l1-a",
          type: "multiple-choice",
          dimension: "knowledge",
          difficulty: 1,
          prompt: "Which description is most likely to generate a referral?",
          options: [
            "\"I build automations with n8n and websites with Next.js.\"",
            "\"I make sure small businesses never lose an enquiry, and I can prove it with numbers.\"",
            "\"I'm a full-stack developer and AI specialist.\"",
            "\"I do digital transformation for SMBs.\"",
          ],
          correct: 1,
          explanation:
            "Referrals travel through sentences a non-expert can repeat. Tool names and abstract jargon do not survive being retold; a specific, concrete outcome does.",
          knowledgeCheck: true,
        },
        {
          slug: "q-t1-m1-l1-b",
          type: "explain",
          dimension: "sales",
          difficulty: 2,
          prompt: "A prospect asks Ascend to manage their Google Ads. Explain in your own words how you decide whether to take it, and what you say.",
          rubric: [
            { point: "Recognises paid ads is outside the three pillars", weight: 2 },
            { point: "Considers whether it is adjacent enough to support the core outcome", weight: 1 },
            { point: "Names the cost of scope drift: repeatability, margin, competence", weight: 2 },
            { point: "Gives a concrete response — decline, refer, or scope as research-first", weight: 2 },
          ],
          explanation:
            "The strong answer says no to delivery but yes to the relationship: decline the ads management, refer it to a specialist, and keep ownership of the site, CRM and tracking so the ads have somewhere good to land.",
        },
      ],
    },
    {
      slug: "t1-m1-l2-what-an-agency-does",
      title: "What an AI automation / web agency actually does",
      summary: "The real work behind the label: discovery, build, integrate, operate, report.",
      minutes: 20,
      objectives: [
        "List the five phases of agency work and what is delivered in each",
        "Explain why the operate phase, not the build phase, determines profitability",
        "Identify which phases a beginner underestimates",
      ],
      blocks: [
        prose(
          "The label 'agency' hides the actual job. Broken down, agency work is five phases, and the money and the risk are not evenly distributed across them.",
        ),
        table(
          ["Phase", "What actually happens", "Where beginners go wrong"],
          [
            ["Discovery", "Map the current process, find where enquiries leak, quantify the cost", "Skipped entirely — jump straight to quoting a website"],
            ["Scope & propose", "Define deliverables, exclusions, price, timeline", "No exclusions written, so every request is 'included'"],
            ["Build", "Website, CRM configuration, automations, integrations", "Overbuilt: features nobody asked for, no tests"],
            ["Launch & QA", "Test on real devices, verify tracking, migrate DNS, monitor", "Launch on a Friday, no rollback plan, no monitoring"],
            ["Operate", "Support, fixes, reporting, improvements, retainer work", "Unpriced, unbounded, eats every hour of the next month"],
          ],
          "The five phases of a client engagement",
        ),
        prose(
          "Most beginners believe the build phase is the business. It is not. The build is the part that ends. The operate phase is the part that recurs — and it is where a solo agency either compounds into a stable income or drowns in unpaid support.",
        ),
        warn(
          "The support trap",
          "A $5,000 build that comes with 'we'll look after you' and no defined support scope routinely consumes 3-5 unpaid hours a month, forever. At an effective rate of $120/hour that is $4,300-$7,200 of unpriced work a year, from one client. This single mistake destroys more small agencies than bad code does.",
        ),
        prose(
          "There is also a phase most people never name: **the systems phase** — the work Ascend does on itself. Templates, SOPs, reusable automation workflows, a proposal template, a QA checklist. It is unbillable and it is the only reason the second client is more profitable than the first.",
        ),
      ],
      keyTerms: [
        ["Discovery", "Structured investigation of a client's current process before proposing anything."],
        ["Scope", "The explicit list of what is included in an engagement — and what is not."],
        ["Retainer", "A recurring monthly fee for a defined set of ongoing work."],
        ["Unbillable systems work", "Internal work (templates, SOPs, reusable components) that makes future delivery cheaper."],
      ],
      ascendExample:
        "Ascend's first client build takes 40 hours. The second, similar build takes 26 — because the lead-capture form, the CRM pipeline structure and the missed-call automation were turned into reusable templates. The third takes 19. None of that saving came from typing faster.",
      workedExample:
        "Client A: $4,500 setup, 40 hours build, plus 4 hours/month unpriced support. Year one: $4,500 revenue for 40 + 48 = 88 hours = $51/hour.\nClient B: $4,500 setup, 40 hours build, plus a $250/month retainer covering 2 hours. Year one: $4,500 + $3,000 = $7,500 for 40 + 24 = 64 hours = $117/hour. Identical build. More than double the effective rate.",
      mistakes: [
        "Treating the build as the whole job and pricing only for it",
        "Offering unbounded support to close the sale, then resenting it for two years",
        "Never doing the unbillable systems work, so every project starts from zero",
      ],
      exercise:
        "Take a hypothetical $5,000 website + CRM + automation project. Write out the five phases with an hour estimate for each. Then add a sixth line: hours per month of support you would expect if you never defined its scope. Compare your total to the price.",
      summaryText:
        "Agency work is discovery, scope, build, launch and operate — plus internal systems work. Beginners over-invest in build and under-price operate. The systems phase is what makes each subsequent project cheaper to deliver.",
      topics: ["agency-business-model", "unit-economics", "support-model"],
      cards: [
        { front: "The five phases of an agency engagement", back: "Discovery → Scope & propose → Build → Launch & QA → Operate." },
        { front: "Why is the operate phase the one that decides profitability?", back: "It recurs. Unpriced support repeats every month forever; the build only happens once." },
        { front: "What is unbillable systems work and why does it matter?", back: "Internal templates, SOPs and reusable workflows. It is why the second client is cheaper to deliver than the first." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l2-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "Which phase most commonly destroys a small agency's effective hourly rate?",
          options: ["Discovery", "Build", "Launch & QA", "Operate"],
          correct: 3,
          explanation:
            "Unscoped ongoing support recurs every month indefinitely. A build overrun hurts once; an unbounded operate phase hurts forever.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l3-core-services",
      title: "Ascend's core services",
      summary: "The concrete deliverables behind each pillar, and what each one is worth.",
      minutes: 25,
      objectives: [
        "Describe each core service as a deliverable, not a technology",
        "Match a service to the business symptom it treats",
        "Explain how the services connect into one system",
      ],
      blocks: [
        table(
          ["Service", "Deliverable", "Business symptom it treats"],
          [
            ["Business website", "Fast, mobile-first, conversion-focused site with tracked enquiry forms", "\"People find us and then do nothing\""],
            ["Lead capture", "Forms, click-to-call, callback requests, all feeding one place", "\"Enquiries come in five different ways and get lost\""],
            ["CRM setup", "Contacts, companies, deals, a pipeline with real stages, owners and tasks", "\"I don't know who I've quoted or who I owe a call\""],
            ["Instant response automation", "Auto-reply within 60 seconds; missed-call-to-SMS", "\"By the time I call back they've booked someone else\""],
            ["AI qualification", "LLM classifies and summarises the enquiry, routes urgent ones", "\"I waste time on enquiries that were never going to buy\""],
            ["Follow-up automation", "Multi-step sequences for quotes, no-shows, cold leads", "\"I quote and then never chase\""],
            ["Booking system", "Calendar integration, confirmations, reminders", "\"Half my no-shows are people who forgot\""],
            ["Review automation", "Post-job review requests routed to Google", "\"We do great work and have 6 reviews\""],
            ["Analytics & reporting", "Conversion tracking, source attribution, monthly report", "\"I have no idea what's working\""],
            ["SEO (Term 2)", "Technical fixes, on-page, local visibility", "\"We don't show up on Google\""],
            ["AI customer service (Term 2)", "Knowledge-grounded answers with escalation", "\"I answer the same 12 questions every day\""],
            ["AI receptionist (Term 3)", "Voice AI that answers, qualifies, books and escalates", "\"Nobody answers the phone between 7am and 5pm\""],
          ],
        ),
        prose(
          "Notice what is in the right-hand column: sentences a business owner would actually say. That is the language of the sale. The left column is the language of delivery. Confusing the two is the most common reason a technically capable person cannot sell.",
        ),
        ascend(
          "How the services compound",
          "A website alone increases enquiries. A website + CRM means none are lost. + instant response means fewer go to a competitor. + follow-up means more of the slow ones convert. + reporting means the client can see all of it. Each layer increases the value of the layers beneath it — which is why Ascend's packages are layered rather than à la carte.",
        ),
      ],
      keyTerms: [
        ["Deliverable", "A specific, verifiable thing the client receives."],
        ["Lead capture", "Every mechanism by which an enquiry enters the business."],
        ["Qualification", "Deciding how valuable and how urgent an enquiry is."],
        ["Attribution", "Knowing which source produced a given enquiry."],
      ],
      ascendExample:
        "A dental clinic buys the Growth package: website refresh, HubSpot pipeline for new-patient enquiries, instant SMS response, AI qualification (routing 'emergency, in pain' differently from 'thinking about Invisalign'), appointment reminders, and a monthly report. Six services, one system, one invoice.",
      mistakes: [
        "Pitching services as a menu and letting the client assemble a system that does not work",
        "Leading with the technology instead of the symptom",
        "Selling a website to a business whose real problem is that nobody answers the phone",
      ],
      exercise:
        "For each of the 12 services above, write the single sentence you would say to a business owner to explain it — with no tool names and no jargon. Under 20 words each.",
      summaryText:
        "Ascend's services are deliverables that treat named business symptoms. The services compound: each layer raises the value of the ones beneath it, which is why they are sold as packages rather than a menu.",
      topics: ["ascend-identity", "features-vs-outcomes"],
      cards: [
        { front: "Symptom: 'By the time I call back they've booked someone else'", back: "Instant response automation — auto-reply within 60 seconds and missed-call-to-SMS." },
        { front: "Symptom: 'I don't know who I've quoted or who I owe a call'", back: "CRM setup: contacts, deals, a real pipeline, owners and tasks." },
        { front: "Why does Ascend sell packages rather than an à la carte menu?", back: "The services compound. A client assembling their own selection often buys layers that do not work without the ones they skipped." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l3-a",
          type: "scenario",
          dimension: "sales",
          difficulty: 3,
          prompt:
            "A landscaper says: \"I need a new website, mine looks dated.\" In discovery you learn he gets 30 enquiries a month, converts 6, and admits he 'probably' forgets to follow up most quotes. What do you recommend, and how do you explain it without insulting his original request?",
          rubric: [
            { point: "Identifies the real leak is follow-up, not the website's appearance", weight: 3 },
            { point: "Does not simply refuse the website — it is still the front door and his stated want", weight: 1 },
            { point: "Quantifies the follow-up gap in dollars", weight: 2 },
            { point: "Frames the recommendation as adding to his idea, not correcting it", weight: 2 },
          ],
          explanation:
            "24 lost enquiries a month is a far bigger number than a dated design. The strong answer prices the site he asked for, then shows the arithmetic on unfollowed quotes and proposes the CRM + follow-up layer as the higher-return part of the same project.",
        },
      ],
    },
    {
      slug: "t1-m1-l4-how-service-businesses-make-money",
      title: "How service businesses make money",
      summary: "Revenue, cost, capacity and the three ways a service business can grow.",
      minutes: 25,
      objectives: [
        "Write the profit equation for a service business",
        "Name the four levers of growth and their relative difficulty",
        "Explain why capacity, not demand, usually caps a solo agency",
      ],
      blocks: [
        prose(
          "A service business converts hours and systems into money. The equation is unglamorous:\n\n**Profit = (Price per client × Number of clients) − (Delivery cost + Software + Fixed costs)**\n\nEverything you will learn about pricing, positioning, automation and delegation is an attempt to move one of those terms.",
        ),
        table(
          ["Lever", "How", "Difficulty", "Ceiling"],
          [
            ["Charge more", "Better positioning, proven outcomes, value pricing", "Medium", "What the market will bear"],
            ["Serve more clients", "More lead flow and conversion", "Medium", "Your capacity"],
            ["Deliver cheaper", "Templates, reusable automations, SOPs", "Low-medium", "Quality floor"],
            ["Increase recurring revenue", "Retainers, managed services", "Medium", "Client willingness to commit"],
          ],
        ),
        prose(
          "For a solo operator, the binding constraint is almost always **capacity**, not demand. There are roughly 1,400 productive hours in a working year once you subtract admin, sales, learning and life. If a project consumes 40 hours and support consumes 3 hours a month, then each client permanently consumes 36 hours a year of your remaining capacity. Twenty clients on that basis is 720 hours of support before you build anything new.",
        ),
        note(
          "The capacity arithmetic that decides your business model",
          "Productive hours per year ≈ 1,400. Support hours per client per year = 36. Build hours per new client = 40.\nIf you want 12 new builds a year (480 hours) and you already support 15 clients (540 hours), you have 380 hours left for sales, admin and improvement. That is the whole business, in three numbers.",
        ),
        prose(
          "This is why productisation and automation matter commercially, not just aesthetically. Cutting support from 3 hours to 45 minutes per client per month is not a tidiness exercise — it is a 75% increase in how many clients one person can carry.",
        ),
      ],
      keyTerms: [
        ["Capacity", "The number of productive hours actually available in a period."],
        ["Fixed costs", "Costs that do not vary with client count (software subscriptions, insurance, phone)."],
        ["Variable costs", "Costs that scale with delivery (contractor hours, per-client software, messaging fees)."],
        ["Recurring revenue", "Revenue that arrives without a new sale."],
      ],
      ascendExample:
        "Ascend at 10 clients: $18,000 setup revenue plus $4,500/month recurring = $72,000/year recurring. Delivery: 400 build hours, 360 support hours, 760 total. Software $600/month. That leaves ~640 hours a year for sales and improvement — which is exactly enough, and only because support was automated down.",
      workedExample:
        "Two agencies, identical revenue of $120,000.\nAgency A: 30 clients at $4,000 one-off, no retainers. Every January starts at zero and must sell 30 projects again.\nAgency B: 8 clients at $5,000 setup + $850/month. That is $40,000 setup + $81,600 recurring. January starts at $81,600 already committed.\nSame revenue. Completely different business.",
      mistakes: [
        "Chasing more leads when the actual constraint is delivery capacity",
        "Ignoring fixed software costs until they quietly consume a client's entire retainer",
        "Assuming a busy calendar means a healthy business",
      ],
      exercise:
        "Estimate your own realistic productive hours per week for the next 12 months. Multiply by 46 weeks. Then, using the package assumptions in Settings, calculate the maximum number of clients you could support at 3 hours/month each while still building 10 new projects a year. Write the number down — it is your capacity ceiling.",
      summaryText:
        "Profit = price × clients − costs. The four growth levers are price, volume, delivery cost and recurrence. For a solo operator the binding constraint is capacity, which makes reducing per-client support time a commercial strategy, not housekeeping.",
      topics: ["agency-business-model", "capacity", "recurring-revenue", "unit-economics"],
      cards: [
        { front: "The service business profit equation", back: "Profit = (price per client × clients) − (delivery cost + software + fixed costs)." },
        { front: "The four levers of growth", back: "Charge more, serve more clients, deliver cheaper, increase recurring revenue." },
        { front: "What usually caps a solo agency — demand or capacity?", back: "Capacity. Roughly 1,400 productive hours a year, and support consumes them permanently." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l4-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 3,
          prompt:
            "You have 1,400 productive hours this year. You plan 10 new builds at 40 hours each. Each existing client needs 3 support hours per month. How many clients can you support and still complete the builds, leaving 300 hours for sales and admin?",
          context: "Round down to a whole number of clients.",
          correct: 19,
          tolerance: 0.5,
          unit: "clients",
          explanation:
            "1,400 − 400 (builds) − 300 (sales/admin) = 700 hours for support. 700 ÷ 36 hours per client per year = 19.4 → 19 clients.",
        },
      ],
    },
    {
      slug: "t1-m1-l5-icp",
      title: "Ideal Customer Profile",
      summary: "Choosing who Ascend is for — and accepting who it is not for.",
      minutes: 25,
      objectives: [
        "Define an ICP using observable, checkable criteria",
        "Explain why a broad ICP makes outreach harder, not easier",
        "Write Ascend's starting ICP with disqualifiers",
      ],
      blocks: [
        prose(
          "An Ideal Customer Profile is not a demographic sketch. It is a filter you can apply to a list of real businesses and get a yes or no without guessing. If a criterion cannot be checked from the outside, it is not an ICP criterion — it is a hope.",
        ),
        table(
          ["Useful criterion (checkable)", "Useless criterion (unfalsifiable)"],
          [
            ["Has 3-30 staff", "\"Growth-minded\""],
            ["Spends money on Google Ads or has a paid listing", "\"Values quality\""],
            ["Enquiries arrive by phone during working hours", "\"Understands the importance of technology\""],
            ["Has a website older than 4 years, or no enquiry form", "\"Ready to invest in themselves\""],
            ["Under 20 Google reviews despite years of trading", "\"Wants to grow\""],
            ["Job value above $400", "\"Has budget\""],
          ],
        ),
        prose(
          "The instinct when starting is to keep the ICP wide, because narrowing feels like throwing away opportunity. It does the opposite. A wide ICP means every outreach message must be generic, every proposal is written from scratch, and no piece of proof you gather is relevant to the next prospect. A narrow ICP means your third conversation in an industry is dramatically better than your first.",
        ),
        ascend(
          "Ascend's starting ICP",
          "**Who:** Australian service businesses, 3-30 staff, owner-operated, job value $400+, phone-led enquiries, existing demand.\n**Sectors to start:** trades (plumbing, electrical, HVAC), health clinics (dental, physio, allied health), professional services (accountants, brokers, conveyancers).\n**Signals of fit:** slow or no reply to a test enquiry; no online booking; a form that goes nowhere; few recent reviews; visible ad spend.\n**Disqualifiers:** pre-revenue startups, businesses with no existing enquiry flow, anyone who needs the system to *create* demand from nothing, regulated data (health records, financial advice) beyond your current competence, and anyone whose stated budget is under the cost floor.",
        ),
        warn(
          "Enquiry flow is the hard prerequisite",
          "Ascend's system captures, responds to and follows up enquiries. It does not manufacture demand. A business with three enquiries a month does not have a follow-up problem — it has a demand problem, and Ascend's core services will not fix it. Selling to them produces an unhappy client and a bad case study.",
        ),
      ],
      keyTerms: [
        ["ICP", "Ideal Customer Profile: the checkable criteria that define a good-fit client."],
        ["Disqualifier", "A criterion that removes a prospect regardless of other fit."],
        ["Signal", "An externally observable indicator that a business has the problem you solve."],
      ],
      ascendExample:
        "Testing fit in five minutes: call the business at 10am on a Tuesday (do they answer?), submit their form with a real question (do they reply, and how fast?), check their Google profile (review count and recency), and look at their site on a phone. Four checks, no conversation, and you know whether they have the problem.",
      workedExample:
        "Prospect: suburban physiotherapy clinic, 6 staff, average client lifetime value ~$900.\nICP check: staff 3-30 ✓ · job value $400+ ✓ · phone-led ✓ · form test → no reply after 48 hours ✓ (problem confirmed) · 11 Google reviews since 2019 ✓ (review automation opportunity) · regulated health data ⚠ (do not touch clinical records; enquiry data only).\nVerdict: strong fit, with an explicit scope boundary around patient data.",
      mistakes: [
        "Writing an ICP full of adjectives you cannot check from a Google search",
        "Refusing to name disqualifiers, so every bad-fit lead still gets a proposal",
        "Selling lead-management to a business that has no leads",
      ],
      exercise:
        "Write Ascend's ICP as 6 checkable criteria and 4 disqualifiers. Then take 10 real local businesses and score each one. Record which criteria were hard to check from the outside — those need rewriting.",
      summaryText:
        "An ICP is a filter of externally checkable criteria plus explicit disqualifiers. Narrow beats broad because it makes outreach, proposals and proof reusable. Ascend's hard prerequisite is existing enquiry flow — the system captures demand, it does not create it.",
      topics: ["icp", "niche-selection", "when-not-to-sell"],
      cards: [
        { front: "What makes an ICP criterion useful?", back: "You can check it from the outside and get a yes/no without guessing. Adjectives like 'growth-minded' fail this test." },
        { front: "Ascend's hard prerequisite for a good-fit client", back: "Existing enquiry flow. Ascend captures and converts demand; it does not create demand from nothing." },
        { front: "Why does a narrow ICP make selling easier?", back: "Outreach, proposals and proof become reusable, so the third conversation in a sector is far better than the first." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l5-a",
          type: "multi-select",
          dimension: "sales",
          difficulty: 2,
          prompt: "Which of these are checkable ICP criteria you could verify without speaking to the business?",
          options: [
            "Fewer than 15 Google reviews",
            "Owner is open to new technology",
            "No online booking available on the website",
            "Values long-term partnerships",
            "Enquiry form receives no reply within 24 hours",
          ],
          correct: [0, 2, 4],
          explanation:
            "Review count, booking availability and reply speed are all observable from outside. Openness to technology and valuing partnerships are unfalsifiable until you are already in conversation, so they cannot filter a prospect list.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l6-pain-points",
      title: "Customer pain points",
      summary: "Separating irritations from expensive, recurring problems.",
      minutes: 20,
      objectives: [
        "Apply the three tests that make a pain worth solving",
        "Convert a described irritation into an estimated cost",
        "Recognise pain the client has already normalised",
      ],
      blocks: [
        prose(
          "Not all pain is commercial. A problem is worth paying to remove when it passes three tests:\n\n1. **Recurring** — it happens weekly or more, not once a year.\n2. **Expensive** — it costs money, time or reputation in a quantity the owner can feel.\n3. **Owned** — someone in the business is accountable for it and is annoyed by it.\n\nA problem that fails any one of these is interesting, not valuable.",
        ),
        table(
          ["Owner says", "Recurring?", "Expensive?", "Owned?", "Verdict"],
          [
            ["\"We miss calls when we're on site\"", "Daily", "~$1,800/mo in lost jobs", "Owner, personally", "High value"],
            ["\"Our logo is a bit dated\"", "Never", "Unclear", "Nobody", "Low value"],
            ["\"I forget to chase quotes\"", "Weekly", "30-40% of quoted value", "Owner", "High value"],
            ["\"Staff enter data into two systems\"", "Daily", "5 hrs/week of wages", "Office manager", "High value"],
            ["\"We'd like more social media\"", "Ongoing", "Unmeasurable", "Nobody specific", "Low value"],
          ],
        ),
        warn(
          "Normalised pain is invisible pain",
          "The most valuable problems are usually the ones the owner has stopped noticing. \"Yeah, we lose a few calls, that's just how it is in this trade.\" They will never raise it as a problem because they have reclassified it as weather. Your job in discovery is to make the cost visible, not to invent a new problem.",
        ),
        prose(
          "The counterpart skill is resisting the urge to solve loud-but-cheap pain. Owners complain most about what irritates them, which correlates poorly with what costs them. A five-minute daily annoyance is $1,200/year. A 30% quote follow-up failure on $200,000 of quotes is $60,000. The owner will mention the first one first.",
        ),
      ],
      keyTerms: [
        ["Recurring pain", "A problem that repeats on a short cycle, so the annual cost compounds."],
        ["Normalised pain", "A problem the business has accepted as unavoidable and stopped reporting."],
        ["Cost of the problem", "The estimated annual financial impact of a problem, in the client's own numbers."],
      ],
      ascendExample:
        "An electrician mentions the dated website twice and mentions 'oh, we miss a fair few calls' once, in passing, as a joke. The second sentence is worth roughly $22,000 a year. The first is worth an aesthetic improvement. Ascend's proposal leads with the second.",
      workedExample:
        "\"We miss a fair few calls.\" → How many a day? \"Three or four.\" → Do they call back? \"Some.\" → Of the ones that don't, how many would have booked? \"Maybe a third.\" → Average job? \"$450.\"\n3.5 missed × 22 working days = 77/month. Half never call back = 38. A third would have booked = 12.8 jobs × $450 = **$5,760/month**. That number came entirely from his own answers — which is what makes it persuasive rather than salesy.",
      mistakes: [
        "Solving the loudest complaint instead of the most expensive one",
        "Quantifying the problem with your own assumptions instead of the client's numbers",
        "Accepting 'a fair few' as an answer instead of pushing gently for a count",
      ],
      exercise:
        "List 8 pain points you would expect in a plumbing business. Score each 1-5 on recurring, expensive and owned. Then, for the top two, write the exact sequence of questions you would ask to turn it into a dollar figure using only the owner's answers.",
      summaryText:
        "Valuable pain is recurring, expensive and owned. The most valuable problems are often normalised and never volunteered. Quantify pain using the client's own numbers, and resist solving loud-but-cheap irritations.",
      topics: ["pain-points", "cost-of-problem"],
      cards: [
        { front: "The three tests of a pain worth solving", back: "Recurring, expensive, and owned by someone who is annoyed by it." },
        { front: "What is normalised pain?", back: "A problem the business has reclassified as unavoidable, so it is never volunteered — often the most valuable one." },
        { front: "Why quantify a problem using the client's own numbers?", back: "A figure they produced themselves is persuasive; a figure you produced is a sales tactic they can dismiss." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l6-a",
          type: "calculation",
          dimension: "sales",
          difficulty: 3,
          prompt:
            "A builder quotes 15 jobs a month at an average of $12,000. He follows up roughly 40% of them. Industry-typical, following up lifts conversion on a quote from 20% to 35%. What is the monthly revenue currently lost on unfollowed quotes?",
          context: "Consider only the 60% of quotes that are never followed up, and the difference in conversion rate.",
          correct: 16200,
          tolerance: 100,
          unit: "$ per month",
          explanation:
            "Unfollowed quotes = 15 × 60% = 9. Conversion uplift from following up = 35% − 20% = 15 percentage points. 9 × 0.15 = 1.35 additional jobs × $12,000 = $16,200/month.",
        },
      ],
    },
    {
      slug: "t1-m1-l7-jtbd",
      title: "Jobs to be done",
      summary: "What the client is really hiring your system to accomplish.",
      minutes: 20,
      objectives: [
        "State a job-to-be-done in the client's terms, not yours",
        "Distinguish functional, emotional and social jobs",
        "Use JTBD to explain why two clients buy the same thing for different reasons",
      ],
      blocks: [
        prose(
          "People do not buy products. They hire something to make progress in a situation. The classic framing: nobody wants a drill, they want a hole — and actually they want a shelf, and actually they want the room to stop looking unfinished.",
        ),
        prose(
          "Every purchase has three layers:\n\n- **Functional job** — the practical outcome. \"Stop losing enquiries.\"\n- **Emotional job** — how they want to feel. \"Stop feeling like I'm dropping balls.\"\n- **Social job** — how they want to be seen. \"Look like a proper business, not a bloke with a ute.\"\n\nMost technical people address only the functional layer. Most of the decision happens in the other two.",
        ),
        table(
          ["Client", "Functional job", "Emotional job", "Social job"],
          [
            ["Plumber, 12 staff", "Never miss a call", "Stop feeling disorganised", "Compete with the franchise operator"],
            ["Dental clinic manager", "Fill the appointment book", "Stop chasing patients personally", "Look modern to new patients"],
            ["Accountant", "Qualify enquiries before they take a meeting", "Stop wasting Saturdays on tyre-kickers", "Appear selective and in demand"],
          ],
        ),
        note(
          "Why this changes your proposal",
          "If the emotional job is \"stop feeling disorganised\", then a dashboard the owner can open on their phone is not a nice-to-have — it is a core deliverable, because it is the visible proof that the feeling has changed. Functional-only thinking would call it scope creep.",
        ),
      ],
      keyTerms: [
        ["Job to be done", "The progress a customer is trying to make in a specific situation."],
        ["Functional job", "The practical task to be accomplished."],
        ["Emotional job", "The internal state the customer wants to reach."],
        ["Social job", "How the customer wants to be perceived by others."],
      ],
      ascendExample:
        "Two clients buy identical missed-call automations. The plumber's job is 'capture the revenue'. The clinic's job is 'stop patients feeling ignored'. Same build; the plumber's report should show recovered jobs and dollars, the clinic's should show response times and patient sentiment. The reporting is where the JTBD shows up.",
      mistakes: [
        "Treating emotional and social jobs as fluff and building only for the functional one",
        "Assuming every client in a sector shares one job",
        "Writing case studies that describe the build rather than the progress made",
      ],
      exercise:
        "Take three real local businesses. For each, write the functional, emotional and social job you believe Ascend's system would be hired to do. Then note how the monthly report would differ for each.",
      summaryText:
        "Clients hire a system to make progress. Every purchase has functional, emotional and social layers; technical people default to the functional one. The other two determine which deliverables actually matter to the buyer.",
      topics: ["jtbd", "features-vs-outcomes"],
      cards: [
        { front: "The three layers of a job to be done", back: "Functional (the practical outcome), emotional (how they want to feel), social (how they want to be seen)." },
        { front: "Why do two clients buy the same automation for different reasons?", back: "The functional job is shared; the emotional and social jobs differ — which changes what you report on." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l7-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "A client says: \"I want to look like a real business, not a one-man band.\" Which job layer is this, and what follows?",
          options: [
            "Functional — build more features",
            "Social — the branding, response speed and professionalism of automated communications are core deliverables, not polish",
            "Emotional — reassure them verbally and move on",
            "It is not a job to be done, just a comment",
          ],
          correct: 1,
          explanation:
            "This is a social job. It reframes things a functional-only view would call cosmetic — the tone of automated SMS replies, branded confirmations, a professional booking flow — into deliverables that directly serve why they are buying.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l8-features-vs-outcomes",
      title: "Features vs outcomes",
      summary: "Translating what you built into what changed.",
      minutes: 15,
      objectives: [
        "Translate any feature into an outcome statement",
        "Recognise feature-led language in your own writing",
        "Explain why outcome language is also more honest, not just more persuasive",
      ],
      blocks: [
        table(
          ["Feature (what it is)", "Outcome (what changes)"],
          [
            ["n8n workflow with a webhook trigger", "Every enquiry gets a reply in under 60 seconds, day or night"],
            ["HubSpot pipeline with 5 stages", "You can see every open quote and who owes whom a call, on one screen"],
            ["AI classification node", "Emergencies jump the queue; price-shoppers get an automated answer"],
            ["Twilio missed-call handler", "The 12 calls a month you can't answer get a text back within a minute"],
            ["Google Analytics event tracking", "You'll know which of your marketing actually produced work"],
          ],
        ),
        prose(
          "The translation test: after each sentence, silently ask **\"so what?\"** If there is a sensible answer, you have not finished translating.\n\n\"It uses a webhook.\" So what? \"So it's instant.\" So what? \"So you reply before your competitor does.\" That is the outcome.",
        ),
        note(
          "Outcome language is more honest",
          "Feature language lets you overpromise safely — \"AI-powered lead qualification\" commits you to nothing measurable. Outcome language — \"emergencies reach you within 60 seconds\" — is a claim you must actually meet. That is precisely why it is more persuasive, and why you should only write outcomes you can defend.",
        ),
      ],
      keyTerms: [
        ["Feature", "A capability of the thing you built."],
        ["Outcome", "The measurable change in the client's business."],
        ["So-what test", "Repeatedly asking 'so what?' until the answer is a business change."],
      ],
      ascendExample:
        "Ascend's proposal never contains the phrase 'AI-powered'. It contains 'enquiries are answered within 60 seconds, and urgent ones are flagged to your phone'. The first is a feature and a fashion. The second is a commitment you can measure at the end of the month.",
      mistakes: [
        "Listing the stack in a proposal as if the client is buying software",
        "Writing outcomes you cannot measure, which is just feature language wearing a costume",
        "Promising outcomes that depend on factors outside the system (e.g. guaranteeing more enquiries when you only improved response speed)",
      ],
      exercise:
        "Take the 12 services from Lesson 3 and write an outcome statement for each. Apply the so-what test to every one. Then mark any outcome you could not actually measure at the end of month one — rewrite those until you can.",
      summaryText:
        "Features describe what you built; outcomes describe what changed. Use the so-what test until the answer is a business change. Only write outcomes you could measure and defend.",
      topics: ["features-vs-outcomes", "value-proposition"],
      cards: [
        { front: "The so-what test", back: "After each claim, ask 'so what?' until the answer is a measurable business change. That is the outcome." },
        { front: "Why is outcome language more honest than feature language?", back: "It commits you to something measurable. 'AI-powered' commits you to nothing." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l8-a",
          type: "short-answer",
          dimension: "sales",
          difficulty: 2,
          prompt: "Rewrite this as an outcome, in one sentence: \"We implement a Supabase-backed lead database with row-level security.\"",
          rubric: [
            { point: "Removes tool names", weight: 2 },
            { point: "States a client-visible change", weight: 3 },
            { point: "Is measurable or verifiable", weight: 2 },
          ],
          explanation:
            "Something like: \"Every enquiry is stored in one place that only you and your team can see, and nothing gets lost between systems.\" No tool names, a visible change, and verifiable.",
        },
      ],
    },
    {
      slug: "t1-m1-l9-value-propositions",
      title: "Value propositions",
      summary: "A specific, testable claim about the change Ascend creates.",
      minutes: 20,
      objectives: [
        "Write a value proposition using a repeatable structure",
        "Test a value proposition for specificity and falsifiability",
        "Adapt one core proposition to different sectors without diluting it",
      ],
      blocks: [
        prose(
          "A value proposition is a claim, not a slogan. The structure that works:\n\n**For [specific customer] who [specific situation], Ascend [specific change], unlike [the realistic alternative].**\n\nEach bracket must be specific enough to be wrong. If no reasonable person could dispute it, it says nothing.",
        ),
        table(
          ["Weak", "Why it fails", "Stronger"],
          [
            ["\"We help businesses grow with AI.\"", "Every bracket is empty; unfalsifiable", "\"For plumbing businesses that miss calls on site, Ascend replies to every missed call by text within 60 seconds — unlike an answering service, there's no per-call fee and the enquiry lands in your CRM.\""],
            ["\"Modern websites for modern businesses.\"", "No customer, no situation, no change", "\"For clinics whose website form goes to an inbox nobody checks, Ascend routes every enquiry into a tracked pipeline with automatic follow-up.\""],
            ["\"Save time with automation.\"", "No quantity, no alternative named", "\"For accountants spending Saturdays on unqualified enquiries, Ascend qualifies and books only the ones that match your minimum fee.\""],
          ],
        ),
        note(
          "Naming the alternative",
          "Most propositions omit 'unlike…' because it feels combative. It is the most useful part: it forces you to know what the buyer would otherwise do — hire a receptionist, use an answering service, do nothing, ask their nephew. If you cannot name the realistic alternative, you do not understand the decision they are making.",
        ),
      ],
      keyTerms: [
        ["Value proposition", "A specific claim about the change you create for a defined customer."],
        ["Falsifiable", "Capable of being shown to be wrong — the test of a claim that means something."],
        ["Realistic alternative", "What the buyer would actually do if they did not hire you (often 'nothing')."],
      ],
      ascendExample:
        "\"For Australian trades businesses with 3-30 staff who lose enquiries while on site, Ascend captures every call, form and message into one system and replies within 60 seconds — unlike an answering service, the enquiry is qualified, recorded and followed up automatically, with no per-call charge.\"",
      workedExample:
        "Test it: Specific customer? Australian trades, 3-30 staff ✓. Specific situation? Losing enquiries while on site ✓. Specific change? Captured and replied within 60 seconds ✓. Realistic alternative named? Answering service ✓. Falsifiable? Yes — you could measure reply times and fail ✓. That last property is what makes it worth saying.",
      mistakes: [
        "Writing a proposition that could belong to any agency in the country",
        "Omitting 'unlike', so the buyer has no reason to choose you over doing nothing",
        "Making a claim you have not yet built the capability to keep",
      ],
      exercise:
        "Write three value propositions using the structure — one for trades, one for clinics, one for professional services. For each, name the realistic alternative honestly, including 'do nothing'. Then mark which parts you could currently prove.",
      summaryText:
        "A value proposition names a specific customer, situation, change and alternative. It must be falsifiable. Naming the realistic alternative is the part most people skip and the part that clarifies the buyer's actual decision.",
      topics: ["value-proposition", "positioning"],
      cards: [
        { front: "Value proposition structure", back: "For [specific customer] who [specific situation], Ascend [specific change], unlike [realistic alternative]." },
        { front: "Why include 'unlike…'?", back: "It forces you to know what the buyer would otherwise do — including doing nothing. Without it you do not understand their decision." },
        { front: "Test of a meaningful value proposition", back: "It is falsifiable — a reasonable person could dispute it, and you could be measured against it." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l9-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "Which value proposition is falsifiable?",
          options: [
            "\"Ascend delivers premium digital solutions tailored to your business.\"",
            "\"Ascend helps you leverage AI to unlock growth.\"",
            "\"For clinics with no online booking, Ascend books appointments directly into your calendar and cuts no-shows with automated reminders.\"",
            "\"Ascend is your trusted technology partner.\"",
          ],
          correct: 2,
          explanation:
            "Only the third makes a claim that could be measured and found false: bookings landing in the calendar, and a change in no-show rate. The others cannot be wrong, so they cannot be persuasive.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l10-positioning",
      title: "Market positioning",
      summary: "The space Ascend occupies in a buyer's head, relative to everyone else they could call.",
      minutes: 20,
      objectives: [
        "Map the competitive set as the buyer sees it",
        "Choose a defensible position for a new agency",
        "Explain why 'cheaper' is the weakest available position",
      ],
      blocks: [
        prose(
          "Positioning is not what you say about yourself; it is the slot you occupy relative to the alternatives the buyer is already aware of. For an SMB owner deciding what to do about enquiries, the mental list is roughly:",
        ),
        table(
          ["Alternative", "Perceived cost", "Perceived risk", "Ascend's angle"],
          [
            ["Do nothing", "Free", "None (invisible)", "Make the current cost visible"],
            ["Nephew / local freelancer", "$500-2,000", "Disappears, no support", "Reliability, documentation, ownership"],
            ["Website template (Wix/Squarespace)", "$30/month", "Low", "It captures nothing and follows up nothing"],
            ["Answering service", "$200-800/month", "Low", "Per-call fees, no CRM, no follow-up"],
            ["Marketing agency", "$2,000-5,000/month", "High (lock-in, jargon)", "Systems you own, outcomes you can check"],
            ["GoHighLevel reseller", "$300-800/month", "High (total lock-in)", "Client-owned infrastructure"],
          ],
        ),
        prose(
          "For a new agency the strongest available positions are **specificity** and **accountability**, because neither requires a track record you do not yet have:\n\n- *Specificity*: \"I work with plumbing and electrical businesses\" beats \"I work with anyone\" from day one.\n- *Accountability*: \"You'll get a monthly report showing exactly how many enquiries came in, how fast they were answered, and how many booked\" is a promise about your behaviour, not your history.",
        ),
        danger(
          "Do not position on price",
          "Competing on 'cheaper' is available to anyone, immediately, and the only defence is being cheaper again. It also selects for clients who will not pay for support, will resist retainers, and will leave for the next cheaper option. A new agency positioned on price has no path to a sustainable rate.",
        ),
      ],
      keyTerms: [
        ["Positioning", "The slot you occupy in a buyer's mind relative to their known alternatives."],
        ["Competitive set", "The alternatives the buyer actually considers, including doing nothing."],
        ["Defensible position", "One that a competitor cannot copy by simply changing a number."],
      ],
      ascendExample:
        "Ascend's position: \"The systems partner for Australian service businesses — client-owned infrastructure, measured results, and someone who answers the phone.\" Every clause targets a specific weakness in a named alternative: the reseller's lock-in, the agency's unmeasured retainer, and the freelancer's disappearance.",
      mistakes: [
        "Positioning against other agencies when the real competitor is 'do nothing'",
        "Choosing price as the differentiator because it is the easiest to explain",
        "Claiming a position (e.g. 'enterprise-grade') that delivery cannot support",
      ],
      exercise:
        "Draw the competitive set for one sector in your ICP. For each alternative, write what the buyer likes about it and what it fails at. Then write Ascend's position as a single sentence that attacks a specific failure, not the alternative in general.",
      summaryText:
        "Positioning is relative to the buyer's real alternatives — including doing nothing. For a new agency, specificity and accountability are the strongest positions because they require no track record. Price is the weakest, because anyone can copy it instantly.",
      topics: ["positioning", "competitor-research"],
      cards: [
        { front: "Ascend's real competitor in most deals", back: "Doing nothing. It costs the buyer nothing visible and carries no perceived risk." },
        { front: "Two positions available to a brand-new agency", back: "Specificity (a named sector) and accountability (promised reporting) — neither requires a track record." },
        { front: "Why is price the weakest position?", back: "Anyone can copy it instantly, and it selects for clients who will not fund support or retainers." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l10-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "A prospect compares Ascend to a $60/month website builder. What is the correct move?",
          options: [
            "Drop the price to narrow the gap",
            "Explain that the builder is bad software",
            "Reframe the comparison: the builder publishes pages, it does not capture, respond to or follow up enquiries — those are different jobs",
            "Walk away; they cannot afford Ascend",
          ],
          correct: 2,
          explanation:
            "They have miscategorised the purchase. The correct response is to separate the jobs — publishing versus capturing and converting — not to defend price or attack the tool. Attacking the tool insults a reasonable decision they already made.",
        },
      ],
    },
    {
      slug: "t1-m1-l11-competitor-research",
      title: "Competitor research",
      summary: "Reading the alternatives properly — what they promise, charge, and fail at.",
      minutes: 20,
      objectives: [
        "Research a competitor's offer, price and positioning from public information",
        "Identify the gap between what a competitor promises and what they deliver",
        "Avoid the trap of copying a competitor's positioning",
      ],
      blocks: [
        prose(
          "Competitor research has one purpose: finding the gap you can honestly occupy. It is not for imitation, and it is not for reassurance.",
        ),
        table(
          ["What to gather", "Where to find it", "What it tells you"],
          [
            ["Stated offer and packages", "Their website, pricing page", "What the market has been trained to expect"],
            ["Price points", "Pricing page, or a real enquiry", "The anchor in your prospect's head"],
            ["Positioning claim", "Homepage headline", "The slot they have taken"],
            ["Proof they use", "Case studies, reviews, logos", "The evidence standard in this market"],
            ["Complaints", "Google reviews, forums, ex-client comments", "The gap — this is the valuable part"],
            ["Response behaviour", "Submit a real enquiry and time the reply", "Whether they practise what they sell"],
          ],
        ),
        note(
          "The most useful research you can do in 20 minutes",
          "Submit a genuine enquiry to five competitors. Record how long each takes to respond, whether the reply is personal, and whether anyone follows up a second time. In most SMB markets, the majority will fail this test — including agencies selling lead management. That failure is your positioning.",
        ),
        warn(
          "Do not copy the leader's positioning",
          "The largest competitor's position is defended by their track record and budget. Copying it puts you in a comparison you lose. Find what they cannot say — usually specificity, personal availability, client-owned infrastructure or transparent reporting.",
        ),
      ],
      keyTerms: [
        ["Competitive gap", "A need the existing alternatives leave unmet or under-served."],
        ["Proof standard", "The type and quantity of evidence buyers in a market expect."],
        ["Anchor price", "The price the buyer already has in mind from other quotes."],
      ],
      ascendExample:
        "Testing five local web agencies: two never replied, two replied in 2-3 days with a generic PDF, one replied in 4 hours. Every one of them sells 'lead generation'. Ascend's answer: reply within the hour, and say so up front — a claim that costs nothing to make and that most competitors visibly fail.",
      mistakes: [
        "Researching only the biggest name in the market and ignoring the freelancers who actually take the deals",
        "Copying competitor packages without understanding their cost structure",
        "Using research to feel discouraged rather than to find a gap",
      ],
      exercise:
        "Pick 5 competitors in one ICP sector. Fill in the six-row research table for each. Submit a real enquiry to each and log the response time. Write one sentence naming the gap you found.",
      summaryText:
        "Research competitors to find an honest gap, not to imitate. The fastest revealing test is submitting a real enquiry and timing the response. Never copy the market leader's position — find what they cannot credibly say.",
      topics: ["competitor-research", "positioning"],
      cards: [
        { front: "The purpose of competitor research", back: "To find a gap you can honestly occupy — not to imitate or to benchmark yourself into discouragement." },
        { front: "Fastest revealing competitor test", back: "Submit a real enquiry to five competitors and time the responses. Most fail, which is itself a position." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l11-a",
          type: "explain",
          dimension: "sales",
          difficulty: 2,
          prompt: "You research five competitors and discover all of them are cheaper than Ascend's planned pricing. What do you conclude, and what do you check next?",
          rubric: [
            { point: "Does not conclude that Ascend must lower prices", weight: 2 },
            { point: "Checks what is actually included in their price (support? CRM? follow-up? ownership?)", weight: 3 },
            { point: "Considers that they may be under-pricing and unprofitable", weight: 2 },
            { point: "Identifies the comparison as scope-mismatched rather than price-mismatched", weight: 2 },
          ],
          explanation:
            "Cheaper competitors are usually selling a smaller scope, or losing money. The next check is what their price includes and whether their clients get support and ownership. Matching a price without matching a scope is how a new agency ends up working for $30/hour.",
        },
      ],
    },
    {
      slug: "t1-m1-l12-niche-selection",
      title: "Niche selection",
      summary: "Trading reach for relevance, deliberately and reversibly.",
      minutes: 20,
      objectives: [
        "Evaluate a niche against five practical criteria",
        "Explain the compounding advantages of a niche for a solo operator",
        "Choose a starting niche without over-committing",
      ],
      blocks: [
        prose(
          "Choosing a niche does not mean refusing all other work. It means choosing where your outreach, your case studies, your templates and your language point. You can still take a good-fit client outside it.",
        ),
        table(
          ["Criterion", "Question", "Red flag"],
          [
            ["Enquiry volume", "Do they get enough enquiries for the system to matter?", "Fewer than ~20/month"],
            ["Job value", "Is a single job worth enough to justify the spend?", "Under $200"],
            ["Reachability", "Can you find and contact 200 of them?", "No directory, no association, no ads"],
            ["Homogeneity", "Do they share a process, so your template transfers?", "Every business works differently"],
            ["Willingness", "Do they already spend on marketing or software?", "Zero existing spend"],
          ],
        ),
        prose(
          "The compounding effect for a solo operator is the entire argument. In one niche your fifth project reuses the CRM structure, the automation templates, the copy, the objection answers and the case studies from the first four. Across five unrelated industries, your fifth project reuses almost nothing.",
        ),
        ascend(
          "Ascend's approach",
          "Start with **trades** (plumbing, electrical, HVAC): high enquiry volume, high job value, phone-led, reachable through associations and ads, and highly homogeneous processes. Keep **clinics** as the second niche once one trades case study exists. Treat everything else as opportunistic — take good-fit work, but do not point outreach at it.",
        ),
        note(
          "Niches are reversible",
          "A niche chosen at month 3 is a hypothesis, not a marriage. Ten interviews (Module 3) will tell you more about fit than any amount of deliberation. Choose one, test it, and be willing to move once — not every month.",
        ),
      ],
      keyTerms: [
        ["Niche", "The specific market segment your outreach, proof and templates are aimed at."],
        ["Homogeneity", "How similar businesses in a segment are to each other operationally."],
        ["Reachability", "Whether you can build a list of and contact members of a segment."],
      ],
      ascendExample:
        "Ascend's first three clients are all plumbers. Project three takes 40% less time than project one, the proposal is a template with three fields changed, and the objections are already answered. A fourth client in an unrelated sector would reset most of that.",
      workedExample:
        "Niche score for suburban dental clinics: enquiry volume high ✓, job value $200-$6,000 ✓, reachable (association directories, ads) ✓, homogeneous (new-patient flow is near-identical) ✓, existing spend (most already run ads) ✓. Score 5/5 — with a documented boundary that Ascend does not touch clinical records.",
      mistakes: [
        "Refusing to choose because a niche feels limiting",
        "Choosing a niche you find interesting rather than one that is reachable and homogeneous",
        "Switching niche every time a project is difficult, so nothing ever compounds",
      ],
      exercise:
        "Score three candidate niches against the five criteria (1-5 each). Pick the highest. Then write the three specific places you would find 200 of them. If you cannot name the places, the reachability score was wrong.",
      summaryText:
        "A niche directs your outreach, templates and proof — it does not forbid other work. Score candidates on volume, job value, reachability, homogeneity and existing spend. The compounding of reusable assets is the whole argument for a solo operator.",
      topics: ["niche-selection", "icp"],
      cards: [
        { front: "Five criteria for evaluating a niche", back: "Enquiry volume, job value, reachability, homogeneity, existing willingness to spend." },
        { front: "Does choosing a niche mean refusing other work?", back: "No. It directs outreach, templates and proof. Good-fit work outside it can still be taken." },
        { front: "Why does a niche matter more for a solo operator than a large agency?", back: "Reusable templates, proposals, objection answers and case studies are the only way one person gets faster with each project." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l12-a",
          type: "multi-select",
          dimension: "sales",
          difficulty: 2,
          prompt: "Which of these are genuine red flags when evaluating a niche for Ascend?",
          options: [
            "Average job value of $120",
            "The businesses are found through a trade association directory",
            "Every business in the segment runs a materially different process",
            "Typical business receives 8 enquiries per month",
            "Most already spend $800/month on Google Ads",
          ],
          correct: [0, 2, 3],
          explanation:
            "Low job value, operational heterogeneity and low enquiry volume all undermine the value of Ascend's system. A directory is good (reachability) and existing ad spend is good (proven willingness to pay).",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l13-recurring-revenue",
      title: "Recurring revenue",
      summary: "Why the retainer, not the build, is the business.",
      minutes: 25,
      objectives: [
        "Explain the difference between project revenue and recurring revenue",
        "Define what must genuinely be included in a retainer for it to be defensible",
        "Calculate the compounding effect of retainers over 24 months",
      ],
      blocks: [
        prose(
          "Project revenue resets to zero every month. Recurring revenue does not. That single difference determines whether an agency is a job or a business.",
        ),
        table(
          ["Month", "Project-only agency", "Retainer agency"],
          [
            ["1", "$5,000 (1 build)", "$5,000 build + $500 retainer"],
            ["6", "$5,000 (1 build)", "$5,000 build + $3,000 retainer"],
            ["12", "$5,000 (1 build)", "$5,000 build + $6,000 retainer"],
            ["24", "$5,000 (1 build)", "$5,000 build + $12,000 retainer"],
            ["Effort at month 24", "Sell 1 build every month, forever", "Sell 1 build every month, plus service 24 clients"],
          ],
          "One build a month, $500/month retainer, no churn",
        ),
        prose(
          "The second column is not free money — it is 24 clients requiring support. That is exactly why the retainer must be **scoped**, **automated** and **priced against the support hours it consumes**. An unscoped retainer at scale is how an agency becomes unprofitable while appearing successful.",
        ),
        ascend(
          "What Ascend's retainer must genuinely include",
          "**Included:** hosting and uptime, monitoring and alerting, workflow maintenance when a vendor API changes, small content edits (bounded, e.g. 1 hour/month), monthly reporting, credential and backup management.\n**Not included:** new pages, new automations, redesigns, new integrations, training sessions beyond onboarding, third-party subscription costs.\n\nThe 'not included' list is what makes the 'included' list affordable.",
        ),
        warn(
          "A retainer must be defensible in month 9",
          "Retainers get cancelled when the client cannot see what they are paying for. The monthly report is not a nicety — it is the artefact that justifies the invoice. If the only thing that arrives each month is an invoice, expect churn.",
        ),
      ],
      keyTerms: [
        ["MRR", "Monthly recurring revenue — the total committed monthly income."],
        ["Churn", "The rate at which recurring clients cancel."],
        ["Retainer scope", "The explicit list of what a recurring fee does and does not cover."],
      ],
      ascendExample:
        "Ascend's Essential retainer at $250/month includes hosting, monitoring, workflow maintenance, one hour of edits and a monthly report. At 3 support hours a month it would be a loss. At 45 minutes — achieved through monitoring and templated fixes — it is a healthy margin. Automation is what makes the price honest.",
      workedExample:
        "12 clients × $250 = $3,000 MRR = $36,000/year.\nSupport: 12 × 0.75 hours × 12 months = 108 hours.\nSoftware attributable: 12 × $25 × 12 = $3,600.\nGross profit ≈ $32,400 for 108 hours = **$300/hour effective**.\nNow the same at 3 hours per client per month: 432 hours → $75/hour. The identical retainer is either excellent or barely viable depending entirely on support time.",
      mistakes: [
        "Selling a retainer with no defined exclusions",
        "Pricing a retainer on what feels affordable rather than on support hours consumed",
        "Not sending a monthly report, then being surprised by cancellations",
      ],
      exercise:
        "Using the package assumptions in Settings, calculate your MRR at 5, 10 and 20 clients, and the corresponding support hours. Identify the client count at which support alone exceeds 30% of your available hours. That is the point at which automation stops being optional.",
      summaryText:
        "Recurring revenue is what stops each month starting at zero. A retainer is only defensible when it is scoped, automated down to a low support cost, and evidenced by a monthly report the client can read.",
      topics: ["recurring-revenue", "mrr-churn", "support-model"],
      cards: [
        { front: "Why does recurring revenue change the nature of the business?", back: "Project revenue resets to zero each month; recurring revenue compounds, so month 24 starts with income already committed." },
        { front: "What makes a retainer's inclusion list affordable?", back: "The exclusion list. Undefined scope at 20 clients is what makes a busy agency unprofitable." },
        { front: "The artefact that prevents retainer churn", back: "A monthly report the client can read. If only an invoice arrives, expect cancellation." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l13-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 3,
          prompt:
            "You have 14 retainer clients at $250/month. Each consumes 2 hours of support per month and $25/month of attributable software. What is your effective hourly rate on the retainer revenue?",
          correct: 107.14,
          tolerance: 2,
          unit: "$ per hour",
          explanation:
            "Revenue = 14 × $250 = $3,500/month. Software = 14 × $25 = $350. Gross profit = $3,150. Hours = 14 × 2 = 28. $3,150 ÷ 28 = $112.50/hour. (Accepting $107-$113 depending on whether software is netted before or after.) The lesson: halving support hours to 1 would double this.",
        },
      ],
    },
    {
      slug: "t1-m1-l14-productised-vs-custom",
      title: "Productised vs custom services",
      summary: "Where repeatability wins, where it fails, and how to sell a package without lying about it.",
      minutes: 20,
      objectives: [
        "Distinguish productised, configurable and custom delivery",
        "Identify which parts of Ascend's offer should be productised first",
        "Explain the risk of productising too early",
      ],
      blocks: [
        table(
          ["Model", "What varies", "Pricing", "Best for"],
          [
            ["Productised", "Almost nothing — fixed scope, fixed process", "Fixed price", "Repeated, well-understood work"],
            ["Configurable", "Content, branding, business rules", "Fixed price with defined options", "Ascend's core packages"],
            ["Custom", "Everything", "Scoped per project, often staged", "Novel integrations, unusual processes"],
          ],
        ),
        prose(
          "Ascend's realistic model is **configurable**: the architecture, workflows and CRM structure are fixed; the content, branding, business rules and integrations vary. That is what makes a fixed price honest — you know the shape of the work, only the details differ.",
        ),
        warn(
          "Productising too early",
          "You cannot productise a process you have not performed. Fixing the scope after one project encodes whatever accidents happened in that project. Do it after three to five similar builds, when you can see which parts genuinely repeat and which parts varied every time.",
        ),
        prose(
          "The honest test for a fixed price: **can you name, in advance, the three things most likely to blow out the hours?** For an Ascend build those are usually (1) content the client never supplies, (2) an unexpected legacy system that must be integrated, and (3) revision cycles. If those are named and bounded in the proposal, a fixed price is safe. If not, you are gambling.",
        ),
      ],
      keyTerms: [
        ["Productised service", "Fixed scope, fixed process, fixed price."],
        ["Configurable service", "Fixed architecture with defined variation points."],
        ["Scope blow-out", "Work expanding beyond the estimate, usually through unnamed variables."],
      ],
      ascendExample:
        "Ascend's Growth package is configurable: always a 5-8 page site, a HubSpot pipeline, missed-call automation, AI qualification, a follow-up sequence and reporting. What varies is copy, branding, the qualification rules and which calendar is used. Fixed price is safe because the shape never changes.",
      mistakes: [
        "Fixing a price on work you have never done end to end",
        "Calling something productised while quietly customising it for every client",
        "Bounding the scope but not bounding revision rounds — the most common blow-out",
      ],
      exercise:
        "For Ascend's Growth package, list everything that is fixed and everything that varies. Then name the three most likely causes of a blow-out and write the sentence you would put in a proposal to bound each one.",
      summaryText:
        "Ascend is configurable, not fully productised: fixed architecture, varying content and rules. A fixed price is only honest when the likely blow-out variables are named and bounded in advance. Productise after three to five similar builds, not after one.",
      topics: ["productised-vs-custom", "proposal-structure"],
      cards: [
        { front: "Ascend's realistic delivery model", back: "Configurable — fixed architecture and workflows, varying content, branding, rules and integrations." },
        { front: "When is it safe to fix a price?", back: "When you can name in advance the three things most likely to blow out the hours, and you have bounded them in the proposal." },
        { front: "When should you productise?", back: "After three to five similar builds — not after one, which just encodes that project's accidents." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l14-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "Which is the most common unbounded variable that turns a profitable fixed-price build into a loss?",
          options: ["Hosting costs", "Unlimited revision rounds", "Domain registration", "The number of pages"],
          correct: 1,
          explanation:
            "Page count is usually specified; hosting and domains are trivial costs. Revision rounds are open-ended by default and are the classic destroyer of fixed-price margin. Bound them explicitly (e.g. two rounds included).",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m1-l15-when-not-to-sell",
      title: "Knowing when NOT to sell a service",
      summary: "The deals that cost more than they pay, and how to decline them well.",
      minutes: 25,
      objectives: [
        "Recognise the five signals of a deal that should be declined",
        "Decline without damaging the relationship or your reputation",
        "Explain why declining is a commercial skill, not a moral one",
      ],
      blocks: [
        prose(
          "Every agency's worst year is caused by clients it should not have taken. The signals are visible before you sign, and they are consistent.",
        ),
        table(
          ["Signal", "What it looks like", "Why it ends badly"],
          [
            ["No underlying demand", "Business gets 3 enquiries a month and wants more", "Your system captures demand; it cannot create it. You will be blamed for the gap."],
            ["Outside competence", "Custom backend, payments handling, regulated data", "You will learn on their money, slowly, and carry risk you cannot assess"],
            ["Unrealistic expectation", "\"Can you guarantee we'll rank #1?\" \"Will AI replace my receptionist entirely?\"", "The gap between the promise and reality becomes your fault"],
            ["Budget below cost floor", "Wants the Growth outcome at half the Essential price", "You lose money and resent it; quality drops; case study is unusable"],
            ["Bad working relationship", "Rude in the first call, ignores your process, won't sign anything", "It gets worse after money changes hands, never better"],
          ],
        ),
        prose(
          "Declining is commercial, not moral. A bad client consumes the capacity that a good client would have used, produces no referral, generates no case study, and often costs you a review. The opportunity cost is the real number.",
        ),
        ascend(
          "How to decline well",
          "1. Be clear and quick — ambiguity wastes both parties' time.\n2. Give the honest reason, framed as fit rather than fault: \"This needs someone who specialises in X — I'd be learning on your project, and that's not fair to you.\"\n3. Refer where you genuinely can.\n4. Leave a door open where appropriate: \"If you get the enquiry volume up and want to stop losing them, come back — that's exactly what I do.\"\n\nA well-declined prospect refers people. A badly-taken client tells people not to.",
        ),
        note(
          "Declining is not the same as never trying",
          "'Outside competence' is not permanent. Module 18 (Know Your Limits) teaches a four-way classification — safe, research-first, subcontract, decline — precisely so that unfamiliar work has a path other than refusal.",
        ),
      ],
      keyTerms: [
        ["Cost floor", "The minimum price below which delivery loses money."],
        ["Opportunity cost", "The value of what you could not do because you were doing this."],
        ["Fit-based decline", "Declining on the grounds of match rather than judging the prospect."],
      ],
      ascendExample:
        "A prospect wants an AI receptionist for a medical practice handling patient symptom triage. Ascend declines the triage component outright — clinical risk, regulated data, and a failure mode measured in harm rather than dollars — while offering the non-clinical parts: appointment booking, reminders and general enquiry handling, with explicit escalation to a human for anything clinical.",
      mistakes: [
        "Taking a bad-fit deal because you need the money, and losing three months to it",
        "Declining rudely or vaguely, converting a prospect into a detractor",
        "Treating 'I don't know how' as a permanent decline rather than a research-first or subcontract decision",
      ],
      exercise:
        "Write your decline script for each of the five signals — one short paragraph each, in your own voice. Then write the version you would use where you want to keep the door open. Keep these; you will use them in Term 2.",
      summaryText:
        "Decline deals with no underlying demand, outside your competence, with unrealistic expectations, below your cost floor, or with a bad working dynamic. Decline quickly, honestly, on fit rather than fault, and refer where you can. The opportunity cost of a bad client is the real price.",
      topics: ["when-not-to-sell", "project-classification", "ethics"],
      cards: [
        { front: "Five signals to decline a deal", back: "No underlying demand, outside competence, unrealistic expectations, budget below cost floor, bad working relationship." },
        { front: "Why is declining commercial rather than moral?", back: "A bad client consumes the capacity a good client would have used, and produces no referral, case study or review." },
        { front: "How do you decline well?", back: "Quickly, honestly, framed as fit rather than fault, with a referral if possible and a door left open where appropriate." },
      ],
      questions: [
        {
          slug: "q-t1-m1-l15-a",
          type: "scenario",
          dimension: "sales",
          difficulty: 3,
          prompt:
            "A prospect offers $8,000 — your largest deal yet — to build a booking and payments system for a childcare centre, including storing children's details and processing parent payments. You have never handled payments or sensitive personal data. What do you do?",
          rubric: [
            { point: "Recognises sensitive personal information about children raises the risk profile substantially", weight: 3 },
            { point: "Recognises payments should go through a hosted provider, never handled directly", weight: 2 },
            { point: "Does not simply decline the whole thing — separates the safe parts from the unsafe", weight: 2 },
            { point: "Proposes research-first or subcontract for the risky components rather than learning on the client's money silently", weight: 2 },
            { point: "Names the consequence of getting it wrong (harm and liability, not just a refund)", weight: 1 },
          ],
          explanation:
            "The strong answer splits the project: booking and reminders are within competence; payments go via Stripe hosted checkout so card data never touches your systems; storage of children's personal information requires either a specialist or an explicit decline. Taking all $8,000 because it is the largest deal yet is exactly the failure this lesson exists to prevent.",
        },
      ],
    },
  ],
};

export const MODULE_2: ModuleSeed = {
  slug: "t1-m2-finance-pricing",
  number: 2,
  title: "Ascend Finance & Pricing",
  summary:
    "The numbers that decide whether Ascend survives: cost, margin, break-even, cash flow, and how to price the Essential, Growth and Partner packages defensibly.",
  outcome: "I can calculate whether a given project or package actually makes money, and set a defensible minimum price.",
  lessons: [
    {
      slug: "t1-m2-l1-revenue-profit-margin",
      title: "Revenue, gross profit, net profit and margin",
      summary: "The four numbers people confuse, and why confusing them is expensive.",
      minutes: 25,
      objectives: [
        "Define revenue, gross profit, net profit and margin precisely",
        "Calculate each from a realistic Ascend project",
        "Explain why revenue is the least informative of the four",
      ],
      blocks: [
        table(
          ["Term", "Definition", "Ascend example"],
          [
            ["Revenue", "Total money invoiced", "$5,500 setup + $750/month"],
            ["Cost of delivery (COGS)", "Costs directly caused by delivering this client", "Your delivery hours, contractor fees, per-client software"],
            ["Gross profit", "Revenue − cost of delivery", "$5,500 − $2,200 = $3,300"],
            ["Gross margin", "Gross profit ÷ revenue, as a %", "$3,300 ÷ $5,500 = 60%"],
            ["Fixed costs (overhead)", "Costs that exist regardless of clients", "Subscriptions, insurance, phone, accounting"],
            ["Net profit", "Gross profit − fixed costs", "$3,300 − $1,200 = $2,100"],
            ["Net margin", "Net profit ÷ revenue, as a %", "$2,100 ÷ $5,500 = 38%"],
          ],
        ),
        prose(
          "Revenue is the number people announce. It tells you almost nothing. An agency doing $200,000 of revenue at 15% net margin earns less than one doing $90,000 at 45%, and works twice as hard for it.\n\nFor a solo operator there is a further subtlety: **your own time is a real cost even though you do not invoice yourself for it.** If you do not cost your hours into delivery, every project looks profitable and you will never notice that a package is underwater.",
        ),
        note(
          "Costing your own time",
          "Set a notional delivery rate for your own hours — the rate you would pay a competent contractor to do that work. Use it in every cost calculation. If a project only works because your time was free, it does not work.",
        ),
      ],
      keyTerms: [
        ["COGS", "Cost of goods sold — costs directly caused by delivering to a specific client."],
        ["Gross margin", "The percentage of revenue left after delivery costs."],
        ["Overhead", "Costs that do not vary with the number of clients."],
        ["Notional labour cost", "A rate assigned to your own hours so projects are costed honestly."],
      ],
      ascendExample:
        "Growth package, using the assumptions in Settings: $5,500 setup, 55 delivery hours at a notional $60/hour = $3,300 delivery cost, gross profit $2,200, gross margin 40%. That is thinner than it looks — and it is why delivery-hour reduction through templates is a margin strategy.",
      workedExample:
        "Essential package: $2,500 setup, 25 hours at $60 notional = $1,500. Gross profit $1,000, gross margin 40%.\nAdd the retainer: $250/month, 0.75 support hours ($45) + $25 software = $70 cost. Gross profit $180/month, gross margin 72%.\nThe retainer is nearly twice as profitable per dollar as the build. That is the entire argument for recurring revenue in one calculation.",
      mistakes: [
        "Treating your own time as free, which makes every project look profitable",
        "Confusing gross and net margin when comparing packages",
        "Celebrating revenue growth while margin falls",
      ],
      exercise:
        "Using the package assumptions in Settings, calculate revenue, delivery cost, gross profit and gross margin for Essential, Growth and Partner — for the setup fee and for 12 months of retainer. Identify which package has the best margin and which produces the most gross profit per client.",
      summaryText:
        "Revenue tells you little. Gross profit and margin tell you whether delivery works; net profit tells you whether the business works. Cost your own hours at a notional rate or every project will look profitable.",
      topics: ["unit-economics", "financial-literacy" as string],
      tools: ["accounting-au"],
      cards: [
        { front: "Gross profit vs net profit", back: "Gross = revenue − delivery costs. Net = gross − fixed overheads." },
        { front: "Why cost your own hours at a notional rate?", back: "If your time is free in the model, every project looks profitable and you never see which package is underwater." },
        { front: "Which is usually more profitable per dollar — the build or the retainer?", back: "The retainer, once support is automated down. Higher margin, and it repeats." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l1-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 2,
          prompt:
            "A project invoices $6,000. Delivery takes 48 hours costed at $60/hour, plus $400 of per-client software and services. What is the gross margin?",
          correct: 46.67,
          tolerance: 1,
          unit: "%",
          explanation: "Delivery cost = (48 × $60) + $400 = $3,280. Gross profit = $6,000 − $3,280 = $2,720. Margin = $2,720 ÷ $6,000 = 45.3%. (Accepting 45-47%.)",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m2-l2-cost-structure",
      title: "Fixed costs, variable costs and software",
      summary: "Knowing what your business costs to exist before a single client arrives.",
      minutes: 20,
      objectives: [
        "Separate fixed from variable costs correctly",
        "Calculate software cost per client",
        "Identify the costs that quietly scale with client count",
      ],
      blocks: [
        table(
          ["Cost", "Type", "Typical Ascend figure", "Notes"],
          [
            ["Development tools (Claude, editor)", "Fixed", "$30-150/mo", "Does not scale with clients"],
            ["Hosting (Vercel)", "Semi-variable", "$0-20/mo/client", "Free tier until traffic grows"],
            ["Database (Supabase)", "Semi-variable", "$0-25/mo/client", "Free tier pauses on inactivity — not safe for production"],
            ["Automation (n8n)", "Fixed or variable", "$20-50/mo", "Self-hosted is fixed; cloud scales with executions"],
            ["CRM (HubSpot)", "Client-paid", "$0-50/mo", "Should usually be on the client's own account"],
            ["Messaging (Twilio)", "Variable", "$5-40/mo/client", "Per message and per minute"],
            ["Password manager", "Fixed", "$5-10/mo", "Non-negotiable"],
            ["Insurance", "Fixed", "$40-120/mo", "Becomes relevant with real clients"],
            ["Accounting", "Fixed", "$50-200/mo", "Or a percentage with Hnry"],
          ],
        ),
        warn(
          "The subscription that eats a retainer",
          "A $250/month retainer with $60/month of attributable software has already lost 24% of its revenue before you do any work. Audit per-client software cost every quarter — this is one of the questions in the Stack Review.",
        ),
        prose(
          "The critical distinction: costs that scale **per client** must be inside your pricing model. Costs that are fixed are recovered by having enough clients at all. Getting this backwards — treating a per-client cost as overhead — is how a package looks profitable at 3 clients and loses money at 20.",
        ),
        ascend(
          "Client-owned accounts",
          "Wherever possible, subscriptions for the client's own tools (CRM, domain, ad accounts, Google Business Profile) should be on the **client's** billing, with Ascend added as a user. This reduces your variable cost, avoids you funding their software, and — most importantly — means they own their infrastructure. It is also a competitive advantage against resellers who deliberately do the opposite.",
        ),
      ],
      keyTerms: [
        ["Fixed cost", "A cost that does not change with client count."],
        ["Variable cost", "A cost that scales with delivery or client count."],
        ["Semi-variable", "Free or flat up to a threshold, then scaling."],
        ["Attributable software cost", "The per-client share of software required to serve them."],
      ],
      ascendExample:
        "Ascend at 12 clients: fixed costs ~$400/month (tools, password manager, accounting). Variable ~$35/client/month (hosting, database, messaging share) = $420. Total $820/month. Against $3,600 MRR that is 23% of recurring revenue consumed by cost — acceptable, but it must be modelled, not discovered.",
      workedExample:
        "A retainer priced at $250 with $35 variable cost yields $215 contribution. Fixed costs of $400/month therefore need $400 ÷ $215 = **1.9 clients** just to cover overhead. Every client after the second contributes $215 to profit. That is your break-even in one line.",
      mistakes: [
        "Putting per-client software into overhead, so margin looks fine until you scale",
        "Paying for client subscriptions out of your own account 'to make it easy'",
        "Forgetting messaging costs, which scale with the client's success",
      ],
      exercise:
        "Build your actual cost table: every subscription you currently pay or will pay, classified fixed or variable, with a monthly figure. Calculate your true monthly fixed cost and your per-client variable cost. Enter these into Settings so every pricing exercise uses your real numbers.",
      summaryText:
        "Separate fixed from variable costs and put every per-client cost inside your pricing model. Keep client-facing subscriptions on the client's own billing — cheaper for you, and it gives them ownership.",
      topics: ["unit-economics", "cash-flow"],
      tools: ["accounting-au"],
      cards: [
        { front: "Why must per-client costs be inside the pricing model?", back: "Otherwise a package looks profitable at 3 clients and loses money at 20." },
        { front: "Who should own the client's CRM, domain and Google Business Profile subscriptions?", back: "The client, with Ascend added as a user. Lower variable cost, real ownership, and a differentiator against resellers." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l2-a",
          type: "multi-select",
          dimension: "knowledge",
          difficulty: 2,
          prompt: "Which of these are variable costs for Ascend?",
          options: ["Twilio SMS charges", "Your password manager subscription", "Per-client Supabase project", "Professional indemnity insurance", "Vercel bandwidth on a busy client site"],
          correct: [0, 2, 4],
          explanation:
            "SMS, per-client database projects and bandwidth all scale with client count or client success. The password manager and insurance are fixed regardless of how many clients you serve.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m2-l3-effective-hourly-rate",
      title: "Effective hourly rate",
      summary: "The number that tells you the truth about a project after it is finished.",
      minutes: 25,
      objectives: [
        "Calculate effective hourly rate including sales, admin and support time",
        "Compare projects that look similar on price but differ on rate",
        "Set a minimum acceptable effective rate",
      ],
      blocks: [
        prose(
          "Effective hourly rate = **total revenue ÷ every hour the client consumed**. Every hour includes discovery calls, proposal writing, emails, revisions, support, reporting and the two hours you spent fixing something at 9pm. Most people count only build hours, which is why most people's rate is a fiction.",
        ),
        table(
          ["Hours often forgotten", "Typical per project"],
          [
            ["Discovery and proposal", "3-6"],
            ["Emails and calls during build", "4-8"],
            ["Chasing content from the client", "2-5"],
            ["Revisions beyond the first round", "3-10"],
            ["Launch issues and immediate fixes", "2-6"],
            ["Ongoing support in year one", "12-36"],
          ],
        ),
        prose(
          "Two projects at $5,500:\n\n**Project A** — clear client, content ready, two revision rounds, 55 build hours, 12 other hours, 12 support hours in year one = 79 hours → **$70/hour**.\n**Project B** — indecisive client, content chased for six weeks, five revision rounds, 55 build hours, 30 other hours, 36 support hours = 121 hours → **$45/hour**.\n\nSame invoice. The difference was entirely in scope control and client selection, not in technical skill.",
        ),
        note(
          "Set a floor and enforce it",
          "Decide your minimum acceptable effective hourly rate now, before a client is in front of you. Then, at proposal time, estimate total hours honestly — including the forgotten ones — and check the price against the floor. If it fails, either the scope changes or the price does.",
        ),
      ],
      keyTerms: [
        ["Effective hourly rate", "Total revenue divided by every hour the client consumed."],
        ["Non-billable client time", "Sales, admin, chasing and support hours that still belong to that client."],
        ["Rate floor", "The minimum effective hourly rate below which you decline or rescope."],
      ],
      ascendExample:
        "Ascend's rate floor in year one is $80/hour effective. A $2,500 Essential build must therefore consume no more than about 31 total hours including support — which is only achievable with templates, bounded revisions and a scoped retainer. The floor drives the process design.",
      workedExample:
        "Partner package: $9,500 setup + $1,750/month.\nYear one revenue: $9,500 + (12 × $1,750) = $30,500.\nHours: 95 build + 20 sales/admin + (6 support × 12) = 187.\nEffective rate = $30,500 ÷ 187 = **$163/hour**. Comfortably above floor — and note that most of the margin came from twelve months of retainer, not the build.",
      mistakes: [
        "Counting only build hours and believing the resulting rate",
        "Not tracking hours at all, so you never learn which client types are unprofitable",
        "Setting a rate floor and then ignoring it because you want the deal",
      ],
      exercise:
        "Take the last project you built (or the Term 1 capstone when you reach it). Log every hour honestly, including thinking, emails and fixes. Calculate the effective rate. Then decide your personal rate floor and record it in Settings.",
      summaryText:
        "Effective hourly rate counts every hour a client consumed, not just build hours. Two identical invoices can differ by 50% in rate purely through scope control and client selection. Set a floor before you are in a negotiation.",
      topics: ["effective-hourly-rate", "unit-economics"],
      cards: [
        { front: "Effective hourly rate formula", back: "Total revenue ÷ every hour the client consumed — including sales, admin, revisions, support and out-of-hours fixes." },
        { front: "Two identical $5,500 projects earn $70/hr and $45/hr. What differed?", back: "Scope control and client selection, not technical skill." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l3-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 3,
          prompt:
            "A project invoices $4,000. You spend 5 hours on discovery and proposal, 38 hours building, 9 hours on emails and revisions, and 18 hours of support over the following year. What is your effective hourly rate?",
          correct: 57.14,
          tolerance: 1,
          unit: "$ per hour",
          explanation: "Total hours = 5 + 38 + 9 + 18 = 70. $4,000 ÷ 70 = $57.14/hour. Note how the 18 support hours alone dragged the rate down by roughly $20/hour.",
        },
      ],
    },
    {
      slug: "t1-m2-l4-cost-floor",
      title: "Cost floors and minimum acceptable price",
      summary: "The price below which you are paying for the privilege of working.",
      minutes: 20,
      objectives: [
        "Calculate a cost floor for a defined scope",
        "Add a margin requirement to produce a minimum acceptable price",
        "Respond to a below-floor budget without discounting",
      ],
      blocks: [
        prose(
          "**Cost floor** = (estimated total hours × your notional labour rate) + direct costs.\n**Minimum acceptable price** = cost floor ÷ (1 − target gross margin).\n\nThat second formula is the one most people get wrong. If your cost floor is $2,000 and you want a 50% margin, the price is not $3,000 — it is $2,000 ÷ 0.5 = **$4,000**. Adding a percentage to cost gives you a smaller margin than you think.",
        ),
        table(
          ["Cost floor", "Target margin", "Wrong (cost × (1+margin))", "Correct (cost ÷ (1−margin))"],
          [
            ["$2,000", "40%", "$2,800 → actual margin 29%", "$3,333"],
            ["$2,000", "50%", "$3,000 → actual margin 33%", "$4,000"],
            ["$2,000", "60%", "$3,200 → actual margin 38%", "$5,000"],
          ],
        ),
        ascend(
          "Responding to a below-floor budget",
          "Never respond by discounting the same scope — that just moves you below your floor. Respond by **reducing scope to fit the budget**:\n\n\"The full system is $5,500. If $3,000 is the budget, here's what I'd do with it: the missed-call automation and the CRM, which is where most of the recovered revenue is. The website refresh can come later once this is paying for itself.\"\n\nThis is honest, it preserves your rate, and it often produces a better first project — smaller, faster to prove, easier to expand.",
        ),
      ],
      keyTerms: [
        ["Cost floor", "The total cost of delivering a defined scope."],
        ["Minimum acceptable price", "Cost floor adjusted for the required gross margin."],
        ["Scope reduction", "Meeting a lower budget by delivering less, not by charging less for the same."],
      ],
      ascendExample:
        "Essential package cost floor: 25 hours × $60 = $1,500, plus $150 direct costs = $1,650. At a 40% target margin the minimum price is $1,650 ÷ 0.6 = $2,750. Ascend's listed $2,500 is therefore slightly below floor at 25 hours — which is a signal to either reduce delivery hours through templates or revisit the price. This is exactly the kind of check the package assumptions in Settings are for.",
      workedExample:
        "Prospect budget: $1,800. Growth scope cost floor: $3,450. Options:\n1. Discount to $1,800 → gross margin −92%. Never.\n2. Reduce scope to Essential minus the website ($1,900 floor at 15 hours) → viable but thin.\n3. Offer missed-call automation + CRM only: 12 hours = $720 + $100 costs = $820 floor → price $1,800 at 54% margin. **Viable, useful to the client, and expandable.**\nOption 3 is the professional answer.",
      mistakes: [
        "Adding a margin percentage to cost instead of dividing — silently under-pricing every quote",
        "Discounting the same scope to win the deal",
        "Quoting below floor 'to get the first case study', then delivering a rushed build that makes a poor case study",
      ],
      exercise:
        "For each of Ascend's three packages, calculate the cost floor and the minimum acceptable price at a 50% target margin, using the assumptions in Settings. Compare to the listed prices. Where a package is below floor, write which lever you would pull: fewer hours, higher price, or reduced scope.",
      summaryText:
        "Minimum price = cost floor ÷ (1 − target margin), not cost × (1 + margin). Meet a low budget by reducing scope, never by discounting the same scope. A below-floor first project produces a rushed build and a weak case study.",
      topics: ["unit-economics", "value-pricing", "cost-of-problem"],
      cards: [
        { front: "Minimum acceptable price formula", back: "Cost floor ÷ (1 − target gross margin). Adding a percentage to cost gives you less margin than you intended." },
        { front: "Correct response to a budget below your floor", back: "Reduce scope to fit the budget. Never discount the same scope." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l4-a",
          type: "calculation",
          dimension: "sales",
          difficulty: 3,
          prompt: "Your cost floor for a scope is $2,600 and you require a 55% gross margin. What is the minimum acceptable price?",
          correct: 5777.78,
          tolerance: 30,
          unit: "$",
          explanation: "$2,600 ÷ (1 − 0.55) = $2,600 ÷ 0.45 = $5,777.78. Note that the naive 'add 55%' answer of $4,030 would have delivered only a 35% margin.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m2-l5-break-even",
      title: "Break-even",
      summary: "The revenue and client count at which Ascend stops losing money.",
      minutes: 20,
      objectives: [
        "Calculate break-even in revenue and in clients",
        "Distinguish break-even from profitability targets",
        "Model break-even under retainer versus project revenue",
      ],
      blocks: [
        prose(
          "**Break-even revenue = fixed costs ÷ gross margin.**\n**Break-even clients = fixed costs ÷ gross profit per client.**\n\nThe second is the more useful version for a solo agency, because clients are the unit you actually acquire.",
        ),
        table(
          ["Scenario", "Fixed costs/mo", "Gross profit per client/mo", "Break-even clients"],
          [
            ["Retainers only, Essential", "$400", "$180", "2.2"],
            ["Retainers only, Growth", "$400", "$560", "0.7"],
            ["Including a living wage of $4,500/mo", "$4,900", "$560", "8.8"],
          ],
        ),
        warn(
          "Break-even is not the target",
          "Break-even means zero. If you are a sole trader, your own income is not profit — it is a cost the business must cover before it has broken even in any meaningful sense. Always run the calculation twice: once for the business, and once including what you need to live on.",
        ),
        prose(
          "The strategic insight: because retainer gross profit repeats every month, break-even under a retainer model is a **client count you reach once**. Under a project-only model, break-even is a target you must re-hit every single month. That is the difference between a business with a floor and a business on a treadmill.",
        ),
      ],
      keyTerms: [
        ["Break-even", "The point at which total revenue equals total cost."],
        ["Contribution", "Gross profit per client — what each additional client contributes to fixed costs."],
        ["Owner's draw", "Money the owner takes; a cost of living, not a profit."],
      ],
      ascendExample:
        "Ascend with $400/month fixed costs and a target personal income of $5,000/month needs $5,400 of monthly gross profit. At Growth-package retainer economics ($560 gross profit per client per month) that is 9.6 → **10 retainer clients**, or a mix of fewer retainers plus regular builds. Ten clients is a concrete, checkable goal.",
      workedExample:
        "Mixed model: 6 retainer clients at $560 gross profit = $3,360/month recurring. Remaining need: $5,400 − $3,360 = $2,040/month from builds. At $2,200 gross profit per Growth build, that is **roughly one build per month**. Now the sales target is specific: keep 6 retainers alive, close one build a month.",
      mistakes: [
        "Calculating break-even without including your own income",
        "Ignoring that project-only break-even resets monthly",
        "Setting a revenue goal without converting it into a client count you can actually pursue",
      ],
      exercise:
        "Calculate your break-even in clients, twice: once for the business only, and once including the monthly income you need to live on. Then express the result as a concrete sales target (retainers to maintain + builds per month).",
      summaryText:
        "Break-even clients = fixed costs ÷ gross profit per client, and it must include your own income to be meaningful. Retainer break-even is reached once; project-only break-even must be re-hit every month.",
      topics: ["break-even", "recurring-revenue"],
      cards: [
        { front: "Break-even in clients formula", back: "Fixed costs ÷ gross profit per client. Include your own income as a cost or the number is meaningless." },
        { front: "Why is retainer break-even structurally better?", back: "It is a client count you reach once. Project-only break-even resets to zero every month." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l5-a",
          type: "calculation",
          dimension: "knowledge",
          difficulty: 3,
          prompt:
            "Fixed costs are $650/month and you need $4,800/month personally. Each retainer client contributes $420/month of gross profit. How many retainer clients do you need?",
          correct: 13,
          tolerance: 0.5,
          unit: "clients",
          explanation: "($650 + $4,800) ÷ $420 = 12.98 → 13 clients. Rounding down would leave you short, so always round up on a break-even client count.",
        },
      ],
    },
    {
      slug: "t1-m2-l6-cash-flow",
      title: "Cash flow",
      summary: "Why profitable businesses run out of money, and how deposits prevent it.",
      minutes: 25,
      objectives: [
        "Explain the difference between profit and cash",
        "Structure payment terms that protect cash flow",
        "Identify the cash-flow risk in a growing agency",
      ],
      blocks: [
        prose(
          "Profit is an accounting result over a period. Cash is what is in the account today. A business can be profitable and insolvent at the same time — and growth makes it worse, because growth means paying delivery costs before collecting revenue.",
        ),
        flow(
          "The cash-flow gap",
          [["Win project"], ["Spend delivery hours + software costs"], ["Invoice on completion"], ["30-day payment terms"], ["Client pays late anyway"], ["Cash arrives 8-10 weeks after work started"]],
          "Every week in this chain is a week you funded the client's project out of your own pocket.",
        ),
        table(
          ["Payment structure", "Cash risk", "When to use"],
          [
            ["100% on completion", "Very high", "Never"],
            ["50% deposit / 50% on completion", "Moderate", "Standard for builds"],
            ["50% deposit / 25% at milestone / 25% on launch", "Low", "Larger projects"],
            ["Deposit + monthly retainer from month 1", "Low", "Ascend's standard"],
            ["Retainer paid monthly in advance", "Very low", "All recurring work"],
          ],
        ),
        ascend(
          "Ascend's payment terms",
          "**50% deposit before work starts** — non-negotiable, including for the first client. It is not distrust; it is the standard in every trade your clients themselves operate in. A plumber does not order materials before a deposit either, which makes this an easy conversation.\n**Retainer billed monthly in advance**, by card or direct debit.\n**7-day terms** on the final invoice, not 30.",
        ),
        danger(
          "GST is not your money",
          "If Ascend is GST-registered, the GST collected on every invoice is held on behalf of the ATO and must be remitted at BAS time. Spending it because it is in the account is one of the most common ways a small Australian business creates a debt it cannot pay. Set it aside on receipt — a separate account or a fixed percentage rule.",
        ),
      ],
      keyTerms: [
        ["Cash flow", "The timing of money entering and leaving the business."],
        ["Deposit", "An upfront payment before work commences."],
        ["Payment terms", "The agreed window in which an invoice must be paid."],
        ["Working capital", "The cash needed to fund operations between spending and being paid."],
      ],
      ascendExample:
        "Three Growth projects starting in the same month at $5,500 each. With no deposits: $16,500 of work funded personally for 6-10 weeks, plus software costs, while earning nothing. With 50% deposits: $8,250 arrives before any work starts. Same projects, entirely different risk.",
      workedExample:
        "Month 1: win 2 projects at $5,500. Deposits collected: $5,500. Costs incurred: $600 software + your time.\nMonth 2: complete both, invoice $5,500. Client A pays in 7 days; Client B pays in 40.\nWithout deposits you would have been $600 down and $11,000 out of pocket for two months. With deposits you were cash-positive throughout — and Client B's lateness was an annoyance rather than an emergency.",
      mistakes: [
        "Waiving the deposit to win a first client, then funding their project personally",
        "Offering 30-day terms because it sounds professional",
        "Treating GST collected as available cash",
      ],
      exercise:
        "Build a 6-month cash-flow projection: assume one Growth build per month with 50% deposits, retainers accumulating, and your real fixed costs. Then run it again with no deposits and 30-day terms. Note the lowest cash point in each scenario.",
      summaryText:
        "Cash and profit are different, and growth consumes cash. Take a 50% deposit before starting, bill retainers in advance, use 7-day terms, and never treat collected GST as available money.",
      topics: ["cash-flow", "gst-bas"],
      tools: ["stripe", "accounting-au"],
      cards: [
        { front: "Why can a profitable business run out of money?", back: "Profit is measured over a period; cash is today. Delivery costs are paid before revenue is collected, and growth widens that gap." },
        { front: "Ascend's standard payment terms", back: "50% deposit before work starts, retainers billed monthly in advance, 7-day terms on the final invoice." },
        { front: "Why is collected GST not available cash?", back: "It is held on behalf of the ATO and must be remitted at BAS. Spending it creates a debt you cannot pay." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l6-a",
          type: "scenario",
          dimension: "operations",
          difficulty: 3,
          prompt:
            "A prospect says: \"We don't pay deposits to suppliers — we pay 30 days after completion. That's our policy.\" You need the work. What do you do?",
          rubric: [
            { point: "Does not immediately capitulate", weight: 2 },
            { point: "Understands the cash-flow consequence of funding the build personally", weight: 2 },
            { point: "Offers a structured alternative (milestone payments, smaller first scope, reduced first phase)", weight: 3 },
            { point: "Is prepared to decline if the risk is too high relative to project size", weight: 2 },
          ],
          explanation:
            "A strong answer offers a smaller first phase that limits exposure, or milestone payments tied to deliverables, rather than either capitulating or refusing flatly. For a large enough project, funding 8-10 weeks of work with no deposit is a genuine solvency risk for a solo operator — and it is reasonable to say so plainly.",
        },
      ],
    },
    {
      slug: "t1-m2-l7-value-pricing",
      title: "Value pricing",
      summary: "Pricing against the outcome, with the cost floor as the safety net.",
      minutes: 25,
      objectives: [
        "Explain when value pricing is legitimate and when it is a con",
        "Calculate a value-based price anchored to the client's own numbers",
        "Combine value pricing with a cost floor",
      ],
      blocks: [
        prose(
          "Cost-plus pricing asks \"what did this cost me?\" Value pricing asks \"what is this worth to them?\" Both are needed: the cost floor stops you losing money, and the value ceiling stops you leaving money on the table.",
        ),
        prose(
          "Value pricing is legitimate when three conditions hold:\n\n1. The outcome is **quantifiable in the client's own numbers**.\n2. You can **actually deliver** the outcome.\n3. The client would **not otherwise achieve it** cheaply themselves.\n\nWhen those do not hold, value pricing is just charging more and hoping. The difference between value pricing and gouging is entirely in condition 2.",
        ),
        table(
          ["Client's number", "Annual value", "Defensible price range", "Reasoning"],
          [
            ["12 missed calls/month, 1/3 would book, $450 job", "$21,600", "$3,000-6,000 setup + retainer", "14-28% of first-year value"],
            ["9 unfollowed quotes/month, 15pp uplift, $12,000 job", "$194,400", "$8,000-15,000", "Larger value, but delivery risk is higher"],
            ["Owner spends 6 hrs/week on admin, values time at $80", "$24,960", "$4,000-8,000", "Time saved is softer than revenue gained"],
          ],
        ),
        warn(
          "Do not price at the full value",
          "If a system is worth $21,600/year, charging $20,000 leaves the client no gain and destroys the deal. A defensible share is typically 10-30% of first-year value. The client must clearly win, or the arithmetic that justified the price becomes the argument against it.",
        ),
        ascend(
          "Ascend's practical method",
          "1. Establish the cost floor (minimum price).\n2. Establish the client's quantified value (maximum sensible price).\n3. Price within Ascend's standard packages wherever possible — consistency builds trust and speeds proposals.\n4. Deviate from the package price only when the quantified value is far outside the normal range, and say why in the proposal.",
        ),
      ],
      keyTerms: [
        ["Value pricing", "Setting price relative to the client's quantified outcome."],
        ["Cost-plus pricing", "Setting price from delivery cost plus a margin."],
        ["Value share", "The proportion of created value captured as price."],
      ],
      ascendExample:
        "The plumber's missed calls are worth $21,600/year. Ascend's Growth package at $5,500 + $750/month is $14,500 in year one — 67% of the value, which is too high a share for comfort. The Essential package at $2,500 + $250/month is $5,500, or 25% — defensible, leaves the client clearly ahead, and expands naturally once proven.",
      workedExample:
        "A clinic: 40 new-patient enquiries/month, 25% never replied to within 24 hours = 10 lost, patient lifetime value $900, conversion of a replied-to enquiry 40%.\nRecoverable: 10 × 40% × $900 = $3,600/month = $43,200/year.\nAt a 15% value share, the defensible first-year price is ~$6,500. Ascend's Growth package (year one: $14,500) is above that share — so either quantify additional value (reviews, reminders, no-show reduction) or propose Essential first. The arithmetic decides, not enthusiasm.",
      mistakes: [
        "Value pricing an outcome you have never delivered",
        "Using your own estimate of value rather than the client's numbers",
        "Capturing so much of the value that the client has no incentive to proceed",
      ],
      exercise:
        "Take three quantified problems from your Module 3 interviews. For each, calculate annual value, a 10-30% price range, and the cost floor. Identify which of Ascend's packages fits inside that window, and note any case where the value does not support any package.",
      summaryText:
        "Use the cost floor as the minimum and the client's quantified value as the ceiling. Value pricing is legitimate only when the outcome is quantified in their numbers, you can actually deliver it, and they could not easily do it themselves. Capture 10-30% of first-year value, not all of it.",
      topics: ["value-pricing", "cost-of-problem"],
      cards: [
        { front: "Three conditions for legitimate value pricing", back: "The outcome is quantifiable in the client's numbers, you can actually deliver it, and they could not easily achieve it themselves." },
        { front: "What share of first-year value is defensible?", back: "Roughly 10-30%. Capturing most of it leaves the client no gain and kills the deal." },
        { front: "How do cost floor and value pricing work together?", back: "Cost floor is the minimum, quantified value is the maximum. Price inside that window, preferably at a standard package." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l7-a",
          type: "explain",
          dimension: "sales",
          difficulty: 4,
          prompt:
            "A prospect's quantified problem is worth $60,000/year. Your cost floor for the solution is $2,100. What do you charge, and how do you justify it without it feeling arbitrary?",
          rubric: [
            { point: "Does not price at cost-plus, which would leave enormous value uncaptured", weight: 2 },
            { point: "Does not price at or near the full $60,000", weight: 2 },
            { point: "Lands in a defensible value share (roughly $6,000-$18,000)", weight: 2 },
            { point: "Justifies via the client's own numbers rather than your effort", weight: 2 },
            { point: "Checks condition 2 — can you actually deliver this outcome reliably?", weight: 2 },
          ],
          explanation:
            "A defensible answer prices around $9,000-$12,000 for year one, justified by the client's own arithmetic and a clear statement of what is being committed to. The critical check is honesty about delivery: a $60,000 outcome you cannot reliably produce is not a pricing opportunity, it is a liability.",
        },
      ],
    },
    {
      slug: "t1-m2-l8-ascend-packages",
      title: "Ascend's packages: Essential, Growth, Partner",
      summary: "The three offers, their assumptions, and how to check they still make money.",
      minutes: 30,
      objectives: [
        "State what each package includes and who it is for",
        "Verify each package against its cost floor using the editable assumptions",
        "Explain how package structure guides a buyer's decision",
      ],
      blocks: [
        prose(
          "Ascend sells three packages. The numbers behind them live in **Settings → Package assumptions**, and every calculation in this platform reads from there — so when Ascend's prices change, the exercises and worked answers change with them.",
        ),
        table(
          ["", "Essential", "Growth", "Partner"],
          [
            ["For", "Small operator losing enquiries", "Established business wanting a system", "Multi-service business wanting a partner"],
            ["Website", "Landing/refresh", "5-8 page conversion site", "Full site + ongoing optimisation"],
            ["CRM", "Basic pipeline", "Full pipeline + properties + reporting", "Multi-pipeline + integrations"],
            ["Automation", "Missed-call + instant reply", "+ qualification, follow-up, reminders", "+ reviews, reactivation, custom workflows"],
            ["Reporting", "Quarterly", "Monthly", "Monthly + strategy call"],
            ["Support", "1 hr/month", "3 hrs/month", "6 hrs/month"],
          ],
        ),
        note(
          "Why three, and why the middle one",
          "Three options make the middle one easy to choose. Essential exists to make Growth look complete; Partner exists to make Growth look sensible. Most clients should land on Growth, and the packages are designed so that they do — while Essential remains a genuinely good product for a smaller business, not a decoy.",
        ),
        prose(
          "Every package must pass three checks, which you will perform in the exercise:\n\n1. **Cost floor check** — is the price above (delivery hours × notional rate + direct costs) ÷ (1 − target margin)?\n2. **Support check** — do the included support hours cost less than the retainer's gross profit?\n3. **Capacity check** — how many of this package can you carry before support consumes your build time?",
        ),
      ],
      keyTerms: [
        ["Package", "A pre-defined scope, price and support level."],
        ["Anchoring", "The effect of a higher-priced option on the perceived value of a lower one."],
        ["Included support hours", "The bounded ongoing time covered by the retainer."],
      ],
      ascendExample:
        "A prospect with 40 enquiries a month, no CRM and no follow-up is a Growth client. A sole-trader electrician with 15 enquiries a month is an Essential client. A three-location clinic group is Partner. Matching the package to enquiry volume and complexity — not to how much the client seems able to afford — keeps delivery predictable.",
      workedExample:
        "Run the cost floor check on Growth using the default assumptions: 55 delivery hours × $60 = $3,300, plus ~$250 direct = $3,550 floor. At a 40% target margin, minimum price = $3,550 ÷ 0.6 = $5,917. The listed $5,500 is **below** that. Options: reduce delivery hours to 48 via templates ($3,130 floor → $5,217 minimum, now passing), or raise the price to $6,000. This is precisely the kind of finding the assumptions panel exists to surface.",
      mistakes: [
        "Setting package prices by looking at competitors rather than at your own cost floor",
        "Letting a client mix and match until the package no longer resembles a system",
        "Never re-running the checks after delivery hours or software costs change",
      ],
      exercise:
        "Open Settings → Package assumptions. Run all three checks (cost floor, support, capacity) on each package. Record which packages currently fail a check and which lever you would pull. Then change one assumption — for example, reduce Growth delivery hours by 10 — and observe how the results move.",
      summaryText:
        "Essential, Growth and Partner are layered so the middle option is the natural choice. Every package must pass a cost floor check, a support check and a capacity check, using the editable assumptions — and those checks must be re-run whenever hours, costs or prices change.",
      topics: ["unit-economics", "productised-vs-custom", "value-pricing"],
      cards: [
        { front: "The three checks every Ascend package must pass", back: "Cost floor check, support check (support cost < retainer gross profit), capacity check (how many can you carry)." },
        { front: "Why does Ascend offer exactly three packages?", back: "Three makes the middle easy to choose — Essential frames Growth as complete, Partner frames it as sensible." },
      ],
      questions: [
        {
          slug: "q-t1-m2-l8-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 3,
          prompt: "Your Growth package's included support hours rise from 3 to 5 per month after a messy launch. What happens first?",
          options: [
            "Gross margin on the build falls",
            "Retainer gross profit falls and your client capacity ceiling drops",
            "Fixed costs increase",
            "Nothing — support hours are overhead",
          ],
          correct: 1,
          explanation:
            "Support hours are a per-client variable cost paid out of the retainer. More hours means less retainer gross profit per client and fewer clients you can carry at all. The build margin is unaffected — the damage is entirely in the recurring economics and your capacity.",
          knowledgeCheck: true,
        },
      ],
    },
  ],
};

export const MODULE_3: ModuleSeed = {
  slug: "t1-m3-market-validation",
  number: 3,
  title: "Early Market Validation",
  summary:
    "Ten real conversations with real businesses, run properly — non-leading questions, recorded evidence, and patterns you can act on.",
  outcome: "I have evidence, not assumptions, about which problems Ascend should sell.",
  lessons: [
    {
      slug: "t1-m3-l1-why-validate",
      title: "Why validate before building",
      summary: "The cost of building the wrong thing, and what evidence actually looks like.",
      minutes: 20,
      objectives: [
        "Explain what market validation does and does not prove",
        "Distinguish evidence from encouragement",
        "Set a validation goal you can actually hit",
      ],
      blocks: [
        prose(
          "Validation answers one question: **do businesses in my chosen niche have a recurring, expensive, owned problem that Ascend's services would remove?** It does not prove they will buy from you specifically, or at your price. Those are later questions with different evidence.",
        ),
        table(
          ["Encouragement (worthless)", "Evidence (useful)"],
          [
            ["\"That sounds really useful!\"", "\"We lose about four calls a day when we're on site.\""],
            ["\"Definitely send me some info.\"", "\"I've been quoted $400/month by an answering service.\""],
            ["\"Everyone needs this.\"", "\"I tried a chatbot last year and turned it off after a month because…\""],
            ["\"I'd probably use that.\"", "\"Can you come back to me on Thursday with a price?\""],
          ],
        ),
        prose(
          "The asymmetry that matters: **people will lie to be nice, but they will not invent a specific number.** \"That's a great idea\" costs nothing to say. \"We quoted 15 jobs last month and followed up four of them\" is a fact you can act on. Design your questions to extract the second kind.",
        ),
        ascend(
          "The Term 1 validation target",
          "**Ten real conversations** with businesses in your ICP, recorded in the Market Interviews tracker. Not ten pitches — ten conversations where you learn how their enquiries actually flow and what it costs them when that flow breaks. This is a gate requirement, and it is deliberately front-loaded: it happens while you are still learning to build, so that what you learn to build is what someone wants.",
        ),
      ],
      keyTerms: [
        ["Market validation", "Gathering evidence that a problem exists, recurs and is expensive."],
        ["Leading question", "One that suggests its own answer and therefore produces useless data."],
        ["Signal", "A specific, verifiable statement about the business's actual behaviour."],
      ],
      ascendExample:
        "Ten conversations with local trades produce: eight confirm missed calls, six admit no follow-up process, four already pay for something that half-works, two ask what it would cost. The eight and six define the offer. The two are the first sales conversations — but the value of the exercise was the pattern, not the leads.",
      mistakes: [
        "Pitching instead of interviewing, which converts every conversation into politeness",
        "Counting enthusiasm as validation",
        "Stopping at three conversations because the first three agreed with you",
      ],
      exercise:
        "Write your validation hypothesis in one sentence: \"I believe [specific businesses] lose [specific thing] because [specific process gap], and it costs them approximately [amount].\" You will test this in the next lessons — and you should expect to be partly wrong.",
      summaryText:
        "Validation proves a problem is real, recurring and expensive — not that anyone will buy from you. People invent encouragement but not specific numbers, so design questions to extract numbers. The Term 1 target is ten recorded conversations.",
      topics: ["problem-interviews", "willingness-to-pay"],
      cards: [
        { front: "What does market validation prove?", back: "That a recurring, expensive, owned problem exists. Not that anyone will buy from you at your price." },
        { front: "Why are specific numbers better evidence than enthusiasm?", back: "People will lie to be nice, but they will not invent a specific number about their own operations." },
      ],
      questions: [
        {
          slug: "q-t1-m3-l1-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "Which response from a business owner is the strongest evidence?",
          options: [
            "\"That's exactly what we need!\"",
            "\"We had 22 enquiries last month and I know at least 6 never got called back.\"",
            "\"Send me a proposal.\"",
            "\"Everyone in this industry has that problem.\"",
          ],
          correct: 1,
          explanation:
            "Only the second contains specific facts about their own operation. 'Send me a proposal' is common politeness, and a claim about the whole industry is an opinion about other people.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m3-l2-non-leading-questions",
      title: "Asking non-leading questions",
      summary: "The interview technique that produces facts instead of agreement.",
      minutes: 25,
      objectives: [
        "Identify a leading question and rewrite it",
        "Use past-behaviour questions instead of hypothetical ones",
        "Run a conversation without mentioning your solution",
      ],
      blocks: [
        table(
          ["Leading / hypothetical (bad)", "Non-leading / past behaviour (good)"],
          [
            ["\"Would automated follow-up be useful?\"", "\"Walk me through what happened with the last quote you sent.\""],
            ["\"Do you struggle with missed calls?\"", "\"What happens when the phone rings while you're under a house?\""],
            ["\"Would you pay for something that fixed that?\"", "\"What have you tried so far? What did it cost?\""],
            ["\"Don't you think a CRM would help?\"", "\"Where do you write down who you've quoted?\""],
            ["\"Is response time important to you?\"", "\"How long after an enquiry do you usually get back to people?\""],
          ],
        ),
        prose(
          "Two rules do most of the work:\n\n1. **Ask about the past, not the future.** People are unreliable predictors of their own behaviour and reliable reporters of what they did last week.\n2. **Do not mention your solution.** The moment you describe what you build, every subsequent answer is shaped around being polite about it.",
        ),
        note(
          "The three-why rule",
          "When someone gives a vague answer, ask a clarifying question up to three times before moving on. \"We're pretty good at following up.\" → \"When did you last follow up on a quote?\" → \"How did you know it was due?\" → \"What happens when you're busy that week?\" The third answer is usually the true one.",
        ),
        prose(
          "Silence is a technique. After an answer, wait two seconds before speaking. People fill silence with the detail they were editing out. This feels uncomfortable for exactly as long as it takes to work.",
        ),
      ],
      keyTerms: [
        ["Leading question", "A question that implies its preferred answer."],
        ["Past-behaviour question", "A question about what actually happened, not what might."],
        ["Three-why rule", "Asking up to three clarifying follow-ups before accepting a vague answer."],
      ],
      ascendExample:
        "Bad: \"Would you like enquiries to be answered automatically?\" (Everyone says yes.)\nGood: \"Last time someone filled in your website form, what happened next?\" (Answer: \"Honestly? It goes to an email I check at night. Sometimes the next day.\") The second sentence is the entire business case, volunteered.",
      workedExample:
        "Interview flow that works, in order:\n1. \"Tell me how a new customer usually finds you.\"\n2. \"What happens from the moment they get in touch?\"\n3. \"Where does that get written down?\"\n4. \"When does that process break?\"\n5. \"What did you do the last time it broke?\"\n6. \"What have you tried to fix it? What happened?\"\n7. \"If it kept happening, what would it cost you over a year?\"\nNo solution is mentioned at any point. If they ask what you do, answer briefly and return to their process.",
      mistakes: [
        "Describing your solution in the first five minutes and contaminating everything after it",
        "Accepting the first vague answer",
        "Asking hypothetical questions about future willingness to buy",
      ],
      exercise:
        "Write your 7-question interview script using only past-behaviour questions. Then have someone role-play a business owner — the AI Tutor can do this: ask it to role-play a sceptical plumber — and run it twice. Note every point where you were tempted to pitch.",
      summaryText:
        "Ask about the past, not the future, and never describe your solution during the interview. Use the three-why rule on vague answers and let silence do the work. A contaminated interview produces politeness, not data.",
      topics: ["problem-interviews", "discovery-calls"],
      cards: [
        { front: "The two rules of a good problem interview", back: "Ask about the past, not the future. Do not mention your solution." },
        { front: "The three-why rule", back: "Ask up to three clarifying follow-ups on a vague answer. The third answer is usually the true one." },
        { front: "Why not describe your solution during an interview?", back: "Every subsequent answer becomes an act of politeness about your idea rather than a report of their reality." },
      ],
      questions: [
        {
          slug: "q-t1-m3-l2-a",
          type: "short-answer",
          dimension: "sales",
          difficulty: 2,
          prompt: "Rewrite this as a non-leading, past-behaviour question: \"Would an automated reminder system help reduce your no-shows?\"",
          rubric: [
            { point: "Removes the suggested solution entirely", weight: 3 },
            { point: "Asks about a specific past event rather than a hypothetical", weight: 3 },
            { point: "Invites a number or a concrete account", weight: 2 },
          ],
          explanation:
            "Something like: \"How many appointments did you have last month where the person didn't turn up? What happened in those cases?\" No solution mentioned, past-focused, and it invites a number.",
        },
      ],
    },
    {
      slug: "t1-m3-l3-process-observation",
      title: "Observing the business process",
      summary: "What people do differs from what they say they do — go and look.",
      minutes: 20,
      objectives: [
        "Map an enquiry-to-job process from observation",
        "Spot the informal workarounds people forget to mention",
        "Use observation to find automation opportunities the owner cannot articulate",
      ],
      blocks: [
        prose(
          "Ask someone to describe their process and you get the official version. Watch it happen and you get the real one, which always contains a notebook, a group chat, a whiteboard, or somebody's memory.",
        ),
        flow(
          "The official process",
          [["Enquiry"], ["Logged in system"], ["Quoted"], ["Followed up"], ["Booked"]],
        ),
        flow(
          "The actual process",
          [["Enquiry (phone, form, Facebook, walk-in, mate's referral)"], ["Written on a notepad, or remembered"], ["Quoted from the van, sometimes verbally"], ["Followed up if it comes to mind"], ["Booked into a wall calendar the office also uses"]],
          "The gaps between these two diagrams are where Ascend's automations create value.",
        ),
        table(
          ["What to observe", "What it reveals"],
          [
            ["Where enquiries physically arrive", "How many capture points exist and which are unmonitored"],
            ["What gets written down, and where", "Whether a CRM would replace a system or fight one"],
            ["Who does the following up", "Whether the constraint is process or a specific person's time"],
            ["What is on the whiteboard or in the notebook", "The real source of truth"],
            ["What people apologise for", "The pain they have normalised"],
          ],
        ),
        warn(
          "Do not automate the workaround",
          "If the office manager keeps a private spreadsheet because the official system is unusable, automating the spreadsheet entrenches the problem. Understand why the workaround exists before designing anything.",
        ),
      ],
      keyTerms: [
        ["Process mapping", "Documenting the actual sequence of steps in a business process."],
        ["Workaround", "An informal step people invented because the official system failed them."],
        ["Source of truth", "The place people actually trust for the real answer."],
      ],
      ascendExample:
        "At a plumbing business, the owner describes a clean process. Ten minutes of observation reveals: enquiries arrive at three phone numbers, the apprentice writes jobs on his hand, and the real schedule is a whiteboard photographed each morning and sent to a group chat. The automation opportunity is not 'a CRM' — it is unifying three capture points and replacing the photograph.",
      mistakes: [
        "Accepting the described process as the real one",
        "Automating a workaround without asking why it exists",
        "Missing capture points because you only asked about the website",
      ],
      exercise:
        "For two of your ten interviews, ask to see the process rather than hear it: \"Can you show me where that gets written down?\" Draw the actual flow. Mark every capture point and every place information is re-typed.",
      summaryText:
        "The described process and the real process differ, and the difference is where the value is. Observe capture points, workarounds and the real source of truth — and never automate a workaround before understanding why it exists.",
      topics: ["problem-interviews", "workflow-design"],
      cards: [
        { front: "Why observe a process rather than ask about it?", back: "Description gives you the official version. Observation reveals notebooks, group chats and memory — where the real gaps are." },
        { front: "What does 'do not automate the workaround' mean?", back: "If someone keeps a private spreadsheet because the official system fails, automating the spreadsheet entrenches the failure. Find out why it exists first." },
      ],
      questions: [
        {
          slug: "q-t1-m3-l3-a",
          type: "scenario",
          dimension: "practical",
          difficulty: 3,
          prompt:
            "During observation you find the office manager maintains a personal spreadsheet of every quote, because the CRM the owner bought two years ago is 'too slow'. The owner does not know this. What do you do with that information?",
          rubric: [
            { point: "Does not simply propose automating the spreadsheet", weight: 2 },
            { point: "Investigates why the CRM is unusable — speed, fields, training, mobile access", weight: 3 },
            { point: "Handles the political dimension carefully — do not expose the office manager", weight: 2 },
            { point: "Recognises the spreadsheet is the real source of truth for migration purposes", weight: 2 },
          ],
          explanation:
            "The spreadsheet is both the data you would migrate and the evidence of what the CRM got wrong. The strong answer diagnoses the CRM's actual failure before proposing anything, and raises it as a process finding rather than as someone's non-compliance.",
        },
      ],
    },
    {
      slug: "t1-m3-l4-quantifying-and-patterns",
      title: "Quantifying problems and finding patterns",
      summary: "Turning ten conversations into a decision about what Ascend sells first.",
      minutes: 25,
      objectives: [
        "Convert an interview into a quantified cost of problem",
        "Identify patterns across ten interviews",
        "Decide what to build and sell first based on the evidence",
      ],
      blocks: [
        prose(
          "Each interview should end with a number, derived entirely from the interviewee's own answers. The chain is always the same:\n\n**Frequency × Loss rate × Conversion × Value = Cost of problem.**",
        ),
        code(
          "text",
          `Missed calls:      3.5/day × 22 days = 77/month
Never call back:   50%                  = 38
Would have booked: 33%                  = 12.5
Average job:       $450
Monthly cost:      12.5 × $450          = $5,625
Annual cost:                            = $67,500`,
          "Every figure came from the owner's own answers — which is what makes it usable in a proposal.",
        ),
        prose(
          "After ten interviews, look for four patterns:\n\n1. **Which problem appeared most often?** That is your lead offer.\n2. **Which problem had the highest quantified cost?** That is your pricing anchor.\n3. **What have they already tried and abandoned?** That is your objection list — pre-answered.\n4. **What language did they use?** Those are the exact words for your outreach and website. Not your words. Theirs.",
        ),
        ascend(
          "Recording it properly",
          "Every interview goes into **Ascend Progress → Market Interviews** with: business, industry, problems, current system, bottlenecks, potential solution, objections, cost of problem, willingness-to-pay signal, and notes. The platform then generates the pattern view across all interviews — which is only as good as the consistency of what you record.",
        ),
        warn(
          "Beware the single vivid interview",
          "One articulate, enthusiastic owner can distort your entire strategy. Weight patterns by frequency across all ten, not by how memorable a conversation was. If only one person mentioned a problem, it is a hypothesis, not a finding.",
        ),
      ],
      keyTerms: [
        ["Cost of problem", "The annualised financial impact, derived from the client's own figures."],
        ["Pattern", "A problem, phrase or objection appearing across multiple independent interviews."],
        ["Voice of customer", "The exact language customers use to describe their own problems."],
      ],
      ascendExample:
        "Ten trades interviews produce: missed calls (8/10, avg $34,000/yr), no quote follow-up (6/10, avg $52,000/yr), no reviews (7/10, unquantified), double data entry (3/10, ~$8,000/yr).\nLead offer: missed-call capture — most frequent and easiest to prove.\nPricing anchor: quote follow-up — highest value.\nAscend's first package therefore leads with missed calls and expands into follow-up, which is exactly how the Essential → Growth path is structured.",
      mistakes: [
        "Recording impressions instead of numbers, so no pattern analysis is possible",
        "Letting the most enthusiastic interview define the strategy",
        "Rewriting the client's language into your own, losing the words that would have converted",
      ],
      exercise:
        "Complete all ten interviews in the Market Interviews tracker. Then open the pattern view and answer, in writing: what is the most frequent problem, the highest-value problem, the most common failed prior attempt, and the five phrases customers used that you will reuse verbatim in outreach.",
      summaryText:
        "End each interview with a number derived from the client's own answers: frequency × loss rate × conversion × value. Across ten interviews, find the most frequent problem (lead offer), the highest-cost problem (pricing anchor), abandoned prior attempts (objections) and their exact language (your copy).",
      topics: ["cost-of-problem", "problem-interviews", "willingness-to-pay"],
      cards: [
        { front: "The cost-of-problem chain", back: "Frequency × loss rate × conversion × value = cost of problem. Every figure from the client's own answers." },
        { front: "The four patterns to extract from ten interviews", back: "Most frequent problem (lead offer), highest-cost problem (pricing anchor), abandoned prior attempts (objections), their exact language (your copy)." },
        { front: "Why weight patterns by frequency rather than vividness?", back: "One articulate owner can distort strategy. A problem mentioned once is a hypothesis, not a finding." },
      ],
      questions: [
        {
          slug: "q-t1-m3-l4-a",
          type: "calculation",
          dimension: "sales",
          difficulty: 3,
          prompt:
            "A clinic reports 50 new-patient enquiries per month. 30% receive no reply within 24 hours. Of those, they estimate 40% would have booked if contacted promptly. Patient value is $850. What is the annual cost of the problem?",
          correct: 61200,
          tolerance: 500,
          unit: "$ per year",
          explanation: "50 × 30% = 15 unanswered. 15 × 40% = 6 lost bookings/month. 6 × $850 = $5,100/month × 12 = $61,200/year.",
          knowledgeCheck: true,
        },
      ],
    },
  ],
};
