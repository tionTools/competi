import type { InjectionKey } from 'vue'

/** `solid` is only for `TabsBar`. */
export type TabsVariant = 'default' | 'line' | 'solid'

export const TABS_VARIANT: InjectionKey<TabsVariant> = Symbol('tabs-variant')

export const LIST_CLASSES: Record<TabsVariant, string> = {
  default: 'bg-muted rounded-lg p-0.75',
  line: '',
  solid: 'scroll-fade-x relative h-auto gap-1 rounded-md',
}

export const TRIGGER_CLASSES: Record<TabsVariant, string> = {
  default:
    'text-foreground data-[state=active]:bg-background focus-visible:border-ring justify-center rounded-md border border-transparent px-3 data-[state=active]:shadow-sm',
  line: 'text-muted-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground rounded-t-sm border-b-2 border-transparent px-2',
  solid:
    'text-muted-foreground relative h-11.5 justify-center gap-2 rounded-md px-3.5 text-base font-bold data-[state=active]:text-white',
}
