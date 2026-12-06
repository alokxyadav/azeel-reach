# Azeel Reach: Methodology

*Author: [YOUR NAME] · Azeel Technologies · December 2026. Items in [brackets] are for you to fill with real numbers before publishing.*

## 1. Approach
The brief was one sentence: build an original cold-emailing tool inspired by Mapped, with its own researched Indian-startup database. I read that as a job-seeker problem rather than a mass-mailing one, so I scoped one workflow end to end: profile -> discover -> rank -> understand why -> draft -> review -> test-send -> track. Three constraints shaped every decision: (1) data must be sourced and honestly labelled, (2) nothing may be sent to real founders, (3) the stack must run for near-zero cost. Features that would blur those lines (bulk sending, open tracking, guessed emails) were deliberately left out.

## 2. Data sourcing
Records are selected from official company pages and public directories, with the founder name, role, source URL, date researched and a four-level verification label (verified / public / inferred / unverified) stored per record. Companies are chosen for relevance to student and fresher outreach across 11 industries. **Current count: 10 startups / 16 founders. Researched on 2026-12-06: 5 startups and 11 founders. Zerodha, Sarvam AI and Postman are `verified` from their official About pages; Razorpay (Y Combinator directory) and Ather Energy (IIT Madras Research Park incubator page) are `public`. Founders are `verified` where an official page names them (the Kamath brothers, Vivek Raghavan, the three Postman founders) and `public` otherwise. The other 5 startups / 5 founders are starter records kept `unverified`; the app labels them so.** Where public sources disagreed I recorded the conservative value: Razorpay's founding year appears as 2013, 2014 and 2015 (YC lists 2014); Postman began as a side project in 2012 and was formally founded in 2014 (2014 stored; it is headquartered in San Francisco but was founded in Bengaluru, so location says both); and several co-founders are titled differently across sources (CTO / CPO / MD), so only "Co-founder" is stored for them. Alma maters are stored only where a cited page states them. No email addresses are stored: none were found on the official pages checked. Sources used: zerodha.com/about, sarvam.ai/about-us and postman.com/about-postman (official), ycombinator.com/companies/razorpay (public directory), respark.iitm.ac.in/Ather-Energy (public incubator portfolio), businesstoday.in (press, for Pratyush Kumar's background), all checked 2026-12-06. **Adding data:** CSV or JSON files can be imported in the app (preview, then confirm) or loaded for everyone with `npm run seed -- file.csv|json`. Every row must carry a source URL, URLs must be http(s), emails need a source page, and imports are capped at 2,000 rows / 2 MB. No LinkedIn scraping and no purchased lists. See DATABASE_SOURCES.md for the procedure.

## 3. Email-finding method
**Discovery:** only addresses published on official contact/team/careers pages or comparable public business sources are recorded, with the page URL. Guessed patterns (first.last@) are never stored as contacts.
**Verification ladder:** publicly listed -> syntax valid -> domain MX checked -> third-party verified (optional) -> unverified / invalid / unknown. The code (`lib/emailVerify.ts`) never promotes guesses. Syntax and MX checks only show an address is well-formed and its domain accepts mail; they cannot prove a mailbox exists, because mail servers may accept any local part or hide the answer (catch-all domains, greylisting).
**Cost per 1,000 founders** (formula; every input is an assumption to replace with measured values):

| Item | Formula | Illustrative value |
|---|---|---|
| Research labour | founders × minutes per founder ÷ 60 × hourly rate | 1,000 × [6] ÷ 60 = [100] h × ₹[rate] = ₹[100 × rate] |
| Free tools | Public pages, browser, DNS MX lookups | ₹0 |
| Optional paid verification | 1,000 × price per check from the provider's *current* pricing page | ₹[look up; not assumed] |
| Hosting | Vercel Hobby + Supabase Free tiers, limits to be re-checked | ₹0 at demo scale; [check limits] |
| AI inference | Local Ollama; 0 paid API calls | ₹0 (own hardware/electricity not counted) |
| Other | Domain name, if any | ₹[price] |

