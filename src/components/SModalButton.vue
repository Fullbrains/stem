<script setup lang="ts">
import {computed} from 'vue'
import type {ButtonProps} from '@nuxt/ui'
import {stemSizeSpace, type StemSizeValue, type StemSpaceValue} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {injectModalButtonLook} from '../composables/useModalButtonLook'

/**
 * A button of a modal's header: SButton, soft and rounded — the pill the
 * close button is, for the actions that stand beside it (a "Remove", a way
 * to open the content elsewhere). Nothing of its own about size: `size`,
 * `space`, `icon-size`, `text-size`… are SButton's, on the Stem scale.
 *
 * Its defaults: a pill a step lower than it would be — space-y '-1' over
 * what it inherits, else over its size — and wider in proportion: its
 * padding-x is its padding-y plus a seventh of its height, so it keeps the
 * same shape at every size (icon only: sm 36 × 28, md 46 × 36, lg 57 × 44).
 * A pill's round ends take more of its corners than a squircle's, and a
 * step of space more would not grow with it (2px a size, against 8px of
 * height). The gap stays the size's own. `space`, `space-x` or `space-y`
 * given by the caller (or inherited) win; given by the caller they replace
 * the default, and a shift moves from what it inherits, else from the
 * size's own ('-1' is the default).
 * The default `size` is sm. Icon only, pass `aria-label`.
 *
 * `variant`, `color` and `translucent` are its own, soft, primary and
 * translucent by default, or what a component above gives
 * (provideModalButtonLook). Every
 * other SButton prop and event passes through (`translucent`, `disabled`, `to`,
 * `loading`…).
 */
const props = withDefaults(defineProps<{
  variant?: ButtonProps['variant']
  color?: ButtonProps['color']
  size?: StemSizeValue
  space?: StemSpaceValue
  spaceX?: StemSpaceValue
  spaceY?: StemSpaceValue
}>(), {
  variant: undefined,
  color: undefined,
  size: undefined,
  space: undefined,
  spaceX: undefined,
  spaceY: undefined,
})

// Size and space inherited from a parent when not given; sm by default,
// a step lower than what it inherits. All of it goes on to the SButton, which
// gets a size of its own and so inherits nothing by itself.
const scale = useStemScale(props, {size: 'sm', spaceY: '-1'})

// A space-y that cancels the default ('+1' over '-1') is the size's own, said
// outright: left undefined, the SButton would put its own '-1' back.
const spaceY = computed(() => scale.value.spaceY ?? scale.value.space ?? stemSizeSpace(scale.value.size ?? 'sm'))

// Its own variant and colour, else the place's, else soft and primary.
const look = injectModalButtonLook()
const variant = computed(() => props.variant ?? look?.value?.variant ?? 'soft')
const color = computed(() => props.color ?? look?.value?.color ?? 'primary')
// The place's blur, if it says one: the caller's `translucent`, an attribute
// falling through to the SButton, still wins.
const translucent = computed(() => look?.value?.translucent)

// Padding-x in proportion to the height, unless a space-x was set.
const pillPadding = computed(() => scale.value.spaceX == null && scale.value.space == null
  ? {'--s-px': 'calc(var(--s-py) + (var(--s-icon-size) + 2 * var(--s-py)) / 7)'}
  : undefined)
</script>

<template>
  <SButton
      :variant="variant"
      :color="color"
      :translucent="translucent"
      rounded
      :size="scale.size"
      :space="scale.space"
      :space-x="scale.spaceX"
      :space-y="spaceY"
      :text-size="scale.textSize"
      :icon-size="scale.iconSize"
      :roundness="scale.roundness"
      :optical-label="scale.opticalLabel"
      :optical-pill="scale.opticalPill"
      :style="pillPadding"
  >
    <!-- The caller's slots go on to the SButton as they came: a badge
         before the caret (#trailing), a label of its own (#default). -->
    <template
        v-for="(_, name) in $slots"
        #[name]="slotProps"
    >
      <slot
          :name="name"
          v-bind="slotProps ?? {}"
      />
    </template>
  </SButton>
</template>
