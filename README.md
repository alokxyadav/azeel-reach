# Azeel Reach

**Find the right startups. Reach the right people.**

Azeel Reach is a startup-discovery and personalised career-outreach platform by **Azeel Technologies**. It helps students and early-career professionals discover relevant Indian startups, understand why they may be a fit, and prepare thoughtful, evidence-based outreach.

<p align="center">
  <a href="https://azeel-reach.vercel.app/"><strong>Live Demo</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/alokxyadav/azeel-reach"><strong>Source Code</strong></a>
</p>

> Built for the Proofr founding full-stack internship assignment. Product priorities: transparent research, explainable matching, user-controlled communication and practical operating costs.

---

## Quick links

| Resource | Link |
|---|---|
| **Live application** | https://azeel-reach.vercel.app/ |
| **GitHub repository** | https://github.com/alokxyadav/azeel-reach |
| **Health endpoint** | https://azeel-reach.vercel.app/api/health |
| Methodology document | [METHODOLOGY.pdf](METHODOLOGY.pdf) |
| Supabase migrations | [supabase/migrations](supabase/migrations) |
| CI workflow | [.github/workflows/ci.yml](.github/workflows/ci.yml) |

The health endpoint reports application mode and dependency indicators. It is a liveness/status endpoint, not a full end-to-end readiness certificate. Test the main user journey in the live application before relying on it for a review.

## Product overview

Azeel Reach turns startup research and cold-outreach preparation into a guided workflow:

1. **Create a profile** with education, skills, projects, experience and preferences.
2. **Discover startups and founders** through a structured directory with source information.
3. **Match and rank** opportunities using transparent, adjustable relevance weights.
4. **Understand the match** through score breakdowns, overlapping skills and shared-context signals.
5. **Generate a draft** using the user's profile and available company/founder information.
6. **Review and edit** the message before taking action.
7. **Test safely** using the demo/test-send guard.
8. **Track progress** with manual statuses, notes and follow-up dates.

### Product principles

- **Evidence over assumptions:** retain source URLs, research dates and verification labels.
- **Explainability over black-box scores:** show why a result is relevant.
- **Human review over automation:** users control message content and actions.
- **Privacy by design:** protect profiles, resumes and account data.
- **Low-cost core:** matching and template drafting do not require paid AI APIs.

## End-to-end workflow

```mermaid
flowchart TD
    A["1. Profile<br/>Education · skills · projects · preferences"] --> B["2. Resume<br/>Optional PDF text extraction · editable fields"]
    B --> C["3. Discover<br/>Startup and founder directory"]
    C --> D["4. Match<br/>Weighted relevance scoring"]
    D --> E["5. Understand<br/>Reasons · skill overlap · connections"]
    E --> F["6. Draft<br/>Ollama when available · template fallback"]
    F --> G["7. Review<br/>User checks and edits every draft"]
    G --> H["8. Test safely<br/>Demo simulation or own verified address"]
    H --> I["9. Track<br/>Manual status · notes · follow-up"]
```

## Core capabilities

### Profile and resume onboarding
- Personal, education and professional profile fields.
- Skills, projects, experience, interests and opportunity preferences.
- Optional PDF resume upload and text extraction.
- Review and edit profile information before using it for matching or drafting.

### Startup and founder discovery
- Structured startup and founder records.
- Company industry, location, product/context and source information.
- Founder names, roles and supporting source links where available.
- CSV/JSON import pathway and directory management.
- Record-level verification status to distinguish evidence from research leads.

### Explainable matching
- Rank founder/startup opportunities against the user profile.
- Adjustable relevance weights.
- Score breakdowns and plain-language reasons.
- Surface overlapping skills and relevant projects.
- Identify shared connections only when data supports them.

### Personalised email drafting
- Drafts use stored profile and directory fields.
- Optional local Ollama assistance.
- Deterministic template fallback when Ollama is not configured or unavailable.
- Edit, shorten, choose tone, copy and save drafts.
- The user is responsible for checking every factual claim.

### Safe test-send behaviour
- The assignment workflow is not a bulk-email platform.
- In unauthenticated demo mode, test sends are simulated and nothing is sent.
- In authenticated mode, the endpoint uses the signed-in user's verified email and rejects unsafe recipient choices.
- If Resend is not configured, the operation is labelled as simulated.
- A provider acceptance is not represented as confirmed delivery.
- No fake open or click tracking.

### Outreach tracking
- Manual pipeline statuses.
- Notes and follow-up dates.
- Activity log for user-managed actions.
- No fabricated response, delivery or engagement metrics.

