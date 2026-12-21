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

### Database transactions

Use `withTransaction` from `src/server/db/index.ts` at the server-side slice
operation boundary when multiple database operations must succeed atomically.
Repository functions participating in the operation accept an explicit
`Transaction` parameter and execute their queries through that handle. Pass
the same handle to each participating repository function, including reads
that depend on uncommitted writes. Await all transactional work before the
callback returns. A fulfilled callback commits and returns its result, while
a thrown error or rejected promise rolls back and propagates the failure.

Keep the transaction handle within the callback's lifetime. Compose repository
operations using the existing handle when a transaction is already active.
Use the handle's `tx.transaction(fn)` for an explicit savepoint if an inner
operation needs independent rollback. Its successful writes still belong to
the outer transaction and are committed only when that transaction commits.

The helper uses PostgreSQL's configured default isolation level unless an
operation supplies `isolationLevel` in the second argument. Select isolation,
conditional updates and row locks according to the invariant being protected.
For example, `withTransaction(fn, { isolationLevel: "serializable", retry: true })`
allows a replay-safe operation to retry serialization failures (`40001`) and
deadlocks (`40P01`). Retry is opt-in and limited to three total attempts with
backoff between transactions. Each attempt re-executes the full callback using
a new transaction. Recompute decisions from database reads within each attempt
and let database failures propagate. Constraint violations, application errors
and other database errors are returned to the caller without automatic retry.

Perform HTTP requests, email and other external I/O before opening the
transaction or after it successfully commits. When external delivery must
be reliable across failures, persist an outbox record inside the transaction
and process it separately after commit. A retryable callback must also avoid
other non-transactional side effects that could be repeated.

### Ordering consistency

Orders belong to one authenticated customer and one collection day. Online
and administrator-entered telephone orders share the same daily and meal
capacity counters. Every confirmation, edit, cancellation and administrative
capacity change locks the day row before changing counters. Edits check the
order version and use a persisted idempotency key. A reduction keeps the
original line snapshot and records cancelled quantities; added quantities
record the currently accepted price and meal details. All amounts use exact
integer cents. The deadline is 20:00 on the preceding day in Europe/Amsterdam.

The authenticated server functions derive ownership from the session; telephone
orders require an administrator and an active registered customer account.

### Transactional notifications

Insert an outbox record through `enqueueNotification` using the transaction
that accepts an order. The worker claims a record for 60 seconds, commits the
claim, calls the transport outside the transaction with a stable delivery ID,
and records the result only while its claim token still matches. Transport
adapters report sent, transient failure, permanent failure or uncertain
submission. Transient failures retry up to five total attempts with exponential
backoff. A final abandoned claim or ambiguous submission is marked uncertain
for explicit administrator recovery. Processing is at least once; future
production adapters must use the delivery ID and provider-supported
repeatability whenever possible. A sent state records transport acceptance,
while actual recipient delivery requires provider event integration.

The administrator can correct a recipient and queue one replacement for a
failed notification. An uncertain notification requires an explicit recovery
confirmation. Terminal notification payloads are cleared after 30 days by the
worker, retaining the non-content delivery records. The order contact address
is the separate order record. The console transport is development/test only;
Azure Communication Services Email is planned with deployment in #11.

## Shared UI components

Use `src/components/ui/index.ts` for Meal Picker's typed components. React Aria
Components provides accessible behavior and collection APIs. Tailwind CSS v4
supplies the warm cream, olive and charcoal theme. Semantic color, typography,
radius, sizing and shadow tokens are defined in the `@theme` block in
`src/app.css`. The component styles live in `src/components/ui/ui.css`, imported
into Tailwind's `components` layer. Tailwind Variants recipes colocated with
components define their typed visual variants and defaults. Use the lightweight
entry point and layer-aware semantic classes so caller-supplied Tailwind
utilities retain their normal precedence. Keep React Aria's data attributes as
the source of interaction and accessibility states. Use semantic tokens such as `bg-surface`,
`text-ink`, `text-ink-muted`, `bg-accent`, `rounded-control` and `border-divider`
for feature composition. Keep visible keyboard focus and the existing disabled,
pending, selected and invalid states.

