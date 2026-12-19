<script setup lang="ts">
import {computed, useAttrs, useSlots} from 'vue'
import {stemArrowProps, STEM_ARROW_SHAPE} from '../arrow'

/**
 * UPopover with Stem's arrow: `arrow` (true) draws it instead of Reka's
 * plain V, kept 16px off the panel's corners. An object is Reka's arrow
 * props, laid over Stem's. Every other UPopover prop, event and slot
 * passes through.
 *
 * `bridge` lays an invisible strip over the gap between the anchor and
 * the panel, as part of the panel: the pointer resting in the gap is on
 * the panel. For a popover held open by hand on hover (a `reference`
 * anchor, an `open` of its own), which listens on the panel — `content`'s
 * onPointerenter/onPointerleave — where the strip is. `mode="hover"` with
 * a trigger needs none: Reka's grace area already covers the way.
 */
defineOptions({inheritAttrs: false})

const props = defineProps<{
  arrow?: boolean | Record<string, unknown>
  content?: Record<string, unknown>
  bridge?: boolean
}>()
const attrs = useAttrs()
const slots = useSlots()
const resolved = computed(() => stemArrowProps(props.arrow, props.content))

// UPopover's own default offset (8px); Reka adds the arrow's height to it.
const gap = computed(() => {
  if (!slots.content || !props.bridge) return 0
  const offset = Number(props.content?.sideOffset ?? 8)
  const arrow = props.arrow ? Number((resolved.value.arrow as {height?: number}).height ?? STEM_ARROW_SHAPE.height) : 0
  return Math.max(0, offset + arrow)
})
const passed = computed(() => Object.keys(slots).filter(name => !(gap.value && name === 'content')))
</script>

<template>
  <UPopover v-bind="attrs" :arrow="resolved.arrow as any" :content="resolved.content as any">
    <template v-for="slot in passed" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
    <template v-if="gap" #content="slotProps">
      <span class="s-popover-bridge" :style="{'--s-popover-gap': `${gap}px`}" aria-hidden="true"/>
      <slot name="content" v-bind="slotProps ?? {}"/>
    </template>
  </UPopover>
</template>
