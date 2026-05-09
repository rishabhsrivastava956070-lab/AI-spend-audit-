# Credex AI Spend Audit

A production-style Next.js SaaS app for auditing startup AI tool spend. Users enter AI subscriptions, receive deterministic savings recommendations, get an AI-written founder summary, capture the report by email, and share an anonymous public report.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS and shadcn-style reusable UI primitives
- Zod, React Hook Form, Zustand
- Supabase for audits, leads, and public report IDs
- Anthropic for summaries with a safe fallback
- Resend for transactional email
- Vitest for audit engine tests

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set the production secrets there. The app still runs without Supabase, Anthropic, or Resend; persistence, AI summaries, and emails gracefully fall back.

## Deployment

1. Create Supabase tables with `supabase.sql`.
2. Add environment variables in Vercel.
3. Deploy the repo to Vercel.
4. Set `NEXT_PUBLIC_APP_URL` to the production URL.

## Abuse Prevention

The app uses a lightweight in-memory rate limiter on audit and lead API routes, plus a honeypot field on the lead form. For a single-server internship deployment this is simple and transparent. For larger production traffic, replace it with Redis or Vercel KV so limits are shared across instances.
