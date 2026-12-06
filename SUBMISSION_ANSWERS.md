# Tally form: ready-to-paste answers

Everything factual below matches the repo today. Items in [brackets] are yours: do not let anyone invent them, and update numbers if you research more records.

## Your submission

**Tool link:** [Vercel URL after deploy]  ·  fallback: GitHub repo + SETUP_GUIDE.md (runs with no keys in local demo mode).
**GitHub repo:** [https://github.com/you/azeel-reach]
**Methodology Doc:** [public Google Doc: paste METHODOLOGY.md, share "Anyone with the link: Viewer", test in a private window]

**Startup database (how many / how sourced / why these):**
10 startups and 16 founders in the shipped dataset. 5 startups / 11 founders were researched on 2026-12-06 from public pages: Zerodha, Sarvam AI and Postman from their official About pages (verified); Razorpay via the Y Combinator directory and Ather Energy via the IIT Madras Research Park incubator portfolio (public). The other 5 startups are starter records, labelled `unverified` in the app, not passed off as researched. Every record stores source URL, collection date and a 4-level verification label (verified / public / inferred / unverified); the importer rejects rows with no source URL. I record the conservative value when sources disagree (e.g. Razorpay's founding year appears as 2013, 2014 and 2015). Selection: Indian startups with technical, product-led teams that early-career engineers would realistically want to work at, across 11 industries. I chose depth and honesty over a big list.

**Founder emails: finding, checking, cost per 1,000:**
Finding: only addresses published on official team/contact/careers pages (or credible public business sources), stored with the page URL. Guessed first.last@ patterns are never stored as contacts. Most startups only publish role mailboxes (hello@, careers@), which I record as such. Checking: a ladder, publicly listed -> syntax valid -> domain MX checked -> optional third-party verification. Syntax/MX show an address is well-formed and the domain accepts mail; they cannot prove a mailbox exists (catch-all domains, greylisting), and the UI never claims more. Cost: the cash cost of the free path is ₹0 (public pages, DNS MX lookups); the real cost is labour. Planning assumption, not a measurement: ~6 min per founder = ~100 h per 1,000 founders. At an assumed ₹150/h that is about ₹15,000, plus an optional paid verifier whose per-check price I would take from the vendor's current pricing page (I have not assumed one). Replace the 6 minutes with a measured number after timing 20 real records.

**AI tools used:** Claude (Anthropic) as a coding assistant, directed and reviewed by me [describe what you personally reviewed/changed/tested]. In the product: matching and templates use no model; optional local Ollama (llama3.2:3b) drafts with a strict "no invented facts" prompt, output validated and rejected to a deterministic template if malformed. No paid API keys.

**Tech stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, Storage, row-level security), pdf-parse, Ollama (optional), Resend (optional test-send), Vercel, GitHub Actions CI, Docker.

**Beyond the product (optional):** Provenance is the moat: every claim in an email traces to a sourced record. Next: researcher review queue with source-freshness alerts and founder opt-out; semantic matching with embeddings evaluated against user feedback; reply detection through the user's own mailbox with consent instead of tracking pixels; user-sends-from-own-account mode with per-day caps; college placement-cell accounts; a draft-quality evaluation set; Redis/Cloudflare rate limiting; Playwright e2e tests.

## Personal fields (yours only)
Name, email, phone, college, year, LinkedIn, GitHub, portfolio, **hours spent (real number)**, favourite show / protagonist and why / top three, anything else, and the own-work confirmation. For the confirmation, state plainly that AI coding assistance was used.
