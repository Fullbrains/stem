<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {stemIconPx, useStemIcon} from '../composables/useStemIcon'
import {stemArrowProps} from '../arrow'
import {useSelectSheet, selectSheetDefaults, type SelectSheetProps} from '../select-sheet'
import SSelectSheet from './SSelectSheet.vue'

/**
 * USelect on the Stem scale — a native-feeling select. At a given `size` the trigger is exactly as tall as an SButton; border
 * and focus ring are drawn inside. The menu's items are controls of the same
 * size too.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. The menu floats in a
 * portal, out of reach of the classes on the trigger, so they go on its
 * `content` as well. Every USelect prop, event and slot passes through.
 *
 * On a phone (below `sm`, where SModal is a sheet) the menu is a sheet from
 * the bottom instead (SSelectSheet): the same items in 56px rows, a tick on
 * what is chosen, the menu's item slots in the rows. `title` heads it —
 * without one, the label of the UFormField around the field, else the
 * placeholder — and `description` goes under it. One choice closes it;
 * with `multiple` each tap sets or clears a tick and it stays open.
 * `:sheet="false"` keeps the menu on a phone too.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & SelectSheetProps>(), {...stemScaleDefaults, ...selectSheetDefaults})
const attrs = useAttrs()

// `arrow` (true; bare, it comes as ''): Stem's arrow, kept off the corners
// (see SPopover).
const arrowed = computed(() => stemArrowProps(attrs.arrow === '' ? true : attrs.arrow, attrs.content))

const scale = useStemScale(props)
// The caret: the app's own at this icon size (`stem.icons`); a `trailing-icon` given wins.
const caretIcon = useStemIcon('chevronDown', () => stemIconPx(scale.value))
const scaleClasses = computed(() => stemScaleClasses(scale.value))
const resolvedStyle = computed(() => stemScaleStyle(scale.value))

const ui = computed(() => {
  const given = (attrs.ui ?? {}) as Record<string, unknown>
  const content = [given.content, ...stemMenuClasses(scale.value)].filter(Boolean).join(' ')
  return content ? {...given, content} : given
})

const sheet = useSelectSheet(props, attrs)
</script>

<template>
  <USelect
      :size="scale.size"
      :trailing-icon="caretIcon"
      v-bind="$attrs"
      :arrow="arrowed.arrow as any"
      :content="arrowed.content as any"
      :items="(items as any)"
      :model-value="(sheet.value.value as any)"
      :multiple="multiple"
      :value-key="valueKey"
      :label-key="labelKey"
      :description-key="descriptionKey"
      :selected-icon="selectedIcon"
      :open="sheet.asSheet.value ? false : sheet.open.value"
      :class="scaleClasses"
      :style="resolvedStyle"
      :ui="ui"
      @update:model-value="sheet.onFieldValue"
      @update:open="sheet.onFieldOpen"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </USelect>

  <SSelectSheet
      v-if="sheet.asSheet.value"
      :open="sheet.open.value"
      :title="sheet.title.value"
      :description="description"
      :items="(items as any)"
      :model-value="sheet.value.value"
      :multiple="multiple"
      :value-key="valueKey ?? 'value'"
      :label-key="labelKey"
      :description-key="descriptionKey"
      :selected-icon="selectedIcon"
      @update:model-value="sheet.onSheetValue"
      @update:open="sheet.onSheetOpen"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </SSelectSheet>
</template>
