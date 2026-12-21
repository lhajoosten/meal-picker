# meal-picker

Full-stack TypeScript web application for browsing menus, placing meal orders, and managing production demand. Built with [TanStack Start](https://tanstack.com/start) and organized as vertical slices.

## Stack

- **Framework**: TanStack Start + TanStack Router (SSR + Vite)
- **UI & Styling**: React 19, React Aria Components, Tailwind CSS v4, Storybook
- **Data & Forms**: TanStack Query, TanStack Form, TanStack Table, Zod
- **Database**: PostgreSQL, Drizzle ORM, Postgres.js, Drizzle Kit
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

The local development server runs at `http://localhost:3000`. For the Docker
Compose app profile, use `http://localhost:8080` instead.

## Docker

Start PostgreSQL for local development with `docker compose up -d db`. The
database uses a named volume and local-only credentials (`mealpickeradmin` /
`mealpickeradminpassword`).

For host-based development, copy `.env.example` to `.env` if you have not
created it yet. The example uses the local Docker connection URL:

```dotenv
DATABASE_URL=postgres://mealpickeradmin:mealpickeradminpassword@localhost:5432/meal_picker
```

Generate SQL migrations after changing `src/server/db/schema.ts`, then apply
pending migrations to the running database:

```bash
pnpm run db:generate
pnpm run db:migrate
```

Commit the generated SQL and migration metadata in `drizzle/` together with
schema changes. Migration commands load `.env` when present, and explicitly
set environment variables take precedence. The Docker app profile provides
its own database URL inside the container.

To run the production build in containers, including the Nginx reverse proxy,
use:

```bash
docker compose --profile app up --build
```

Open `http://localhost:8080`. The app profile starts PostgreSQL, the
server-rendered TanStack Start app, and Nginx. Nginx serves the built assets
with long-lived caching and proxies page requests to the app. In this setup,
TLS is expected to terminate at a trusted ingress; configure TLS and HSTS at
that ingress or mount certificates and add a TLS server block when terminating
TLS directly in Nginx. The database credentials are for local development only.

For Playwright E2E tests, install Chromium once:

```bash
pnpm exec playwright install chromium
```

## Owner setup and authentication

After applying the database migrations, configure `AUTH_ORIGIN` to the exact
browser origin, including its port when applicable. Use `http://localhost:3000`
for host development. The local Compose app profile defaults to
`http://localhost:8080` and uses `AUTH_COMPOSE_ORIGIN` to override that origin.
Use an HTTPS origin for deployed instances. The relying party ID is the origin's
hostname, so changing hostnames requires a new passkey enrollment strategy.

Generate a high-entropy setup secret with `openssl rand -hex 32` and configure
it as `AUTH_SETUP_SECRET` in the server environment (or the local `.env`). Visit
`/admin` to start owner setup. Enter the secret and choose a passkey on a trusted
device. Setup creates the administrator and signs them in. A persistent installation
record closes setup after the first successful registration. Remove the setup
secret from the environment after registration.

The owner signs in at `/sign-in` using their discoverable passkey. Sessions expire
12 hours after authentication and are revoked when signing out. PostgreSQL stores
only SHA-256 digests of session bearer tokens. Passkey challenges expire after
five minutes and can be consumed only once. The server checks the current account
role, active status, and session expiry on protected requests.

Use `adminMiddleware` on administrative server functions and `requireAdminRoute`
in the `beforeLoad` of administrative routes. Browser route guards complement
server-side authorization. Keep admin data behind protected server functions.

The core auth flows include first-run enrollment and passkey sign-in. Account
recovery and additional credential management will require their own enrollment
and identity-verification flows.

### Auth integration and browser tests

Start a local PostgreSQL instance and specify a connection with permission to
create databases. The test runner creates a uniquely named test database,
applies the application migrations, runs Chromium with a virtual authenticator,
and drops its own database at the end of the run.

```bash
AUTH_TEST_DATABASE_URL=postgres://mealpickeradmin:mealpickeradminpassword@localhost:5432/meal_picker pnpm run test:auth
```

Run `pnpm run test:auth:production` with the same environment variable to build the
production server and exercise owner setup, sign-out, sign-in and secure session
cookies against the actual Nitro output.

## Development notifications

Order confirmation queues a notification in the same PostgreSQL transaction.
Start PostgreSQL and apply migrations before running the separate worker:

```bash
pnpm run db:migrate
pnpm run build:worker
pnpm run worker:notifications
```

The development transport prints the message preview and stable delivery ID
without printing the recipient email address. Run
`pnpm run worker:notifications --once` to process at most one available
notification and exit. Stop a running worker with Ctrl+C. Multiple workers can safely claim distinct pending
notifications. Production processes require a real delivery adapter, which is
tracked with Azure deployment in issue #11.

## Scripts

| Command                         | Description                                               |
| ------------------------------- | --------------------------------------------------------- |
| `pnpm dev`                      | Start development server on port 3000                     |
| `pnpm build`                    | Build client and SSR production bundles                   |
| `pnpm run build:analyze`        | Build with Rollup bundle visualizer (`dist/stats.html`)   |
| `pnpm run typecheck`            | Run `tsc --noEmit`                                        |
| `pnpm run lint`                 | Run `oxlint`                                              |
| `pnpm run format`               | Format files with `oxfmt`                                 |
| `pnpm run format:check`         | Check formatting without writing                          |
| `pnpm run deps:check`           | Check module boundaries with `dependency-cruiser`         |
| `pnpm test`                     | Run Vitest tests once                                     |
| `pnpm storybook`                | Start the live component catalog on port 6006             |
| `pnpm run build-storybook`      | Build the static Storybook catalog                        |
| `pnpm run test:watch`           | Run Vitest in watch mode                                  |
| `pnpm run test:e2e`             | Run Playwright E2E tests                                  |
| `pnpm run test:auth`            | Run PostgreSQL-backed passkey and session browser tests   |
| `pnpm run test:auth:production` | Build and test authentication on the production server    |
| `pnpm run db:generate`          | Generate SQL migrations from the Drizzle schema           |
| `pnpm run db:migrate`           | Apply pending SQL migrations to PostgreSQL                |
| `pnpm run check`                | Run format check, lint, typecheck, deps check, and Vitest |

Lint Gate runs source and architecture analysis in CI using the pinned pnpm
dependencies. Keep the module boundary rules and resolver options in
`.dependency-cruiser.ts` and `.lint-gate/policy.json` aligned when changing them.

## Documentation

- Product & domain docs: [docs/case/README.md](./docs/case/README.md)
- Contributing guidelines: [CONTRIBUTING.md](./CONTRIBUTING.md)
- AI/agent conventions: [AGENTS.md](./AGENTS.md)
- Security policy: [SECURITY.md](./SECURITY.md)
