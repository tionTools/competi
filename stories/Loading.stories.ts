import type { Meta, StoryObj } from '@storybook/vue3-vite'
import CompetitionHeader from '@/components/common/CompetitionHeader.vue'
import { Skeleton } from '@/components/ui/skeleton'

export default { title: 'Загрузка' } satisfies Meta

export const Skeletons: StoryObj = {
  name: 'Скелетоны',
  render: () => ({
    components: { CompetitionHeader, Skeleton },
    template: `
      <div class="grid gap-1.5"><Skeleton v-for="index in 4" :key="index" class="h-12.5" /></div>
      <CompetitionHeader :label="undefined" :sport="undefined" />
      <CompetitionHeader label="Весенний турнир" sport="table-tennis" />
    `,
  }),
}
