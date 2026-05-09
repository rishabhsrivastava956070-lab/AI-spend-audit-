# Architecture

Credex separates UI, business rules, AI, database, and email concerns so the deterministic savings engine can be tested independently.

```mermaid
flowchart TD
  A["Homepage form"] --> B["React Hook Form + Zod"]
  B --> C["POST /api/audits"]
  C --> D["Deterministic audit engine"]
  D --> E["Anthropic summary service"]
  E --> F["Supabase audit storage"]
  F --> G["/audit/[id] public report"]
  G --> H["Lead capture form"]
  H --> I["POST /api/leads"]
  I --> J["Supabase leads"]
  I --> K["Resend email"]
```

## Key Decisions

- Savings calculations are deterministic and live in `lib/audit/engine.ts`.
- Pricing and plan metadata live in `data/pricing.ts`, making the engine extensible without UI changes.
- The AI summary service never calculates savings. It receives already computed totals and recommendations.
- Public reports store anonymous spend analysis only. Lead email and company are stored separately in `leads`.
- Supabase is optional during local development to keep the app easy to review.

## Folder Structure

- `app`: routes, API endpoints, metadata
- `components`: product UI and shadcn-style primitives
- `data`: pricing catalog
- `hooks`: Zustand state
- `lib`: validation, rate limiting, audit engine
- `services`: AI, Supabase, email integrations
- `tests`: Vitest coverage for business logic
- `types`: shared TypeScript contracts
- `utils`: formatting and class helpers

## Production Hardening Ideas

- Move rate limiting to Redis or Vercel KV.
- Add request logging and audit creation telemetry.
- Add Supabase RLS policies that only expose public report fields through a view.
- Add model routing options for OpenAI fallback.
- Add screenshot-ready OG image generation for each report.
