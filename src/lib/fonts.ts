/** The ones of `global.css`, preloaded in `index.html`. */
const FONTS = ['400 1em Inter', '700 1em Inter', 'italic 700 1em Jost']
/** A letter of each alphabet the pages are written in: the others load when a name needs them. */
const LETTERS = 'Aя'
const MAX_WAIT_MS = 3000

/** Text drawn earlier would visibly change its font. On a very slow network the page still opens. */
export async function waitForFonts() {
  await Promise.race([
    Promise.allSettled(FONTS.map((font) => document.fonts.load(font, LETTERS))),
    new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS)),
  ])
}