The "6 minutes per founder" figure is an unmeasured planning assumption, not a result. Replace it after timing a real sample of [20] records. Labour dominates the cost; everything else is near zero at this scale. I did not check any verification vendor's price and do not claim any is free.

## 4. Matching and personalisation
*Workflow reference:* the CV + personal-questions -> ranked-people-with-connections -> reviewed-drafts flow follows the pattern of the reference product Mapped; see MAPPED_WORKFLOW.md for what was adapted and what was not copied.

**Shared connections** (`lib/connections.ts`) are returned only when a fact (college, school, hometown, activity/interest) appears in both the user's profile and the founder's sourced record, with an acronym map for common Indian institutes (NIT, IIT, IIIT, IIM, BITS). They appear in the ranked table, the founder page and, conditionally, the email; they do not change the weighted score.
**Matching** (`lib/matching.ts`) is a transparent weighted sum: skills 30%, industry 20%, projects/experience 20%, company/product 15%, role 10%, location 5%, adjustable in Profile and re-normalised to 100. Skills are matched to startup/founder text by token and bigram with a small synonym map (ML = machine learning). Each result returns the sub-scores, overlapping skills, relevant projects and plain-language reasons. It is a keyword-overlap heuristic, not semantic understanding, and the score is relevance, never a probability of being hired.
**Personalisation** (`lib/emailGen.ts`) builds drafts only from stored profile fields and the directory record. With Ollama the prompt forbids invented facts and demands JSON; output is rejected (-> template) if malformed, too short/long, or missing the sender's name. The deterministic template is the always-available fallback. Users review and edit everything; the UI says which engine wrote the draft and what it used.

## 5. Tools and AI used
Next.js, React, TypeScript, Tailwind CSS, Lucide icons, Supabase (Postgres, Auth, Storage), `pdf-parse` for CV text, Ollama with [model, e.g. llama3.2:3b] for drafting (optional), Resend for optional test-send, Vercel, Cloudflare DNS, GitHub Actions CI. This codebase was drafted with Claude (Anthropic) as a coding assistant under my direction; [describe what you reviewed, changed and tested yourself]. Matching and templates use no model.

## 6. Tech stack and architecture
A single Next.js App Router app. Pages are client components wrapped by `AppProvider`, which talks to a small repository layer: Supabase (RLS-protected tables) in production, localStorage in demo mode. Server routes handle what must not be trusted to the browser: sign-up validation, CV parsing, email generation (Ollama call), test-send enforcement, MX checks and account deletion. Pure logic lives in `lib/` with no framework imports so it is unit-testable. The directory is read-only to users; writes happen via the service-role seed script. One deployable unit, no microservices. `pdf-parse` (Node) replaced the suggested PyMuPDF to avoid a second runtime.

## 7. Costs
Development: [hours] × ₹[rate] (own time; leave 0 if unpaid). Infrastructure at demo scale: ₹0 on free tiers (confirm current limits). Operating at larger scale: Supabase/Vercel paid plans, optional verification credits, optional hosted LLM; [fill with current quoted prices]. Per-1,000-founder research cost: see section 3.

## 8. Limitations and trade-offs
**Works (tested in unit tests):** matching, template emails, CSV import/export, verification ladder, send guard, rate limiter, resume text parsing. **Written, not yet exercised end to end:** the UI, Supabase auth/RLS, storage, Ollama call, Resend call. **Not done:** a researched database at scale, third-party mailbox verification, OCR for scanned CVs, CAPTCHA, MFA, e2e/browser tests, global rate limiting, semantic (embedding) matching. **Excluded on purpose:** bulk sending, open/click tracking, guessed emails, scraping LinkedIn.

## 9. Beyond the product
Next steps: grow the dataset with a researcher workflow (review queue, source freshness alerts, founder opt-out); embeddings for semantic matching evaluated against user feedback; reply detection through the user's own mailbox with consent (Gmail/Outlook APIs) instead of pixels; a sending mode where the *user* sends from their own account after review, with per-day caps; college placement-cell accounts; an evaluation set for draft quality; Cloudflare/Redis rate limiting; Playwright e2e tests and a CSP. Direction: a trustworthy opportunity-discovery tool for early-career people in India, where data provenance is the moat.
