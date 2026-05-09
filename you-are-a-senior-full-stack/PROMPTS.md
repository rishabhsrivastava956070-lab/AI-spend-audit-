# Prompts

The AI summary uses Anthropic with a narrow prompt:

```text
You write concise, founder-friendly SaaS audit summaries. Do not invent savings. Mention the deterministic savings total only.
```

User content includes:

- Monthly spend
- Monthly savings
- Primary use case
- Team size
- Deterministic recommendations

The summary must be about 100 words, practical, and non-generic. If Anthropic fails, times out, rate limits, or returns malformed content, the app uses a deterministic fallback summary.

AI is intentionally excluded from savings calculations.
