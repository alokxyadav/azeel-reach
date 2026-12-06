# How Azeel Reach relates to Mapped (mpped.com)

The Proofr brief asks for an **original** tool *inspired by* Mapped. This document records what was learned from Mapped's public landing page and what was deliberately not copied.

**Source of this analysis:** only Mapped's public marketing page (fetched 6 Dec 2026). I did not sign in or see its in-app screens, so anything beyond what the landing page shows is inferred, not observed.

## Workflow observed on Mapped's landing page -> what Azeel Reach does
| Mapped (as described on its landing page) | Azeel Reach implementation |
|---|---|
| 1. Upload resume, then answer a few personal questions (where you grew up, school, what you do outside school) | Onboarding: CV upload (PDF parsed, all fields editable) + an "About you" step (hometown, school, activities) |
| A "What Mapped read" panel separating facts from the resume vs. from your answers | `ReadPanel`: "From your CV and profile" / "From your answers", live-updating; empty means we don't have it |
| 2. People ranked by relevance and **common connections**, shown in a table with a Connection column | Discover table: Rank, Person, Role, Startup, Location, **Connection**, Fit; plus card view and "sort by most in common" |
| Connections such as shared school or sport drive the email hook | `lib/connections.ts` finds shared college/school/hometown/activities **only when the fact is on both your profile and the founder's sourced record**; the email template mentions a connection only then |
| 3. Emails generated in a queue ("your emails are generating"), then reviewed one by one beside the person's profile | `/review`: generate drafts for all saved founders with progress + cancel, then review with a person panel (background, education, why this match, source) |
| Edit, approve, send from your own mailbox, schedule send | Edit, **approve (records your review)**, **test-send to yourself only**. Real sending is disabled by the assignment rules and enforced server-side |
| Pipeline from first email to coffee chat, notes, analytics, follow-up/thank-you templates | Outreach tracker with manual statuses, notes, follow-up dates, pipeline analytics from your own records, and follow-up / thank-you email templates |

## Deliberately different
- **Market and data:** Mapped targets US investment-banking recruiting with a 20,000+ person directory. Azeel Reach targets Indian startups, with a small, honestly-labelled sample (10 unverified starter records) that you must research and grow. No claim is made about size.
- **No scraped profiles, photos or logos.** Founder records contain only sourced text fields; no images.
- **Branding, copy, layout and imagery are original.** Nothing was copied from Mapped, and no school or company logos are used. The landing-page demo uses fictional people and is labelled as such.
- **No "trusted by" claims, testimonials or user counts**, because there are no real users yet.
- **No payments or subscriptions**, and no bulk sending.
- **Stricter honesty on contact data:** emails only when published on a cited official page; guessed addresses never stored; syntax/MX never presented as proof.

## Known gaps relative to a mature product
No Gmail/Outlook mailbox integration, scheduled sending, calendar/coffee-chat booking, or reply detection (all conflict with the demo-mode rules or need OAuth scopes beyond this build). These are listed in METHODOLOGY.md section 9.

## Data note
Shared-connection matching is only as good as the researched `alma_mater` / `affinities` fields on founder records (see `data/template.csv`). The bundled seed has none, so connections will appear only after you add sourced data or enter your own demo records.
