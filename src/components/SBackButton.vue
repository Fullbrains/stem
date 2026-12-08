<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {useStemScale} from '../composables/useStemScale'
import {useStemIcon} from '../composables/useStemIcon'
import {stemScale, type StemScaleProps} from '../theme/scale'

/**
 * The "back" button of Stem's surfaces: SCloseButton's twin, an
 * SModalButton with the app's left caret (`ui.icons.chevronLeft`), the one
 * SDropdownMenu's sheet shows at the top left of a submenu's view. For a
 * surface that pushes one view over another and needs the way back.
 *
 * Icon only, so `label` is its accessible name (aria-label), never shown:
 * "Back" by default. Everything else — `size`, the scale props, `disabled`,
 * `@click` — passes through to SModalButton and SButton.
 */
const props = withDefaults(defineProps<{
  /** Accessible name (aria-label). Not rendered. */
  label?: string
  /** This button's icon, instead of the app's left caret (`ui.icons.chevronLeft`). */
  icon?: string
}>(), {label: 'Back', icon: undefined})

// The caret at the size it inherits (SModalButton's sm by default), as SModalButton draws it.
const scale = useStemScale(useAttrs() as StemScaleProps, {size: 'sm'}, {provide: false})
const caret = useStemIcon('chevronLeft', () => stemScale[scale.value.size ?? 'sm'].icon)
const icon = computed(() => props.icon ?? caret.value)
</script>

<template>
  <SModalButton :icon="icon" :aria-label="props.label"/>
</template>
