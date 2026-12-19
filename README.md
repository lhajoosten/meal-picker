# meal-picker

Full-stack TypeScript web application for browsing menus, placing meal orders, and managing production demand. Built with [TanStack Start](https://tanstack.com/start) and organized as vertical slices.

## Stack

- **Framework**: TanStack Start + TanStack Router (SSR + Vite)
- **UI & Styling**: React 19, Tailwind CSS v4
- **Data & Forms**: TanStack Query, TanStack Form, TanStack Table, Zod
- **Testing**: Playwright (E2E, Chromium), Vitest (`happy-dom`) + MSW
- **Quality**: Oxlint, Oxfmt, TypeScript (`tsc --noEmit`), dependency-cruiser

## Project structure

```text
src/
├── routes/              # Thin route files (TanStack Router)
├── features/            # Vertical slices (one folder per domain)
│   └── <slice>/
│       ├── <slice>.schema.ts    # Zod schemas & types
│       ├── <slice>.server.ts    # Server functions & data access
│       ├── <slice>.queries.ts   # TanStack Query options / hooks
│       ├── components/          # Slice-specific UI
│       └── index.ts             # Public barrel for cross-slice imports
├── components/ui/       # Shared presentational UI primitives
├── lib/                 # Shared utilities
├── server/              # Server-only infrastructure (env, DB, auth)
└── test/                # Vitest + MSW setup
e2e/                     # Playwright E2E tests
docs/case/               # Product case & domain documentation
```

## Getting started

Requires Node.js and `pnpm`.

```bash
pnpm install
pnpm dev
```

The app runs at `http://localhost:3000`.

For Playwright E2E tests, install Chromium once:

```bash
pnpm exec playwright install chromium
```

## Scripts

| Command                  | Description                                               |
| ------------------------ | --------------------------------------------------------- |
| `pnpm dev`               | Start development server on port 3000                     |
| `pnpm build`             | Build client and SSR production bundles                   |
| `pnpm run build:analyze` | Build with Rollup bundle visualizer (`dist/stats.html`)   |
| `pnpm run typecheck`     | Run `tsc --noEmit`                                        |
| `pnpm run lint`          | Run `oxlint`                                              |
| `pnpm run format`        | Format files with `oxfmt`                                 |
| `pnpm run format:check`  | Check formatting without writing                          |
| `pnpm run deps:check`    | Check module boundaries with `dependency-cruiser`         |
| `pnpm test`              | Run Vitest tests once                                     |
| `pnpm run test:watch`    | Run Vitest in watch mode                                  |
| `pnpm run test:e2e`      | Run Playwright E2E tests                                  |
| `pnpm run check`         | Run format check, lint, typecheck, deps check, and Vitest |

## Documentation

- Product & domain docs: [docs/case/README.md](./docs/case/README.md)
- Contributing guidelines: [CONTRIBUTING.md](./CONTRIBUTING.md)
- AI/agent conventions: [AGENTS.md](./AGENTS.md)
- Security policy: [SECURITY.md](./SECURITY.md)
