<script setup lang="ts">
import {computed, nextTick, onBeforeUnmount, ref, useSlots, useTemplateRef, watch} from 'vue'
import {useFilter, useLocale} from '@nuxt/ui/composables'
import {compare, get} from '@nuxt/ui/utils'
import {useAppConfig} from '#imports'
import {focusInPlace, releaseFocus} from '../select-sheet'
import {modalButtonGap} from '../theme/modal-button'

/**
 * The sheet SSelect, SSelectMenu and SInputMenu open on a phone in place of
 * their menu: SModal from the bottom, compact header, no footer, 48px rows
 * in bands as SDropdownMenu's sheet. It draws the field's own
 * `items` — plain values or objects, flat or in groups, `label` headings,
 * `separator`s, `disabled`, icon, avatar, description — and gives back its
 * value: a tick on what is chosen.
 *
 * One choice closes it. With `multiple` every tap sets or clears a tick and
 * the sheet stays open: the close button, Esc and a tap outside close it.
 *
 * `search`: a search bar fixed under the header, and a sheet of a fixed
 * height (85svh), so the list does not jump as it narrows. It filters as
 * the menu does (`filter-fields`, the label by default; `ignore-filter`
 * leaves it to whoever listens to `update:searchTerm`), empty again at
 * every opening. `autofocus` gives it the focus, and the phone's keyboard,
 * once the sheet is in place. `create-item` adds the row that creates what
 * was typed (`create`).
 *
 * `virtualize` (as the menu's, `true` or `{estimateSize, overscan}`): only
 * the rows in sight are drawn — a list of thousands opened and narrowed at
 * every letter in a second, drawn whole. The rows then stand in one band,
 * without headings or separators, each exactly `estimateSize` tall (48 by
 * default): one line, cut where it ends; it implies the fixed height a
 * search gives the sheet, search or not.
 *
 * The menu's slots fill the rows: `item`, `item-leading`, `item-label`,
 * `item-description`, `item-trailing`, `content-top`, `content-bottom`,
 * `empty`, `create-item-label`, with the same params.
 */
type Item = unknown
type ItemObject = Record<string, unknown> & {
  type?: 'label' | 'separator' | 'item'
  icon?: string
  avatar?: Record<string, unknown>
  disabled?: boolean
  class?: unknown
  onSelect?: (event: Event) => void
}

const props = withDefaults(defineProps<{
  open?: boolean
  title?: string
  description?: string
  items?: Item[] | Item[][]
  modelValue?: unknown
  multiple?: boolean
  /** The key of an item that is its value; none, the item itself. */
  valueKey?: string
  labelKey?: string
  descriptionKey?: string
  /** How two values compare (Reka's `by`): a key, or a function. */
  by?: string | ((a: unknown, b: unknown) => boolean)
  search?: boolean
  searchPlaceholder?: string
  searchTerm?: string
  filterFields?: string[]
  ignoreFilter?: boolean
  /** `true` or `'always'`, or `{position, when}`, as USelectMenu's. */
  createItem?: boolean | 'always' | {position?: 'top' | 'bottom', when?: 'empty' | 'always'}
  /** The search takes the focus when the sheet opens. */
  autofocus?: boolean
  selectedIcon?: string
  /** Whose words: Nuxt UI's locale has a set for each. */
  locale?: 'selectMenu' | 'inputMenu'
  /** Closing, the focus goes back to the field (true); false where that would open it again. */
  returnFocus?: boolean
  /** Only the rows in sight are drawn: see above. */
  virtualize?: boolean | {estimateSize?: number, overscan?: number}
}>(), {
  open: false,
  title: undefined,
  description: undefined,
  items: () => [],
  modelValue: undefined,
  multiple: false,
  valueKey: undefined,
  labelKey: 'label',
  descriptionKey: 'description',
  by: undefined,
  search: false,
  searchPlaceholder: undefined,
  searchTerm: undefined,
  filterFields: undefined,
  ignoreFilter: false,
  createItem: false,
  autofocus: false,
  selectedIcon: undefined,
  locale: 'selectMenu',
  returnFocus: true,
  virtualize: false,
})

const emit = defineEmits<{
  'update:open': [value: boolean]
  'update:modelValue': [value: unknown]
  'update:searchTerm': [value: string]
  create: [value: string]
}>()

