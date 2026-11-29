<script lang="ts">
export type LabelColor = 'muted' | 'primary' | 'info' | 'success' | 'warning' | 'danger'
export type LabelSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

/**
 * The text colours a label takes, and the icon each has as a hint (SHint).
 * `primary` is the default text color; `info` the theme's info (sky by default).
 * In light mode info, success and warning are a 700 and danger a 600: the
 * lightest that pass AA (4.5:1) as small text on white.
 */
export const labelColors: Record<LabelColor, {text: string, icon: string}> = {
  muted: {text: 'text-(--ui-text-muted)', icon: 'i-ph-info'},
  primary: {text: 'text-(--ui-text)', icon: 'i-ph-info'},
  info: {text: 'text-(--ui-color-info-700) dark:text-(--ui-color-info-400)', icon: 'i-ph-info'},
  success: {text: 'text-(--ui-color-success-700) dark:text-(--ui-success)', icon: 'i-ph-check-circle'},
  warning: {text: 'text-(--ui-color-warning-700) dark:text-(--ui-warning)', icon: 'i-ph-warning'},
  danger: {text: 'text-(--ui-color-error-600) dark:text-(--ui-error)', icon: 'i-ph-warning-circle'},
}
</script>

<script setup lang="ts">
import {computed} from 'vue'
import {stemScale, stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'

/**
 * An icon and a text, on the Stem scale: a date, a duration, a count, the
 * meta line of a card or of a menu item. A <span> by default (`as` for
 * another tag), so it can stand inside a button, a link or a menu item.
 * SHint is one: a paragraph that wraps, in a colour with its icon.
 *
 * - `icon`, and `label` or the default slot.
 * - `size`: `xs` (the default) to `xl` — text, icon (and line height) and
 *   gap. `text-size`, `icon-size`, `space-x` (the gap) move one of them.
 * - `color`: `muted`, `primary`, `info`, `success`, `warning`, `danger`;
 *   none (the default) keeps the text colour of what holds it.
 * - `trailing`: the icon after the text.
 * - `wrap`: the text on as many lines as it needs, the icon on the first.
 *   Without it, one line, truncated where it runs out of room.
 *
 * The text is trimmed by the letter's air on the side of the icon, as a
 * button's label. No padding nor margin of its own. The lines are as tall
 * as the size's icon whatever `icon-size` says: a bigger or smaller icon
 * stays centred on the first line, overhanging it if it must.
 */
const props = withDefaults(defineProps<StemScaleProps & {
  icon?: string
  label?: string
  color?: LabelColor
  size?: LabelSize
  as?: string
  trailing?: boolean
  wrap?: boolean
}>(), {
  ...stemScaleDefaults,
  icon: undefined,
  label: undefined,
  color: undefined,
  size: undefined,
  as: 'span',
  trailing: false,
  wrap: false,
})

// Scale props inherited from a parent when not given; xs by default.
const scale = useStemScale(props, {size: 'xs'})
const scaleClasses = computed(() => [`s-size-${scale.value.size}`, ...stemScaleClasses(scale.value)])
// The size's own icon, the text's line height; --s-icon-size may differ.
const scaleStyle = computed(() => ({
  ...stemScaleStyle(scale.value),
  '--s-label-line': `${stemScale[scale.value.size ?? 'xs'].icon}px`,
}))

const trim = computed(() => {
  if (!props.icon) return undefined
  return props.trailing ? 'me-[calc(var(--s-label-icon-end,0em)*-1)]' : 'ms-[calc(var(--s-label-icon-start,0em)*-1)]'
})
</script>

<template>
  <component
      :is="as"
      :class="[
        'gap-(--s-gap) text-(length:--s-text) leading-(--s-label-line)',
        wrap ? 'flex items-start' : 'inline-flex min-w-0 items-center whitespace-nowrap',
        trailing && 'flex-row-reverse',
        scaleClasses,
        color && labelColors[color].text,
      ]"
      :style="scaleStyle"
  >
    <UIcon
        v-if="icon"
        :name="icon"
        class="size-(--s-icon-size) shrink-0"
        :class="wrap && 'my-[calc((var(--s-label-line)-var(--s-icon-size))/2)]'"
    />
    <span :class="[trim, !wrap && 'min-w-0 truncate [overflow-x:clip]! [overflow-y:visible]!']"><slot>{{ label }}</slot></span>
  </component>
</template>
