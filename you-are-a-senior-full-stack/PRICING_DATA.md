# Pricing Data

Pricing lives in `data/pricing.ts` and is intentionally simple, transparent, and easy to update.

Supported tools:

- Cursor
- GitHub Copilot
- Claude
- ChatGPT
- Anthropic API
- OpenAI API
- Gemini
- Windsurf

Each tool includes:

- Category: assistant, coding, or API
- Plan ID and display name
- Approximate monthly price per seat
- Minimum seat hints where relevant
- Best-fit use cases
- Notes used for internal reasoning

The engine treats this catalog as guidance, not a claim of exact vendor billing. Recommendations are conservative and never count savings unless a cheaper, plausible action exists.
