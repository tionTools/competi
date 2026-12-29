/** Who already stands at a table, by the participants' numbers: the sides may still change. */
export interface TablePick {
  table: number
  sides: string[][]
}

export const sideKey = (side: string[]) => [...side].sort().join()

/** Sides that no other table has. */
export function freeSides(sides: string[][], picks: TablePick[], table: number) {
  const taken = new Set(
    picks.filter((pick) => pick.table !== table).flatMap((pick) => pick.sides.map(sideKey)),
  )
  return sides.filter((side) => !taken.has(sideKey(side)))
}
