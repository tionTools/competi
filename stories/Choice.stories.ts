import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import LanguageDialog from '@/components/common/LanguageDialog.vue'
import ScoreForm from '@/components/common/ScoreForm.vue'
import SportRulesProvider from '@/components/common/SportRulesProvider.vue'
import ChoiceCard from '@/components/creator/ChoiceCard.vue'
import SummonForm from '@/components/creator/SummonForm.vue'
import TableGrid from '@/components/creator/TableGrid.vue'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { RadioGroup, RadioGroupCard } from '@/components/ui/radio-group'
import { anna, boris, game } from './data'

export default { title: 'Выбор' } satisfies Meta

export const Repeated: StoryObj = {
  name: 'Повтор: один из нескольких',
  render: () => ({
    components: {
      ChoiceCard,
      Dialog,
      RadioGroup,
      RadioGroupCard,
      ScoreForm,
      SportRulesProvider,
      SummonForm,
    },
    setup: () => ({ anna, boris, choice: ref('1'), plain: ref('1'), save: async () => {} }),
    template: `
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">ChoiceCard: новая игра</p>
        <RadioGroup v-model="choice" class="grid-cols-2 gap-2.5">
          <ChoiceCard v-for="value in ['1', '2']" :key="value" :value="value" class="min-h-17">
            Вариант {{ value }}
          </ChoiceCard>
        </RadioGroup>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">ScoreForm: счёт матча</p>
        <div class="rounded-xl border bg-card px-4 pt-4">
          <Dialog>
            <SportRulesProvider sport="table-tennis">
              <ScoreForm
                description="Стол 1"
                series="first-to-two"
                :members="[[anna], [boris]]"
                :score="[2, 0]"
                :saved="null"
                :save="save"
              />
            </SportRulesProvider>
          </Dialog>
        </div>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">SummonForm: сообщение участнику</p>
        <div class="rounded-xl border bg-card p-4">
          <SummonForm :participant="anna" sport="table-tennis" :tables="[1, 2, 3]" />
        </div>
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">RadioGroupCard без своих классов</p>
        <RadioGroup v-model="plain" class="grid-cols-2 gap-2.5">
          <RadioGroupCard v-for="value in ['1', '2']" :key="value" :value="value">
            Вариант {{ value }}
          </RadioGroupCard>
        </RadioGroup>
      </div>
    `,
  }),
}

export const Language: StoryObj = {
  name: 'Повтор: язык',
  render: () => ({
    components: { Button, LanguageDialog },
    setup: () => ({ isOpen: ref(true) }),
    template: `
      <Button variant="outline" @click="isOpen = true">Открыть</Button>
      <LanguageDialog v-model:open="isOpen" />
    `,
  }),
}

export const Several: StoryObj = {
  name: 'Несколько: столы',
  render: () => ({
    components: { TableGrid },
    setup: () => ({ game, selected: ref([1]) }),
    template: '<TableGrid v-model="selected" :tables="[1, 2, 3, 4]" :games="[game]" />',
  }),
}
