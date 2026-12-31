# Theming: tokens and fonts

## Tokens

- The palette is hand-written in `src/global.css`: one custom property per semantic token in
  `:root`, mapped to Tailwind colours in `@theme inline`.
  The values come from the design in `../design/` (`CLAUDE-DESIGN.md`, `brand.css`, `screens/*.png`): compare every
  restyled screen with its picture at 390px. The design is applied screen by screen, so some are not restyled yet.
- **Components use semantic tokens only** (`bg-primary`, `text-muted-foreground`, `border-border`),
  never raw palette classes (`bg-gray-300`) or literal colours. A new need is a new token.
- **Yellow (`primary`) is a fill, never text, a border or a mark on a light background**: use `foreground` there.
- Fonts: Inter for everything, in 400 and 700 only (`font-medium` and `font-semibold` are 700 too); Jost for short
  headings, through the `heading` utility plus a `text-*` size. Files are in `src/assets/fonts/`, one per alphabet, from Google Fonts.
  The app is mounted once they have loaded, so that no text changes its font on the screen: a new font also goes
  into `index.html` (preload) and `src/lib/fonts.ts`.
- `font-size-adjust: from-font` is inherited as Inter's number, so an element with another font sets it again.
- **There is no dark theme.** `:root` is `color-scheme: light`, and `@custom-variant dark` in
  `src/global.css` keys `dark:` on a `.dark` class nobody sets: without it Tailwind would apply
  `dark:` classes by the system setting. Never add that class.

## Stacking

`z-index` only competes inside its stacking context, so the app is cut into fixed layers and a
component's own z-index stays private.

| Layer, bottom → top | Where | Classes |
| --- | --- | --- |
| page content | `<main>` in `src/layouts/MainLayout.vue` | `relative isolate` |
| dialogs, alerts, popovers | reka-ui portals into `<body>` | `z-50` |
| the notice about a lost connection | `MainLayout.vue`, teleported into `<body>` | `z-55` |
| toasts | `Toaster` teleported into `<body>` | `z-60` |

- **`#app` is `isolate`** (`index.html`): the whole app is one context, so anything portalled to
  `<body>` (dialogs) is always above the page, whatever z-index it carries.
  The `Toaster` renders in place, not in a portal: it must be teleported into `<body>`,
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

## On-screen keyboard

`interactive-widget=resizes-content` in `index.html`: on Android the keyboard makes the page shorter instead of covering it, so
a dialog stays centred in what is left and nothing scrolls. Check a dialog with an input at a height of about 430px. iPhones
ignore the setting.

## Page container

The app is a phone-width column, at most Tailwind's `--container-md` (28rem, 448px), centred on
anything wider:
Tailwind's `container`, extended by `@utility container` in `src/global.css`
(`margin-inline: auto`, `padding-inline: 1rem`, `max-width: var(--container-md)`). Its own
max-width overrides the built-in breakpoint steps, so it is fluid up to the cap. A full-width band
(header background, footer) keeps its own element and puts `container` on the inner one. Use
Tailwind's own scale, no custom width token.
