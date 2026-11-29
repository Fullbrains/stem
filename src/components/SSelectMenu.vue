<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {embeddedUi} from '../theme/embedded'

/**
 * USelectMenu on the Stem scale — a select with search and multiple choice. At a given `size` the trigger is exactly as tall as an SButton; border
 * and focus ring are drawn inside. The menu's items are controls of the same
 * size too.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. The menu floats in a
 * portal, out of reach of the classes on the trigger, so they go on its
 * `content` as well. Every USelectMenu prop, event and slot passes through.
 *
 * `embedded`: the trigger inside a box that is not its own (a form cell) —
 * no border, background, padding, height nor radius, and the text of what
 * holds it. The menu keeps the scale.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & {
  /** The trigger inside a box that is not its own: see above. */
  embedded?: boolean
}>(), {...stemScaleDefaults, embedded: false})
const attrs = useAttrs()

const scale = useStemScale(props)
const scaleClasses = computed(() => stemScaleClasses(scale.value))
const resolvedStyle = computed(() => stemScaleStyle(scale.value))

const ui = computed(() => {
  const given = (attrs.ui ?? {}) as Record<string, unknown>
  const content = [given.content, ...stemMenuClasses(scale.value)].filter(Boolean).join(' ')
  return embeddedUi(content ? {...given, content} : given, props.embedded)
})
</script>

<template>
  <USelectMenu
      :size="scale.size"
      v-bind="$attrs"
      :variant="embedded ? 'none' : attrs.variant as any"
      :class="scaleClasses"
      :style="resolvedStyle"
      :ui="ui as any"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </USelectMenu>
</template>
