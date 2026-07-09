# GrowthPilot AI — Full MVP Build

All 8 modules from the build spec are implemented as real Next.js 14 (App Router)
code. This is a complete, wired-together codebase — not a mockup — but it has
never been run, because it needs your live credentials to do anything (see
**Setup** below).

## Module status

| # | Module | What's included |
|---|--------|------------------|
| 1 | Project setup, folder architecture, DB schema | `src/lib/config/env.ts`, `supabase/migrations/0001_init.sql` |
| 2 | Landing page | Hero, Features, Pricing, FAQ, CTA, Navbar, Footer, JSON-LD, `robots.ts`/`sitemap.ts` |
| 3 | Auth + dashboard shell | Register/login/forgot-password, Supabase SSR clients, protected layout, sidebar, topbar |
| 4 | Upload + AI analysis | Dropzone UI, `/api/upload`, `/api/analyze`, Claude prompt + strict JSON validation, 200-row cap, free-plan enforcement |
| 5 | Business Score, charts, reports, PDF | Recharts gauge/line/pie/bar, report detail page, locked-blur overlay, report history, `@react-pdf/renderer` export |
| 6 | NOWPayments billing | Invoice creation, HMAC-SHA512 webhook verification, duplicate-processing guard, subscription activation, billing page, expiry cron |
| 7 | Admin panel | Server-side role gate, overview stats, users (search + deactivate), subscriptions, payments, reports, activity logs |
| 8 | Security, SEO, performance | Security headers/CSP, rate limiting, RLS everywhere, storage bucket policies, error boundaries, generic auth errors, structured data |

## What's genuinely production-shaped vs. what to review

**Solid as-is:**
- RLS policies + service-role separation (`lib/supabase/admin.ts` is the only
  thing that bypasses RLS, and it's server-only)
- Webhook signature verification + duplicate-processing guard in `/api/payments/webhook`
- `APP_ENV` switching — flip one variable, sandbox to live NOWPayments with zero code changes
- Free-plan enforcement (`lib/plan/limits.ts`) is centralized, not scattered across routes

**Needs your judgment before shipping:**
- `lib/utils/rate-limit.ts` is in-memory — fine for one Vercel region, replace with
  Upstash/Redis before scaling to multiple regions or serious traffic
- Privacy/Terms pages are placeholders — real legal copy needed
- The prompt in `lib/ai/prompts.ts` is a strong starting point but will want tuning
  once you're seeing real CSVs come through
- Gemini's free tier may use your API inputs/outputs to improve Google's models —
  fine for building/testing, worth revisiting once real customer data is involved
- No automated tests yet — worth adding before this handles real payments

## Setup

This needs three real accounts before `npm run dev` does anything useful:

1. **Supabase** — create a project, run both files in `supabase/migrations/` in order
   (`0001_init.sql` then `0002_storage.sql`), copy the URL + anon key + service role key
   into `.env.local`
2. **NOWPayments** — sandbox account for testing, live account for production; the app
   picks the right one automatically based on `APP_ENV`
3. **Google AI Studio** — a free API key for `GEMINI_API_KEY` (no credit card, no cost — see DEPLOYMENT.md)

```bash
cp .env.example .env.local   # fill in real values
npm install
npm run dev
```

Best done from here in **Claude Code**, where you can install dependencies, run the
dev server, and iterate against your real Supabase project directly.

## Build verification (done in this session)

This build was actually compiled and typechecked, not just hand-written:

```
npm install        → 520 packages, 0 install errors
npm run build       → succeeds: all 27 routes compile and prerender
npx tsc --noEmit    → 0 type errors under strict mode
```

Six real bugs were found and fixed in the process (wrong file extension on a
JSX-containing route, a Buffer/BodyInit type mismatch, a leftover invalid
prop, two missing type annotations under strict mode, and a missing Suspense
boundary Next.js requires around `useSearchParams`). None of these would
have been caught without an actual build.

**One known, disclosed limitation:** `npm audit` flags 7 vulnerabilities
(2 low, 1 moderate, 4 high) in Next.js 14.2.x and its transitive deps. We're
already on the latest 14.2.x patch (14.2.35) — fully resolving them requires
a major-version jump to Next 15/16, which is a breaking change across the
App Router APIs this project uses. That's a deliberate, disclosed tradeoff:
upgrading blind here risked breaking the verified build above. Worth
revisiting as a dedicated upgrade task once the app is live, not silently
forced through in a rebuild.

**What "verified" does and doesn't mean:** the app compiles correctly and
every route builds — that's real and checked. What's *not* verified, because
it requires live credentials this sandbox doesn't have, is runtime behavior
against real Supabase/NOWPayments/Gemini services (actual signups, actual
webhook deliveries, actual AI responses). That part still needs your own
walkthrough once deployed.
