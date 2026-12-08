<script setup lang="ts">
import {computed, ref, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults, stemSizeSpace} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {embeddedUi} from '../theme/embedded'

/**
 * UInputTags on the Stem scale — a field that collects tags. At a given `size` it is exactly as tall
 * as an SButton, with the same text, icon, padding and radius; border and
 * focus ring are drawn inside, so neither shifts the field.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. Every UInputTags prop, event and
 * slot passes through.
 *
 * `embedded`: inside a box that is not its own (a form cell, a card) — no
 * border, background, padding, height nor radius, and the text of what
 * holds it.
 *
 * Exposes `inputRef`, the <input> itself, as UInputTags does.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & {
  /** Inside a box that is not its own: see above. */
  embedded?: boolean
}>(), {...stemScaleDefaults, embedded: false})
const attrs = useAttrs()
const ui = computed(() => embeddedUi(attrs.ui, props.embedded))

// The field itself, for whoever must focus it in place (iOS opens the
// keyboard only inside the tap) or measure it.
const field = ref<{inputRef?: HTMLInputElement} | null>(null)
defineExpose({inputRef: computed(() => field.value?.inputRef)})

const scale = useStemScale(props)
const scaleClasses = computed(() => {
  const from = scale.value.spaceY ?? scale.value.space ?? (scale.value.size && stemSizeSpace(scale.value.size))
  return [...stemScaleClasses(scale.value), from != null && tagPyClass[String(from)]]
})
// The tags' padding-y: two steps below the field's own, so they follow its
// space as a button does (the theme has it per size, for a bare field). A
// class, since UInputTags gives its style to the inner input. Literal, so
// Tailwind sees them.
const tagPyClass: Record<string, string> = {
  '0': '[--s-tag-py:0px]', '3xs': '[--s-tag-py:0px]', '2xs': '[--s-tag-py:0px]', 'xs': '[--s-tag-py:2px]',
  'sm': '[--s-tag-py:4px]', 'md': '[--s-tag-py:6px]', 'lg': '[--s-tag-py:8px]', 'xl': '[--s-tag-py:10px]',
}
const resolvedStyle = computed(() => stemScaleStyle(scale.value))
</script>

<template>
  <UInputTags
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
  </UInputTags>
</template>