const {t} = useLocale()
const {filterGroups} = useFilter()
const appConfig = useAppConfig()
const checkIcon = computed(() => props.selectedIcon ?? appConfig.ui?.icons?.check ?? 'i-ph-check')

const isObject = (item: Item): item is ItemObject => typeof item === 'object' && item !== null
const isStructural = (item: Item) => isObject(item) && !!item.type && ['label', 'separator'].includes(item.type)
const valueOf = (item: Item) => props.valueKey && isObject(item) ? get(item, props.valueKey) : item
const labelOf = (item: Item) => isObject(item) ? get(item, props.labelKey) : item
const descriptionOf = (item: Item) => isObject(item) ? get(item, props.descriptionKey) : undefined

const same = (a: unknown, b: unknown) => compare(a, b, props.by as any)
const selected = (item: Item) => {
  const value = valueOf(item)
  return props.multiple
      ? Array.isArray(props.modelValue) && props.modelValue.some(chosen => same(chosen, value))
      : same(props.modelValue, value)
}

// The search: the parent's term if it gives one, and empty at every opening.
const term = ref(props.searchTerm ?? '')
watch(() => props.searchTerm, (value) => { term.value = value ?? '' })
function setTerm(value: string) {
  term.value = value
  emit('update:searchTerm', value)
}
watch(() => props.open, (value) => {
  if (value && term.value) setTerm('')
  if (!value) releaseFocus()
})

const groups = computed<Item[][]>(() => {
  const list = props.items ?? []
  const all = (list.length ? (Array.isArray(list[0]) ? list : [list]) : []) as Item[][]
  if (!props.search || props.ignoreFilter || !term.value) return all
  return filterGroups(all as any, term.value, {
    fields: props.filterFields ?? [props.labelKey],
    isStructural,
  }) as Item[][]
})
const found = computed(() => groups.value.flat().filter(item => !isStructural(item)))

const creates = computed(() => {
  if (!props.createItem || !term.value) return false
  const always = props.createItem === 'always' || (typeof props.createItem === 'object' && props.createItem.when === 'always')
  if (!always) return !found.value.length
  const made = props.valueKey ? {[props.valueKey]: term.value} : term.value
  return !found.value.some(item => compare(item, made, (props.by ?? props.valueKey) as any))
})
const createAt = computed(() => (typeof props.createItem === 'object' && props.createItem.position) || 'bottom')

/**
 * The sheet's bands, as SDropdownMenu's: the rows between two separators —
 * a group's end, a `separator` item, a `label`, which heads the band after
 * it. `i` is the item's place in its group, as the menu's slots get it.
 */
type Band = {label?: ItemObject, rows: {item: Item, i: number}[]}
const bands = computed<Band[]>(() => groups.value.flatMap((group) => {
  const out: Band[] = []
  let band: Band | undefined
  group.forEach((item, i) => {
    if (isObject(item) && item.type === 'separator') return void (band = undefined)
    if (isObject(item) && item.type === 'label') return void out.push(band = {label: item, rows: []})
    if (!band) out.push(band = {rows: []})
    band.rows.push({item, i})
  })
  return out
}))

/**
 * `virtualize`: every row of every band in one list, and the slice of it in
 * sight — from where the list stands in what scrolls, at `estimateSize`
 * each, with `overscan` more on both sides. Back to the top at every search.
 */
const virtual = computed(() => {
  if (!props.virtualize) return undefined
  const given = props.virtualize === true ? {} : props.virtualize
  return {size: given.estimateSize ?? 48, overscan: given.overscan ?? 8}
})
const flatRows = computed(() => bands.value.flatMap(band => band.rows))
const scroller = useTemplateRef<HTMLElement>('scroller')
const listEl = useTemplateRef<HTMLElement>('listEl')
const scrollTop = ref(0)
const viewHeight = ref(0)
function measure() {
  if (!scroller.value) return
  scrollTop.value = scroller.value.scrollTop - (listEl.value?.offsetTop ?? 0)
  viewHeight.value = scroller.value.clientHeight
}
const sized = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
watch(scroller, (el, was) => {
  if (was) sized?.unobserve(was)
  if (el) {
    sized?.observe(el)
    measure()
  }
})
onBeforeUnmount(() => sized?.disconnect())
watch(term, () => {
  if (!scroller.value) return
  scroller.value.scrollTop = 0
  nextTick(measure)
})
const slice = computed(() => {
  const v = virtual.value
  const rows = flatRows.value
  if (!v) return {rows: [], before: 0, after: 0}
  // Before the sheet has a height, a screenful as a phone's.
  const height = viewHeight.value || 800
  const start = Math.max(0, Math.floor(scrollTop.value / v.size) - v.overscan)
  const end = Math.min(rows.length, Math.ceil((scrollTop.value + height) / v.size) + v.overscan)
  return {rows: rows.slice(start, end), before: start * v.size, after: (rows.length - end) * v.size}
})

