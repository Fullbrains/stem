<script lang="ts">
import type {LabelColor, LabelSize} from './SLabel.vue'

export type HintColor = LabelColor
export type HintSize = LabelSize
</script>

<script setup lang="ts">
import {computed} from 'vue'
import {type StemScaleProps, stemScaleDefaults} from '../theme/scale'
import SLabel, {labelColors} from './SLabel.vue'

/**
 * A rule told where it applies, in one small line under or over what it is
 * about ("You can save it in many folders at once"). An SLabel: a
 * paragraph that wraps, in a colour, with that colour's icon.
 *
 * - `color`: `muted` (the default, a hint the reader can pass over),
 *   `primary`, `info`, `success`, `warning`, `danger`. The whole line takes
 *   it, and each has its own icon unless `icon` names another, or is
 *   `false` for a line of text alone.
 * - `size`: on the Stem scale, `xs` (the default) to `xl`: text, icon (and
 *   line height) and gap. `text-size`, `icon-size`, `space-x` (the gap)
 *   move one of them.
 *
 * No padding nor margin of its own: where it stands is its container's. The
 * icon sits on the first line, so a hint that wraps keeps it at the top.
 */
const props = withDefaults(defineProps<StemScaleProps & {
  color?: HintColor
  size?: HintSize
  /** Another icon than the color's own; `false` for none, the text alone. */
  icon?: string | false
}>(), {
  ...stemScaleDefaults,
  color: 'muted',
  size: undefined,
  icon: undefined,
})

const icon = computed(() => props.icon === false ? undefined : props.icon ?? labelColors[props.color].icon)
</script>

<template>
  <SLabel
      as="p"
      wrap
      :icon="icon"
      :color="color"
      :size="size"
      :text-size="textSize"
      :icon-size="iconSize"
      :space="space"
      :space-x="spaceX"
      :space-y="spaceY"
      :roundness="roundness"
      :rounded="rounded"
      :optical-label="opticalLabel"
      :optical-pill="opticalPill"
  >
    <slot/>
  </SLabel>
</template>
