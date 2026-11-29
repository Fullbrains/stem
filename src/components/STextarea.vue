<script setup lang="ts">
import {computed, ref, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {embeddedUi} from '../theme/embedded'

/**
 * UTextarea on the Stem scale — a multi-line text field. At a given `size` it is exactly as tall
 * as an SButton, with the same text, icon, padding and radius; border and
 * focus ring are drawn inside, so neither shifts the field.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. Every UTextarea prop, event and
 * slot passes through.
 *
 * `embedded`: inside a box that is not its own (a form cell, a note card) —
 * no border, background, padding, height nor radius, and the text of what
 * holds it.
 *
 * Exposes `textareaRef` and `autoResize`, as UTextarea does.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & {
  /** Inside a box that is not its own: see above. */
  embedded?: boolean
}>(), {...stemScaleDefaults, embedded: false})
const attrs = useAttrs()

const scale = useStemScale(props, {spaceY: '+1'})
const scaleClasses = computed(() => stemScaleClasses(scale.value))
const resolvedStyle = computed(() => stemScaleStyle(scale.value))
const ui = computed(() => embeddedUi(attrs.ui, props.embedded))

// The field itself, for whoever must focus it in place (iOS opens the
// keyboard only inside the tap) or measure it.
const field = ref<{textareaRef?: HTMLTextAreaElement, autoResize?: () => void} | null>(null)
defineExpose({
  textareaRef: computed(() => field.value?.textareaRef),
  autoResize: () => field.value?.autoResize?.(),
})
</script>

<template>
  <UTextarea
      ref="field"
      :size="scale.size"
      v-bind="$attrs"
      :variant="embedded ? 'none' : attrs.variant as any"
      :ui="ui as any"
      :class="scaleClasses"
      :style="resolvedStyle"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </UTextarea>
</template>