const slots = useSlots()
/** With a description the row's icons stand on its label's line. */
const described = (item: Item) => !!(descriptionOf(item) || slots['item-description'])

// A row: 48px on the elevated ground, square, no tap highlight of the
// browser's (a rounded box, on a phone); disabled, its content at 30%.
const rowClass = 'flex min-h-12 w-full touch-manipulation gap-3 rounded-none bg-(--s-row-bg) px-4 py-2 text-left text-base text-(--s-row-text) outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ui-primary) active:bg-(--ui-bg-accented) disabled:*:opacity-30 relative not-last:border-b not-last:border-transparent not-last:after:absolute not-last:after:inset-x-(--s-px) not-last:after:-bottom-px not-last:after:h-px not-last:after:bg-(--s-row-line)'
// A band: a line above and below, in iron at 20% (the dark theme's border
// is the elevated ground itself). The one between two rows is the row's:
// indented by its padding on both sides, as in SDropdownMenu's sheet, drawn
// over its border, left transparent (the row is as tall as with a line).
const bandClass = 'flex flex-col border-y border-(color:--s-row-line)'

// Between the floating check and X, as in a modal's header.
const floatingGap = modalButtonGap('md')

function choose(item: Item) {
  if (isObject(item)) {
    if (item.disabled) return
    const select = new Event('select', {cancelable: true})
    item.onSelect?.(select)
    if (select.defaultPrevented) return
  }
  const value = valueOf(item)
  if (!props.multiple) {
    emit('update:modelValue', value)
    emit('update:open', false)
    return
  }
  const chosen = Array.isArray(props.modelValue) ? props.modelValue : []
  emit('update:modelValue', chosen.some(one => same(one, value))
      ? chosen.filter(one => !same(one, value))
      : [...chosen, value])
}

/** The row that creates what was typed: the parent adds it and chooses it;
 one choice closes the sheet, several keep it open for the next. */
function create() {
  emit('create', term.value)
  if (props.multiple) setTerm('')
  else emit('update:open', false)
}

/** What the slots get as `ui`: the menu's keys, the sheet's classes. */
const cls = (base: string) => (given?: {class?: unknown}) =>
  [base, given?.class].flat(Infinity as 1).filter(Boolean).join(' ')
const sheetUi = {
  itemLeadingIcon: cls('size-5 shrink-0'),
  itemLeadingAvatar: cls('shrink-0'),
  itemLeadingAvatarSize: () => 'xs' as const,
  itemLeadingChip: cls('size-5 shrink-0'),
  itemLeadingChipSize: () => 'md' as const,
  itemWrapper: cls('flex min-w-0 flex-1 flex-col'),
  itemLabel: cls('truncate'),
  itemDescription: cls('text-sm text-(--s-row-muted)'),
  itemTrailing: cls('ms-auto flex shrink-0 items-center gap-2'),
  itemTrailingIcon: cls('size-5 shrink-0'),
}

/** The rows' scale, for what a slot draws on its variables: 16px text, 20px
 icons, 12px between them, 16px at the sides. */
const sheetScale = {'--s-text': '16px', '--s-icon-size': '20px', '--s-gap': '12px', '--s-px': '16px'}

const searchEl = useTemplateRef<HTMLElement>('searchEl')
const searchInput = () => searchEl.value?.querySelector<HTMLInputElement>('input')

/**
 * On the sheet itself (Reka's DialogContent). Opening, the sheet takes the
 * focus, not its first control (the close button, ringed at the top of a
 * sheet a finger opened) — or its search does, once in place (`autofocus`).
 * The arrows, Home and End move among the rows, from the search too; Enter
 * in the search chooses the first row found.
 */
