# Database sources and status

## Current state (be precise when you submit)
`data/startups.json` holds **10 startups and 16 founders**. **5 startups / 11 founders were researched on 2026-12-06** against public pages; the remaining **5 startups / 5 founders are unresearched starter records** (`unverified`, homepage as source, `researched_on: null`). No founder emails are stored. Do not describe the whole set as researched.

## Research procedure (to grow and promote records)
1. Pick a company from a public ecosystem directory or news announcement (respect each site's terms and robots.txt; no scraping of sites that forbid it, no LinkedIn scraping).
2. Open the company's **official** About/Team/Contact pages. Record: founders and roles exactly as listed, the page URL (`founder_source_url`), the date you checked (`researched_on`).
3. Email: record an address only if it appears on an official page; put that page in `email_source_url`. Role mailboxes (`hello@`, `careers@`) are the realistic outcome for most startups. Never guess or pattern-generate addresses.
4. Set `verification`: `verified` = confirmed on an official page by you on that date; `public` = listed on a credible public page; `inferred` = deduced (say how in notes); `unverified` = unchecked.
5. Add rows to a CSV using `data/template.csv` (or the Template button at `/startups`), or a JSON file shaped like `data/startups.json`. Import at `/startups` (preview, then confirm; browser-local) or `npm run seed -- file.csv|json` (Supabase).

## Source log
Add one line per source type used, e.g. `Company team page - official - checked YYYY-MM-DD - N records`. 
- Zerodha About page (official) - https://zerodha.com/about - checked 2026-12-06 - 1 startup, 2 founders - `verified`
- Y Combinator company directory (public) - https://www.ycombinator.com/companies/razorpay - checked 2026-12-06 - 1 startup, 2 founders - `public`
- Note: Razorpay founding year differs across public sources (2013/2014/2015); YC's value (2014) is stored.
- Sarvam AI About page (official) - https://sarvam.ai/about-us - checked 2026-12-06 - 1 startup, 2 founders - `verified` (Pratyush Kumar's CEO title/alma mater from Business Today, `public`)
- IIT Madras Research Park incubator portfolio (public) - https://respark.iitm.ac.in/Ather-Energy - checked 2026-12-06 - 1 startup, 2 founders - `public`
- Postman About page (official) - https://www.postman.com/about-postman/ - checked 2026-12-06 - 1 startup, 3 founders - `verified` (titles vary in press, so only Co-founder / CEO-from-official-page stored)
- Next to research (not yet done): Freshworks, Zoho, upGrad, PhysicsWallah, Practo.
