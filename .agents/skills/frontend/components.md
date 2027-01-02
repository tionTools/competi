# Components and where code lives

The base is shadcn-vue (style `new-york`,
`components.json`) on top of reka-ui: sources are copied into `src/components/ui/` and restyled
through tokens (theming.md).

## Layers

Dependencies point one way: pages → `components/<feature>` → `components/ui` → `lib`.

- **`src/lib/`** — app-independent helpers and composables (`cn()` in `lib/utils.ts`). Imports only
  libraries and `@/lib` (as `@/lib/…`, never `../`).
- **`src/components/ui/<name>/`** — presentation only: everything arrives through props, models and
  events. No stores or sockets. Static files come from `src/assets/`.
- **`src/components/common/`** — presentation pieces that know the app's types, shared by the
  features, such as `ParticipantName.vue`: a participant in any list, table or
  match is drawn only with it (name, number; a square one for whoever was added by hand). It truncates to the parent's width, so give the
  parent `min-w-0`; its `size` is `sm`, `md` or `lg`.
  In the creator's list of participants, a game's table, its match window and on the participant's page a name is drawn with
  `common/PlayerName.vue` instead, the number first. Its `marks-manual` (the same square number) and `has-presence` (the dot) are only for
  the creator: participants never see who was added by hand or is online, only who has left.
- **`src/sports/<sport>/`** — a sport's own names and rules, each loaded lazily; the names have a file per
  language, with jokes of its own. Sports repeat the same
  rules on purpose; don't merge them. Components get the rules with `useSportRules()`, inside
  `SportRulesProvider`: undefined until loaded, so draw a `Skeleton` where they are needed; the points and places come from the server. A new sport also needs its entries in
  `sports/rules.ts`, `sports/generateName.ts`, `i18n/messages/` (its name, the question about its tables, `places`: whole sentences about a table, never a word put into
  one; each series' text is found by the rules' `texts`) and `components/common/sports.ts` (icons: these load at once), and leaves `components/common/upcomingSports.ts`.
- **`src/components/icons/`** — the design's own icons, from `../design/assets/`; Lucide only for what it lacks. In a
  `lg` button an icon with `data-icon="end"` stands at the right edge and leaves the label centred.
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
- **While data loads, the page itself is shown**, with a `Skeleton` in place of each component that lacks its data,
  by the user's decision: no loading text and no copy of the page made of skeletons. With a saved key it is always
  the competition's page, never the form to create or join one.
- **Names may be empty**: show them only through `components/common/labels.ts`, never `.name` itself.
- **What a participant must not miss is their status card** (`participant/status.ts`, `StatusCard.vue`), with a sound from
  `ParticipantLayout.vue`, never a dialog over it. For what has no such place there is a notice: `showNotice()` from `composables/useNotice.ts`, an
  alert dialog with one button. A toast is only for what may go unread.

## Storybook

`stories/` (one file per kind of component, not next to the sources) shows the shared components without a server; `.storybook/preview.ts`
gives them the app's plugins, styles, languages and a phone's width. What the participant's page and bill splitting had before Storybook is left out for now, by the user's decision; the page's new components are
made in stories first.

- A new or changed shared component gets its story in the same change. A story uses the component itself, never a copy of its markup.
- A story named «Повтор: …» puts pieces that do the same but look different side by side, until the user picks one (`../TODO.md`, section 3).
  Once they are merged, it becomes an ordinary story.
- `name` is a literal in the story itself: Storybook reads it from the source and ignores a computed one.
- `.storybook/storybook.lock` is written by Storybook only; commit it.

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
