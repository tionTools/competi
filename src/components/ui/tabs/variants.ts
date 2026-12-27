import type { InjectionKey } from 'vue'

export type TabsVariant = 'default' | 'line'

export const TABS_VARIANT: InjectionKey<TabsVariant> = Symbol('tabs-variant')

export const LIST_CLASSES: Record<TabsVariant, string> = {
  default: 'bg-muted rounded-lg p-0.75',
  line: '',
}

export const TRIGGER_CLASSES: Record<TabsVariant, string> = {
  default:
    'text-foreground data-[state=active]:bg-background focus-visible:border-ring justify-center rounded-md border border-transparent px-3 data-[state=active]:shadow-sm',
  line: 'text-muted-foreground data-[state=active]:border-foreground data-[state=active]:text-foreground rounded-t-sm border-b-2 border-transparent px-2',
}
