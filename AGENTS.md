# AGENTS.md

Guidelines for AI coding agents working in `meal-picker`.

## Stack & commands

- **Runtime**: TanStack Start + TanStack Router (React 19, Vite, Tailwind CSS v4), TypeScript, `pnpm`.
- **Checks**:
  - `pnpm run format:check` — Oxfmt
  - `pnpm run lint` — Oxlint (`.oxlintrc.json`)
  - `pnpm run typecheck` — `tsc --noEmit`
  - `pnpm run deps:check` — `depcruise --config .dependency-cruiser.ts src`
  - `pnpm test` — Vitest (`happy-dom`, MSW setup in `src/test/setup.ts`)
  - `pnpm run test:e2e` — Playwright (Chromium, `e2e/`)
  - `pnpm run build` — production client + SSR build
  - `pnpm run check` — runs format check, lint, typecheck, deps check, and Vitest

## Architecture rules

- Use **vertical slices** under `src/features/<slice>/` (`*.schema.ts`, `*.server.ts`, `*.queries.ts`, `components/`, `index.ts`).
- Keep `src/routes/` thin: compose feature exports and loaders without embedding domain logic.
- Respect `.dependency-cruiser.ts`:
  - No circular imports.
  - Only import another feature via its `index.ts`.
  - Never import `src/server/*` from UI components.
- Validate external inputs (forms, server functions, env vars) with Zod.
- Keep `verbatimModuleSyntax` disabled in `tsconfig.json` (TanStack Start warns it can leak server bundles into client bundles).
- Do not hand-edit generated files such as `src/routeTree.gen.ts`.

## Testing expectations

- Prefer **Playwright E2E** and **Vitest integration tests** over trivial unit tests.
- Only add unit tests for non-trivial pure logic with meaningful edge cases.
- Run the smallest relevant check command for changes, and verify builds/tests pass before finishing.
