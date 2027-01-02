import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { Tabs, TabsBadge, TabsBar, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default { title: 'Вкладки' } satisfies Meta

export const Bar: StoryObj = {
  name: 'Главные',
  render: () => ({
    components: { Tabs, TabsBadge, TabsBar, TabsContent, TabsTrigger },
    setup: () => ({ tab: ref('Участники'), names: ['Участники', '1 × 1', '2 × 2', '1 × 1 № 2'] }),
    template: `
      <Tabs v-model="tab">
        <TabsBar>
          <TabsTrigger v-for="(name, index) in names" :key="name" :value="name">
            {{ name }} <TabsBadge v-if="index === 0" :count="3" highlighted />
          </TabsTrigger>
        </TabsBar>
        <TabsContent v-for="name in names" :key="name" :value="name" class="py-4">{{ name }}</TabsContent>
      </Tabs>
    `,
  }),
}

export const Line: StoryObj = {
  name: 'Вложенные',
  render: () => ({
    components: { Tabs, TabsBadge, TabsContent, TabsList, TabsTrigger },
    setup: () => ({ tab: ref('Активные') }),
    template: `
      <Tabs v-model="tab">
        <TabsList variant="line" class="w-auto">
          <TabsTrigger value="Активные">Активные <TabsBadge :count="12" /></TabsTrigger>
          <TabsTrigger value="Ожидают">Ожидают <TabsBadge :count="2" highlighted /></TabsTrigger>
        </TabsList>
        <TabsContent value="Активные" class="py-4">Активные</TabsContent>
        <TabsContent value="Ожидают" class="py-4">Ожидают</TabsContent>
      </Tabs>
    `,
  }),
}
