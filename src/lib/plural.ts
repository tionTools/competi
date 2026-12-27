const rules = new Intl.PluralRules('ru')

/** `forms` are for 1, 2 and 5: очко, очка, очков. */
export function plural(count: number, [one, few, many]: [string, string, string]) {
  const form = rules.select(count)
  return `${count} ${form === 'one' ? one : form === 'few' ? few : many}`
}
