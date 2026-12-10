<script setup lang="ts">
import {computed, useAttrs} from 'vue'
import {stemScaleClasses, stemScaleStyle, type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {useStemScale} from '../composables/useStemScale'
import {stemIconPx, useStemIcon} from '../composables/useStemIcon'
import {stemArrowProps} from '../arrow'
import {embeddedUi} from '../theme/embedded'
import {useSelectSheet, call, selectSheetDefaults, selectSheetMenuDefaults, type SelectSheetProps, type SelectSheetMenuProps} from '../select-sheet'
import SSelectSheet from './SSelectSheet.vue'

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
 *
 * On a phone (below `sm`, where SModal is a sheet) the menu is a sheet from
 * the bottom instead (SSelectSheet): the same items in 56px rows, a tick on
 * what is chosen, the menu's item slots in the rows. `title` heads it —
 * without one, the label of the UFormField around the field, else the
 * placeholder — and `description` goes under it. One choice closes it;
 * with `multiple` each tap sets or clears a tick and it stays open.
 * The search is a bar fixed under the sheet's header (none with
 * `:search-input="false"`), the sheet then of a fixed height; it takes the
 * focus, and the keyboard, only with `:search-input="{autofocus: true}"`:
 * a short list is chosen with a tap, and the keyboard would cover half of
 * it. `create-item` adds its row there too.
 * `virtualize` holds in the sheet too: only the rows in sight are drawn.
 * `:sheet="false"` keeps the menu on a phone too.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & SelectSheetProps & SelectSheetMenuProps & {
  /** The trigger inside a box that is not its own: see above. */
  embedded?: boolean
  /** USelectMenu's: the search in the menu (true), its input's props, or none (false). */
  searchInput?: boolean | Record<string, unknown>
}>(), {...stemScaleDefaults, ...selectSheetDefaults, ...selectSheetMenuDefaults, embedded: false, searchInput: true})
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
  return embeddedUi(content ? {...given, content} : given, props.embedded)
})

const searchProps = computed(() => (typeof props.searchInput === 'object' ? props.searchInput : {}) as {placeholder?: string, autofocus?: boolean})
const sheet = useSelectSheet(props, attrs, {hold: () => !!props.searchInput && searchProps.value.autofocus === true})
const searchTerm = computed(() => (attrs.searchTerm ?? attrs['search-term']) as string | undefined)
</script>

<template>
  <USelectMenu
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
      :by="by"
      :filter-fields="filterFields"
      :ignore-filter="ignoreFilter"
      :create-item="createItem"
      :search-input="(searchInput as any)"
      :open="sheet.asSheet.value ? false : sheet.open.value"
      :variant="embedded ? 'none' : attrs.variant as any"
      :class="scaleClasses"
      :style="resolvedStyle"
      :ui="ui as any"
      @update:model-value="sheet.onFieldValue"
      @update:open="sheet.onFieldOpen"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </USelectMenu>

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
      :search="!!searchInput"
      :search-placeholder="searchProps.placeholder"
      :search-term="searchTerm"
      :autofocus="searchProps.autofocus === true"
      :virtualize="(attrs.virtualize as any)"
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
