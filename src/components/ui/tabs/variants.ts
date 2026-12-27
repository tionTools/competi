import type { InjectionKey } from 'vue'

export type TabsVariant = 'default' | 'line' | 'solid'

export const TABS_VARIANT: InjectionKey<TabsVariant> = Symbol('tabs-variant')

export const LIST_CLASSES: Record<TabsVariant, string> = {
  default: 'bg-muted rounded-lg p-0.75',
  line: '',
  /** Goes on to a second row instead of scrolling, so that every tab is seen. */
  solid: 'bg-muted h-auto flex-wrap gap-1 rounded-lg p-1',
}

export const TRIGGER_CLASSES: Record<TabsVariant, string> = {
  default:
    'text-foreground data-[state=active]:bg-background focus-visible:border-ring justify-center rounded-md border border-transparent px-3 data-[state=active]:shadow-sm',
  line: 'text-muted-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground rounded-t-sm border-b-2 border-transparent px-2',
  solid:
    'text-muted-foreground data-[state=active]:bg-foreground h-11.5 justify-center gap-2 rounded-md px-3.5 text-base font-bold data-[state=active]:text-white',
}
