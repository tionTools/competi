import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref, type Component } from 'vue'
import ParticipantName from '@/components/common/ParticipantName.vue'
import CheckList from '@/components/creator/CheckList.vue'
import OpponentPicker from '@/components/creator/OpponentPicker.vue'
import PairPicker from '@/components/creator/PairPicker.vue'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { byNumber, participants } from './data'

export default { title: 'Списки' } satisfies Meta

export const Repeated: StoryObj = {
  name: 'Повтор: списки с галочками',
  render: () => ({
    components: { CheckList: CheckList as Component, OpponentPicker, PairPicker, ParticipantName },
    setup: () => ({
      byNumber,
      participants,
      numbers: participants.map(({ number }) => number),
      sides: participants.map(({ number }) => [number]),
      checked: ref(['1']),
      opponents: ref([['1']]),
      pairs: ref([['1', '2']]),
    }),
    template: `
      <div class="grid gap-2 rounded-xl bg-card p-3">
        <p class="text-sm text-muted-foreground">CheckList: кто играет</p>
        <CheckList v-slot="{ option }" v-model="checked" :options="numbers" all-label="Все">
          <ParticipantName :participant="byNumber.get(option)" class="flex-1 font-bold" />
        </CheckList>
      </div>
      <div class="grid gap-2 rounded-xl bg-card p-3">
        <p class="text-sm text-muted-foreground">OpponentPicker: кто уже за столом</p>
        <OpponentPicker v-model="opponents" :sides="sides" :participants="byNumber" />
      </div>
      <div class="grid gap-2 rounded-xl bg-card p-3">
        <p class="text-sm text-muted-foreground">PairPicker: пары, галочка нарисована вручную</p>
        <PairPicker v-model="pairs" :participants="participants" />
      </div>
    `,
  }),
}

export const Checkboxes: StoryObj = {
  name: 'Галочка',
  render: () => ({
    components: { Checkbox, Label },
    setup: () => ({ isOn: ref(true), isOff: ref(false) }),
    template: `
      <Label><Checkbox v-model="isOn" /> Включена</Label>
      <Label><Checkbox v-model="isOff" /> Выключена</Label>
      <Label><Checkbox disabled /> Недоступна</Label>
      <Label><Checkbox aria-invalid="true" /> С ошибкой</Label>
    `,
  }),
}