### User experience
The source tree includes a landing page and reusable interface components for navigation, profile forms, founder cards, toast notifications, command palette, theme toggle, loading/error states and workflow demonstration. The interface also includes motion and reduced-motion handling. Feature claims should be reviewed against the live site before a presentation.

## Matching methodology

The current matching implementation is a transparent weighted keyword/token-overlap heuristic with a small synonym/canonicalisation layer. It is **not semantic embedding search and does not use an LLM to calculate scores**.

| Signal | Default weight |
|---|---:|
| Skills | 30% |
| Industry | 20% |
| Projects / experience | 20% |
| Company / product | 15% |
| Role | 10% |
| Location | 5% |
| **Total** | **100%** |

Weights are normalised before scoring. The score is a relevance signal between a profile and a directory record. It is not a hiring probability, a prediction of selection or a measure of founder interest.

## Data sourcing and verification

Each researched company/founder record should retain, where available:
- Company name, official website, industry and location.
- Founder name and role.
- Source URL for the specific claim.
- Research date or last-checked date.
- Verification status for each relevant field.
- Public email only when a credible source publishes it.

| Label | Meaning |
|---|---|
| `verified` | Confirmed from a current official source for that specific field. |
| `public` | Supported by a credible public directory, incubator, announcement or non-company source. |
| `inferred` | A cautious inference; visibly labelled and never presented as confirmed fact. |
| `unverified` | Not sufficiently supported; retained only as a research lead. |

A verified company website does not automatically verify every founder, title or email. Email syntax and DNS/MX checks do not prove that a specific mailbox exists or will accept a message.

### Dataset status

The repository's `data/README.md` describes `data/startups.json` as **10 startups and 16 founders**, including 5 startups / 11 founders researched on 6 December 2026 and the remaining entries as unverified starter records. It also says no emails are included in that bundled seed file.

Any separately prepared 70-record research CSV is a distinct external dataset and should not be described as part of the live application's directory until it has been imported and the resulting database count has been checked. Do not describe a public listing as independent mailbox verification.

## Responsible email research

1. Discover a company from its official site or a credible public directory.
2. Confirm the company identity and relevant founder information.
3. Record an email only when a credible public business source publishes it.
4. Save the exact source URL and research date.
5. Run syntax and optional DNS/MX checks without overstating what they prove.
6. Draft a message only from known profile and directory fields.
7. Keep the user in control of review and any real communication.

Guessed email patterns are not treated as verified contacts. LinkedIn scraping and purchased contact lists are outside the intended approach.

## Technology stack

The following technologies are based on the current repository's `package.json`, `.env.example`, application source and workflow configuration.

| Layer | Technology | Role |
|---|---|---|
| Full-stack framework | **Next.js 15** (App Router) | Pages, layouts and server-side API routes |
| UI library | **React 19** | Interactive user interface |
| Language | **TypeScript 5.7** | Typed application code |
| Styling | **Tailwind CSS 3.4**, PostCSS, Autoprefixer | Responsive UI styling |
| Icons | **Lucide React** | Interface icon system |
| Backend platform | **Supabase** | Managed backend services |
| Database | **PostgreSQL (Supabase)** | Profiles, startup/founder directory and activity data |
| Authentication | **Supabase Auth**, `@supabase/ssr`, `@supabase/supabase-js` | Auth and server/client session integration |
| File storage | **Supabase Storage** | Resume file storage with access controls |
| PDF parsing | **pdf-parse 1.x** | Resume text extraction |
| AI assistance | **Ollama** (optional; example model `llama3.2:3b`) | Local email-drafting assistance |
| Email provider | **Resend API** | Optional test-send provider |
| Validation | **Zod** (project validation) | Request and data validation helpers |
| Styling utilities | **clsx** | Conditional class names |
| Testing | **Node.js test runner** | Unit tests using Node's built-in test API |
| Runtime | **Node.js 20.9+** | Local and production runtime |
| Package manager | **npm** | Dependency installation and scripts |
| CI/CD checks | **GitHub Actions** | Lint, type-check, tests and build on push/PR |
| Hosting | **Vercel** | Production hosting target |
| Container option | **Docker / Docker Compose** | Self-hosting app and local Ollama |

Ollama is optional. The deterministic email template is the fallback, and the matching engine is ordinary application logic rather than LLM scoring.

## Architecture

Azeel Reach is a single Next.js App Router application rather than a microservice system.

