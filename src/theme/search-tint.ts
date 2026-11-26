/**
 * The colour an SSearchFilter wears while it filters, on its chip and its
 * reset: a soft ground in that colour (/10, /15 on hover and while open).
 * Neutral has no entry: it is the grey every chip wears at rest. Written out
 * whole, with `!` over SButton's grey soft, so Tailwind finds every class.
 *
 * The text is not the colour itself, as on Nuxt UI's soft button: its 500 on
 * its own /15 ground reads 1.7–3.6 : 1 in light mode, under WCAG AA's 4.5 for
 * a 14px label. It is the 700 shade there (4.6–5.0 : 1), the 800 for warning
 * (6.2, where the 700 stops at 4.49), and the 400 in dark mode (5.0–8.1).
 */
export type SearchTintColor = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'

export const searchTint: Record<Exclude<SearchTintColor, 'neutral'>, {rest: string, open: string}> = {
  primary: {
    rest: 'bg-primary/10! hover:bg-primary/15! text-(--ui-color-primary-700)! dark:text-(--ui-color-primary-400)!',
    open: 'bg-primary/15! text-(--ui-color-primary-700)! dark:text-(--ui-color-primary-400)!',
  },
  secondary: {
    rest: 'bg-secondary/10! hover:bg-secondary/15! text-(--ui-color-secondary-700)! dark:text-(--ui-color-secondary-400)!',
    open: 'bg-secondary/15! text-(--ui-color-secondary-700)! dark:text-(--ui-color-secondary-400)!',
  },
  success: {
    rest: 'bg-success/10! hover:bg-success/15! text-(--ui-color-success-700)! dark:text-(--ui-color-success-400)!',
    open: 'bg-success/15! text-(--ui-color-success-700)! dark:text-(--ui-color-success-400)!',
  },
  info: {
    rest: 'bg-info/10! hover:bg-info/15! text-(--ui-color-info-700)! dark:text-(--ui-color-info-400)!',
    open: 'bg-info/15! text-(--ui-color-info-700)! dark:text-(--ui-color-info-400)!',
  },
  warning: {
    rest: 'bg-warning/10! hover:bg-warning/15! text-(--ui-color-warning-800)! dark:text-(--ui-color-warning-400)!',
    open: 'bg-warning/15! text-(--ui-color-warning-800)! dark:text-(--ui-color-warning-400)!',
  },
  error: {
    rest: 'bg-error/10! hover:bg-error/15! text-(--ui-color-error-700)! dark:text-(--ui-color-error-400)!',
    open: 'bg-error/15! text-(--ui-color-error-700)! dark:text-(--ui-color-error-400)!',
  },
}

export const searchTintOf = (color?: SearchTintColor) => !color || color === 'neutral' ? null : searchTint[color]
