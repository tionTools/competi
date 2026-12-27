import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-offset-3 focus-visible:outline-3 focus-visible:outline-ring *:data-[icon=end]:absolute *:data-[icon=end]:right-4 has-[>[data-icon=end]]:px-14 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          'border-2 border-foreground bg-primary text-primary-foreground shadow-key active:translate-y-0.5 active:shadow-key-pressed',
        destructive:
          'border-2 border-destructive bg-card text-destructive active:bg-destructive/10',
        outline: 'border-[1.5px] border-foreground bg-card active:bg-accent',
        secondary: 'bg-secondary text-secondary-foreground active:bg-secondary/80',
        ghost: 'active:bg-accent disabled:bg-transparent',
        link: 'underline underline-offset-4 disabled:bg-transparent',
      },
      size: {
        default: 'h-11 px-4 py-2 has-[>svg]:px-3',
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'relative min-h-14 rounded-lg px-6 text-lg/tight',
        icon: 'size-11',
        'icon-xs': "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
