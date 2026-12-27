export const pick = (items: readonly string[]) => items[Math.floor(Math.random() * items.length)]!

/** Repeats `generate` until the result differs from `current`. */
export function generateOther(generate: () => string, current: string) {
  let result: string
  do {
    result = generate()
  } while (result === current)

  return result
}