The root route sets the React Aria locale to match the document language for
consistent SSR and hydration. React 19 supplies stable IDs without an additional
SSR provider.

### Component APIs

- **Actions.** `Button` supports `primary`, `secondary`, `quiet` and `danger`
  variants plus `soft` for low-emphasis actions and `danger-quiet` for contextual
  destructive actions. Sizes are `sm`, `md`, `lg`; use `fullWidth` for prominent
  actions in narrow panels. `IconButton` also supports `shape="circle"` for
  stepper-like controls. Use `onPress`, `isDisabled`, `isPending`
  and an explicit submit type when needed. `IconButton` requires an accessible
  name and a typed icon component, with optional `iconProps`. Named icons live
  individually under `src/components/ui/icon/` and share the `DecorativeIcon`
  base. Each accepts standard SVG props, inherits `currentColor` by default,
  and stays decorative. The outline icons use a 24-unit viewBox, rounded
  strokes and a default size of 1.25rem. Add a visible or accessible text label
  when an icon conveys meaning. Add new icon components to the icon barrel and
  `src/components/ui/stories/icon-library.story-data.ts` so they appear in the
  catalog.
- **Navigation.** Use `Link` with TanStack Router's typed `to`, `params` and
  `search` properties for internal navigation. Use `Anchor` for an ordinary
  href or the current breadcrumb. Compose `Breadcrumbs` and `Breadcrumb` with
  links in hierarchy order; React Aria marks the final breadcrumb as current.
  Use `Tabs`, `TabList`, `Tab` and `TabPanel` with matching tab and panel IDs and
  a named tab list. `TabList` supports `segmented` and `underline` variants,
  with `comfortable` and `compact` densities.
- **Forms.** `TextInput` and `TextAreaField` compose a visible label, field,
  optional description and validation feedback. Text fields, selects and
  combo boxes share `controlSize` (`sm`, `md`, `lg`) and `variant` (`outline`,
  `filled`) options. Prefer the default or large size for customer input and
  compact size for dense operational forms. `Form`, `TextField`, `Input`,
  `TextArea`, `Label`, `Text` and `FieldError` support custom field compositions.
  For TanStack Form, use `validationBehavior="aria"` on `Form`, bind the field's
  `value`, `onChange` and `onBlur`, and pass validation state as `isInvalid` and
  `errorMessage`. Zod still validates external inputs at server boundaries.
- **Selection.** `Select` and searchable `ComboBox` take objects with stable
  `id` and `label` values and an optional `isDisabled` flag. The default single
  mode uses `Key | null`; `selectionMode="multiple"` uses arrays of keys.
  Both support controlled and default values. Use `defaultItems` on `ComboBox`
  for local text filtering. Pass `items` and control `inputValue` and
  `onInputChange` when the caller owns filtering, such as a remote search.
  Give each field a visible label and represent validation through field props.
- **Data and layout.** Use CSS `Grid` for responsive layouts with a typed
  maximum column count and gap. Use semantic HTML tables for read-only data
  and `Table`, `TableHeader`, `Column`, `TableBody`, `Row`, `Cell` for interactive
  grids. Wrap tables in `TableContainer` to allow horizontal scrolling. Mark
  the identifying column with `isRowHeader`, name the grid, use stable row and
  column IDs and supply meaningful empty-state content. Use `density="compact"`
  and `variant="striped"` for dense, readable production tables. TanStack Table may
  own sorting, filtering, pagination and selection; map its sort state to
  React Aria's `sortDescriptor` and update it from `onSortChange`.
- **Overlays.** Compose a titled `Dialog` inside `Modal` and `DialogTrigger`,
  with an explicit close action. `Modal` supports `sm`, `md`, `lg` sizes and
  `MenuItem variant="danger"` identifies destructive commands. Compose menus with `MenuTrigger`, `Button`,
  `Popover`, `Menu` and `MenuItem`, using stable item IDs and `onAction` for
  commands. Keep React Aria's keyboard interaction and focus management.

