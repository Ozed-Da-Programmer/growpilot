# Zero-budget deployment guide (for real production use)

## Important correction

Earlier guidance in this project pointed you at Vercel's free Hobby tier.
That was wrong for what you're actually doing: **Vercel's Hobby plan Terms of
Service explicitly prohibit commercial use** — the moment this app takes a
payment or runs as a paid product, it's in violation, and Vercel actively
suspends projects it catches doing this. It's not a gray area.

**Use Netlify's free tier instead** — its Free plan terms explicitly permit
commercial use (a real paid SaaS), within generous monthly usage credits.
This is the one correction that matters before you launch; everything else
below still holds.

## Full cost breakdown

| Service | Cost | Notes |
|---|---|---|
| Netlify | $0 | Free plan explicitly allows commercial/paid projects, unlike Vercel Hobby. 300 credits/month included — plenty for an early-stage launch. |
| Supabase | $0 | Free tier: 500MB DB, auth, storage. No card required. |
| NOWPayments | $0 to set up | Sandbox is free forever. Live mode only takes a % fee *when a real customer pays*. |
| Google Gemini API | $0 | Free tier via Google AI Studio: no card, no expiration. See the tradeoff below. |

**The one real tradeoff for $0**, worth restating since this is now going to
real customers: on Gemini's free tier, Google's terms allow them to use your
API inputs/outputs to improve their products. This app sends customers'
business CSV data to the model, so that data isn't fully private on the free
tier. My honest recommendation: launch this way, disclose it plainly in your
Privacy Policy (this is normal and legal — plenty of bootstrapped AI SaaS
products do exactly this and say so), and flip on Gemini billing — still
pay-per-use, no subscription, funded by your first Pro subscriber's $9.99 —
the day you get your first paying customer. That's not a compromise on
quality; it's just sequencing the one unavoidable cost to the moment revenue
exists to cover it.

## Steps

1. **GitHub** (free): create a repo, upload the `growthpilot-ai` folder contents.
   No terminal needed — GitHub's web upload works, or press `.` on the repo
   page for a free browser-based VS Code (github.dev) if you need to edit anything.

2. **Supabase** (supabase.com, free, no card): new project → SQL Editor → run
   `supabase/migrations/0001_init.sql`, then `0002_storage.sql`. Copy the
   Project URL, anon key, and service_role key from Settings → API.

3. **NOWPayments** (nowpayments.io): get **Sandbox** API key + IPN secret first.
   Get live keys only once you're ready to accept real payments.

4. **Google AI Studio** (aistudio.google.com): sign in with a Google account →
   "Get API key." No billing setup required.

5. **Deploy to Netlify** (netlify.com, free plan):
   - "Add new site" → "Import an existing project" → connect the GitHub repo.
   - Netlify auto-detects Next.js via `netlify.toml` (already included).
   - Site settings → Environment variables → add everything from `.env.example`
     with your real values. Set `APP_ENV=testing` first, verify the NOWPayments
     sandbox flow end-to-end, then switch to `production`.
   - Deploy — you get a live `.netlify.app` URL immediately, and can attach a
     custom domain for free.

## The one code difference: the cron job

`vercel.json` (Vercel-specific cron syntax) won't do anything on Netlify.
Rather than write a Netlify-specific scheduled function — which would lock
the code to one platform again — use a free, platform-agnostic scheduler:

1. Sign up at **cron-job.org** (free, no card).
2. Create a job that sends a `GET` request once a day to:
   `https://<your-site>.netlify.app/api/cron/downgrade-expired`
   with header `Authorization: Bearer <your CRON_SECRET>`.

This hits the same protected endpoint already in the code
(`src/app/api/cron/downgrade-expired/route.ts`) and works identically whether
you're on Netlify, Vercel Pro, or anywhere else — no vendor lock-in on
something as small as a daily cleanup job.

## After it's live

I don't have a way to actually run or test-deploy this from here, so the
real-world check is on you: deploy it, click through the signup → upload →
report → upgrade flow yourself with the NOWPayments sandbox, and paste back
any error you hit. I still have this project and can keep fixing files and
handing you an updated zip.
