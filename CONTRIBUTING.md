# Contributing to meal-picker

Thank you for contributing! This guide covers our architecture conventions, testing approach, and checks.

## Architecture: vertical slices

Keep routes in `src/routes/` thin and organize domain logic by feature under `src/features/<slice>/`:

- `<slice>.schema.ts` — Zod schemas and shared types
- `<slice>.server.ts` — server functions (`createServerFn`) and data access
- `<slice>.queries.ts` — TanStack Query options and hooks
- `components/` — slice-specific React components
- `index.ts` — the slice's public API

Boundaries are enforced by `.dependency-cruiser.ts`:

- No circular dependencies
- Cross-feature imports must go through the target feature's `index.ts`
- UI components must not import from `src/server/` directly

## Testing philosophy

We prioritize **E2E and integration tests** over unit tests:

- **Playwright (`e2e/`)**: cover real end-to-end user journeys (routing, SSR, forms, state, and business outcomes).
- **Vitest (`src/**/*.test.{ts,tsx}`)**: focus on integration tests for server logic and complex UI interactions, plus unit tests only for genuinely tricky pure logic.

## Before opening a PR

Run the full check suite:

```bash
pnpm run check
pnpm run build
pnpm run test:e2e
```

Make sure changes stay scoped, formatted with `oxfmt`, and free of lint, type, or dependency-cruiser errors.