```mermaid
flowchart TB
    USER["User / Browser"] --> NEXT["Next.js 15 + React 19"]
    NEXT --> PAGES["App pages and components"]
    NEXT --> API["Server API routes"]
    PAGES --> REPO["Repository / application state"]
    REPO --> DEMO["Demo mode"]
    REPO --> SUPA["Supabase"]
    SUPA --> PG["PostgreSQL"]
    SUPA --> AUTH["Supabase Auth"]
    SUPA --> STORAGE["Private resume storage"]
    API --> PDF["PDF text extraction<br/>pdf-parse"]
    API --> MATCH["Matching and profile logic"]
    API --> EMAIL["Email draft generation"]
    EMAIL --> OLLAMA["Optional Ollama"]
    EMAIL --> TEMPLATE["Deterministic template fallback"]
    API --> SEND["Test-send safety guard"]
    SEND --> RESEND["Optional Resend provider<br/>User's own verified address only"]
    DATA["Seed JSON / CSV import"] --> DIRECTORY["Startup and founder directory"]
    DIRECTORY --> SUPA
```

- **Presentation layer:** onboarding, profile, startup/founder discovery, matching, composition, review and tracking.
- **API layer:** authentication-aware operations, resume parsing, draft generation, test-send and verification endpoints.
- **Persistence:** Supabase in connected mode; local demo behaviour for trying the product without configuring a Supabase project.
- **Business logic:** matching, connection detection, CSV processing, email templates and demo-safety checks in `lib/`.
- **Database:** migrations under `supabase/migrations/`; RLS checks under `supabase/tests/`.

Review and test RLS and production access policies against a live Supabase project before handling real user data.

## Run locally

### Prerequisites

- Node.js **20.9 or newer** (Node.js 22 LTS recommended).
- npm.
- Git.
- A Supabase project for hosted authentication and persistent data.
- Ollama only if you want local AI-assisted drafting.
- Resend API key only if you want to test provider-backed email sending.

Check your environment:

```bash
node -v
npm -v
git --version
```

### 1. Clone the repository

```bash
git clone https://github.com/alokxyadav/azeel-reach.git
cd azeel-reach
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the local environment

```bash
cp .env.example .env.local
```

For a local demo, leave the Supabase values blank. The environment example is the authoritative list of supported variables.

### 4. Start the application

```bash
npm run dev
```

Open **http://localhost:3000** and select the demo-mode option if prompted.

### 5. Optional: connect Supabase

1. Create a project at [Supabase](https://supabase.com/).
2. Apply migrations in order from `supabase/migrations/` using the Supabase SQL Editor or the Supabase CLI workflow.
3. Add the Supabase Project URL and anon key to `.env.local`.
4. Add the service-role key only for server-side tasks that require it. Never expose it to browser code.
5. Configure the local auth site URL and callback/redirect URLs in Supabase Auth.
6. Configure Google OAuth in Supabase only if you plan to test Google sign-in.

Example:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 6. Optional: configure Ollama

Install [Ollama](https://ollama.com/), then:

```bash
ollama pull llama3.2:3b
```

Set:

```dotenv
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
```

If Ollama is unavailable, the template fallback should be used.

### 7. Optional: configure Resend test-send

Set `RESEND_API_KEY` and `RESEND_FROM` in `.env.local` only if you intend to test provider-backed sending. Keep `DEMO_MODE=true` for an assignment/demo environment. The recipient guard should continue to restrict the flow to the signed-in user's own verified address.

Without a provider key, the API returns a simulated status and does not send anything.

### 8. Run quality checks

The scripts are defined in `package.json`:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Or run the combined validation command:

```bash
npm run check
```

The test command uses Node's built-in test runner with TypeScript type stripping, so use a supported Node.js version as specified in `package.json`.

## Environment variables

Use `.env.example` as the source of truth.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key; RLS must protect database rows |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only administrative operations; never expose publicly |
| `NEXT_PUBLIC_SITE_URL` | Local/production site URL |
| `OLLAMA_URL` | Optional Ollama endpoint |
| `OLLAMA_MODEL` | Optional local model name |
| `RESEND_API_KEY` | Optional email provider key |
| `RESEND_FROM` | Sender identity configured in Resend |

Do not commit `.env.local`, API tokens, service-role keys or provider credentials.

## Available npm scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the built application |
| `npm run lint` | Run the configured Next.js lint command |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run unit tests with Node's test runner |
| `npm run seed -- file.csv\|json` | Seed supported JSON/CSV input into Supabase |
| `npm run preflight` | Run local environment/preflight checks |
| `npm run preflight:prod` | Run stricter production preflight checks |
| `npm run audit:prod` | Run npm production dependency audit |
| `npm run check` | Run preflight, lint, type-check, tests and build |

## Data import

The application supports importing startup data from a CSV or JSON file through the documented import/seed flow. Review the expected schema and source requirements before importing. The repository's current `data/startups.json` is the seed file; `data/template.csv` is the CSV template.

For the live directory, verify the import completed and query the database count before stating the number of available startups.

## Deploy to Vercel

The supplied live URL is:

**https://azeel-reach.vercel.app/**

For future deployments:

1. Import `alokxyadav/azeel-reach` into [Vercel](https://vercel.com/).
2. Confirm Next.js is detected as the framework.
3. Add the necessary environment variables under **Project → Settings → Environment Variables**.
4. Configure the production Supabase URL, Auth callback/redirect allowlist and Google OAuth settings if enabled.
5. Deploy the `main` branch.
6. Open the production domain and manually verify sign-in, onboarding, resume parsing, directory discovery, matching, drafting and the test-send restriction.
7. Check the health endpoint: `https://azeel-reach.vercel.app/api/health`.

