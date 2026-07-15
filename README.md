# Tech Enable Solution — Learning Platform App

Real accounts (Supabase Auth), a real database (Supabase/Postgres), and real
subscription payments (Paystack). This is a separate app from your marketing
site — link to it from your site's "Log In" / "Sign Up" buttons once it's
deployed (e.g. `https://app.techenablesolution.com`).

Covers: signup/login, protected dashboard, course enrollment, and paid
subscription upgrades via Paystack Checkout. It's a solid, working foundation —
extend it with progress tracking, video, quizzes, and certificates using the
same patterns once this is live.

---

## 1. Create your Supabase project (database + auth)

1. Go to https://supabase.com → sign up (free) → **New project**.
2. Pick a name, a database password (save it somewhere safe), and a region close to your users.
3. Once the project is ready, go to **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this project, paste its full contents in, and click **Run**.
   This creates your tables (profiles, courses, enrollments, subscriptions) and seeds the course catalogue.
5. Go to **Project Settings → API**. Copy three values — you'll need them in step 4 below:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key (click "Reveal") → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — never put it in frontend code)
6. Go to **Authentication → Providers** and confirm **Email** is enabled (it is by default).
   Under **Authentication → URL Configuration**, you can turn off "Confirm email" while testing, so signups work instantly without needing to click an email link.

## 2. Create your Paystack account (payments)

1. Go to https://paystack.com → sign up (free). You can build and test everything in **test mode** before ever going live.
2. Go to **Settings → API Keys & Webhooks**. Copy the **Secret key** (starts `sk_test_...`) → `PAYSTACK_SECRET_KEY`, and the **Public key** (starts `pk_test_...`) → `PAYSTACK_PUBLIC_KEY`.
3. Go to **Plans → Create plan**. Create two recurring plans (one per subscription tier):
   - "Pro Learner" — ₦15,000, monthly interval → copy its **Plan code** (`PLN_...`) → `PAYSTACK_PRO_PLAN_CODE`
   - "All-Access" — ₦35,000, monthly interval → copy its **Plan code** → `PAYSTACK_ALLACCESS_PLAN_CODE`
4. You'll set up the webhook (step 5) *after* deploying, since Paystack needs a live URL to send events to.

## 3. Install and run locally

```bash
cd lms-app
npm install
cp .env.local.example .env.local
```

Open `.env.local` and fill in the Supabase and Paystack values from steps 1–2.
Leave `PAYSTACK_WEBHOOK_SECRET`-equivalent step blank for now — Paystack verifies webhooks with your secret key, so there's nothing extra to add until step 5.

```bash
npm run dev
```

Visit `http://localhost:3000`, sign up, and check your Supabase dashboard
(**Table Editor → profiles**) to confirm the account was really created.

## 4. Deploy to Vercel

Vercel is recommended — it's built by the makers of Next.js, has a generous
free tier, and deploys straight from a GitHub repo with zero server config.

1. Push this project to a new GitHub repository.
2. Go to https://vercel.com → sign up → **Add New Project** → import that repo.
3. In **Environment Variables**, add every value from your `.env.local`, plus:
   `NEXT_PUBLIC_SITE_URL` = your Vercel URL (e.g. `https://your-app.vercel.app`)
4. Click **Deploy**.

## 5. Connect the Paystack webhook (do this after deploying)

The webhook is what actually marks a subscription "active" after a successful
payment — without it, checkout will work but your database won't update.

1. In Paystack: **Settings → API Keys & Webhooks**.
2. Webhook URL: `https://your-app.vercel.app/api/webhook`
3. Save. Paystack automatically signs every webhook request with your **Secret key**
   (the same `PAYSTACK_SECRET_KEY` you already set) — there's no separate signing
   secret to copy, unlike some other providers.
4. Paystack will send these events, which the webhook handler already covers:
   `charge.success`, `subscription.create`, `subscription.disable`, `invoice.update`.

## 6. Test a real payment

Use Paystack's test card: `4084 0840 8408 4081`, any future expiry date, CVC `408`,
PIN `0000`, and OTP `123456` when prompted.
Go to your deployed app's Billing page, click a plan, complete checkout — you
should land back on the Billing page with the plan marked **active**, and see
a matching row in Supabase's `subscriptions` table.

When you're ready for real money, switch your Paystack keys from test mode to
live mode (same steps, live dashboard) and update the env vars in Vercel.

## Project structure

```
pages/
  index.js              landing (redirects to login/signup)
  login.js, signup.js    real Supabase auth
  dashboard/
    index.js            overview — real enrollment + subscription data
    courses.js          enroll writes a real database row
    billing.js           launches real Paystack Checkout
  api/
    checkout.js          initializes a Paystack transaction
    webhook.js            verified Paystack webhook, updates subscription status
supabase/schema.sql       run this once in the Supabase SQL editor
middleware.js              keeps auth session fresh, protects /dashboard/*
```

## What to build next

This foundation covers real login, real enrollment, and real payment. To
match everything from the original prototype (video progress, quizzes,
certificates, notifications), add tables for `lessons`, `lesson_progress`,
`quiz_attempts`, and `notifications` in `schema.sql`, following the same
pattern as `enrollments` — a table with RLS policies scoped to `auth.uid()`,
read/written from a dashboard page the same way `courses.js` does.
