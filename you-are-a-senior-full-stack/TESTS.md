# Tests

Run:

```bash
npm test
```

Coverage focuses on deterministic business logic:

- Downgrading ChatGPT Team for too-small teams
- Downgrading Cursor Business for solo developers
- Reconciling spend above catalog pricing
- Consolidating overlapping assistant subscriptions
- Avoiding fake savings for optimized stacks
- Tuning high API spend conservatively

The most important test target is `lib/audit/engine.ts` because incorrect savings would damage product trust.