A local Ollama process is not automatically accessible from a Vercel deployment. For hosted production, either configure a secure reachable model endpoint or use the deterministic email-template fallback.

Vercel generates deployment URLs for successful deployments; use the actual production domain shown in the Vercel project dashboard and deployment details. See [Vercel deployment URLs](https://vercel.com/docs/deployments/generated-urls).

## Docker (self-hosted option)

The repository includes a `Dockerfile` and `docker-compose.yml` for an app + Ollama self-hosted setup.

```bash
cp .env.example .env
# Fill required environment variables in .env as needed.
docker compose up -d --build
docker compose exec ollama ollama pull llama3.2:3b
```

Open **http://localhost:3000**. The application health endpoint is `/api/health`.

## CI and code quality

GitHub Actions is configured in `.github/workflows/ci.yml`. On pushes to `main` and pull requests, the workflow installs dependencies and runs:
- ESLint
- TypeScript type-check
- Unit tests
- Next.js production build
- Production dependency audit (configured as non-blocking)

Check the [GitHub Actions page](https://github.com/alokxyadav/azeel-reach/actions) for the latest workflow status. A workflow being configured does not mean it has passed; report the latest actual status when presenting the project.

## Testing and honest status

The repository contains unit tests under `tests/`, including core logic and import-related tests. Use `npm test` and `npm run check` on the exact commit you intend to submit.

A passing unit test suite does not prove that every UI route, Supabase integration, Google OAuth flow, storage policy, Ollama request or production email operation works end to end. Manually test those flows in the live app and report only what you have actually exercised.

The live health endpoint is useful for liveness and dependency indicators. It does not replace functional testing.

## Security and privacy principles

- Keep service-role credentials and email provider keys server-side.
- Enforce authentication and authorisation on protected API routes.
- Use Supabase RLS for user-owned records and private resumes.
- Validate uploaded files before parsing.
- Rate-limit sensitive endpoints.
- Restrict demo/test-send to the user's own verified address.
- Clearly distinguish simulated sending, provider acceptance and confirmed delivery.
- Provide accurate privacy, consent and account-deletion information before production launch.

## Known limitations and roadmap

### Current limitations
- The bundled startup dataset is a small initial sample, not a comprehensive Indian startup database.
- Publicly listed email addresses are not proof of mailbox deliverability.
- Keyword-based matching is less context-aware than semantic retrieval.
- Ollama requires a running local or hosted model endpoint.
- Unit tests do not replace browser-based end-to-end tests.
- Production readiness requires real checks of RLS, storage, auth redirects, provider configuration and deployment settings.

### Roadmap
1. **Data quality:** source review queue, field-level evidence, freshness checks, duplicate detection and founder correction/opt-out.
2. **Better discovery:** evaluate semantic matching against a labelled test set before adding embeddings.
3. **Safer outreach:** user-authorised mailbox integration with per-message review and sending limits.
4. **Reliability:** browser E2E tests, stronger production rate limiting, security headers, monitoring and deployment checks.
5. **Institutional workflows:** placement-cell and incubator workspaces with role-based access and audit history.

**Long-term direction:** a trusted opportunity-discovery platform for students and early-career professionals in India, built around relevant matches, transparent evidence and respectful outreach.

---

**Azeel Reach · Azeel Technologies**  
*Find the right startups. Reach the right people.*
