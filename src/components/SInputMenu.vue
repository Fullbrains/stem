<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {stemIconPx, useStemIcon} from '../composables/useStemIcon'
import {stemArrowProps} from '../arrow'
import {useSelectSheet, call, selectSheetDefaults, selectSheetMenuDefaults, type SelectSheetProps, type SelectSheetMenuProps} from '../select-sheet'
import SSelectSheet from './SSelectSheet.vue'

/**
 * UInputMenu on the Stem scale — an autocomplete field. At a given `size` the trigger is exactly as tall as an SButton; border
 * and focus ring are drawn inside. The menu's items are controls of the same
 * size too.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. The menu floats in a
 * portal, out of reach of the classes on the trigger, so they go on its
 * `content` as well. Every UInputMenu prop, event and slot passes through.
 *
 * On a phone (below `sm`, where SModal is a sheet) the menu is a sheet from
 * the bottom instead (SSelectSheet): the same items in 56px rows, a tick on
 * what is chosen, the menu's item slots in the rows. `title` heads it —
 * without one, the label of the UFormField around the field, else the
 * placeholder — and `description` goes under it. One choice closes it;
 * with `multiple` each tap sets or clears a tick and it stays open.
 * There the field is not typed into: a tap on it opens the sheet, and the
 * typing happens in the sheet's search bar, which takes the focus and the
 * keyboard once the sheet is in place. `create-item` adds its row there
 * too. Not with `mode="autocomplete"`: that is a text with suggestions, not
 * a choice, and keeps its menu.
 * `:sheet="false"` keeps the menu on a phone too.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & SelectSheetProps & SelectSheetMenuProps>(), {...stemScaleDefaults, ...selectSheetDefaults, ...selectSheetMenuDefaults})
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

const sheet = useSelectSheet(props, attrs, {applies: () => attrs.mode !== 'autocomplete', hold: () => true})
const searchTerm = computed(() => (attrs.searchTerm ?? attrs['search-term']) as string | undefined)

/** On the input, on a phone: it opens the sheet and takes no typing, so no
 keyboard of its own (`readonly`, and `inputmode` for the browsers that
 raise one all the same). */
const fieldAttrs = computed(() => sheet.asSheet.value
    ? {readonly: true, inputmode: 'none' as const, onClick: sheet.openSheet, onFocus: sheet.openSheet}
    : {})
</script>

<template>
  <UInputMenu
      :size="scale.size"
      :trailing-icon="caretIcon"
      v-bind="{...$attrs, ...fieldAttrs}"
      :arrow="arrowed.arrow as any"
      :content="arrowed.content as any"
      :items="(items as any)"
      :model-value="(sheet.value.value as any)"
      :multiple="multiple"
      :value-key="valueKey"
      :label-key="labelKey"
      :description-key="descriptionKey"
      :selected-icon="selectedIcon"
      :by="by"
      :filter-fields="filterFields"
      :ignore-filter="ignoreFilter"
      :create-item="createItem"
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
  </UInputMenu>

  <!-- `return-focus` false: back on the input, the focus would open the
       sheet again. -->
  <SSelectSheet
      v-if="sheet.asSheet.value"
      :open="sheet.open.value"
      :title="sheet.title.value"
      :description="description"
      :items="(items as any)"
      :model-value="sheet.value.value"
      :multiple="multiple"
      :value-key="valueKey"
      :label-key="labelKey"
      :description-key="descriptionKey"
      :selected-icon="selectedIcon"
      :by="by"
      :filter-fields="filterFields"
      :ignore-filter="ignoreFilter"
      :create-item="createItem"
      search
      :search-term="searchTerm"
      autofocus
      locale="inputMenu"
      :return-focus="false"
      @update:model-value="sheet.onSheetValue"
      @update:open="sheet.onSheetOpen"
      @update:search-term="call(attrs['onUpdate:searchTerm'], $event)"
      @create="call(attrs.onCreate, $event)"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </SSelectSheet>
</template>
