# Theming: tokens and fonts

## Tokens

- The palette is hand-written in `src/global.css`: one custom property per semantic token in
  `:root`, mapped to Tailwind colours in `@theme inline`.
  The current values are shadcn-vue's neutral placeholders until the project's palette is set.
- **Components use semantic tokens only** (`bg-primary`, `text-muted-foreground`, `border-border`),
  never raw palette classes (`bg-gray-300`) or literal colours. A new need is a new token.
- Fonts are set in `@theme inline` (`--font-sans`, `--font-mono`) once chosen.
- **There is no dark theme.** `:root` is `color-scheme: light`, and `@custom-variant dark` in
  `src/global.css` keys `dark:` on a `.dark` class nobody sets: without it Tailwind would apply
  `dark:` classes by the system setting. Never add that class.

- **Two palettes:** `:root` is the creator's page, `.public-look` everything else (`PublicLayout` puts the class on
  `<html>`, so dialogs and toasts get it too). Restyling one side changes only its own block; a new token goes into
  both. The badge colours are common.

## Stacking

`z-index` only competes inside its stacking context, so the app is cut into fixed layers and a
component's own z-index stays private.

| Layer, bottom → top | Where | Classes |
| --- | --- | --- |
| page content | `<main>` in `CreatorLayout.vue` and `PublicLayout.vue` | `relative isolate` |
| dialogs, alerts, popovers | reka-ui portals into `<body>` | `z-50` |
| toasts | `Toaster` teleported into `<body>` | vue-sonner's own z-index |

- **`#app` is `isolate`** (`index.html`): the whole app is one context, so anything portalled to
  `<body>` (dialogs) is always above the page, whatever z-index it carries.
  vue-sonner renders in place, not in a portal: the `Toaster` must be teleported into `<body>`,
  or `#app`'s context traps it under the dialogs.
- A new app-wide layer goes into this table with its own step; never tune a number against another
  file's internals.
- **A component that uses `z-index` inside puts `isolate` on its own root**, so its `z-10` can't
  leak out and compete with its siblings.
- An overlay needs a position **and** a positive z-index; `z-index` is inert on a static non-flex
  item, and ties resolve by tree order. `overflow-hidden` ancestors clip whatever the z-index.
- **Never `overflow-hidden` above a `sticky` element**: it makes the ancestor a scroll container, so
  `sticky` sticks inside it, not to the window. Clip with `overflow-clip` instead, on a `relative`
  element.

## Page container

The app is a phone-width column, at most Tailwind's `--container-md` (28rem, 448px), centred on
anything wider:
Tailwind's `container`, extended by `@utility container` in `src/global.css`
(`margin-inline: auto`, `padding-inline: 1rem`, `max-width: var(--container-md)`). Its own
max-width overrides the built-in breakpoint steps, so it is fluid up to the cap. A full-width band
(header background, footer) keeps its own element and puts `container` on the inner one. Use
Tailwind's own scale, no custom width token.
