import type { InjectionKey } from 'vue'

/** `solid` is only for `TabsBar`. */
export type TabsVariant = 'line' | 'solid'

export const TABS_VARIANT: InjectionKey<TabsVariant> = Symbol('tabs-variant')

export const LIST_CLASSES: Record<TabsVariant, string> = {
  line: 'gap-3.5 max-[369px]:gap-2',
  solid: 'scroll-fade-x relative h-auto gap-1 rounded-md',
}

export const TRIGGER_CLASSES: Record<TabsVariant, string> = {
  line: 'text-muted-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground rounded-t-sm border-b-3 border-transparent text-base font-bold max-[369px]:gap-1 max-[369px]:text-[0.9375rem]',
  solid:
    'text-muted-foreground relative h-11.5 justify-center gap-2 rounded-md px-3.5 text-base font-bold data-[state=active]:text-white',
}
