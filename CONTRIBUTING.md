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

## Shared UI primitives

Use [React Aria Components](https://react-aria.adobe.com/getting-started) through
`src/components/ui/index.ts`. The library provides accessible behavior and
composition APIs, while Tailwind CSS v4 supplies local styling. Its default
component classes and state attributes are styled in `src/components/ui/ui.css`,
imported into Tailwind's `components` layer by `src/app.css`. The root route
sets the React Aria locale to match the document language for consistent SSR
and hydration. React 19 supplies stable IDs without an additional SSR provider.

- Use the exported primitives with their original React Aria props, including
  `onPress`, `isDisabled`, `isInvalid`, slots, and collection render functions.
  Add feature-specific composition within the corresponding vertical slice.
- Prefer Tailwind utilities for layout and use React Aria state attributes
  (`data-focus-visible`, `data-hovered`, `data-pressed`, `data-invalid`, and
  `data-selected`) for interactive styling across keyboard, mouse and touch.
  Preserve visible keyboard focus and disabled/error states. A custom `className`
  replaces React Aria's default class, so retain the default class when extending
  the shared styles (e.g. `className="react-aria-Button w-full"`).
- Forms use `Form`, `TextField`, `Label`, `Input` or `TextArea`, `Text` with
  `slot="description"`, and `FieldError`. Provide a visible label and share
  validation feedback through the field's accessible description. For TanStack
  Form integration, bind `value`, `onChange` and `onBlur` on `TextField`, and
  set `isInvalid` from the form's validation state. Use
  `validationBehavior="aria"` when TanStack Form owns validation, and validate
  external inputs with Zod at server boundaries. Choose button types explicitly
  when submitting forms.
- Compose dialogs with `DialogTrigger`, `Button`, `Modal` and `Dialog`.
  Give the dialog a `Heading` with `slot="title"` and an explicit close action
  (e.g. `Button` with `slot="close"`). Keep React Aria's focus containment,
  Escape dismissal and focus restoration. Use `ModalOverlay` when controlling
  the backdrop separately.
- Compose action menus with `MenuTrigger`, `Button`, `Popover`, `Menu` and
  `MenuItem`. Give icon-only triggers an accessible name and collection items
  stable IDs; use `onAction` for command selection. Use links for navigation.
- Use semantic HTML tables for read-only tabular data. For interactive grids,
  use `Table`, `TableHeader`, `Column`, `TableBody`, `Row` and `Cell`, give the
  grid an accessible name, and mark the identifying column with `isRowHeader`.
  Use stable row and column IDs. TanStack Table may own sorting, filtering,
  pagination and row state, with React Aria handling keyboard navigation and
  accessible presentation. Wrap wide tables in a horizontally scrollable
  container, and supply meaningful empty-state content.

See the [React Aria styling guide](https://react-aria.adobe.com/styling) and
[table documentation](https://react-aria.adobe.com/Table) for detailed composition
and state APIs. The test-only fixture in `e2e/fixtures/ui.tsx` demonstrates
forms, dialogs, menus and tables, exercised by Playwright keyboard tests.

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

Oxlint limits TypeScript files to 300 lines, TSX files to 400 lines, and test
files to 800 lines, excluding blank lines and comments. Keep modules focused
and split growing files along responsibility boundaries.
