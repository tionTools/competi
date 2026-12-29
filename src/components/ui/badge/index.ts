import { cva, type VariantProps } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'inline-flex shrink-0 items-center justify-center font-medium tabular-nums',
  {
    variants: {
      color: {
        1: 'bg-badge-1 text-badge-1-foreground',
        2: 'bg-badge-2 text-badge-2-foreground',
        3: 'bg-badge-3 text-badge-3-foreground',
        4: 'bg-badge-4 text-badge-4-foreground',
        5: 'bg-badge-5 text-badge-5-foreground',
        6: 'bg-badge-6 text-badge-6-foreground',
        7: 'bg-badge-7 text-badge-7-foreground',
        8: 'bg-badge-8 text-badge-8-foreground',
      },
      shape: {
        round: 'rounded-full',
        square: 'rounded-[22%]',
      },
      size: {
        sm: 'size-5 text-[0.625rem]',
        md: 'size-6.5 text-sm font-bold',
        lg: 'size-8 text-sm',
        xl: 'size-22 text-[2.75rem] font-bold outline-[1.5px] -outline-offset-5 outline-current',
      },
    },
  },
)

export const BADGE_COLORS = [1, 2, 3, 4, 5, 6, 7, 8] as const

export type BadgeVariants = VariantProps<typeof badgeVariants>