Composed components preserve their base classes when a consumer supplies a
`className`, including React Aria state-based class functions. For exported
lower-level React Aria primitives, a custom `className` replaces the default
class; retain the `react-aria-ComponentName` class when extending its style.
Prefer component variants and semantic tokens over introducing individual
feature-specific visual treatments.

```tsx
import { Button, PlusIcon, TextInput } from "../components/ui";

<TextInput label="Meal name" name="name" isRequired />
<Button variant="secondary"><PlusIcon /> Add meal</Button>
```

### Storybook component catalog

Run Storybook for live UI development and open
[http://localhost:6006](http://localhost:6006).

```bash
pnpm storybook
```

The catalog renders the actual Meal Picker components with the application
Tailwind theme and React Aria locale. Use the sidebar to explore component
families, variants and interaction states. Controls allow you to change props,
the Docs pages show API information, and the Accessibility panel reports issues
from the rendered story. Explore the Meal Picker foundation stories for
customer ordering and kitchen planning compositions. Add typed stories in `src/components/ui/stories/`
using `preview.meta` and `meta.story`. Keep stories representative of actual
component behavior, including default, disabled, invalid and selected states
where applicable.

Open **Foundations / Icons / Library** to browse the 100-icon collection by
category, search for component names, and adjust size, color and stroke weight
using Controls. The **Single Icon** story demonstrates the shared SVG API.

Storybook uses its own Vite configuration with the Tailwind plugin. TanStack
Start and Nitro are unnecessary for isolated component rendering. Router stories
use in-memory navigation, and the form and table stories reuse the representative
TanStack Form/Zod and TanStack Table examples exercised by Playwright.

Build the static catalog with `pnpm run build-storybook`. It writes to the
ignored `storybook-static/` directory.

The existing test-only gallery is served by Playwright for browser coverage.
Vitest verifies server rendering and selection types. See the [React Aria styling guide](https://react-aria.adobe.com/styling)
and the [TanStack Router custom link guide](https://tanstack.com/router/latest/docs/guide/custom-link)
for the underlying component APIs.

## Testing philosophy

We prioritize **E2E and integration tests** over unit tests:

- **Playwright (`e2e/`)**: cover real end-to-end user journeys (routing, SSR, forms, state, and business outcomes).
- **Vitest (`src/**/*.test.{ts,tsx}`)**: focus on integration tests for server logic and complex UI interactions, plus unit tests only for genuinely tricky pure logic.

The database integration tests require PostgreSQL. Apply the migrations to a
disposable test database with `DATABASE_URL` set, then set `TEST_DATABASE_URL`
to a test PostgreSQL connection that permits creating disposable databases and
run `pnpm test`. Ordering and notification suites create and migrate separate
test databases and remove them after execution.
The tests create and remove their own uniquely named table and verify commit,
rollback, isolation, savepoints and retries against the actual database. The
regular local test suite skips these tests when `TEST_DATABASE_URL` is unset.
The Database integration GitHub Actions workflow provisions PostgreSQL 18 and
runs the full check suite with the database tests enabled on pull requests and
pushes to `main`.

The authentication browser suite runs real passkey ceremonies using Chromium and
a freshly migrated PostgreSQL database. Set `AUTH_TEST_DATABASE_URL` and run
`pnpm run test:auth` as described in the README. The Database integration workflow
also runs this suite and the `pnpm run test:auth:production` browser test on pull
requests and pushes to `main`.

## Before opening a PR

Run the full check suite:

```bash
pnpm run check
pnpm run build
pnpm run test:e2e
```

Make sure changes stay scoped, formatted with `oxfmt`, and free of lint, type, or dependency-cruiser errors.

Oxlint limits TypeScript files to 300 lines, TSX files to 400 lines, and test
files to 800 lines, excluding blank lines and comments. Keep modules focused
and split growing files along responsibility boundaries.
