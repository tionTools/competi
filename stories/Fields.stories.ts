import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { useForm } from 'vee-validate'
import { ref } from 'vue'
import { SPORT_EMBLEMS } from '@/components/common/sports'
import GeneratedTextField from '@/components/form/GeneratedTextField.vue'
import TextField from '@/components/form/TextField.vue'
import TimeField from '@/components/form/TimeField.vue'
import { Button } from '@/components/ui/button'
import { GrowingInput, Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'

export default { title: 'Поля' } satisfies Meta

export const Text: StoryObj = {
  name: 'Поля формы',
  render: () => ({
    components: { TextField, GeneratedTextField, TimeField, Button },
    setup() {
      const { handleSubmit } = useForm({
        initialValues: { name: 'Весенний турнир', generated: '', required: '', time: '18:30' },
      })
      return { submit: handleSubmit(() => {}), generate: async () => 'Граф Подрезкин' }
    },
    template: `
      <form class="grid gap-6" novalidate @submit="submit">
        <TextField name="name" label="Необязательное" :max-length="60" hint="Подсказка под полем" />
        <GeneratedTextField name="generated" label="С кубиком" :max-length="60" :generate="generate" />
        <TextField
          name="required"
          label="Обязательное"
          :max-length="60"
          error-message="Заполните поле"
        />
        <TimeField name="time" label="Время начала" description="Когда начнётся турнир" />
        <Button type="submit" size="lg">Проверить форму</Button>
      </form>
    `,
  }),
}

export const TwoInputs: StoryObj = {
  name: 'Повтор: Input и GrowingInput',
  render: () => ({
    components: { GrowingInput, Input },
    setup: () => ({ first: ref('Весенний турнир'), second: ref('Весенний турнир') }),
    template: `
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">GrowingInput: поля формы</p>
        <GrowingInput v-model="first" />
        <GrowingInput model-value="" placeholder="Пустое" />
        <GrowingInput model-value="Ошибка" aria-invalid="true" />
      </div>
      <div class="grid gap-2">
        <p class="text-sm text-muted-foreground">Input: поиск соперника, номер стола</p>
        <Input v-model="second" />
        <Input placeholder="Пустое" />
        <Input model-value="Ошибка" aria-invalid="true" />
      </div>
    `,
  }),
}

export const Code: StoryObj = {
  name: 'Код турнира',
  render: () => ({
    components: { InputOTP, InputOTPGroup, InputOTPSlot },
    setup: () => ({ empty: ref(''), filled: ref('1234') }),
    template: `
      <InputOTP v-model="empty" :maxlength="4">
        <InputOTPGroup><InputOTPSlot v-for="index in 4" :key="index" :index="index - 1" /></InputOTPGroup>
      </InputOTP>
      <InputOTP v-model="filled" :maxlength="4" aria-invalid="true">
        <InputOTPGroup><InputOTPSlot v-for="index in 4" :key="index" :index="index - 1" /></InputOTPGroup>
      </InputOTP>
    `,
  }),
}

export const SelectAndSwitch: StoryObj = {
  name: 'Список и переключатель',
  render: () => ({
    components: { Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch },
    setup: () => ({ SPORT_EMBLEMS, sport: ref('table-tennis'), isOn: ref(true) }),
    template: `
      <Select v-model="sport">
        <SelectTrigger class="w-full">
          <SelectValue>{{ $t('sports.' + sport) }}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="(emblem, value) in SPORT_EMBLEMS" :key="value" :value="value">
            <component :is="emblem" class="size-6 text-foreground" />
            {{ $t('sports.' + value) }}
          </SelectItem>
          <SelectItem value="soon" disabled>Недоступный вариант</SelectItem>
        </SelectContent>
      </Select>
      <Label class="justify-between">Включено <Switch v-model="isOn" /></Label>
      <Label class="justify-between">Недоступно <Switch disabled /></Label>
    `,
  }),
}
