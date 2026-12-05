<script setup lang="ts">
import {computed} from 'vue'
import {useAppConfig} from '#imports'

/**
 * The "done" button of Stem's surfaces: SCloseButton's twin, an
 * SModalButton with the app's check icon (`ui.icons.check`), primary and
 * solid, the one SModal shows on the left of its X (`ok`). For a surface
 * that stays open while its reader chooses — several checkboxes, a multiple
 * select — and needs a plain way to say "that is all".
 *
 * Icon only, so `label` is its accessible name (aria-label), never shown:
 * "OK" by default. Everything else — `size`, the scale props, `disabled`,
 * `@click` — passes through to SModalButton and SButton.
 */
const props = withDefaults(defineProps<{
  /** Accessible name (aria-label). Not rendered. */
  label?: string
  /** This button's icon, instead of the app's check icon (`ui.icons.check`). */
  icon?: string
}>(), {label: 'OK', icon: undefined})

const appConfig = useAppConfig()
const icon = computed(() => props.icon ?? appConfig.ui?.icons?.check ?? 'i-ph-check-bold')
</script>

<template>
  <SModalButton :icon="icon" color="primary" variant="solid" :aria-label="props.label"/>
</template>
