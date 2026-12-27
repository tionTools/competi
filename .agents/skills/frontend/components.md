# Components and where code lives

The base is shadcn-vue (style `new-york`,
`components.json`) on top of reka-ui: sources are copied into `src/components/ui/` and restyled
through tokens (theming.md).

## Two looks

The creator's page must keep its look while the other pages are redesigned, so each side has **its own copies**
of everything visual; ESLint forbids importing across (`app/public-look`, `app/creator-look`).

| | creator's page | home, joining, participant's page, 404 |
| --- | --- | --- |
| layout | `CreatorLayout.vue` | `PublicLayout.vue` |
| kit | `components/ui/` | `components/participant/ui/` |
| shared pieces, form fields | `components/common/*.vue`, `components/form/` | `components/participant/common/` |
| colours | `:root` | `.public-look` |

- Common to both: the `.ts` files, icons, `RulesScope.vue` and the printed `GameSheet.vue` in `components/common/`.
- The copies may differ in looks. **A fix of behaviour goes into both.**
- The shadcn-vue CLI adds to `components/ui/`: for a participant's component, move it to `components/participant/ui/`.

## Layers

Dependencies point one way: pages → `components/<feature>` → `components/ui` → `lib`.

- **`src/lib/`** — app-independent helpers and composables (`cn()` in `lib/utils.ts`). Imports only
  libraries and `@/lib` (as `@/lib/…`, never `../`).
- **`src/components/ui/<name>/`** — presentation only: everything arrives through props, models and
  events. No stores or sockets. Static files come from `src/assets/`.
- **`src/components/common/`** — presentation pieces that know the app's types, shared by the
  features, such as `ParticipantName.vue`: a participant in any list, table or
  match is drawn only with it (status, name, number). It truncates to the parent's width, so give the
  parent `min-w-0`; its `size` is `sm`, `md` or `lg`.
- **`src/sports/<sport>/`** — a sport's own names and rules, each loaded lazily. Sports repeat the same
  rules on purpose; don't merge them. Components get the rules with `useSportRules()`, inside
  `SportRulesProvider`; the points and places come from the server. A new sport also needs its entries in
  `sports/rules.ts`, `sports/generateName.ts` and `components/common/sports.ts` (icons, what a table is
  called: these load at once), and leaves `components/common/upcomingSports.ts`.
- **`src/components/form/`** — form fields wired to vee-validate, shared by the features.
- **`src/components/<feature>/`** — pieces with app logic. They compose `ui`, never the reverse.
- `src/composables/` — app composables; `useMedia` has the breakpoints.
- `src/pages/` only imports and lays out.

Shape of a `ui` component: a kebab-case folder, a `class?: HTMLAttributes['class']` prop merged
last with `cn()`, a `data-slot` on the root, **no outer size or placement of its own** (the caller
sets them through `class`; a fixed size only through a `size` variant).

ESLint enforces the `ui` and `lib` boundaries (`app/layer-ui`, `app/layer-lib` in
`eslint.config.ts`) and keeps Tailwind classes canonical (`app/tailwind`): `pnpm lint` rewrites
them, so lint after adding a component.

**No barrel files**, except one `index.ts` per folder under `components/ui/`: it exports the
components and their `cva` variants. Cross-folder imports go through it; within a folder,
relative imports.

- **Every confirmation is a `ConfirmDialog`** (`components/ui/confirm-dialog`), never inline or a native
  `confirm()`.
- **Names may be empty**: show them only through `components/common/labels.ts`, never `.name` itself.
- **What the user must not miss is a notice**: `showNotice()` from `composables/useNotice.ts`, an
  alert dialog with one button. A toast is only for what may go unread.

## Adding a component

- Reuse before you build, and read our implementation first: it may diverge from upstream.
- **Never install shadcn-vue components yourself.** Ask the user to run
  `pnpm dlx shadcn-vue@latest add <name> [<name>…]`. Afterwards check the diff of
  `src/global.css`: fold what the CLI adds into the existing `:root` tokens, delete its `.dark`
  block and remove `dark:` classes from the new component (theming.md).
- The CLI reads the `@/*` alias from the root `tsconfig.json`, not `tsconfig.app.json`; without it
  it fails with `resolvedPaths: Required`. Keep both in step. It may import `cn` from an npm
  package `cn`: point the import at `@/lib/utils` and remove the package. It also re-adds
  dependencies it needs over restyled ones: restore those.
- For a reka-ui component with no shadcn-vue equivalent, use reka-ui directly inside
  `components/ui/<name>/`.
- Grep a component's usages before changing it; when only one screen needs the change, pass a
  `class` at the call site instead.
