import type { ModuleSeed } from "./types";
import { ascend, code, danger, flow, note, prose, table, warn } from "./types";

/**
 * TERM 1 — Modules 4-9
 * Web fundamentals, AI-assisted development, databases, CRM, APIs, webhooks.
 */

export const MODULE_4: ModuleSeed = {
  slug: "t1-m4-web-fundamentals",
  number: 4,
  title: "Web Fundamentals",
  summary:
    "How the web actually works, from a typed URL to a rendered page — and where it breaks on launch day.",
  outcome: "I can explain the whole request path and diagnose a broken domain, DNS record or certificate.",
  lessons: [
    {
      slug: "t1-m4-l1-how-the-web-works",
      title: "The internet, browsers and servers",
      summary: "The request/response model and every hop between a URL and a page.",
      minutes: 25,
      objectives: [
        "Trace what happens between typing a URL and seeing a page",
        "Name which component is responsible at each stage",
        "Use the request path as a diagnostic checklist",
      ],
      blocks: [
        prose(
          "Almost every website problem you will ever debug is a failure at one specific hop in a fixed sequence. Learn the sequence and diagnosis becomes elimination rather than guessing.",
        ),
        flow(
          "What happens when you type a URL",
          [
            ["Browser checks its cache"],
            ["DNS lookup: domain → IP address"],
            ["TCP connection to the server"],
            ["TLS handshake (certificate exchange)"],
            ["HTTP request sent"],
            ["Server / CDN responds"],
            ["Browser parses HTML"],
            ["Fetches CSS, JS, images"],
            ["Renders the page"],
          ],
        ),
        table(
          ["Symptom", "Failing hop", "First check"],
          [
            ["\"This site can't be reached\" / DNS_PROBE_FINISHED", "DNS lookup", "Does the domain resolve? Check the A/CNAME record"],
            ["Connection timed out", "TCP connection", "Is the host up? Is the IP correct?"],
            ["\"Not secure\" / certificate warning", "TLS handshake", "Certificate validity, domain match, SSL mode"],
            ["404", "HTTP response", "Routing on the server — the connection worked fine"],
            ["500", "HTTP response", "Server-side error — read the deployment logs"],
            ["Page loads unstyled", "Asset fetch", "CSS path, build output, cache"],
            ["Blank page, no errors", "JS execution", "Browser console"],
          ],
          "The diagnostic table — memorise this one",
        ),
        note(
          "The single most useful diagnostic habit",
          "Before theorising, determine which hop failed. A 404 means DNS, TCP and TLS all worked perfectly — so checking DNS is wasted effort. A certificate warning means DNS resolved correctly. Each symptom eliminates everything before it.",
        ),
      ],
      keyTerms: [
        ["Client", "The browser or app making the request."],
        ["Server", "The machine that responds to the request."],
        ["DNS", "The system translating human domain names into IP addresses."],
        ["TLS handshake", "The exchange that establishes an encrypted connection."],
        ["CDN", "A distributed cache serving content from a location near the user."],
      ],
      ascendExample:
        "A client rings: \"the site's down.\" You check: it resolves (DNS fine), it connects (TCP fine), it shows a certificate warning (TLS failed). You have gone from 'the site is down' to 'the certificate did not renew' in 30 seconds, without touching the code.",
      workedExample:
        "Client reports the site is down. `nslookup theirsite.com.au` returns an IP → DNS is fine. Browser shows 500 → the server is responding, so hosting is up. Vercel logs show `Error: SUPABASE_URL is not defined` → an environment variable was set in preview but not production. Fix: add it to production and redeploy. Total elapsed: four minutes, because the sequence was followed.",
      mistakes: [
        "Changing DNS records to fix a 404 — DNS already worked, or you would not have got a 404",
        "Assuming 'it's down' means the server is down",
        "Not checking the browser console before escalating",
      ],
      exercise:
        "Open any website with DevTools on the Network tab. Reload and identify: the DNS lookup time, the TLS negotiation, the first HTML response and its status code, and the number of subsequent asset requests. Then do the same on a site you deployed.",
      summaryText:
        "A page load is a fixed sequence: DNS, TCP, TLS, HTTP, parse, fetch, render. Every symptom points to one hop and eliminates the ones before it. Diagnose by elimination, not by guessing.",
      topics: ["internet-fundamentals", "http"],
      tools: ["cloudflare"],
      cards: [
        { front: "Order of hops in a page load", back: "DNS lookup → TCP connection → TLS handshake → HTTP request → response → parse → fetch assets → render." },
        { front: "A 404 tells you which hops succeeded?", back: "DNS, TCP and TLS all worked. The problem is routing on the server." },
        { front: "Certificate warning — which hop failed?", back: "TLS handshake. DNS resolved correctly, so do not touch DNS records." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l1-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 2,
          prompt: "A client's site returns 500. Which of these is definitely NOT the cause?",
          options: ["A missing environment variable", "An unhandled error in server code", "An incorrect DNS A record", "A failed database connection"],
          correct: 2,
          explanation:
            "A 500 is an HTTP response from the server, which means DNS resolved and the connection succeeded. If DNS were wrong you would never have reached a server to receive a 500 from.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m4-l2-http",
      title: "HTTP and HTTPS",
      summary: "Methods, status codes, headers — the vocabulary of every integration you will build.",
      minutes: 25,
      objectives: [
        "Use the correct HTTP method for an operation",
        "Interpret a status code to determine whose fault a failure is",
        "Explain what HTTPS protects and what it does not",
      ],
      blocks: [
        table(
          ["Method", "Purpose", "Safe to retry?"],
          [
            ["GET", "Retrieve data; should never change anything", "Yes"],
            ["POST", "Create something new", "No — may create duplicates"],
            ["PUT", "Replace a resource entirely", "Yes (idempotent)"],
            ["PATCH", "Update part of a resource", "Usually"],
            ["DELETE", "Remove a resource", "Yes (idempotent)"],
          ],
        ),
        table(
          ["Range", "Meaning", "Whose problem", "Action"],
          [
            ["2xx", "Success", "—", "Continue"],
            ["3xx", "Redirect", "—", "Follow it; check for loops"],
            ["4xx", "Client error", "Yours", "Fix the request — never retry blindly"],
            ["5xx", "Server error", "Theirs", "Retry with backoff; alert if persistent"],
          ],
        ),
        prose(
          "The four status codes you will meet constantly:\n\n- **400** — malformed request. Usually a wrong field type or missing content-type header.\n- **401** — not authenticated. Your credential is missing, expired or wrong.\n- **403** — authenticated but not permitted. The credential is valid; the permission is not.\n- **429** — rate limited. Slow down and respect the `Retry-After` header.\n\nThe 401/403 distinction saves hours: 401 means fix the key, 403 means fix the permissions.",
        ),
        warn(
          "What HTTPS does and does not protect",
          "HTTPS encrypts data **in transit** between browser and server. It does not make your site secure, validate your code, protect data at rest, or stop someone stealing an API key that is embedded in your JavaScript. A padlock says the connection is private, not that the site is trustworthy.",
        ),
      ],
      keyTerms: [
        ["Idempotent", "An operation that produces the same result whether performed once or many times."],
        ["Header", "Metadata sent with a request or response (content type, authorisation, caching)."],
        ["Status code", "The three-digit result of an HTTP request."],
        ["Payload / body", "The data sent with a request or returned in a response."],
      ],
      ascendExample:
        "An n8n workflow pushing leads to HubSpot starts returning 429. The correct fix is not to remove the retry — it is to add exponential backoff and honour `Retry-After`. Removing the retry silently drops leads; that is a client-visible failure disguised as a fixed error.",
      workedExample:
        "A webhook to a CRM returns 401. Check order: (1) Is the header named exactly `Authorization`? (2) Is the scheme right — `Bearer <token>`? (3) Has the token expired? (4) Is it the right environment's token — sandbox vs production? In practice, step 4 accounts for most of these.",
      mistakes: [
        "Retrying a 4xx — it will fail identically every time and may create duplicates",
        "Using GET for something that changes data, which caches and proxies will happily re-run",
        "Believing HTTPS makes a site secure",
      ],
      exercise:
        "In Postman, make a GET request to a public API. Then deliberately break it four ways: wrong URL (404), no auth header (401), malformed JSON body (400), and hammering it (429 if the API allows). Record the exact response body for each — that body is what you will be reading at 9pm one day.",
      summaryText:
        "Methods describe intent; status codes assign fault. 4xx means fix your request, 5xx means retry with backoff. 401 is authentication, 403 is permission. HTTPS encrypts transit only.",
      topics: ["http", "status-codes"],
      tools: ["postman"],
      cards: [
        { front: "4xx vs 5xx", back: "4xx = your request is wrong, fix it, do not retry blindly. 5xx = their server failed, retry with backoff." },
        { front: "401 vs 403", back: "401 = not authenticated (fix the credential). 403 = authenticated but not permitted (fix the permission)." },
        { front: "What does HTTPS actually protect?", back: "Data in transit only. Not your code, not data at rest, not a key embedded in client-side JavaScript." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l2-a",
          type: "multiple-choice",
          dimension: "troubleshooting",
          difficulty: 2,
          prompt: "Your automation gets a 403 from an API that worked yesterday. Most likely cause?",
          options: [
            "The API key is malformed",
            "The key is valid but its permissions or scopes were changed",
            "The server is overloaded",
            "The request body is malformed",
          ],
          correct: 1,
          explanation:
            "403 means the request was authenticated successfully but the identity lacks permission. A malformed key gives 401, an overloaded server gives 5xx or 429, and a malformed body gives 400.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m4-l3-domains-dns",
      title: "Domains, DNS and nameservers",
      summary: "The three roles that can live in three different places, and the records that matter.",
      minutes: 30,
      objectives: [
        "Distinguish registrar, DNS host and web host",
        "Choose the correct record type for a given goal",
        "Explain TTL and why changes are not instant",
      ],
      blocks: [
        prose(
          "Three separate roles that beginners collapse into one:\n\n1. **Registrar** — who you bought the domain from (GoDaddy, Namecheap, VentraIP).\n2. **DNS host** — who answers questions about the domain (Cloudflare, the registrar, the web host).\n3. **Web host** — where the site's files actually live (Vercel).\n\nThey can all be different companies. Knowing which one you are logged into is half of DNS troubleshooting.",
        ),
        table(
          ["Record", "Points to", "Used for"],
          [
            ["A", "An IPv4 address", "Root domain → server"],
            ["AAAA", "An IPv6 address", "Same, over IPv6"],
            ["CNAME", "Another domain name", "www → the host's domain"],
            ["MX", "A mail server", "Email delivery"],
            ["TXT", "Arbitrary text", "Verification, SPF, DKIM, DMARC"],
            ["NS", "A nameserver", "Delegating who answers for the zone"],
          ],
        ),
        prose(
          "**TTL** (time to live) is how long resolvers may cache an answer. A record with a 24-hour TTL can take up to a day to propagate globally after a change. Before a planned migration, lower the TTL to 300 seconds a day in advance — then the cutover is minutes instead of a day.",
        ),
        danger(
          "The mistake that takes down a client's email",
          "Moving DNS to a new provider copies nothing automatically. If you move nameservers without recreating the MX and TXT (SPF/DKIM/DMARC) records, the website works perfectly and the business stops receiving email — often discovered hours later. **Always export the full existing record set before changing nameservers, and recreate every record.**",
        ),
        note(
          "Verifying properly",
          "Do not verify DNS by refreshing the browser — your local cache lies to you. Use `dig theirsite.com.au` / `nslookup`, or an external propagation checker, which queries resolvers around the world.",
        ),
      ],
      keyTerms: [
        ["Registrar", "The company the domain is registered with."],
        ["Nameserver", "The server authoritative for answering DNS queries for a domain."],
        ["TTL", "How long a DNS answer may be cached."],
        ["Propagation", "The period during which cached old answers are still being served."],
        ["Zone", "The complete set of DNS records for a domain."],
      ],
      ascendExample:
        "Standard Ascend launch: domain stays at the client's registrar (they own it), nameservers point to Cloudflare, an A/CNAME record points to Vercel, and MX/TXT records for their Google Workspace email are carried across verbatim. Client owns the domain; Ascend has delegated access. If the relationship ends, nothing has to be untangled.",
      workedExample:
        "Migration checklist that prevents the email outage:\n1. Export every existing DNS record (screenshot plus text).\n2. Recreate all of them in Cloudflare **before** changing nameservers.\n3. Lower TTL where possible, 24 hours ahead.\n4. Change nameservers at the registrar.\n5. Verify with `dig` for: root A, www CNAME, MX, and each TXT record.\n6. Send a test email in **and** out.\n7. Only then point the A record at the new host.",
      mistakes: [
        "Changing nameservers before recreating the existing records",
        "Forgetting MX and TXT records, breaking email",
        "Verifying by refreshing your own browser",
        "Registering the client's domain under Ascend's own account",
      ],
      exercise:
        "Register or use a domain you control. Point it at a Vercel deployment. Then deliberately break it three ways — wrong A record value, deleted CNAME, nameservers pointed at the wrong provider — and diagnose each using `dig` before fixing it. Record the exact error each produced.",
      summaryText:
        "Registrar, DNS host and web host are three distinct roles. Choose the record type by what you are pointing at. TTL governs propagation — lower it before a migration. Always export and recreate every record before switching nameservers, or you will break email.",
      topics: ["domains", "dns-records", "nameservers"],
      tools: ["cloudflare", "vercel"],
      cards: [
        { front: "Registrar vs DNS host vs web host", back: "Who you bought it from, who answers DNS queries, and where the files live. Three roles, often three companies." },
        { front: "A record vs CNAME", back: "A points to an IP address; CNAME points to another domain name." },
        { front: "Why does a business lose email after a DNS migration?", back: "MX and TXT (SPF/DKIM/DMARC) records were not recreated. Moving nameservers copies nothing." },
        { front: "How do you make a DNS cutover fast?", back: "Lower the TTL to ~300s a day in advance, so cached answers expire quickly." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l3-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt:
            "You migrated a client's DNS to Cloudflare last night. This morning the website loads perfectly but the client says they have received no emails since yesterday. What happened, and what is your first action?",
          rubric: [
            { point: "Identifies that MX records were not recreated during the migration", weight: 3 },
            { point: "Recognises the site working proves nameserver delegation succeeded", weight: 2 },
            { point: "First action is to recreate MX (and SPF/DKIM/DMARC TXT) records immediately", weight: 3 },
            { point: "Mentions checking whether mail bounced or is queued, and telling the client proactively", weight: 2 },
          ],
          explanation:
            "The site loading proves the nameserver change worked and the A record is right — which is exactly why email broke: only the records you recreated exist now. Recreate MX and the mail-related TXT records immediately, then verify with a test send in both directions, then tell the client what happened before they ask.",
        },
      ],
    },
    {
      slug: "t1-m4-l4-hosting-ssl",
      title: "Hosting, SSL and certificates",
      summary: "Where the files live, and how the padlock gets there.",
      minutes: 20,
      objectives: [
        "Compare static, server-rendered and traditional hosting",
        "Explain certificate issuance and renewal",
        "Diagnose the three most common SSL failures",
      ],
      blocks: [
        table(
          ["Hosting type", "How it works", "Ascend use"],
          [
            ["Static / JAMstack (Vercel)", "Pre-built files served from a CDN", "Default for client sites"],
            ["Server-rendered", "Server generates HTML per request", "When content is dynamic or personalised"],
            ["Traditional shared hosting (cPanel)", "PHP files on a server", "Legacy client sites you inherit"],
            ["Managed platform (Webflow, Shopify)", "Vendor runs everything", "Client already committed"],
          ],
        ),
        prose(
          "**Certificates** prove a server controls the domain. Modern hosts issue them automatically via Let's Encrypt once DNS points at them, and renew every 90 days. The three failures you will actually meet:",
        ),
        table(
          ["Failure", "Cause", "Fix"],
          [
            ["Certificate did not issue", "DNS not yet pointing at the host, or a CAA record blocking the issuer", "Fix DNS, check CAA, re-trigger issuance"],
            ["Redirect loop after enabling SSL", "Cloudflare SSL mode = Flexible while origin redirects to HTTPS", "Set SSL mode to Full (strict)"],
            ["Mixed content warning", "Page served over HTTPS loads an asset over HTTP", "Fix the asset URLs to https:// or protocol-relative"],
          ],
        ),
        note(
          "Certificate expiry is a monitoring problem",
          "Auto-renewal usually works — until DNS changes and renewal silently fails. A certificate expiring on a client site is entirely preventable with an uptime monitor that checks certificate validity. Put it in the retainer.",
        ),
      ],
      keyTerms: [
        ["SSL/TLS certificate", "A file proving a server controls a domain, enabling encrypted connections."],
        ["Let's Encrypt", "A free, automated certificate authority."],
        ["Mixed content", "HTTPS page loading insecure HTTP resources."],
        ["CAA record", "A DNS record specifying which authorities may issue certificates for a domain."],
      ],
      ascendExample:
        "Ascend's launch checklist includes: certificate issued and valid, HTTPS enforced, no mixed-content warnings in the console, and an uptime monitor configured to alert 14 days before certificate expiry. Three minutes at launch; prevents an embarrassing call in month eleven.",
      mistakes: [
        "Using Cloudflare's Flexible SSL mode, which causes redirect loops and is not actually end-to-end encrypted",
        "Assuming auto-renewal will always work and never monitoring it",
        "Shipping a page with hard-coded http:// asset URLs",
      ],
      exercise:
        "Deploy a site to Vercel with a custom domain. Confirm the certificate issues. Then introduce a mixed-content warning deliberately (load an image over http://), observe the console warning, and fix it.",
      summaryText:
        "Choose hosting by how dynamic the site is. Certificates issue automatically once DNS points correctly and renew every 90 days. The common failures are DNS-not-pointed, Cloudflare Flexible mode causing loops, and mixed content — all preventable with a launch checklist and monitoring.",
      topics: ["hosting", "ssl-certificates"],
      tools: ["vercel", "cloudflare"],
      cards: [
        { front: "Why does Cloudflare 'Flexible' SSL cause a redirect loop?", back: "Cloudflare talks HTTP to the origin, the origin redirects to HTTPS, Cloudflare serves it again over HTTP — forever. Use Full (strict)." },
        { front: "What is mixed content?", back: "An HTTPS page loading an asset over HTTP. Browsers warn or block it." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l4-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "A site behind Cloudflare enters an infinite redirect loop immediately after you enable SSL. What is the cause and fix?",
          options: [
            "The certificate has not issued yet — wait",
            "SSL mode is set to Flexible while the origin also redirects HTTP to HTTPS; set it to Full (strict)",
            "The A record points to the wrong IP",
            "The domain has no CAA record",
          ],
          correct: 1,
          explanation:
            "Flexible means Cloudflare connects to the origin over plain HTTP. The origin sees HTTP, redirects to HTTPS, Cloudflare handles it and again connects over HTTP. Full (strict) fixes it and is also the only mode that is genuinely encrypted end to end.",
        },
      ],
    },
    {
      slug: "t1-m4-l5-html-css-js",
      title: "HTML, CSS and JavaScript",
      summary: "The three languages of the browser, and what each is responsible for.",
      minutes: 30,
      objectives: [
        "Write semantic HTML structure",
        "Explain the CSS box model and modern layout",
        "Describe what JavaScript adds and what it costs",
      ],
      blocks: [
        prose(
          "**HTML** is structure and meaning. **CSS** is presentation. **JavaScript** is behaviour. Keeping them in their lanes is what makes a site accessible, fast and maintainable.",
        ),
        code(
          "html",
          `<header>
  <nav aria-label="Main"><!-- links --></nav>
</header>
<main>
  <h1>Emergency plumbing in Brisbane</h1>
  <section aria-labelledby="services">
    <h2 id="services">What we do</h2>
    <p>...</p>
  </section>
  <form action="/api/enquiry" method="post">
    <label for="phone">Phone number</label>
    <input id="phone" name="phone" type="tel" required />
    <button type="submit">Request a callback</button>
  </form>
</main>
<footer>...</footer>`,
          "Semantic HTML: the tags describe meaning, not appearance. Screen readers, search engines and your future self all depend on it.",
        ),
        prose(
          "**CSS essentials worth genuinely understanding:** the box model (content, padding, border, margin), flexbox for one-dimensional layout, grid for two-dimensional layout, and media queries for responsive behaviour. Almost every layout in an Ascend site is flexbox or grid plus spacing.",
        ),
        prose(
          "**JavaScript** adds interactivity — but every kilobyte is downloaded, parsed and executed on a phone on a suburban 4G connection. A form that could be a plain HTML POST does not need a framework. Ask what breaks if JavaScript fails to load; if the answer is 'the enquiry form', that is a business problem, not a technical preference.",
        ),
        warn(
          "The label element is not optional",
          "`<input placeholder=\"Phone\">` with no `<label>` is invisible to screen readers, and the placeholder disappears as soon as the user types. Every input needs a real label. This is both an accessibility requirement and a conversion improvement.",
        ),
      ],
      keyTerms: [
        ["Semantic HTML", "Using tags according to meaning rather than appearance."],
        ["Box model", "Content, padding, border and margin — how element size is computed."],
        ["Flexbox / Grid", "CSS layout systems for one- and two-dimensional arrangements."],
        ["DOM", "The browser's in-memory tree representation of the page."],
      ],
      ascendExample:
        "Ascend's lead-capture form is plain HTML with a real `action` and `method`. JavaScript enhances it — inline validation, a nicer success state — but if the JavaScript fails, the form still submits and the lead is still captured. Enquiry capture must never depend on a script loading.",
      mistakes: [
        "Using `<div>` for everything, destroying accessibility and SEO",
        "Placeholders instead of labels",
        "Adding a framework to a site that is five static pages and a form",
        "Making the enquiry form depend on JavaScript that may not load",
      ],
      exercise:
        "Hand-write a single-page landing page with semantic HTML, a responsive layout using flexbox or grid, and a working form. No framework. Then run Lighthouse and record the accessibility score. Fix everything below 100.",
      summaryText:
        "HTML is meaning, CSS is presentation, JavaScript is behaviour. Semantic markup serves accessibility and SEO simultaneously. Lead capture must degrade gracefully — if JavaScript fails, the enquiry must still be submitted.",
      topics: ["html", "css", "javascript-basics", "responsive-design"],
      cards: [
        { front: "Responsibilities of HTML, CSS and JavaScript", back: "HTML = structure and meaning. CSS = presentation. JavaScript = behaviour." },
        { front: "Why must a lead form work without JavaScript?", back: "If the script fails to load, the enquiry is lost. Losing enquiries is the exact problem Ascend sells against." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l5-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "Why is `<input placeholder=\"Email\">` without a label a problem?",
          options: [
            "It looks worse",
            "Screen readers cannot identify the field and the hint vanishes once typing starts",
            "It is slower to render",
            "It is not valid HTML",
          ],
          correct: 1,
          explanation:
            "Placeholders are not accessible names. Screen reader users get an unlabelled field, and sighted users lose the hint the moment they start typing — which measurably increases form errors.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m4-l6-responsive-accessibility-performance",
      title: "Responsive design, accessibility and performance",
      summary: "The three qualities that separate a professional site from a template.",
      minutes: 25,
      objectives: [
        "Build mobile-first responsive layouts",
        "Apply the accessibility checks that matter most",
        "Identify and fix the common causes of a slow page",
      ],
      blocks: [
        prose(
          "**Mobile-first** is not a style preference. For an Australian trades or clinic client, 60-80% of traffic is a phone, often on mobile data, often outdoors in sunlight. Design for that first and the desktop version follows easily. The reverse does not work.",
        ),
        table(
          ["Accessibility check", "Why it matters commercially"],
          [
            ["Colour contrast ≥ 4.5:1 for body text", "Readable in sunlight on a phone — the actual usage context"],
            ["Every input has a label", "Fewer form errors, higher completion"],
            ["Keyboard navigable, visible focus states", "Legal exposure and a large user group"],
            ["Alt text on meaningful images", "Screen readers and image search"],
            ["Heading hierarchy (one h1, ordered h2/h3)", "Screen readers and SEO both depend on it"],
            ["Tap targets ≥ 44px", "Thumbs, not mice"],
          ],
        ),
        table(
          ["Performance problem", "Typical fix"],
          [
            ["Huge unoptimised images", "Resize, compress, serve WebP, lazy-load below the fold"],
            ["Render-blocking JavaScript", "Defer or remove it"],
            ["Web fonts blocking text", "font-display: swap, or use system fonts"],
            ["No caching headers", "Set long cache lifetimes on static assets"],
            ["Layout shift as things load", "Reserve space with explicit width/height"],
          ],
        ),
        ascend(
          "Ascend's non-negotiable launch standard",
          "Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. Largest Contentful Paint under 2.5s on a simulated 4G connection. These are checkable, they are in the launch checklist, and they are a legitimate differentiator against competitors who ship 6MB of hero image.",
        ),
      ],
      keyTerms: [
        ["Mobile-first", "Designing for small screens first, then enhancing upward."],
        ["Core Web Vitals", "Google's page experience metrics: LCP, INP, CLS."],
        ["Contrast ratio", "The luminance difference between text and background."],
        ["Lazy loading", "Deferring off-screen resources until they are needed."],
      ],
      ascendExample:
        "A client's existing site scores 31 on mobile performance because the hero image is a 4.2MB photograph straight from a phone. Resizing and compressing it to 180KB takes ten minutes and moves the score to 78. That single change is often the most visible 'improvement' a client experiences.",
      workedExample:
        "Audit sequence for a slow page: run Lighthouse mobile → open the Network tab sorted by size → the largest asset is almost always an image → check dimensions versus displayed size → resize, convert to WebP, add width/height attributes → re-run. Expect the majority of the gain from this one loop.",
      mistakes: [
        "Designing on a 27-inch monitor and checking mobile at the end",
        "Treating accessibility as a legal checkbox rather than a conversion factor",
        "Uploading phone-camera images at full resolution",
      ],
      exercise:
        "Take any local business website. Run Lighthouse mobile and record all four scores. List the top five fixes by impact. Then apply those fixes to your own landing page and record the before/after — this becomes portfolio evidence.",
      summaryText:
        "Design mobile-first because that is where the traffic is. Accessibility improves conversion as well as inclusion. Performance is usually dominated by one oversized image. Ascend's launch standard is measurable and is a genuine differentiator.",
      topics: ["responsive-design", "accessibility", "web-performance"],
      tools: ["vercel"],
      cards: [
        { front: "Ascend's Lighthouse launch standard (mobile)", back: "Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95, LCP under 2.5s on 4G." },
        { front: "Most common single cause of a slow SMB site", back: "One enormous unoptimised hero image." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l6-a",
          type: "multi-select",
          dimension: "practical",
          difficulty: 2,
          prompt: "Which changes would most improve Largest Contentful Paint on a typical small business site?",
          options: [
            "Compressing and resizing the hero image",
            "Adding more CSS animations",
            "Deferring non-critical JavaScript",
            "Using font-display: swap",
            "Adding a chat widget",
          ],
          correct: [0, 2, 3],
          explanation:
            "LCP is dominated by the largest visible element, usually the hero image, plus render-blocking resources. Animations and third-party chat widgets add weight and typically make LCP worse.",
        },
      ],
    },
    {
      slug: "t1-m4-l7-forms-conversion",
      title: "Forms, conversion and where enquiries go",
      summary: "The single most commercially important component on any Ascend site.",
      minutes: 25,
      objectives: [
        "Design a form that maximises completion",
        "Trace an enquiry from submission to a stored record",
        "Build in the confirmation and failure handling clients never think about",
      ],
      blocks: [
        prose(
          "The enquiry form is where Ascend's entire value chain begins. Every design decision on it has a measurable cost.",
        ),
        table(
          ["Decision", "Effect"],
          [
            ["Each additional field", "Measurably lower completion — ask only what you will act on"],
            ["Phone field on a trades site", "Essential; trades customers expect a call back"],
            ["'How did you hear about us?'", "Useful attribution, but costs completion — consider capturing it automatically instead"],
            ["Generic 'Submit' button", "Weaker than a specific action: 'Request a callback'"],
            ["No visible confirmation", "Users resubmit, creating duplicates and doubting the business"],
          ],
        ),
        flow(
          "What must happen when a form is submitted",
          [
            ["Client-side validation"],
            ["POST to endpoint"],
            ["Server validates + sanitises"],
            ["Store in database"],
            ["Push to CRM"],
            ["Notify the business"],
            ["Auto-reply to the enquirer"],
            ["Show a confirmation"],
            ["Log the whole thing"],
          ],
        ),
        danger(
          "The failure nobody plans for",
          "If the CRM push fails, the enquiry **must still be stored and the business must still be notified**. A form whose only destination is a third-party API will silently lose leads whenever that API has a bad afternoon. Store first, integrate second. This one design decision is the difference between a professional system and a demo.",
        ),
        note(
          "Spam handling",
          "Use a honeypot field (hidden input that humans never fill) and a timing check (submissions under two seconds are bots) before reaching for a CAPTCHA. CAPTCHAs cost real conversions, and for typical SMB volumes the simpler defences are enough.",
        ),
      ],
      keyTerms: [
        ["Conversion rate", "The percentage of visitors who complete the desired action."],
        ["Honeypot", "A hidden field used to detect automated submissions."],
        ["Validation", "Checking submitted data is well-formed and safe — always server-side as well as client-side."],
        ["Confirmation state", "Visible proof to the user that their enquiry was received."],
      ],
      ascendExample:
        "Ascend's standard form: name, phone, suburb, short description. Four fields. Submits to an endpoint that stores in Supabase first, then pushes to HubSpot, then triggers the SMS auto-reply. If HubSpot is unavailable, the lead is still stored, the business is still notified, and a retry runs later. The client never knows there was a problem.",
      mistakes: [
        "Sending form submissions only to an email address nobody monitors",
        "Making the CRM the only place the enquiry exists",
        "Adding fields the business will never actually use",
        "No confirmation message, causing duplicate submissions",
      ],
      exercise:
        "Build a form that stores to a database, pushes to a second system, and handles the second system failing without losing the enquiry. Then deliberately break the second system and prove the lead survived. This is a core skill for the Term 1 capstone.",
      summaryText:
        "The enquiry form is the start of Ascend's value chain. Fewer fields, a specific button, a visible confirmation. Store the enquiry first and integrate second, so a third-party outage can never lose a lead.",
      topics: ["conversion-design", "lead-sources"],
      tools: ["supabase", "hubspot", "n8n"],
      cards: [
        { front: "Why store an enquiry before pushing it to the CRM?", back: "If the CRM API fails, the lead is still captured and the business still notified. Store first, integrate second." },
        { front: "Cheaper alternative to a CAPTCHA for SMB volumes", back: "A honeypot field plus a submission-timing check. CAPTCHAs cost real conversions." },
      ],
      questions: [
        {
          slug: "q-t1-m4-l7-a",
          type: "workflow-design",
          dimension: "practical",
          difficulty: 3,
          prompt:
            "Design the submission handling for an Ascend enquiry form. List every step in order, and state what happens at each step if it fails.",
          rubric: [
            { point: "Server-side validation before anything is stored", weight: 2 },
            { point: "Persist to own database first", weight: 3 },
            { point: "CRM push happens after storage and its failure does not block", weight: 3 },
            { point: "Business notification is independent of the CRM push succeeding", weight: 2 },
            { point: "Auto-reply to the enquirer", weight: 1 },
            { point: "Confirmation shown to the user, and logging throughout", weight: 2 },
            { point: "Retry or dead-letter path for the failed CRM push", weight: 2 },
          ],
          explanation:
            "The critical property is that no third-party failure can lose an enquiry. Validate, store, notify, then integrate — with retries on the integration and a log entry at each stage so you can prove what happened.",
        },
      ],
    },
  ],
};

export const MODULE_5: ModuleSeed = {
  slug: "t1-m5-ai-assisted-development",
  number: 5,
  title: "AI-Assisted Web Development",
  summary:
    "Building real sites with Claude Code, VS Code and GitHub — including the review discipline that stops AI-generated code becoming a client incident.",
  outcome: "I can build, review, version and deploy a website with AI assistance without shipping code I do not understand.",
  lessons: [
    {
      slug: "t1-m5-l1-repos-and-structure",
      title: "Repositories and project structure",
      summary: "Starting a project so that everything afterwards is easier.",
      minutes: 25,
      objectives: [
        "Create a repository with sensible initial structure",
        "Write a README that a future contractor could use",
        "Set up .gitignore correctly before the first commit",
      ],
      blocks: [
        code(
          "text",
          `client-site/
  README.md          <- what this is, how to run it, how to deploy it
  .gitignore         <- node_modules, .env*, build output
  .env.example       <- variable NAMES only, never values
  package.json
  src/
    app/             <- routes and pages
    components/      <- reusable UI
    lib/             <- helpers, API clients
  public/            <- images, static files`,
          "A structure you can hand to someone else",
        ),
        prose(
          "The README is not documentation theatre. It should answer four questions: what is this, how do I run it locally, how do I deploy it, and what environment variables does it need. Written at the start it takes ten minutes; written eight months later it takes two hours and is wrong.",
        ),
        danger(
          ".gitignore before the first commit",
          "If `.env` is committed even once, the secret is in git history permanently — deleting the file later does not remove it. Create `.gitignore` with `.env*` in it **before** `git init` produces its first commit. If it does happen: rotate the credential immediately, then purge history.",
        ),
        note(
          "Client repositories",
          "One repository per client site. Private. The client should be given access or ownership at handover — it is their asset, and it is a real differentiator against agencies who keep the code hostage.",
        ),
      ],
      keyTerms: [
        ["Repository", "A project tracked by Git, including its full history."],
        [".gitignore", "A list of paths Git must never track."],
        [".env.example", "A committed template listing required variable names without values."],
        ["README", "The entry point for anyone — including future you — opening the project."],
      ],
      ascendExample:
        "Every Ascend client repository contains a README with: the live URL, the Vercel project, which DNS provider holds the domain, the environment variables required, and a link to the credential entry in the password manager (never the credentials themselves). Recovering a project after six months takes minutes.",
      mistakes: [
        "Committing .env, then deleting it and assuming it is gone",
        "One giant repository containing every client",
        "No README, so every return to the project costs an hour of rediscovery",
      ],
      exercise:
        "Create a new repository with the structure above, a real README answering the four questions, a .gitignore, and a .env.example. Make the first commit. Verify with `git status` that no secret files are tracked.",
      summaryText:
        "Start with structure, a real README and a .gitignore — before the first commit. Secrets committed once live in history forever. One private repository per client, handed over at the end.",
      topics: ["git-basics", "secrets-hygiene"],
      tools: ["github", "vs-code", "claude-code"],
      cards: [
        { front: "Four questions a README must answer", back: "What is this, how do I run it locally, how do I deploy it, what environment variables does it need." },
        { front: "You committed .env and then deleted it. Are you safe?", back: "No. It is in git history permanently. Rotate the credential immediately, then purge history." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l1-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "You notice a `.env` containing a live API key was committed three weeks ago. What is the correct first action?",
          options: [
            "Delete the file and commit the deletion",
            "Add it to .gitignore",
            "Rotate the API key immediately, then clean history",
            "Make the repository private",
          ],
          correct: 2,
          explanation:
            "The key must be assumed compromised — history is public in the sense that anyone with repo access, at any point in three weeks, could have read it. Rotate first; cleaning history is important but secondary, because it does not un-leak a key that has already been read.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m5-l2-directing-ai",
      title: "Directing AI to write code",
      summary: "The difference between a prompt that produces reviewable code and one that produces a mess.",
      minutes: 30,
      objectives: [
        "Structure a coding instruction with goal, constraints, context and acceptance criteria",
        "Break a build into steps small enough to review",
        "Recognise when AI assistance is the wrong tool",
      ],
      blocks: [
        table(
          ["Weak instruction", "Strong instruction"],
          [
            ["\"Build me a plumber website\"", "\"Create a single landing page for a Brisbane emergency plumber. Sections: hero with phone CTA, three services, three testimonials, service-area list, enquiry form (name, phone, suburb, description). Semantic HTML, mobile-first, no framework. Form posts to /api/enquiry.\""],
            ["\"Fix the form\"", "\"The form submits but the success message never appears. Here is the handler and the browser console output. Identify the cause; do not rewrite unrelated code.\""],
            ["\"Make it better\"", "\"Improve mobile Lighthouse performance. Current LCP is 4.1s, dominated by hero.jpg at 3.8MB. Do not change the layout.\""],
          ],
        ),
        prose(
          "A good instruction has four parts:\n\n1. **Goal** — what should exist afterwards.\n2. **Constraints** — stack, style, what must not change.\n3. **Context** — the relevant existing code, errors and data shapes.\n4. **Acceptance criteria** — how you will judge it.\n\nMissing the fourth is the most common cause of an unreviewable result.",
        ),
        warn(
          "Small steps beat one big generation",
          "Asking for an entire application in one prompt produces something you cannot review, cannot test incrementally, and cannot debug when it fails. Build in steps you can verify: layout, then form, then submission handler, then CRM integration. Commit at each step so any one of them can be reverted.",
        ),
        ascend(
          "When not to use AI assistance",
          "Security-critical code you cannot yourself evaluate. Anything touching payment or credential handling where you would not spot a subtle flaw. Code whose purpose is to teach you a fundamental you are currently learning. In each case the cost of not understanding it is higher than the time saved.",
        ),
      ],
      keyTerms: [
        ["Acceptance criteria", "The checkable conditions a piece of work must meet."],
        ["Context window", "The amount of information the model can consider at once."],
        ["Incremental generation", "Building in small, individually verifiable steps."],
      ],
      ascendExample:
        "Ascend's build sequence for a client landing page: (1) semantic HTML structure, commit; (2) responsive CSS, commit; (3) form markup and validation, commit; (4) submission handler with database write, commit; (5) CRM integration with failure handling, commit. Five reviewable diffs. If step 5 is wrong, steps 1-4 are unaffected.",
      mistakes: [
        "Asking for everything at once, then being unable to review any of it",
        "Omitting acceptance criteria, so you cannot tell whether it succeeded",
        "Pasting client credentials or personal data into a prompt",
        "Using AI for something you specifically need to learn",
      ],
      exercise:
        "Take a landing page build and write out the five-step instruction sequence before writing any code. Each step must have goal, constraints, context and acceptance criteria. Then execute it, committing after each step.",
      summaryText:
        "Structure instructions with goal, constraints, context and acceptance criteria. Build in small, individually reviewable steps with a commit at each. Do not use AI assistance for security-critical code you cannot evaluate or for fundamentals you are trying to learn.",
      topics: ["prompting-code", "reviewing-ai-code"],
      tools: ["claude-code", "vs-code"],
      cards: [
        { front: "Four parts of a good coding instruction", back: "Goal, constraints, context, acceptance criteria." },
        { front: "Why build in small steps with AI?", back: "Each step is reviewable, testable and revertible. One big generation is none of those." },
        { front: "Three situations where AI assistance is the wrong tool", back: "Security-critical code you cannot evaluate, payment/credential handling, and fundamentals you are trying to learn." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l2-a",
          type: "short-answer",
          dimension: "practical",
          difficulty: 3,
          prompt:
            "Rewrite this instruction so it would produce reviewable code: \"Add a booking system to the site.\"",
          rubric: [
            { point: "States a specific goal and scope", weight: 2 },
            { point: "Names constraints — stack, what must not change", weight: 2 },
            { point: "Supplies context — existing code, data shape, calendar system", weight: 2 },
            { point: "Gives acceptance criteria", weight: 2 },
            { point: "Breaks it into steps rather than one generation", weight: 2 },
          ],
          explanation:
            "A strong rewrite specifies which calendar, what availability rules apply, what happens on double-booking, which fields are captured, what confirmation is sent — and splits it into at least three commits. 'Add a booking system' could mean a week of work or an afternoon.",
        },
      ],
    },
    {
      slug: "t1-m5-l3-reviewing-ai-code",
      title: "Reviewing and testing AI-generated code",
      summary: "The discipline that separates using AI from being used by it.",
      minutes: 30,
      objectives: [
        "Apply a review checklist to generated code",
        "Identify the failure patterns typical of generated code",
        "Test a change before it reaches a client",
      ],
      blocks: [
        prose(
          "You are accountable for every line you ship. 'The AI wrote it' is not a defence to a client whose enquiries stopped arriving. Review effort should scale with blast radius: a CSS tweak needs a glance; a form handler that touches personal data needs genuine scrutiny.",
        ),
        table(
          ["Review question", "What you are looking for"],
          [
            ["Do I understand every line?", "If not, either learn it or do not ship it"],
            ["What happens when this fails?", "Missing error handling is the most common gap"],
            ["Are inputs validated server-side?", "Client-side validation is a convenience, not a control"],
            ["Are there hard-coded secrets or URLs?", "Move to environment variables"],
            ["Does it silently swallow errors?", "`catch {}` with no logging hides production failures"],
            ["Does it do more than I asked?", "Unrequested extras are unreviewed surface area"],
            ["Are the dependencies real and necessary?", "Invented packages, and packages added for one function"],
          ],
        ),
        table(
          ["Typical generated-code failure", "How it shows up"],
          [
            ["Plausible but non-existent API method", "Runtime error on an unusual path, sometimes weeks later"],
            ["Happy-path only", "Works in the demo, fails on the first real edge case"],
            ["Over-engineering", "Abstractions and config for requirements that do not exist"],
            ["Silent error swallowing", "No logs, no alerts, missing data"],
            ["Outdated pattern", "Deprecated APIs from older training material"],
            ["Missing auth check", "Endpoint works — for everyone, including strangers"],
          ],
        ),
        danger(
          "The test that catches most of it",
          "For anything client-facing, run three cases before shipping: the happy path, a malformed input, and the third-party service being unavailable. Generated code passes the first almost always and the other two surprisingly rarely.",
        ),
      ],
      keyTerms: [
        ["Blast radius", "How much damage a failure in this code could cause."],
        ["Happy path", "The scenario where everything works as expected."],
        ["Silent failure", "An error that is caught and discarded without logging or alerting."],
      ],
      ascendExample:
        "A generated form handler pushes to HubSpot inside a `try/catch` whose catch block is empty. It demos perfectly. Three weeks later HubSpot has a slow afternoon, and eleven enquiries vanish with no error, no log and no notification. The client discovers it. Ascend's review checklist exists specifically to catch this line.",
      workedExample:
        "Reviewing a generated `/api/enquiry` handler:\n1. Understand every line ✓\n2. Failure handling — CRM call has no catch → **fix**\n3. Server-side validation — missing, only client-side → **fix**\n4. Secrets — API key hard-coded → **fix, move to env**\n5. Silent errors — empty catch on the notification → **fix, add logging**\n6. Scope — it also added an unrequested analytics call → **remove**\nSix findings in one file. This is normal, and it is why the checklist exists.",
      mistakes: [
        "Shipping because it worked when you tried it once",
        "Reviewing for style rather than for failure modes",
        "Accepting an unfamiliar library without checking it exists and is maintained",
      ],
      exercise:
        "Ask an AI to generate a form submission handler that stores a lead and pushes it to a CRM. Review it against the seven-question checklist and write down every finding. Then fix them. Keep the before/after — it is portfolio evidence of review discipline.",
      summaryText:
        "You are accountable for every line. Scale review effort to blast radius. The recurring failures are invented APIs, happy-path-only code, silent error swallowing and missing auth. Test the happy path, a bad input, and a dependency being down.",
      topics: ["reviewing-ai-code", "error-handling" as string],
      tools: ["claude-code", "github"],
      cards: [
        { front: "Three tests before shipping client-facing code", back: "Happy path, malformed input, third-party service unavailable." },
        { front: "Most dangerous common pattern in generated integration code", back: "An empty catch block — errors are swallowed silently, so failures are invisible until the client notices." },
        { front: "How should review effort be decided?", back: "By blast radius. A CSS tweak needs a glance; a handler touching personal data needs real scrutiny." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l3-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt:
            "A generated integration contains: `try { await pushToCrm(lead) } catch (e) {}`. It passed testing. What will happen in production, and what is the correct fix?",
          rubric: [
            { point: "Identifies that CRM failures will be silent", weight: 3 },
            { point: "Recognises leads will be lost with no alert and no record", weight: 2 },
            { point: "Fix includes logging the error", weight: 2 },
            { point: "Fix includes retry or dead-letter handling", weight: 2 },
            { point: "Fix ensures the lead is stored independently of the CRM call", weight: 2 },
          ],
          explanation:
            "In production the CRM will eventually be slow or down. Every enquiry during that window disappears with no trace. The fix: store the lead first, log the error, retry with backoff, alert on repeated failure, and keep a dead-letter record you can replay.",
        },
      ],
    },
    {
      slug: "t1-m5-l4-git-workflow",
      title: "Git workflow: commits, branches, pull requests",
      summary: "Version control as a safety net, not an administrative chore.",
      minutes: 30,
      objectives: [
        "Work on a branch and merge via a pull request",
        "Write commit messages that are useful in six months",
        "Revert a bad change safely",
      ],
      blocks: [
        code(
          "bash",
          `git checkout -b feature/enquiry-form     # branch for one concern
# ...make changes...
git add -p                                # stage deliberately, review as you go
git commit -m "Add enquiry form with server-side validation"
git push -u origin feature/enquiry-form
# open a pull request, review the full diff, merge

# something went wrong in production:
git revert <commit-sha>                   # safe: creates a new undoing commit
# NOT: git reset --hard on a shared branch — it rewrites shared history`,
        ),
        table(
          ["Weak commit message", "Useful commit message"],
          [
            ["\"updates\"", "\"Store enquiry before CRM push so API failures don't lose leads\""],
            ["\"fix\"", "\"Fix 500 on enquiry submit when suburb field is empty\""],
            ["\"wip\"", "\"Add honeypot and timing check to enquiry form\""],
          ],
        ),
        prose(
          "The message should explain **why**, because the diff already shows **what**. In six months, `git log` is the only record of your reasoning.",
        ),
        note(
          "Why bother with pull requests when working alone?",
          "Three reasons. The PR view is the only place you reliably see the entire change at once, which catches things you missed while writing. It creates a reviewable record for the client or a future contractor. And it makes preview deployments per branch trivial — you can send a client a working URL before anything touches production.",
        ),
      ],
      keyTerms: [
        ["Branch", "An independent line of development."],
        ["Pull request", "A proposal to merge a branch, with a reviewable diff."],
        ["Revert", "A new commit that undoes a previous one, preserving history."],
        ["Reset", "Moving the branch pointer — rewrites history and is unsafe on shared branches."],
      ],
      ascendExample:
        "Ascend deploys a change that breaks a client's contact form at 4pm. Because it was one commit on one branch, `git revert` plus a redeploy restores service in under three minutes. Had it been mixed into a large uncommitted change, the same fix would have meant finding and undoing the specific lines under pressure.",
      mistakes: [
        "Working directly on main so there is nothing clean to revert to",
        "Enormous commits mixing four unrelated changes",
        "Using `git reset --hard` on a branch that has been pushed",
        "Commit messages that describe the diff instead of the reason",
      ],
      exercise:
        "On an existing project: create a branch, make a change, commit with a message explaining why, push, open a PR, review your own diff, merge. Then revert the merge and confirm the site returns to its previous state. Time the whole revert.",
      summaryText:
        "One branch per concern, commit messages that explain why, merge via a PR so you see the whole diff. Revert (not reset) to undo shared history. This is what turns a bad deploy into a three-minute event.",
      topics: ["git-basics", "pull-requests", "rollback"],
      tools: ["github", "vs-code", "vercel"],
      cards: [
        { front: "revert vs reset", back: "Revert creates a new undoing commit and is safe on shared branches. Reset rewrites history and is not." },
        { front: "What should a commit message explain?", back: "Why. The diff already shows what." },
        { front: "Why use pull requests when working solo?", back: "You see the whole diff at once, you get a reviewable record, and you get a preview deployment URL per branch." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l4-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "A commit you pushed and deployed yesterday broke a client's form. What is the safest way to undo it?",
          options: [
            "git reset --hard to the previous commit and force push",
            "git revert the commit and deploy",
            "Manually edit the files back",
            "Delete the branch and start again",
          ],
          correct: 1,
          explanation:
            "Revert creates a new commit that undoes the change, preserving history and remaining safe on a shared branch. Force-pushing a reset rewrites history others (and your deployment platform) may already depend on.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m5-l5-deploying",
      title: "Deployment, environments and rollback",
      summary: "Getting a site live, and getting it back when it goes wrong.",
      minutes: 25,
      objectives: [
        "Deploy via Git with preview and production environments",
        "Manage environment variables per environment",
        "Roll back a bad production deployment",
      ],
      blocks: [
        flow(
          "Ascend's deployment flow",
          [["Branch"], ["Push"], ["Automatic preview deployment"], ["Test on the preview URL"], ["Client reviews the preview"], ["Merge to main"], ["Production deployment"], ["Verify"], ["Rollback available instantly"]],
        ),
        table(
          ["Environment", "Purpose", "Data it should use"],
          [
            ["Local", "Development", "Local or development database"],
            ["Preview (per branch)", "Testing and client review", "Development data — never live client data"],
            ["Production", "The live site", "Live data"],
          ],
        ),
        danger(
          "Preview environments and real data",
          "A preview deployment has a public URL. If it points at the production database, live customer records are reachable by anyone with the link. Preview must use separate credentials and separate data — this is a privacy incident waiting to happen, not a tidiness preference.",
        ),
        prose(
          "**Rollback** works because a deployment is an immutable artefact and 'production' is just a pointer. Promoting a previous deployment does not rebuild anything, so it takes seconds and cannot fail in a new way. Know where the rollback button is *before* you need it — and be aware that rollback restores code, not data: a database migration is not undone by promoting an older build.",
        ),
      ],
      keyTerms: [
        ["Preview deployment", "A per-branch deployment with its own URL."],
        ["Environment variable", "Configuration supplied at runtime rather than committed to code."],
        ["Promotion", "Making a specific deployment the production one."],
        ["Immutable artefact", "A build that never changes after it is created."],
      ],
      ascendExample:
        "Ascend sends clients a preview URL rather than screenshots. They click through the real site on their own phone, ask for changes, and only then does anything reach production. It shortens approval cycles and removes the 'that's not what I expected' conversation at launch.",
      mistakes: [
        "Pointing preview deployments at the production database",
        "Setting an environment variable in preview and forgetting production",
        "Deploying on a Friday afternoon with no plan to be available",
        "Assuming rollback also undoes database changes",
      ],
      exercise:
        "Deploy a site with a preview and a production environment and different environment variables in each. Deliberately break production, then roll back. Time how long the rollback takes and write it into your incident notes.",
      summaryText:
        "Deploy from Git with per-branch previews for client review. Keep preview data separate from production — a public preview URL pointed at live data is a privacy incident. Rollback is instant because it repoints to an existing build, but it does not undo database changes.",
      topics: ["deployment", "rollback"],
      tools: ["vercel", "github"],
      cards: [
        { front: "Why is rollback fast and safe?", back: "A deployment is an immutable artefact; production is a pointer. Promoting an older build rebuilds nothing." },
        { front: "What does rollback NOT undo?", back: "Database changes. Code reverts; data migrations do not." },
        { front: "Why must preview deployments never use production data?", back: "Preview URLs are public. Anyone with the link would reach live customer records." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l5-a",
          type: "scenario",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt:
            "You deploy at 5pm Friday. At 5:20pm the client calls: the enquiry form returns an error. You cannot immediately see why. What do you do, in order?",
          rubric: [
            { point: "Roll back to the last known-good deployment first, before diagnosing", weight: 3 },
            { point: "Verify the form works again after rollback", weight: 2 },
            { point: "Tell the client what happened and that it is restored", weight: 2 },
            { point: "Diagnose afterwards, on a branch, not in production", weight: 2 },
            { point: "Notes that any enquiries submitted during the window may be lost and checks", weight: 1 },
          ],
          explanation:
            "Restore service first, diagnose second — this is the core reflex of incident response. Rolling back takes seconds and stops the bleeding; debugging in production while enquiries fail costs the client money. Then check whether anything was lost during the window and tell them proactively.",
        },
      ],
    },
    {
      slug: "t1-m5-l6-progressive-builds",
      title: "The four builds: landing page to client-grade site",
      summary: "The progression that takes you from a static page to a system you could sell.",
      minutes: 20,
      objectives: [
        "Understand what each build stage adds",
        "Know the acceptance standard for each",
        "Produce portfolio evidence at every stage",
      ],
      blocks: [
        table(
          ["Build", "Adds", "Acceptance standard"],
          [
            ["1. Landing page", "Semantic HTML, responsive CSS, one CTA", "Lighthouse a11y ≥ 95; works with JS disabled"],
            ["2. Multi-page business site", "Navigation, multiple templates, content structure", "Consistent layout; all pages pass a11y; deployed with custom domain"],
            ["3. Lead-generation site", "Working enquiry form, database storage, notifications, tracking", "Enquiry survives a CRM outage; conversion event fires"],
            ["4. Integrated client-style site", "CRM push, automation trigger, auto-reply, logging, monitoring, rollback plan", "Full chain works; deliberate failure is handled and logged"],
          ],
        ),
        ascend(
          "These builds are your first portfolio",
          "Build 4, done properly for a fictional but realistic local business, is a legitimate case study for approaching a first client. It demonstrates the whole chain — capture, store, integrate, respond, measure — and it is honest, because you are showing your own build rather than implying client work you have not done.",
        ),
        warn(
          "Do not present a demo as production experience",
          "Say plainly: \"This is a system I built to demonstrate the approach.\" Prospects respect that far more than a vague implication of client history, and the alternative is a claim that collapses the moment anyone asks a follow-up question.",
        ),
      ],
      keyTerms: [
        ["Build progression", "A sequence of projects each adding one layer of capability."],
        ["Portfolio evidence", "Verifiable artefacts: URLs, repositories, diagrams, before/after metrics."],
      ],
      ascendExample:
        "Ascend's demonstration build: a fictional Brisbane electrician. Real domain, real deployment, real Supabase database, real HubSpot pipeline, real n8n workflows, real monitoring. Everything works end to end. It is labelled clearly as a demonstration and it closes conversations that a portfolio of screenshots would not.",
      mistakes: [
        "Skipping to build 4 without the foundations, then being unable to debug it",
        "Never deploying builds 1-3, so there is no evidence of progression",
        "Implying demonstration builds were paid client work",
      ],
      exercise:
        "Complete builds 1 and 2 now, and record each in the Portfolio with its live URL, repository link and Lighthouse scores. Builds 3 and 4 follow after Modules 6-10.",
      summaryText:
        "Four builds, each adding one layer: landing page, multi-page site, lead-generation site, integrated client-style system. Build 4 is a legitimate first case study — presented honestly as a demonstration.",
      topics: ["deployment", "conversion-design", "case-studies"],
      tools: ["vercel", "github", "supabase"],
      cards: [
        { front: "The four progressive builds", back: "Landing page → multi-page business site → lead-generation site → integrated client-style system." },
        { front: "How should you present a demonstration build to a prospect?", back: "Honestly, as a demonstration of the approach. Implying it was client work collapses under one follow-up question." },
      ],
      questions: [
        {
          slug: "q-t1-m5-l6-a",
          type: "multiple-choice",
          dimension: "sales",
          difficulty: 2,
          prompt: "A prospect asks: \"Have you done this for anyone else?\" You have only demonstration builds. What is the best answer?",
          options: [
            "\"Yes, several clients.\"",
            "\"Not yet — you'd be the first. Here's a complete system I built end to end so you can see exactly how it works and judge the quality.\"",
            "Change the subject to their requirements",
            "\"I've worked on lots of similar projects.\"",
          ],
          correct: 1,
          explanation:
            "Honesty plus evidence beats a vague claim that collapses under one follow-up question. A working demonstration system a prospect can click through is stronger proof than an unverifiable assertion — and the honesty itself is a differentiator.",
        },
      ],
    },
  ],
};

export const MODULE_6: ModuleSeed = {
  slug: "t1-m6-databases",
  number: 6,
  title: "Databases & Backends",
  summary: "Relational data modelling, PostgreSQL via Supabase, and the security layer that protects client data.",
  outcome: "I can design a lead database, connect it to a website, and secure it with row-level policies.",
  lessons: [
    {
      slug: "t1-m6-l1-relational-model",
      title: "The relational model",
      summary: "Tables, rows, columns, keys and relationships — the vocabulary of every backend.",
      minutes: 30,
      objectives: [
        "Model entities and relationships for a real business process",
        "Choose appropriate primary and foreign keys",
        "Explain why a spreadsheet fails where a database succeeds",
      ],
      blocks: [
        table(
          ["Concept", "Meaning", "Lead database example"],
          [
            ["Table", "A collection of one kind of thing", "leads, businesses, activities"],
            ["Row", "One instance", "One enquiry"],
            ["Column", "One attribute, with a type", "phone (text), created_at (timestamp)"],
            ["Primary key", "Unique identifier for a row", "leads.id"],
            ["Foreign key", "A reference to another table's row", "activities.lead_id → leads.id"],
            ["Constraint", "A rule the database enforces", "email NOT NULL, status IN (...)"],
            ["Index", "A structure making lookups fast", "index on leads.created_at"],
          ],
        ),
        code(
          "sql",
          `create table leads (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null,
  phone        text not null,
  suburb       text,
  description  text,
  source       text not null default 'website',
  status       text not null default 'new'
               check (status in ('new','contacted','quoted','won','lost')),
  crm_id       text,                       -- set once pushed to the CRM
  crm_synced_at timestamptz
);

create table activities (
  id         bigint generated always as identity primary key,
  lead_id    bigint not null references leads(id) on delete cascade,
  kind       text not null,                -- call | sms | email | note
  body       text,
  created_at timestamptz not null default now()
);

create index on leads (created_at desc);
create index on activities (lead_id);`,
          "A minimal but real lead database",
        ),
        prose(
          "Three things this gives you that a spreadsheet does not:\n\n1. **Enforced correctness** — `status` cannot become 'maybe'; a lead cannot be deleted while leaving orphaned activities.\n2. **Safe concurrency** — two systems writing at once cannot corrupt each other.\n3. **Queryability** — 'how many leads from Google last month converted?' is one query, not an afternoon.",
        ),
        note(
          "The relationship types",
          "**One-to-many** is the common case: one lead has many activities, so the foreign key lives on the *many* side. **Many-to-many** needs a join table: a lead can have many tags and a tag many leads, so `lead_tags(lead_id, tag_id)` sits between them.",
        ),
      ],
      keyTerms: [
        ["Primary key", "The column uniquely identifying each row."],
        ["Foreign key", "A column referencing another table's primary key, enforced by the database."],
        ["Normalisation", "Storing each fact in exactly one place."],
        ["Constraint", "A rule the database enforces regardless of which application writes."],
        ["Join table", "An intermediate table implementing a many-to-many relationship."],
      ],
      ascendExample:
        "An Ascend client's lead database: `leads` (the enquiry), `activities` (every contact attempt), `quotes` (value and status), `sources` (where it came from). One query then answers the question the client actually cares about: which source produces leads that become paid jobs.",
      workedExample:
        "Modelling a plumbing business: a **customer** has many **properties**; a property has many **jobs**; a job has many **invoices**; a job belongs to one **technician**. Foreign keys live on the many side each time: properties.customer_id, jobs.property_id, invoices.job_id, jobs.technician_id. Drawing this before building saves the migration you would otherwise write in week three.",
      mistakes: [
        "One wide table with 40 columns because it looked simpler",
        "No foreign keys, so orphaned rows accumulate silently",
        "Storing a comma-separated list in a column instead of using a join table",
        "No created_at, making every later analysis impossible",
      ],
      exercise:
        "Design the schema for a lead-management system for a specific business type. Include at least four tables, correct keys, constraints and indexes. Draw the relationships. Then create it in Supabase.",
      summaryText:
        "Tables hold one kind of thing, keys express relationships, constraints enforce correctness. Foreign keys live on the many side; many-to-many needs a join table. A database gives you correctness, safe concurrency and queryability that a spreadsheet cannot.",
      topics: ["relational-model", "crud"],
      tools: ["supabase"],
      cards: [
        { front: "Where does the foreign key live in a one-to-many relationship?", back: "On the many side. One lead has many activities, so activities.lead_id references leads.id." },
        { front: "How do you model many-to-many?", back: "A join table holding both foreign keys, e.g. lead_tags(lead_id, tag_id)." },
        { front: "Three things a database gives you over a spreadsheet", back: "Enforced correctness, safe concurrency, and queryability." },
      ],
      questions: [
        {
          slug: "q-t1-m6-l1-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "A lead can have several tags, and each tag applies to many leads. How should this be modelled?",
          options: [
            "A comma-separated `tags` column on leads",
            "A `tag` foreign key on leads",
            "A join table `lead_tags(lead_id, tag_id)`",
            "A JSON column on leads",
          ],
          correct: 2,
          explanation:
            "Many-to-many requires a join table. A comma-separated column cannot be indexed, joined or constrained; a single foreign key only permits one tag; a JSON column loses referential integrity.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m6-l2-crud-and-queries",
      title: "CRUD and querying",
      summary: "Reading and changing data, and the queries clients actually ask for.",
      minutes: 25,
      objectives: [
        "Write basic SELECT, INSERT, UPDATE and DELETE statements",
        "Join tables to answer a business question",
        "Recognise the queries that produce client reports",
      ],
      blocks: [
        code(
          "sql",
          `-- Create
insert into leads (name, phone, suburb, source)
values ('Dave', '0400000000', 'Ashgrove', 'google');

-- Read: leads from the last 30 days, newest first
select id, name, phone, status, created_at
from leads
where created_at > now() - interval '30 days'
order by created_at desc;

-- Update
update leads set status = 'contacted' where id = 42;

-- Delete (rare — prefer a status change so history survives)
delete from leads where id = 42;

-- The report a client actually wants: conversion by source
select source,
       count(*)                                   as leads,
       count(*) filter (where status = 'won')     as won,
       round(100.0 * count(*) filter (where status = 'won') / count(*), 1) as conversion_pct
from leads
where created_at > now() - interval '90 days'
group by source
order by leads desc;`,
        ),
        prose(
          "That last query is the entire commercial argument for having a database. A client who can see that Google leads convert at 34% and Facebook leads at 6% will make a different marketing decision — and will attribute that insight to you.",
        ),
        warn(
          "Prefer soft deletes for business records",
          "Deleting a lead destroys the history that makes reporting possible, and it is usually irreversible. Set a status or an `archived_at` timestamp instead. Reserve hard deletes for genuine data-removal requests, where deletion is exactly what is required.",
        ),
      ],
      keyTerms: [
        ["CRUD", "Create, read, update, delete."],
        ["JOIN", "Combining rows from multiple tables using a relationship."],
        ["Aggregate", "A function summarising many rows: count, sum, avg."],
        ["Soft delete", "Marking a record inactive rather than removing it."],
      ],
      ascendExample:
        "Ascend's monthly client report is four queries: leads by source, conversion by source, average response time, and leads with no activity in 7 days. The fourth one regularly finds money the client had forgotten about, which is why it is in every report.",
      mistakes: [
        "Hard-deleting records and losing the ability to report",
        "Querying without a date filter on a growing table",
        "Building report logic in the application when the database can do it faster",
      ],
      exercise:
        "In your Supabase lead database, insert 20 realistic test leads across several sources and statuses. Write the four report queries above. Confirm the numbers by hand for at least one of them.",
      summaryText:
        "CRUD covers the four operations; joins and aggregates answer business questions. Prefer soft deletes so history survives. The conversion-by-source query is the one that changes client decisions.",
      topics: ["crud", "reporting"],
      tools: ["supabase"],
      cards: [
        { front: "Why prefer a soft delete for business records?", back: "Hard deletes destroy reporting history and are irreversible. Set a status or archived_at instead." },
        { front: "The single most valuable client report query", back: "Conversion by lead source — it changes where the client spends marketing money." },
      ],
      questions: [
        {
          slug: "q-t1-m6-l2-a",
          type: "short-answer",
          dimension: "practical",
          difficulty: 3,
          prompt: "Write a query that finds all leads created more than 7 days ago that have no associated activity rows.",
          rubric: [
            { point: "Uses a LEFT JOIN or NOT EXISTS against activities", weight: 3 },
            { point: "Filters on created_at older than 7 days", weight: 2 },
            { point: "Correctly identifies rows with no matching activity", weight: 3 },
          ],
          explanation:
            "`select l.* from leads l where l.created_at < now() - interval '7 days' and not exists (select 1 from activities a where a.lead_id = l.id);` — this is the 'forgotten leads' query, and it finds revenue in almost every client account.",
        },
      ],
    },
    {
      slug: "t1-m6-l3-auth-and-rls",
      title: "Authentication, permissions and row-level security",
      summary: "The layer that decides whether client data is actually protected.",
      minutes: 30,
      objectives: [
        "Explain the difference between authentication and authorisation",
        "Write a row-level security policy",
        "Identify the key-handling mistake that exposes an entire database",
      ],
      blocks: [
        prose(
          "**Authentication** is who you are. **Authorisation** is what you may do. Most breaches in small applications are authorisation failures: the identity was fine, the permission check was missing.",
        ),
        danger(
          "The two keys, and the one that must never leave the server",
          "Supabase gives you an **anon key** (public by design, safe in a browser, constrained by RLS) and a **service role key** (bypasses all RLS, full read/write on everything). A service key in frontend code — or in a repository — is a complete database compromise. It must live only in server-side environment variables.",
        ),
        code(
          "sql",
          `-- Without this, every row is readable by anyone with the anon key
alter table leads enable row level security;

-- Only the authenticated business owner may read their own leads
create policy "owner reads own leads"
  on leads for select
  using (auth.uid() = owner_id);

-- The website's public form may insert, but not read
create policy "public can submit enquiries"
  on leads for insert
  with check (true);`,
          "RLS: the database enforces access, regardless of which application connects",
        ),
        prose(
          "The critical property: RLS is enforced **by the database**, so it protects you even when the application has a bug, even when someone finds the API directly, and even when an automation connects with the same key. UI-level checks protect nothing — they are a convenience for legitimate users.",
        ),
        warn(
          "'It returns nothing since I enabled RLS'",
          "That is RLS working correctly — with no policies, the default is deny. Add a policy that matches your intended access pattern. Do not 'fix' it by writing `using (true)`, which turns the protection off while appearing to be configured.",
        ),
      ],
      keyTerms: [
        ["Authentication", "Establishing identity."],
        ["Authorisation", "Determining permitted actions."],
        ["Row-level security", "Per-row access rules enforced by the database engine."],
        ["Policy", "A rule defining which rows a role may select, insert, update or delete."],
        ["Service role key", "A credential that bypasses RLS entirely."],
      ],
      ascendExample:
        "An Ascend client's lead table with RLS: the public website may insert enquiries but read nothing; the owner may read and update only their own rows; the n8n automation uses a service key held in n8n's encrypted credential store, server-side only. Three access patterns, all enforced by the database.",
      workedExample:
        "Security review of a build:\n1. Is RLS enabled on every table containing personal data? \n2. Does each table have policies, and does any policy use `true` for select?\n3. Is the service key present anywhere in client-side code or the repository?\n4. Can an anonymous request read rows it should not? **Test it with curl and the anon key** — do not assume.\nStep 4 is the one that finds real problems.",
      mistakes: [
        "Leaving RLS disabled because the app 'checks permissions' in the UI",
        "Using the service key in a frontend to make an error go away",
        "Writing `using (true)` policies to unblock development and never revisiting them",
        "Never testing access as an anonymous user",
      ],
      exercise:
        "Enable RLS on your leads table. Write policies allowing public insert and owner-only select. Then try to read the table using the anon key via curl and confirm you get nothing. Then deliberately write a `using (true)` policy, confirm you can now read everything, and fix it. Record both results.",
      summaryText:
        "Authentication is identity, authorisation is permission — and most small-app breaches are authorisation failures. RLS enforces access at the database, so it survives application bugs. The anon key is public by design; the service role key bypasses everything and must never leave the server.",
      topics: ["auth-concepts", "rls", "least-privilege"],
      tools: ["supabase"],
      cards: [
        { front: "Authentication vs authorisation", back: "Authentication = who you are. Authorisation = what you may do. Most small-app breaches are authorisation failures." },
        { front: "Anon key vs service role key", back: "Anon is public by design and constrained by RLS. Service role bypasses all RLS and must never leave the server." },
        { front: "Queries return nothing after enabling RLS. What is wrong?", back: "Nothing — the default with no policies is deny. Add a policy matching your intended access; do not write `using (true)`." },
      ],
      questions: [
        {
          slug: "q-t1-m6-l3-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 4,
          prompt:
            "A junior contractor fixes a 'permission denied' error by putting the Supabase service role key into the website's frontend code. It works. Explain what has actually happened and what you do now.",
          rubric: [
            { point: "Identifies the service key is now public to anyone viewing the site", weight: 3 },
            { point: "Recognises RLS is entirely bypassed — full read/write on every table", weight: 3 },
            { point: "First action is to rotate the key immediately", weight: 3 },
            { point: "Move the call server-side and fix the underlying policy", weight: 2 },
            { point: "Assess whether data was accessed, and consider disclosure obligations", weight: 2 },
          ],
          explanation:
            "The key is visible in the browser bundle to every visitor, and it bypasses RLS completely — that is total database compromise, not a configuration wrinkle. Rotate the key immediately, move the operation server-side, write the correct policy, then assess exposure: how long was it live, and does anyone need to be told.",
        },
      ],
    },
    {
      slug: "t1-m6-l4-storage-backups",
      title: "Storage, backups and restore",
      summary: "Files, and proving you can actually get the data back.",
      minutes: 20,
      objectives: [
        "Store files with appropriate access control",
        "Configure and verify database backups",
        "Explain why an untested backup is not a backup",
      ],
      blocks: [
        prose(
          "**Storage buckets** hold files — job photos, uploaded documents, logos. The single decision that matters is public versus private. A bucket of customer-supplied documents set to public is a data breach with a URL.",
        ),
        table(
          ["What to back up", "How", "How often"],
          [
            ["Database", "Platform backups / pg_dump", "Daily, retained 30 days"],
            ["n8n workflows", "JSON export committed to Git", "On every change"],
            ["Website code", "Git repository", "Continuous"],
            ["Environment variables", "Documented in the password manager", "On every change"],
            ["CRM data", "Periodic export", "Monthly"],
            ["DNS records", "Exported zone file", "Before any change"],
          ],
        ),
        danger(
          "An untested backup is a hope",
          "Backups fail silently: wrong database, excluded table, expired credential, corrupt archive. The only way to know a backup works is to restore it somewhere and check the data. Schedule a restore test quarterly — it takes twenty minutes and it is the difference between a recoverable incident and an unrecoverable one.",
        ),
        note(
          "Free tiers pause",
          "Supabase's free tier pauses projects after a period of inactivity, and free-tier backup guarantees are limited. This is fine for learning and not fine for a paying client's production data. Budget the paid tier into the retainer.",
        ),
      ],
      keyTerms: [
        ["Bucket", "A container for stored files with its own access rules."],
        ["Point-in-time recovery", "Restoring a database to a specific moment."],
        ["Restore test", "Actually restoring a backup to verify it works."],
        ["Retention", "How long backups are kept before deletion."],
      ],
      ascendExample:
        "Ascend's backup standard per client: daily database backups retained 30 days, n8n workflows exported to a private Git repository on every change, environment variables documented in the shared vault, and a quarterly restore test recorded with the date and outcome. All of it is inside the retainer, and all of it is a legitimate answer to 'what am I paying for?'",
      mistakes: [
        "Public storage buckets containing customer documents",
        "Relying on free-tier backups for production client data",
        "Never testing a restore",
        "Backing up the database but not the workflows or the environment variables — recovering only part of the system",
      ],
      exercise:
        "Configure backups on your Supabase project. Export your n8n workflows to a repository. Then perform a full restore into a new project and verify the data. Record how long it took — that number is your recovery time objective.",
      summaryText:
        "Set bucket access deliberately; public buckets of customer files are breaches. Back up the database, workflows, code, environment variables, CRM data and DNS. Test a restore quarterly — an untested backup is a hope, not a backup.",
      topics: ["backups", "data-retention"],
      tools: ["supabase", "n8n", "github"],
      cards: [
        { front: "Why is an untested backup not a backup?", back: "Backups fail silently — wrong database, missing table, corrupt archive. Only a restore proves it works." },
        { front: "What must be backed up beyond the database?", back: "Workflows (JSON export), code (Git), environment variables (password manager), CRM exports, DNS zone." },
      ],
      questions: [
        {
          slug: "q-t1-m6-l4-a",
          type: "multiple-choice",
          dimension: "operations",
          difficulty: 2,
          prompt: "A client's database is backed up nightly. What is still missing for a full recovery?",
          options: [
            "Nothing, the database is the system",
            "Workflow exports, environment variables, DNS records and code — the database alone cannot restore the system",
            "More frequent backups",
            "A second database region",
          ],
          correct: 1,
          explanation:
            "Restoring the data does not restore the automations that move it, the credentials that authenticate them, the DNS pointing at the site, or the code itself. A recovery plan covers the whole system.",
          knowledgeCheck: true,
        },
      ],
    },
  ],
};

export const MODULE_7: ModuleSeed = {
  slug: "t1-m7-crm",
  number: 7,
  title: "CRM & Lead Management",
  summary: "Designing the pipeline that turns an enquiry into a tracked, followed-up, measurable opportunity.",
  outcome: "I can design and build a CRM structure that a small business will actually use, fed automatically from their website.",
  lessons: [
    {
      slug: "t1-m7-l1-crm-purpose",
      title: "What a CRM is for",
      summary: "Shared memory of every commitment made to a customer.",
      minutes: 20,
      objectives: [
        "Explain a CRM's purpose without listing features",
        "Identify when a business does not need one",
        "Recognise the reasons CRMs get abandoned",
      ],
      blocks: [
        prose(
          "A CRM is the shared, durable memory of every commitment made to a customer. Not a database, not a mailing list — a record of who asked for what, what was promised, and what happens next.",
        ),
        table(
          ["Without a CRM", "With a CRM used properly"],
          [
            ["\"Did we call that bloke back?\"", "The record shows the call, when, by whom, and the outcome"],
            ["Quotes forgotten after a busy week", "Open quotes are visible with an age against each one"],
            ["Owner is the single point of failure", "Anyone can pick up any customer's history"],
            ["No idea which marketing works", "Every lead has a source and an outcome"],
          ],
        ),
        warn(
          "Why CRMs get abandoned",
          "Almost always the same four causes: it takes longer to update than to remember; it asks for fields nobody uses; nobody defined who owns a record; and no one ever looks at a report from it. If your build does not address all four, the client will be back on the notepad within a month — and it will be recorded as your failure.",
        ),
        prose(
          "Honesty check: a sole trader with 6 enquiries a month does not need a CRM. They need their enquiries in one place and a reminder to follow up. Selling a CRM there produces an unused system and a bad reference. Ascend's answer in that case is automation plus a simple shared list — and saying so builds more trust than the sale would have.",
        ),
      ],
      keyTerms: [
        ["CRM", "Customer relationship management: the system of record for customer interactions."],
        ["Record ownership", "Who is accountable for progressing a given contact or deal."],
        ["Adoption", "Whether the system is actually used after handover."],
      ],
      ascendExample:
        "Ascend never hands over an empty CRM. At handover it contains the last 90 days of enquiries imported, a pipeline matching the client's actual sales process in their own words, and one saved report the owner cares about. The first time they open it, it is already useful — which is what determines whether they open it again.",
      mistakes: [
        "Selling a CRM to a business too small to need one",
        "Configuring HubSpot's defaults instead of the client's actual process",
        "Handing over an empty system with a training video",
      ],
      exercise:
        "Interview a business (real or role-played with the AI Tutor) about how they currently track enquiries. Identify the four abandonment risks in their situation and write how your build would address each.",
      summaryText:
        "A CRM is shared memory of commitments. It gets abandoned when it is slower than remembering, asks for unused fields, has no ownership, or produces no report anyone reads. Some businesses genuinely do not need one — say so.",
      topics: ["crm-purpose", "crm-hygiene"],
      tools: ["hubspot"],
      cards: [
        { front: "What is a CRM actually for?", back: "Shared, durable memory of every commitment made to a customer — who asked what, what was promised, what happens next." },
        { front: "Four reasons CRMs get abandoned", back: "Slower than remembering; unused fields; no record ownership; no report anyone reads." },
      ],
      questions: [
        {
          slug: "q-t1-m7-l1-a",
          type: "scenario",
          dimension: "sales",
          difficulty: 3,
          prompt:
            "A sole-trader handyman with about 6 enquiries a month asks you to set up a CRM because 'that's what proper businesses have'. What do you recommend?",
          rubric: [
            { point: "Recognises the volume does not justify a CRM", weight: 3 },
            { point: "Identifies the real need — capture in one place plus follow-up reminders", weight: 3 },
            { point: "Does not simply take the money for an unused system", weight: 2 },
            { point: "Frames the alternative as the right-sized solution, not as a refusal", weight: 2 },
          ],
          explanation:
            "At six enquiries a month, a CRM is overhead that will be abandoned. The right answer is unified capture, an instant auto-reply, and a simple follow-up reminder — and being told this honestly is what makes him call you when he has thirty enquiries a month.",
        },
      ],
    },
    {
      slug: "t1-m7-l2-objects-and-pipelines",
      title: "Contacts, companies, deals and pipelines",
      summary: "The object model, and designing stages that describe reality.",
      minutes: 30,
      objectives: [
        "Map the standard CRM object model",
        "Design pipeline stages with exit criteria",
        "Avoid the stage designs that make a pipeline useless",
      ],
      blocks: [
        table(
          ["Object", "Represents", "Example"],
          [
            ["Contact", "A person", "Dave, the property manager"],
            ["Company", "An organisation", "Ashgrove Property Group"],
            ["Deal", "A potential piece of work with a value", "Hot water system replacement — $2,400"],
            ["Activity", "Something that happened", "Called Dave, left voicemail"],
            ["Task", "Something that must happen", "Follow up Thursday"],
            ["Property/field", "An attribute of any object", "Lead source, suburb, urgency"],
          ],
        ),
        prose(
          "**Pipeline stages must describe the buyer's state, not your feelings.** 'Hot lead' is a feeling. 'Quote sent' is a fact. Every stage needs an exit criterion — an observable event that moves the deal forward.",
        ),
        table(
          ["Stage", "Exit criterion (observable)"],
          [
            ["New enquiry", "Contact attempt made"],
            ["Contacted", "Requirements understood and recorded"],
            ["Quoted", "Quote sent with a value"],
            ["Follow-up", "Client response received"],
            ["Won / Lost", "Decision made and recorded with a reason"],
          ],
        ),
        warn(
          "Two stage-design mistakes that ruin a pipeline",
          "**Too many stages**: eleven stages means nobody updates them accurately, and the data becomes fiction. Five to seven is the practical maximum for an SMB. **Feeling-based stages**: 'warm', 'nurturing', 'thinking about it' cannot be exited by an observable event, so deals sit in them forever.",
        ),
        note(
          "Lost reasons are the most valuable field you will configure",
          "A required 'lost reason' on the Lost stage — price, timing, went elsewhere, no response, not qualified — produces the single most actionable report a small business can have. Six months later it tells them exactly why they lose work.",
        ),
      ],
      keyTerms: [
        ["Pipeline", "An ordered set of stages a deal passes through."],
        ["Exit criterion", "The observable event that permits a deal to move to the next stage."],
        ["Deal value", "The monetary amount attached to an opportunity."],
        ["Lost reason", "A required categorisation recorded when a deal is lost."],
      ],
      ascendExample:
        "Ascend's standard trades pipeline: New enquiry → Contacted → Quoted → Follow-up → Won/Lost. Five stages, each with an observable exit, plus a required lost reason. Simple enough that a busy owner actually maintains it, and structured enough to report on.",
      workedExample:
        "A client insists on nine stages including 'Warm' and 'Very interested'. Rather than arguing, ask: \"What has to happen for a deal to leave 'Warm'?\" There is usually no answer — which makes the case for you. Collapse to five observable stages and put the nuance in a property, not a stage.",
      mistakes: [
        "Stages that describe your enthusiasm rather than the buyer's actions",
        "More stages than anyone will maintain",
        "No lost reason, so the most useful report is impossible",
        "Deals with no value, making pipeline reporting meaningless",
      ],
      exercise:
        "Design a pipeline for one ICP business type. For each stage write the exit criterion. Build it in HubSpot with a required lost reason. Add five test deals and produce a pipeline report.",
      summaryText:
        "Contacts, companies, deals, activities, tasks and properties are the object model. Stages must describe observable buyer states with exit criteria, five to seven maximum. A required lost reason produces the most actionable report a small business can have.",
      topics: ["pipelines", "crm-purpose"],
      tools: ["hubspot"],
      cards: [
        { front: "What makes a good pipeline stage?", back: "It describes an observable buyer state and has an exit criterion — an event that moves the deal on." },
        { front: "Practical maximum number of pipeline stages for an SMB", back: "Five to seven. More and nobody maintains them accurately, so the data becomes fiction." },
        { front: "Most valuable single CRM field to configure", back: "A required lost reason. It tells the business why they lose work." },
      ],
      questions: [
        {
          slug: "q-t1-m7-l2-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "Which is a well-designed pipeline stage?",
          options: ["Warm lead", "Quote sent", "Thinking about it", "Very interested"],
          correct: 1,
          explanation:
            "'Quote sent' is an observable fact with a clear exit criterion (client responds). The others describe internal feelings and have no event that moves a deal out of them, so deals accumulate there permanently.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m7-l3-hygiene-and-reporting",
      title: "CRM hygiene, duplicates and reporting",
      summary: "Keeping the data trustworthy enough that people act on it.",
      minutes: 25,
      objectives: [
        "Prevent duplicates at the point of creation",
        "Define the hygiene rules a client can sustain",
        "Build the reports that actually get read",
      ],
      blocks: [
        prose(
          "Data nobody maintains becomes data nobody trusts, and a CRM nobody trusts is abandoned. Hygiene is a design problem, not a discipline problem — the system should make the wrong thing hard.",
        ),
        table(
          ["Problem", "Design fix"],
          [
            ["Duplicate contacts from every submission", "Match on email or phone and upsert — never blind-create"],
            ["Deals stuck in a stage for months", "Rotting rules that flag deals idle beyond N days"],
            ["Nobody knows who owns a lead", "Assign an owner automatically at creation"],
            ["Inconsistent lead sources", "Set source programmatically from the source system, never by hand"],
            ["Empty required information", "Capture it on the form, not in the CRM afterwards"],
          ],
        ),
        prose(
          "**The three reports that get read** by an SMB owner:\n\n1. **Open deals by stage with age** — what needs chasing today.\n2. **Leads and conversion by source** — where to spend money.\n3. **Response time** — the number Ascend's automations directly improve, which makes it the proof of value.\n\nEverything else is optional. A report nobody opens is a maintenance cost.",
        ),
        ascend(
          "Reporting is retention",
          "The monthly report is what justifies the retainer. It should lead with the number that changed, be one page, and be sent on the same date every month. Sending it before the client wonders about it is the entire difference between a renewed retainer and a cancelled one.",
        ),
      ],
      keyTerms: [
        ["Upsert", "Update if a matching record exists, otherwise insert."],
        ["Deduplication", "Identifying and merging records representing the same entity."],
        ["Rotting", "Flagging deals that have sat in a stage beyond a threshold."],
        ["Match key", "The field used to decide whether a record already exists."],
      ],
      ascendExample:
        "Ascend's lead automation matches on phone number, normalised to E.164, before creating anything. A repeat customer enquiring a second time updates the existing contact and creates a new deal — the client sees one person with two jobs, not two strangers with the same name.",
      mistakes: [
        "Creating a contact on every form submission",
        "Matching on name, which is not unique",
        "Building twelve reports nobody opens",
        "Letting the client hand-enter lead source",
      ],
      exercise:
        "Configure an upsert on phone number in your CRM integration. Submit the same enquiry twice and confirm one contact with two deals results. Then build the three reports and send yourself the monthly summary.",
      summaryText:
        "Hygiene is a design problem: upsert on a stable key, assign owners automatically, set source programmatically, flag rotting deals. Build three reports, not twelve. The monthly report is what retains the retainer.",
      topics: ["crm-hygiene", "lead-sources", "reporting"],
      tools: ["hubspot", "n8n"],
      cards: [
        { front: "How do you prevent duplicate contacts?", back: "Upsert on a stable key — normalised phone or email — never blind-create on every submission." },
        { front: "The three CRM reports an SMB owner actually reads", back: "Open deals by stage with age, conversion by source, and response time." },
      ],
      questions: [
        {
          slug: "q-t1-m7-l3-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 3,
          prompt: "Which is the most reliable match key for deduplicating leads from a trades business website?",
          options: ["Full name", "Normalised phone number", "Suburb + name", "Submission timestamp"],
          correct: 1,
          explanation:
            "Phone numbers are near-unique per person and are always captured by trades enquiry forms. Names are not unique, suburb+name is weak, and timestamps identify submissions rather than people. Normalise to a consistent format (E.164) before matching.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m7-l4-website-to-crm",
      title: "Building website lead → CRM → deal → owner → follow-up",
      summary: "The full chain, assembled and made resilient.",
      minutes: 30,
      objectives: [
        "Assemble the end-to-end lead flow",
        "Handle each failure point without losing a lead",
        "Verify the chain works before handover",
      ],
      blocks: [
        flow(
          "The chain",
          [
            ["Website form submitted"],
            ["Validate + store in own database"],
            ["Notify the business immediately"],
            ["Upsert contact in CRM"],
            ["Create deal, set source and value"],
            ["Assign owner"],
            ["Create follow-up task"],
            ["Send auto-reply to enquirer"],
            ["Log every step"],
          ],
        ),
        table(
          ["Failure point", "What must happen"],
          [
            ["Database write fails", "Return an error to the user; alert immediately — this is the only unrecoverable failure"],
            ["Notification fails", "Retry; fall back to a second channel"],
            ["CRM API is down", "Lead already stored; queue for retry; alert after N failures"],
            ["Duplicate submission", "Upsert prevents duplicate contacts; idempotency key prevents duplicate deals"],
            ["Auto-reply fails", "Log it; do not block anything else"],
          ],
        ),
        danger(
          "Ordering is a design decision with consequences",
          "Store, then notify, then integrate. If you integrate first and the CRM is down, you have lost a lead and the business does not know an enquiry ever arrived. The ordering is what makes the difference between a system and a demo.",
        ),
        prose(
          "**Verify before handover** by testing all five failure modes deliberately: submit normally; submit with the CRM credential invalidated; submit twice rapidly; submit with a malformed payload; and submit while the notification channel is disabled. A chain that has not been broken on purpose has not been tested.",
        ),
      ],
      keyTerms: [
        ["Idempotency key", "A value ensuring repeated processing of the same event has no additional effect."],
        ["Dead letter", "A store of events that could not be processed, kept for replay."],
        ["Fallback channel", "A secondary notification path when the primary fails."],
      ],
      ascendExample:
        "Ascend's standard chain: Next.js form → API route → Supabase insert → n8n webhook → HubSpot upsert → deal creation → owner assignment → task creation → Twilio SMS to the business → auto-reply SMS to the customer → execution logged. Every external call has a retry, and a failed HubSpot push queues rather than disappears.",
      mistakes: [
        "Pushing to the CRM before storing, so an outage loses leads permanently",
        "No idempotency, so a retried webhook creates a second deal",
        "Never testing the failure paths, so they are first exercised in production",
        "Assigning no owner, so the follow-up task belongs to nobody",
      ],
      exercise:
        "Build the complete chain with your own database, HubSpot and n8n. Then break it in all five ways listed above and verify that no lead is lost in any scenario. Record the evidence — this is a Technical Client Ready gate requirement.",
      summaryText:
        "Store, notify, then integrate. Every external call needs retry and idempotency. Test the chain by breaking it deliberately in five ways; a chain that has never been broken on purpose has not been tested.",
      topics: ["workflow-design", "idempotency", "crm-purpose"],
      tools: ["n8n", "hubspot", "supabase", "twilio"],
      cards: [
        { front: "Correct order for handling a website enquiry", back: "Validate → store in own database → notify the business → integrate with CRM. Integration last, because it is the part that can fail." },
        { front: "Why does a retried webhook create a second deal?", back: "No idempotency key. The same event is processed twice as if it were two events." },
      ],
      questions: [
        {
          slug: "q-t1-m7-l4-a",
          type: "workflow-design",
          dimension: "practical",
          difficulty: 4,
          prompt:
            "The CRM API is down for three hours. Describe exactly what your lead flow does during and after the outage so that no enquiry is lost and no duplicate is created.",
          rubric: [
            { point: "Leads continue to be stored in own database during the outage", weight: 3 },
            { point: "Business is still notified of each enquiry", weight: 2 },
            { point: "Failed CRM pushes queue or dead-letter rather than being discarded", weight: 3 },
            { point: "Retry with backoff, and an alert after repeated failure", weight: 2 },
            { point: "Replay uses an idempotency key so no duplicate deals are created", weight: 3 },
            { point: "Records which leads were affected, so the client can be told", weight: 1 },
          ],
          explanation:
            "The system should degrade rather than fail: capture and notification continue, integration queues. On recovery, the queue replays with idempotency keys so nothing is duplicated. The client should be told that CRM sync was delayed and is now caught up — before they notice.",
        },
      ],
    },
  ],
};

export const MODULE_8: ModuleSeed = {
  slug: "t1-m8-apis",
  number: 8,
  title: "APIs",
  summary: "How systems talk to each other — the skill that underpins every automation Ascend sells.",
  outcome: "I can read API documentation, authenticate, make requests and debug failures with confidence.",
  lessons: [
    {
      slug: "t1-m8-l1-what-is-an-api",
      title: "What an API is, and REST",
      summary: "Resources, endpoints, methods and predictable semantics.",
      minutes: 25,
      objectives: [
        "Explain an API in terms a client would understand",
        "Read an endpoint and predict what it does",
        "Navigate unfamiliar API documentation efficiently",
      ],
      blocks: [
        prose(
          "An API is a contract: send a request in this shape, receive a response in that shape. **REST** is a convention where things are *resources* addressed by URL, and HTTP methods describe what to do with them.",
        ),
        code(
          "text",
          `GET    /v3/objects/contacts          list contacts
GET    /v3/objects/contacts/12345    get one contact
POST   /v3/objects/contacts          create a contact
PATCH  /v3/objects/contacts/12345    update part of it
DELETE /v3/objects/contacts/12345    delete it`,
          "The pattern repeats across almost every API you will meet",
        ),
        prose(
          "**How to read unfamiliar documentation, in order:**\n\n1. Find the **base URL** and the current version.\n2. Find **authentication** — what credential, in which header.\n3. Find the **endpoint** for your task.\n4. Find a **request example** and copy it exactly.\n5. Find the **response shape**, especially where the ID lives.\n6. Find **rate limits** and **error codes**.\n\nSix things. Everything else in the documentation can wait until you need it.",
        ),
        note(
          "Explaining an API to a client",
          "\"It's a way for two pieces of software to talk to each other directly, without anyone copying and pasting.\" That is enough. They do not need REST; they need to understand why the integration is possible and what happens if the other company changes it.",
        ),
      ],
      keyTerms: [
        ["API", "A defined interface allowing one system to use another's functionality."],
        ["REST", "A convention using URLs as resources and HTTP methods as actions."],
        ["Endpoint", "A specific URL that accepts requests."],
        ["Resource", "A thing the API exposes: a contact, a deal, a message."],
      ],
      ascendExample:
        "Ascend's automations talk to HubSpot (contacts, deals), Twilio (messages), Google Calendar (events) and Supabase (leads). Four APIs, one pattern. Learning the pattern once means the fifth API takes an hour instead of a day.",
      mistakes: [
        "Reading documentation front to back instead of finding the six things",
        "Using an old API version because that is what a tutorial showed",
        "Assuming every API follows REST conventions strictly — many do not",
      ],
      exercise:
        "Pick an API you have never used. In 15 minutes, find the six things listed above and make one successful authenticated request in Postman. Time yourself — this is a skill that should get to under ten minutes.",
      summaryText:
        "An API is a request/response contract; REST addresses resources by URL and uses HTTP methods as verbs. To learn a new API, find six things: base URL, auth, endpoint, request example, response shape, limits.",
      topics: ["rest", "http"],
      tools: ["postman"],
      cards: [
        { front: "The six things to find in unfamiliar API docs", back: "Base URL and version, authentication, the endpoint, a request example, the response shape, rate limits and error codes." },
        { front: "How do you explain an API to a client?", back: "Two pieces of software talking directly, so nobody has to copy and paste between them." },
      ],
      questions: [
        {
          slug: "q-t1-m8-l1-a",
          type: "multiple-choice",
          dimension: "knowledge",
          difficulty: 1,
          prompt: "Which method should update only the phone number on an existing contact?",
          options: ["GET", "POST", "PATCH", "DELETE"],
          correct: 2,
          explanation: "PATCH performs a partial update. POST creates a new record, PUT would replace the entire contact (potentially blanking other fields), and GET only reads.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m8-l2-auth-headers-json",
      title: "Authentication, headers and JSON",
      summary: "Getting past the front door, and sending data the API will accept.",
      minutes: 30,
      objectives: [
        "Authenticate with an API key, bearer token and OAuth",
        "Set the headers an API requires",
        "Construct and read JSON payloads correctly",
      ],
      blocks: [
        table(
          ["Auth type", "How it looks", "Notes"],
          [
            ["API key in header", "`X-API-Key: abc123`", "Simple; treat as a password"],
            ["Bearer token", "`Authorization: Bearer abc123`", "Most common modern pattern"],
            ["Basic auth", "`Authorization: Basic base64(user:pass)`", "Base64 is encoding, not encryption"],
            ["OAuth 2.0", "Redirect → consent → code → access + refresh token", "Delegated access; tokens expire and must be refreshed"],
          ],
        ),
        code(
          "json",
          `POST /v3/objects/contacts
Authorization: Bearer pat-na1-xxxxx
Content-Type: application/json

{
  "properties": {
    "firstname": "Dave",
    "phone": "+61400000000",
    "lead_source": "website",
    "hs_lead_status": "NEW"
  }
}`,
          "A typical authenticated JSON request",
        ),
        prose(
          "**JSON types matter.** `\"5\"` is a string and `5` is a number; many APIs reject the wrong one with an unhelpful 400. Booleans are `true`/`false` unquoted. `null` means explicitly empty, which is different from omitting the field — some APIs treat omission as 'leave unchanged' and null as 'clear this value'.",
        ),
        prose(
          "**OAuth in one paragraph:** instead of giving your application a user's password, the user is redirected to the provider, consents to specific scopes, and the provider returns a short-lived access token plus a long-lived refresh token. Your integration uses the access token until it expires, then exchanges the refresh token for a new one. When an automation 'randomly stops working after a few weeks', an unrefreshed or revoked OAuth token is the first thing to check.",
        ),
        danger(
          "Where credentials must live",
          "Never in source code, never in a prompt, never in a screenshot shared with a client. API keys belong in environment variables or the automation platform's encrypted credential store, and their master copy belongs in the password manager. A key in a git repository must be rotated, not deleted.",
        ),
      ],
      keyTerms: [
        ["Bearer token", "A credential presented in the Authorization header."],
        ["Scope", "The specific permissions an OAuth token grants."],
        ["Refresh token", "A long-lived credential used to obtain new access tokens."],
        ["Content-Type", "The header declaring the format of the request body."],
      ],
      ascendExample:
        "Ascend stores every client credential in a shared password-manager vault, and the working copy in n8n's encrypted credential store. Nothing is ever in a workflow's plain text, in a repository, or in a message to the client. At offboarding, revocation is one documented checklist step.",
      workedExample:
        "Debugging a 401 in order: (1) Is the header spelled `Authorization`? (2) Is the scheme `Bearer ` with the space? (3) Has the token expired? (4) Is this the production token or the sandbox one? (5) Was the token revoked when someone changed their password? In practice, (4) and (3) account for most of them.",
      mistakes: [
        "Sending JSON without `Content-Type: application/json`",
        "Quoting numbers or booleans, causing a 400 with an unhelpful message",
        "Storing tokens in workflow nodes as plain text",
        "Not handling OAuth refresh, so the integration dies weeks later",
      ],
      exercise:
        "In Postman, authenticate against three different APIs using three different mechanisms (API key, bearer token, OAuth). Make one successful call to each. Then deliberately break each auth and record the exact error response.",
      summaryText:
        "API key, bearer token, basic and OAuth are the four patterns. JSON types matter and null differs from omission. OAuth tokens expire — unhandled refresh is why integrations die weeks after launch. Credentials live in environment variables or an encrypted store, never in code.",
      topics: ["api-auth", "json", "oauth", "secrets-hygiene"],
      tools: ["postman", "n8n", "password-manager"],
      cards: [
        { front: "Why do integrations often break weeks after launch?", back: "An OAuth access token expired and refresh was not handled, or the token was revoked." },
        { front: "In JSON, what is the difference between null and omitting a field?", back: "Many APIs treat omission as 'leave unchanged' and null as 'clear this value'." },
        { front: "Where do API credentials belong?", back: "Environment variables or the platform's encrypted credential store, with the master copy in a password manager. Never in code or a prompt." },
      ],
      questions: [
        {
          slug: "q-t1-m8-l2-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "An API returns 400 with `\"expected number, got string\"` for a field you sent as `\"2400\"`. What is wrong?",
          options: [
            "The token is invalid",
            "The value was sent as a quoted string when the API expects an unquoted number",
            "The endpoint is deprecated",
            "The Content-Type header is missing",
          ],
          correct: 1,
          explanation:
            "JSON distinguishes `\"2400\"` (string) from `2400` (number). This is one of the most common integration bugs, especially where a value has passed through a form field or a spreadsheet, which stringify everything.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m8-l3-errors-limits-pagination",
      title: "Status codes, rate limits and pagination",
      summary: "Handling the realities of somebody else's server.",
      minutes: 25,
      objectives: [
        "Respond correctly to each class of error",
        "Implement backoff and respect rate limits",
        "Page through a large result set without losing records",
      ],
      blocks: [
        table(
          ["Code", "Meaning", "Correct response"],
          [
            ["200/201", "Success", "Continue"],
            ["400", "Bad request", "Fix the payload; do not retry"],
            ["401", "Not authenticated", "Refresh or fix the credential"],
            ["403", "Forbidden", "Fix scopes/permissions; do not retry"],
            ["404", "Not found", "Check the ID and the endpoint"],
            ["409", "Conflict", "The record already exists — usually means switch to upsert"],
            ["422", "Unprocessable", "Valid JSON, invalid values — read the error body"],
            ["429", "Rate limited", "Wait for `Retry-After`, then retry"],
            ["500/502/503", "Server error", "Retry with exponential backoff, alert if persistent"],
          ],
        ),
        code(
          "text",
          `Exponential backoff with jitter:
attempt 1 -> wait 1s
attempt 2 -> wait 2s
attempt 3 -> wait 4s
attempt 4 -> wait 8s
attempt 5 -> give up, dead-letter, alert

Add random jitter (±20%) so retries from multiple
workflows don't all hit at the same instant.`,
        ),
        prose(
          "**Pagination**: an API returning 10,000 records will not send them at once. The two patterns are offset-based (`?limit=100&offset=200`) and cursor-based (`?after=xyz`). Cursor pagination is safer because records inserted mid-iteration cannot cause you to skip or duplicate rows — a real failure mode with offset pagination on an active dataset.",
        ),
        warn(
          "The retry that makes things worse",
          "Retrying a POST without an idempotency key creates duplicate records — you get three contacts because the first two responses were slow, not because they failed. Either use the API's idempotency-key header, or make the operation an upsert on a stable key.",
        ),
      ],
      keyTerms: [
        ["Exponential backoff", "Waiting progressively longer between retries."],
        ["Jitter", "Randomness added to retry timing to avoid synchronised retry storms."],
        ["Cursor pagination", "Paging by an opaque pointer rather than a numeric offset."],
        ["Dead letter", "Storage for events that exhausted their retries."],
      ],
      ascendExample:
        "An Ascend workflow syncing 4,000 historical leads into a CRM hits a 429 at record 812. Correct behaviour: pause for the `Retry-After` duration, resume from the cursor, complete the sync, and log it. Incorrect behaviour: fail the whole run and restart from zero, creating 812 duplicates.",
      mistakes: [
        "Retrying 4xx errors forever",
        "Retrying POSTs without idempotency, creating duplicates",
        "Offset pagination on a dataset being written to concurrently",
        "No dead-letter store, so exhausted retries vanish silently",
      ],
      exercise:
        "Build an n8n workflow that pages through a large API result set with cursor pagination, handles 429 by respecting `Retry-After`, retries 5xx with exponential backoff, and dead-letters after five attempts. Then force each error class and confirm the behaviour.",
      summaryText:
        "4xx means fix the request, 5xx means retry with exponential backoff and jitter, 429 means respect Retry-After. Retries need idempotency or they create duplicates. Prefer cursor pagination on active datasets.",
      topics: ["status-codes", "rate-limits", "retries-timeouts", "idempotency"],
      tools: ["postman", "n8n"],
      cards: [
        { front: "Why add jitter to retry timing?", back: "So multiple workflows retrying after an outage don't all hit the API at the same instant and cause a second outage." },
        { front: "Why is cursor pagination safer than offset?", back: "Records inserted or deleted mid-iteration shift offsets, causing skipped or duplicated rows. A cursor is stable." },
        { front: "What makes a retry dangerous?", back: "No idempotency key on a create operation — slow responses become duplicate records." },
      ],
      questions: [
        {
          slug: "q-t1-m8-l3-a",
          type: "multiple-choice",
          dimension: "troubleshooting",
          difficulty: 3,
          prompt: "Your workflow retries a failed contact-creation POST three times. You end up with three identical contacts. What went wrong?",
          options: [
            "The API is faulty",
            "The original requests actually succeeded but the responses timed out; retries without an idempotency key created duplicates",
            "The retry interval was too short",
            "The JSON was malformed",
          ],
          correct: 1,
          explanation:
            "A timeout tells you nothing about whether the server processed the request. Without an idempotency key or an upsert on a stable key, every retry is a fresh create. This is the classic at-least-once delivery failure.",
          knowledgeCheck: true,
        },
      ],
    },
  ],
};

export const MODULE_9: ModuleSeed = {
  slug: "t1-m9-webhooks",
  number: 9,
  title: "Webhooks",
  summary: "Event-driven integration: receiving, verifying, de-duplicating and recovering.",
  outcome: "I can build a webhook endpoint that is secure, idempotent and debuggable.",
  lessons: [
    {
      slug: "t1-m9-l1-webhook-basics",
      title: "Events, endpoints and payloads",
      summary: "Being told when something happens, instead of asking repeatedly.",
      minutes: 25,
      objectives: [
        "Explain webhooks versus polling",
        "Design a webhook endpoint",
        "Read and map a webhook payload",
      ],
      blocks: [
        table(
          ["", "Polling", "Webhook"],
          [
            ["How", "You ask every N minutes", "They call you when it happens"],
            ["Latency", "Up to N minutes", "Near-instant"],
            ["Cost", "Wasteful — most calls return nothing", "Efficient"],
            ["Reliability", "You control retries", "You must handle their retries"],
            ["Use when", "No webhook available; batch is fine", "Speed matters — which is most of Ascend's value"],
          ],
        ),
        prose(
          "Ascend's core promise is response speed, so webhooks are the default. A missed call reaching your automation two minutes later has already lost the customer.",
        ),
        code(
          "json",
          `POST /webhooks/twilio/missed-call
Content-Type: application/json
X-Signature: t=1699999999,v1=5257a869e7...

{
  "event": "call.completed",
  "id": "evt_01HXYZ",
  "call_sid": "CA123",
  "from": "+61400000000",
  "to": "+61730000000",
  "duration": 0,
  "status": "no-answer",
  "occurred_at": "2026-08-09T02:14:33Z"
}`,
          "A typical inbound webhook: an event ID, a signature header, and the payload",
        ),
        prose(
          "**Endpoint design rules:**\n\n1. Respond **200 quickly** — acknowledge receipt, then process asynchronously. Slow processing causes the sender to time out and retry, and now you have duplicates.\n2. **Log the raw payload before parsing it.** When something goes wrong, the raw body is the only evidence of what actually arrived.\n3. **Verify the signature before trusting anything.**\n4. **Assume you will receive the same event more than once.**",
        ),
      ],
      keyTerms: [
        ["Webhook", "An HTTP callback sent by a system when an event occurs."],
        ["Payload", "The event data in the request body."],
        ["Event ID", "A unique identifier for a specific event occurrence."],
        ["Polling", "Repeatedly requesting data to check for changes."],
      ],
      ascendExample:
        "Ascend's missed-call automation: Twilio fires a webhook the instant a call ends unanswered; the endpoint acknowledges immediately, logs the raw payload, and queues the work; n8n then sends the SMS, upserts the CRM contact and creates a follow-up task. The customer receives a text within about 20 seconds.",
      mistakes: [
        "Doing all the work before returning 200, causing timeouts and duplicate deliveries",
        "Parsing before logging, so a malformed payload leaves no evidence",
        "Trusting the payload without verifying the signature",
        "Polling where a webhook exists, adding minutes of latency to a speed-based product",
      ],
      exercise:
        "Create a webhook endpoint that logs the raw payload, returns 200 in under 200ms, and queues the processing. Trigger it from a real service and inspect the logged payload. Then make processing take 40 seconds and observe the sender's retry behaviour.",
      summaryText:
        "Webhooks push events instantly instead of you polling. Respond 200 fast, log the raw body before parsing, verify the signature, and assume duplicate delivery.",
      topics: ["webhook-basics", "observability"],
      tools: ["n8n", "twilio"],
      cards: [
        { front: "Why respond 200 before processing a webhook?", back: "Slow processing causes the sender to time out and retry, producing duplicate events." },
        { front: "Why log the raw payload before parsing?", back: "When something goes wrong, the raw body is the only evidence of what actually arrived." },
      ],
      questions: [
        {
          slug: "q-t1-m9-l1-a",
          type: "multiple-choice",
          dimension: "practical",
          difficulty: 2,
          prompt: "Your webhook endpoint does 30 seconds of work before returning 200. What happens?",
          options: [
            "Nothing, it just takes longer",
            "The sender times out and retries, so the same event is processed multiple times",
            "The payload is truncated",
            "The signature becomes invalid",
          ],
          correct: 1,
          explanation:
            "Most providers time out in 5-15 seconds and retry on non-response. Long synchronous processing therefore guarantees duplicate deliveries. Acknowledge fast, process asynchronously.",
          knowledgeCheck: true,
        },
      ],
    },
    {
      slug: "t1-m9-l2-verification-idempotency",
      title: "Verification, duplicates and idempotency",
      summary: "Proving who sent it, and making repeated delivery harmless.",
      minutes: 30,
      objectives: [
        "Verify a webhook signature",
        "Implement idempotent processing",
        "Explain at-least-once delivery and its consequences",
      ],
      blocks: [
        danger(
          "An unverified webhook endpoint is a public API into your client's business",
          "Anyone who learns the URL can POST fabricated events: fake leads, fake payment confirmations, fake bookings. Signature verification is not optional on any endpoint that causes an action.",
        ),
        code(
          "javascript",
          `import crypto from "node:crypto";

function verify(rawBody, signatureHeader, secret) {
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)          // the RAW body, before JSON.parse
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signatureHeader);
  // constant-time compare: never use === on a signature
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`,
          "HMAC verification. Two details matter: verify the raw body, and compare in constant time.",
        ),
        prose(
          "**At-least-once delivery** is the norm. Providers retry when they do not receive a prompt 200, and network failures can mean you processed an event whose acknowledgement never arrived. You will therefore receive duplicates. The defence is idempotency:\n\n1. Take the provider's event ID (or hash the payload if there is none).\n2. Check whether it has already been processed.\n3. If yes, return 200 and do nothing.\n4. If no, process it and record the ID.",
        ),
        table(
          ["Without idempotency", "With idempotency"],
          [
            ["Duplicate CRM contacts", "Second delivery recognised and ignored"],
            ["Customer receives the same SMS three times", "One message"],
            ["Order fulfilled twice", "Fulfilled once"],
            ["Client loses trust in the system", "Client never notices anything happened"],
          ],
        ),
      ],
      keyTerms: [
        ["HMAC", "A keyed hash proving a message came from someone holding the shared secret."],
        ["At-least-once delivery", "A guarantee that an event arrives, possibly more than once."],
        ["Idempotency key", "An identifier used to ensure repeated processing has no additional effect."],
        ["Constant-time comparison", "Comparing secrets without leaking information through timing."],
      ],
      ascendExample:
        "Ascend's webhook handler stores every processed event ID in a `webhook_events` table with a unique constraint. A duplicate delivery hits the constraint, is recognised, and returns 200 without acting. The customer never gets a second SMS, and the log shows exactly what happened.",
      workedExample:
        "Stripe sends `payment_intent.succeeded` twice because the first acknowledgement timed out. With idempotency: first delivery inserts `evt_123` and provisions the service; second delivery fails the unique insert, is recognised as a duplicate, returns 200, does nothing. Without it: the client is provisioned twice and possibly charged twice.",
      mistakes: [
        "Verifying the parsed body instead of the raw body — parsing changes the bytes and the signature will never match",
        "Comparing signatures with `===`, leaking timing information",
        "Assuming exactly-once delivery",
        "Using a timestamp as an idempotency key, which is not unique",
      ],
      exercise:
        "Build a webhook endpoint that verifies an HMAC signature and stores processed event IDs with a unique constraint. Send the same event three times and prove only one action occurred. Then send an event with a wrong signature and confirm it is rejected and logged.",
      summaryText:
        "Verify signatures against the raw body with a constant-time comparison — an unverified endpoint is a public API into the client's business. Delivery is at-least-once, so store event IDs and make repeated processing a no-op.",
      topics: ["webhook-verification", "duplicate-delivery", "idempotency"],
      tools: ["n8n", "stripe", "twilio"],
      cards: [
        { front: "Why verify the raw body, not the parsed one?", back: "Parsing and re-serialising changes bytes (key order, whitespace), so the HMAC will never match." },
        { front: "What does at-least-once delivery mean for your handler?", back: "You will receive duplicates. Store event IDs and make repeat processing a no-op." },
        { front: "Why not compare signatures with ===?", back: "It short-circuits on the first differing byte, leaking timing information. Use a constant-time comparison." },
      ],
      questions: [
        {
          slug: "q-t1-m9-l2-a",
          type: "troubleshooting",
          dimension: "troubleshooting",
          difficulty: 4,
          prompt:
            "A client reports customers receiving the same confirmation SMS two or three times, intermittently. The workflow looks correct. What is happening and how do you fix it?",
          rubric: [
            { point: "Identifies duplicate webhook delivery as the cause", weight: 3 },
            { point: "Explains at-least-once delivery — retries after slow or failed acknowledgement", weight: 2 },
            { point: "Fix is idempotency keyed on the provider's event ID", weight: 3 },
            { point: "Also checks whether slow processing is causing the sender to time out", weight: 2 },
            { point: "Mentions logging duplicates so the fix can be verified", weight: 1 },
          ],
          explanation:
            "Intermittent duplicates are the signature of retried webhook deliveries, usually triggered by slow acknowledgement. Fix both ends: acknowledge in under a second and process asynchronously, and store event IDs so a repeat delivery is recognised and ignored.",
        },
      ],
    },
    {
      slug: "t1-m9-l3-debugging-webhooks",
      title: "Debugging and recovering webhooks",
      summary: "When events stop arriving, and how to replay what was missed.",
      minutes: 25,
      objectives: [
        "Diagnose a webhook that is not firing",
        "Distinguish sender-side from receiver-side failures",
        "Replay missed events safely",
      ],
      blocks: [
        table(
          ["Symptom", "Where to look", "Likely cause"],
          [
            ["No events at all", "Provider's webhook configuration", "URL wrong, subscription disabled, wrong environment"],
            ["Events in provider logs, nothing in yours", "Network path", "Endpoint unreachable, DNS, firewall, deployment down"],
            ["Received but not processed", "Your logs", "Signature failure, parse error, unhandled event type"],
            ["Processed but no result", "Downstream logs", "CRM API failing, credential expired"],
            ["Stopped after a deployment", "Endpoint routing", "URL changed or route removed"],
            ["Works in test, not production", "Environment config", "Test webhook secret used in production"],
          ],
        ),
        prose(
          "**Diagnose from the sender backwards.** Every provider has a webhook delivery log showing attempts, response codes and payloads. That log tells you immediately whether the problem is theirs, the network's, or yours — and it prevents an hour spent debugging code that was never invoked.",
        ),
        note(
          "Replay",
          "Most providers can resend past events, and a dead-letter store lets you replay locally. This is precisely why idempotency matters: replay is only safe when duplicate processing is harmless. A system without idempotency cannot be recovered without manual cleanup.",
        ),
        ascend(
          "The monitor that pays for itself",
          "Add a health check that alerts when no webhook has been received for longer than normal for that client — for example, no missed-call events during business hours for four hours. Silent failure is the worst failure: the client believes the system is working while enquiries quietly go nowhere. Finding it before they do is the difference between a small apology and a lost account.",
        ),
      ],
      keyTerms: [
        ["Delivery log", "The provider's record of webhook attempts and responses."],
        ["Replay", "Re-sending or re-processing past events."],
        ["Silent failure", "A failure producing no error signal to anyone."],
        ["Heartbeat monitor", "An alert triggered by the absence of expected activity."],
      ],
      ascendExample:
        "A client's missed-call SMS stopped three days ago. Twilio's delivery log shows 404 on every attempt since Tuesday — the automation URL changed during an n8n upgrade. Fix: correct the URL, replay the 47 missed events with idempotency protecting against duplicates, then tell the client exactly what happened and what was recovered.",
      mistakes: [
        "Debugging your code before checking whether the request ever arrived",
        "No alerting on absence, so a silent failure runs for weeks",
        "Replaying events into a system with no idempotency, creating a second mess",
        "Not telling the client, and hoping nobody noticed",
      ],
      exercise:
        "Break a working webhook three ways — change the endpoint URL, invalidate the signing secret, and take the downstream API offline. For each, diagnose using only logs, then fix and replay. Record the diagnostic path for each.",
      summaryText:
        "Diagnose from the sender's delivery log backwards. The failure modes are configuration, network, verification, and downstream. Alert on the absence of expected events — silent failure is the worst kind. Replay is only safe with idempotency.",
      topics: ["webhook-basics", "observability", "incident-classification"],
      tools: ["n8n", "twilio", "stripe"],
      cards: [
        { front: "First place to look when a webhook stops working", back: "The provider's delivery log. It tells you whether the request was even attempted and what response it got." },
        { front: "Why is silent failure the worst failure?", back: "The client believes the system works while enquiries go nowhere. Alert on the absence of expected events." },
      ],
      questions: [
        {
          slug: "q-t1-m9-l3-a",
          type: "scenario",
          dimension: "troubleshooting",
          difficulty: 4,
          prompt:
            "You discover a client's lead webhook has been failing for 6 days. 34 enquiries were never pushed to their CRM, though all were stored in the database. What do you do, in what order?",
          rubric: [
            { point: "Fix the cause first so no further leads are affected", weight: 2 },
            { point: "Recover the 34 leads from the database and sync them", weight: 3 },
            { point: "Uses idempotency so replay does not duplicate anything", weight: 2 },
            { point: "Tells the client proactively, with specifics and what was recovered", weight: 3 },
            { point: "Adds absence-based monitoring so it cannot silently recur", weight: 2 },
            { point: "Does not hide it or wait to be asked", weight: 2 },
          ],
          explanation:
            "Stop the bleeding, recover the data, then communicate — proactively and with specifics: what failed, for how long, how many records, what was recovered, and what now prevents recurrence. Hiding a six-day failure the client may later discover is how you lose the account and the reference.",
        },
      ],
    },
  ],
};
