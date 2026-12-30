# Forms (vee-validate 5)

No schema library is installed: validate with vee-validate's own function
rules, or ask the user before adding one. Every form follows three rules:

1. **No errors before the first submit, then live.** The first submit shows every error and
   focuses the first invalid field; from then on each field re-validates as it changes.
2. **Submit waits for async validation**, then submits if valid (`handleSubmit` awaits it).
3. **Submit is never disabled by validation** (no `!meta.valid`): a failed submit is how errors
   appear.

- **Every form on a page has the same places**, `components/form/FormSections.vue`: header, any number of fields, the
  yellow `WarningDisclosure`, and the main button, which stays at the bottom of the screen while the rest scrolls
  (`components/common/StickyAction.vue`, also for a page without a form). New fields
  go into its default slot. In a dialog the same form is without `is-page`.
- A text the user may want to read whole goes into `GrowingInput` (through `TextField`): it grows instead of cutting it off.
- The `<form>` is `novalidate`: a native constraint would cancel the submit before `handleSubmit`
  counts it, so no error would show.
- A field with an error sets `aria-invalid`: its red look and `focusFirstInvalid` in `src/lib/forms.ts` depend on it.
- `isSubmitting` disables the fields while saving. A disabled field can't take focus, so focus the
  first invalid one (`src/lib/forms.ts`) after `handleSubmit` resolves, not in its invalid callback. Dirty state is `meta.dirty`.