const sheetContent = computed(() => ({
  onOpenAutoFocus: (event: Event) => {
    event.preventDefault()
    if (props.search && props.autofocus) focusInPlace(searchInput)
    else (event.target as HTMLElement | null)?.focus({preventScroll: true})
  },
  onCloseAutoFocus: (event: Event) => {
    if (!props.returnFocus) event.preventDefault()
  },
  onKeydown: (event: KeyboardEvent) => {
    const typing = (event.target as HTMLElement).tagName === 'INPUT'
    const rows = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-sheet-row]:not(:disabled)')]
    if (!rows.length) return
    if (typing && event.key === 'Enter' && !event.isComposing) {
      event.preventDefault()
      rows[0]!.click()
      return
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    if (typing && ['Home', 'End'].includes(event.key)) return
    const at = rows.indexOf(document.activeElement as HTMLElement)
    const next = event.key === 'Home' ? 0
        : event.key === 'End' ? rows.length - 1
        : event.key === 'ArrowDown' ? Math.min(at + 1, rows.length - 1)
        : Math.max(at - 1, 0)
    event.preventDefault()
    rows[next]!.focus()
  },
}))

// With a search the sheet is as tall as it gets and the list scrolls under
// the bar; without, it is as tall as its rows.
const modalUi = computed(() => props.search || props.virtualize
    ? {content: 'h-[85svh]', body: 'flex min-h-0 flex-1 flex-col overflow-hidden p-0 sm:p-0'}
    : {body: 'p-0 sm:p-0 pb-4 sm:pb-4'})

const headed = computed(() => !!props.title || props.search)
</script>

