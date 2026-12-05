<script setup lang="ts">
import {computed} from 'vue'
import {useAppConfig} from '#imports'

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

const appConfig = useAppConfig()
const icon = computed(() => props.icon ?? appConfig.ui?.icons?.chevronLeft ?? 'i-ph-caret-left')
</script>

<template>
  <SModalButton :icon="icon" :aria-label="props.label"/>
</template>
