---
name: frontend
description: Use for any change in the frontend (front) — a page, layout, component, form, shadcn-vue or reka-ui, colours, fonts, Pinia store, router entry, socket event handling, Tailwind styling, or the frontend's .env.
---

Vue 3 + Pinia (setup stores) + vue-router + Tailwind 4 + `@vueuse/core`; `@` is `src`.

**Phones only.** Design and check every screen at phone width; there is no desktop layout, by the
user's decision.

## Reference files

| File | Read before |
| --- | --- |
| [components.md](components.md) | any component or markup: where code lives, adding a shadcn-vue component |
| [theming.md](theming.md) | colours, fonts, tokens, `dark:` classes, stacking, page container width |
| [forms.md](forms.md) | any form, a form field, validation (vee-validate) |
| [realtime.md](realtime.md) | the socket connection, any socket event, a feature store |

## Which library for what

Installed; use these and don't add an alternative.

| Need | Library |
| --- | --- |
| utilities, browser APIs | `@vueuse/core` |
| accessible primitives (dialog, menu, …) | `reka-ui`, through shadcn-vue components |
| component variants, class merging | `class-variance-authority`, `cn()` in `src/lib/utils.ts` |
| icons | `src/components/icons/` first, then `@lucide/vue`, imported one by one; sized with Tailwind |
| toasts | `toast.success()`, `toast.error()` from `src/lib/toasts.ts`: two at once, the rest wait; the `Toaster` is in `src/App.vue` |
| animation classes | `tw-animate-css` |
| forms | `vee-validate` |
| translations | `vue-i18n` |
| server | `socket.io-client`; there is no HTTP client |

## Modern web guidance

Consult the **modern-web-guidance** skill (Google Chrome's, vendored and pinned in
`skills-lock.json`) for any HTML, CSS or client-side JS change. Where it disagrees with
this skill, this skill wins. When the user declines a guide, record it here with the reason, so it
is not proposed again. Prefer reading guides from its `guides/` folder (guide id = file name;
find one with `grep -ril "<keyword>" .agents/skills/modern-web-guidance/guides`): its `npx`
commands serve the latest version, which may differ from the pinned one.

## Must-knows

- **One light look**, by the user's decision: no dark theme.
- **Six languages, through `vue-i18n`**: texts are in `src/i18n/messages/`, one file per language, `ru.ts` sets the keys of the
  others; components use `useI18n()`. The app is being translated page by page: a component not reached yet still has Russian
  text inside. New text on a translated page goes into all six files. Outside a component use
  `i18n.global.t`, inside a function, never at the module's top: the messages aren't loaded there yet. A text with forms after `|` has as many
  as its language needs: Russian, Ukrainian and Romanian three, English and German two, Chinese one. The language is never in the address
  (`src/stores/language.ts`). Only system messages stay in English in every language, by the user's decision, and are written
  straight in the components: connecting, reconnecting, loading and failed requests. Refusals by the competition's rules
  (admission closed, no places left) and form hints are translated.
- **No support for screen readers**, by the user's decision: no `aria-*`, `role`, `sr-only` text or image descriptions, whatever a
  guide says. Only what something else needs stays: `aria-invalid` and `aria-pressed` for styles, a `DialogTitle` in every dialog and
  `:aria-describedby="undefined"` in one without a description, or reka-ui warns.
- **No comments inside `<template>` or at the SFC root**; they go in `<script setup>`, next to
  the code they explain (comment rules: `AGENTS.md` → Comments).
- **Vue is overridden to the `rc` channel** in `pnpm-workspace.yaml` (Vue 3.6 RC). Check
  APIs against that version; don't remove the overrides without asking. Every `@vue/*` entry there
  moves together with `vue`.
- **`VITE_WS_URL` is `http(s)://`**, never `ws(s)://`. `.env` is git-ignored; `.env.example` lists
  the variables.
- **Never destructure a Pinia store** — no `storeToRefs`, no `const { foo } = useFooStore()`:
  `const fooStore = useFooStore()`, then `fooStore.foo`. **Never change store state from outside**;
  the store exposes actions.
- **A feature's components live in one folder** (`src/components/<feature>/`) and its store in
  `src/stores/`, so removing it is deleting both. Don't merge features into one state; where two
  share a place, one gives the other a slot instead of reading its store.
- A scoped `<style>` that uses `@apply` needs `@reference "tailwindcss";` first.
