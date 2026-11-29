<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {stemArrowProps} from '../arrow'
import {useHoverPointer} from '../composables/useHoverPointer'

/**
 * UTooltip with Stem's arrow: `arrow` (true) draws it instead of Reka's
 * plain V, kept 16px off the panel's corners. An object is Reka's arrow
 * props, laid over Stem's. Every other UTooltip prop, event and slot
 * passes through.
 *
 * Only where there is a hover to wait for: without a mouse or a trackpad
 * (a phone, a tablet used with a finger) a tooltip would open on the tap
 * that already does the thing, and cover it — so it is off, whatever the
 * width. `touch` keeps it on there too.
 */
defineOptions({inheritAttrs: false})

const props = defineProps<{
  arrow?: boolean | Record<string, unknown>
  content?: Record<string, unknown>
  disabled?: boolean
  /** On without a hovering pointer too. */
  touch?: boolean
}>()
const attrs = useAttrs()
const resolved = computed(() => stemArrowProps(props.arrow, props.content))
const hover = useHoverPointer()
const off = computed(() => props.disabled || (!props.touch && !hover.value))
</script>

<template>
  <UTooltip v-bind="attrs" :disabled="off" :arrow="resolved.arrow as any" :content="resolved.content as any">
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </UTooltip>
</template>
