import type { InjectionKey, Ref, ShallowRef } from 'vue'

export interface StickyTabs {
  root: Readonly<Ref<HTMLElement | null>>
  /** Where the sticky tabs nested in these begin, in px from the top of `root`: there they push these ones away. */
  end: ShallowRef<number | null>
  outer: StickyTabs | null
}

export const STICKY_TABS: InjectionKey<StickyTabs> = Symbol('sticky-tabs')
