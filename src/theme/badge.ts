import {sizes} from './sizes'

export default {
  // Same scale as a button: at a given size a badge is as tall as a button,
  // with the same text, icon, padding and radius. Squircle; pill via `rounded`.
  slots: {
    // Its own weight, whatever the text it sits in: a variable font's axis
    // (font-variation-settings) inherits, and a bold row would thicken it.
    // A tag, not text to copy: no selection (LAT-870).
    base: 's-corner font-normal [font-variation-settings:normal] select-none',
    // The optical label trim on the side of an icon or avatar; `alone`
    // without icons. The siblings decide; the more specific selectors win.
    // It truncates along the line only, as a button's label: its line is as
    // tall as the icon, at xs as the text itself, and clipped on both axes
    // the descenders (g, y) lost their bottoms.
    // Trimmed to the cap height (text-box), so the capitals sit in the
    // optical middle; the line keeps the icon's height, the text centred in
    // it, so a badge with or without an icon stays as tall. Where text-box
    // is not supported (Firefox) it is the plain line.
    label: 'min-w-0 [text-box:trim-both_cap_alphabetic] min-h-(--s-icon-size) content-center [overflow-x:clip]! [overflow-y:visible]! ms-[calc(var(--s-label-alone-start,0em)*-1)] me-[calc(var(--s-label-alone-end,0em)*-1)] [[data-slot=leadingIcon]+&]:ms-[calc(var(--s-label-icon-start,0em)*-1)] [[data-slot=leadingAvatar]+&]:ms-[calc(var(--s-label-icon-start,0em)*-1)] [&:has(+[data-slot=trailingIcon])]:me-[calc(var(--s-label-icon-end,0em)*-1)]',
  },
  variants: {
    size: sizes,
  },
  compoundVariants: [
    // Icon only (no label): Nuxt UI calls it `square` and gives it a smaller
    // padding of its own. On the scale it keeps the size's padding, so it is
    // as tall as the same control with a label — and square, since padding-x
    // and padding-y are equal unless space-x / space-y set them apart.
    {square: true, class: {base: 'px-(--s-px)! py-(--s-py)! mx-0!'}},
    {
      color: 'primary',
      variant: 'solid',
      class: `
        text-white dark:text-stem-900
        bg-gray-800 dark:bg-stem-100
      `,
    },
    {
      color: 'neutral',
      variant: 'solid',
      class: `
        text-white dark:text-white
        bg-stem-600 dark:bg-stem-600
      `,
    },
    {
      color: 'primary',
      variant: 'outline',
      class: `
        text-gray-800 dark:text-stem-100
        ring-gray-800/50 dark:ring-stem-100/50
      `,
    },
    {
      color: 'neutral',
      variant: 'outline',
      class: `
        text-stem-600 dark:text-stem-400
        ring-iron-500/30 dark:ring-iron-400/30
      `,
    },
    {
      color: 'secondary',
      variant: 'solid',
      class: `
        text-(--ui-text) dark:text-iron-100
        bg-white dark:bg-iron-800
      `,
    },
    {
      color: 'error',
      variant: 'solid',
      class: `
        bg-rose-600 dark:bg-rose-600
      `,
    },
    // Soft and subtle in a status colour: the text two steps darker than the
    // colour itself (700; 300 in dark), which on its own /10 ground was too
    // light to read. Ground and ring stay Nuxt UI's.
    {
      color: 'success',
      variant: ['soft', 'subtle'],
      class: 'text-(--ui-color-success-700) dark:text-(--ui-color-success-300)',
    },
    {
      color: 'info',
      variant: ['soft', 'subtle'],
      class: 'text-(--ui-color-info-700) dark:text-(--ui-color-info-300)',
    },
    {
      color: 'warning',
      variant: ['soft', 'subtle'],
      class: 'text-(--ui-color-warning-700) dark:text-(--ui-color-warning-300)',
    },
    {
      color: 'error',
      variant: ['soft', 'subtle'],
      class: 'text-(--ui-color-error-700) dark:text-(--ui-color-error-300)',
    },
    {
      color: ['primary', 'neutral', 'secondary'],
      variant: 'soft',
      class: `
        text-muto-800 dark:text-muto-200
        bg-iron-400/20
      `,
    },
    {
      color: ['primary', 'neutral'],
      variant: 'subtle',
      class: `
        text-muto-800 dark:text-muto-200
        bg-iron-400/20
        ring-muto-500/30 dark:ring-muto-300/20
      `,
    },
    {
      color: 'secondary',
      variant: 'subtle',
      class: `
        text-(--ui-text) dark:text-iron-100
        bg-white dark:bg-iron-800
        ring-inset ring-(--ui-border)
      `,
    },
  ],
}