<template>
  <SModal
      :open="open"
      :title="title"
      :description="description"
      :header="headed"
      :ok="multiple"
      header-compact
      :footer="false"
      :ui="modalUi"
      :content="sheetContent"
      @update:open="emit('update:open', $event)"
  >
    <template #body>
      <!-- The header's own buttons, its size and its distance from the edges. -->
      <div v-if="!headed" class="pointer-events-none sticky top-0 z-10 -mb-13 flex justify-end p-2.5" :style="{gap: floatingGap}">
        <!-- With several choices, a check to say "that is all", as SModal's `ok`. -->
        <SOkButton v-if="multiple" size="md" class="pointer-events-auto" @click="emit('update:open', false)"/>
        <SCloseButton size="md" class="pointer-events-auto" @click="emit('update:open', false)"/>
      </div>

      <!-- 16px, or iOS zooms the page onto the field. -->
      <div v-if="search" ref="searchEl" class="shrink-0 px-4 pt-3 pb-3">
        <SSearchBar
            :model-value="term"
            :placeholder="searchPlaceholder ?? t('selectMenu.search')"
            :min-input-width="0"
            :rounded="false"
            size="lg"
            class="[--s-text:16px]"
            @update:model-value="setTerm"
        />
      </div>

      <div
          ref="scroller"
          :style="sheetScale"
          class="s-sheet-rows relative flex flex-col gap-3"
          :class="[(search || virtual) && 'min-h-0 flex-1 overflow-y-auto pb-4', !headed && 'pt-13']"
          @scroll.passive="virtual && measure()"
      >
        <slot name="content-top"/>

        <div v-if="creates && createAt === 'top'" :class="bandClass">
          <button data-sheet-row type="button" :class="[rowClass, 'items-center']" @click="create">
            <span class="min-w-0 flex-1 truncate">
              <slot name="create-item-label" :item="term">{{ t(`${locale}.create`, {label: term}) }}</slot>
            </span>
          </button>
        </div>

        <!-- `virtualize`: one band, the rows in sight between two spacers as
             tall as the rows they stand for. -->
        <div
            v-if="virtual && flatRows.length"
            ref="listEl"
            role="listbox"
            :aria-multiselectable="multiple"
            :aria-label="title"
            :class="bandClass"
            :style="{paddingTop: `${slice.before}px`, paddingBottom: `${slice.after}px`}"
        >
          <button
              v-for="{item, i} in slice.rows"
              :key="`${valueOf(item)}-${i}`"
              data-sheet-row
              type="button"
              role="option"
              :aria-selected="selected(item)"
              :disabled="isObject(item) && item.disabled"
              :class="[rowClass, 'items-center overflow-hidden', isObject(item) && item.class as any]"
              :style="{height: `${virtual.size}px`, minHeight: 0}"
              @click="choose(item)"
          >
            <slot name="item" :item="item" :index="i" :ui="sheetUi">
              <slot name="item-leading" :item="item" :index="i" :ui="sheetUi">
                <UIcon v-if="isObject(item) && item.icon" :name="item.icon" class="size-5 shrink-0"/>
                <UAvatar v-else-if="isObject(item) && item.avatar" v-bind="item.avatar" size="xs"/>
                <UChip v-else-if="isObject(item) && item.chip" inset standalone v-bind="(item.chip as any)" size="md"/>
              </slot>
              <span class="min-w-0 flex-1 truncate">
                <slot name="item-label" :item="item" :index="i">{{ labelOf(item) }}</slot>
              </span>
              <slot name="item-trailing" :item="item" :index="i" :ui="sheetUi"/>
              <UIcon v-if="selected(item)" :name="checkIcon" class="size-5 shrink-0"/>
            </slot>
          </button>
        </div>

        <div
            v-else-if="bands.length"
            role="listbox"
            :aria-multiselectable="multiple"
            :aria-label="title"
            class="flex flex-col gap-3"
        >
          <!-- A headed band stands twice as far from the one above as its
               heading from its own rows. -->
          <div
              v-for="(band, b) in bands"
              :key="b"
              role="group"
              class="flex flex-col"
              :class="band.label && b > 0 && 'mt-3'"
          >
            <div
                v-if="band.label"
                role="presentation"
                class="flex items-center gap-2 px-4 pb-1.5 text-sm text-(--s-row-muted)"
                :class="[b === 0 && 'pt-3', band.label.class as any]"
            >
              <span class="min-w-0 flex-1 truncate">{{ labelOf(band.label) }}</span>
            </div>
            <div v-if="band.rows.length" :class="bandClass">
              <button
                  v-for="{item, i} in band.rows"
                  :key="i"
                  data-sheet-row
                  type="button"
                  role="option"
                  :aria-selected="selected(item)"
                  :disabled="isObject(item) && item.disabled"
                  :class="[rowClass, described(item) ? 'items-start [&>.iconify]:my-0.5' : 'items-center', isObject(item) && item.class as any]"
                  @click="choose(item)"
              >
                <slot name="item" :item="item" :index="i" :ui="sheetUi">
                  <slot name="item-leading" :item="item" :index="i" :ui="sheetUi">
                    <UIcon v-if="isObject(item) && item.icon" :name="item.icon" class="size-5 shrink-0"/>
                    <UAvatar v-else-if="isObject(item) && item.avatar" v-bind="item.avatar" size="xs"/>
                    <UChip v-else-if="isObject(item) && item.chip" inset standalone v-bind="(item.chip as any)" size="md"/>
                  </slot>
                  <span class="flex min-w-0 flex-1 flex-col">
                    <span class="truncate">
                      <slot name="item-label" :item="item" :index="i">{{ labelOf(item) }}</slot>
                    </span>
                    <span v-if="descriptionOf(item) || $slots['item-description']" class="text-sm text-(--s-row-muted)">
                      <slot name="item-description" :item="item" :index="i">{{ descriptionOf(item) }}</slot>
                    </span>
                  </span>
                  <slot name="item-trailing" :item="item" :index="i" :ui="sheetUi"/>
                  <UIcon v-if="selected(item)" :name="checkIcon" class="size-5 shrink-0"/>
                </slot>
              </button>
            </div>
          </div>
        </div>

        <div v-if="!found.length && !creates" class="px-4 py-6 text-center text-base text-(--ui-text-muted)">
          <slot name="empty" :search-term="term">
            {{ term ? t(`${locale}.noMatch`, {searchTerm: term}) : t(`${locale}.noData`) }}
          </slot>
        </div>

        <div v-if="creates && createAt === 'bottom'" :class="bandClass">
          <button data-sheet-row type="button" :class="[rowClass, 'items-center']" @click="create">
            <span class="min-w-0 flex-1 truncate">
              <slot name="create-item-label" :item="term">{{ t(`${locale}.create`, {label: term}) }}</slot>
            </span>
          </button>
        </div>

        <slot name="content-bottom"/>
      </div>
    </template>
  </SModal>
</template>
