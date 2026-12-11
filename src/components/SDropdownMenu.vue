<script setup lang="ts">
import {computed, ref, resolveComponent, useAttrs, useSlots, watch} from 'vue'
import type {DropdownMenuItem} from '@nuxt/ui'
import {type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {stemArrowProps} from '../arrow'
import {modalButtonGap} from '../theme/modal-button'
import {useStemScale} from '../composables/useStemScale'
import {useStemIcon} from '../composables/useStemIcon'
import {usePhone} from '../composables/usePhone'
import {useAppConfig} from '#imports'
import {sheetHandover} from '../select-sheet'

/**
 * UDropdownMenu on the Stem scale — a menu of actions. Its items are controls on the scale: at a given `size`, as tall as an
 * SButton, with the same text, icon, padding, gap and radius.
 *
 * `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness` move
 * one axis off `size`; `rounded` makes it a pill. The menu floats in a
 * portal, out of reach of the classes on the trigger, so they go on its
 * `content` as well. `arrow` (true) draws Stem's arrow (see SPopover).
 * Every UDropdownMenu prop, event and slot passes through.
 *
 * On a phone (below `sm`, where SModal is a sheet) it is a sheet from the
 * bottom instead: the action sheet iOS and Android use, above the thumb,
 * with 48px rows in bands, rather than a small menu hanging off a small button. The
 * same `items`: commands (`onSelect`), links (`to`), checkboxes (`checked`,
 * `onUpdateChecked`, a tick when on), `label` headings, `separator`s,
 * groups, `color: 'error'`, `disabled`; an item with `children` pushes
 * them in as a view of their own, as iOS does (SPushView), under its name
 * and a back button,
 * the sheet growing or shrinking to it. `title` and `description` head it; without a title, only a close
 * button, top right. The dropdown's slots fill the sheet's rows too:
 * `item`, `item-leading`, `item-label`, `item-description`,
 * `item-trailing`, the ones an item names (`slot`), `content-top` and
 * `content-bottom`, with the same params (the sheet's own parts have slots
 * too: `sheet-title`, `sheet-description`, `sheet-actions`, and
 * `sheet-head` for a submenu's head); what they draw on the scale's
 * variables (`--s-icon-size`, `--s-gap`, `--s-px`) is sized as the rows.
 * `:sheet="false"` keeps the dropdown on a phone too; `sheet-items` gives
 * the sheet items of its own, in place of `items`.
 *
 * Choosing an item closes the menu, in both forms, unless it is kept open:
 * `keep-open` keeps it open on its checkboxes (several choices, each
 * flipped in place; a command or a link still closes it), an item's own
 * `keepOpen` says so for that item (false too, under `keep-open`), and so
 * does an `onSelect` that calls `preventDefault()`, as in Reka. The close
 * button, Esc and a tap outside close it then.
 *
 * An item says more than Nuxt UI's, in both forms: `readonly` (only to
 * read: no hover, no select, not faded as a disabled one), `indent` (set in
 * under the item before it, without being a submenu), `suffix` (a few muted
 * words at the row's end), `switch` on a checkbox (drawn as a USwitch,
 * flipped in place, the menu left open), `sheetIcon` (the sheet's own icon
 * for the row), and on a `label` `caption` (a small line under the item
 * before it; in the sheet, that item's description). A sheet closing on a
 * choice hands over to what the choice opens (a modal): see `choose`.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & {
  /** Stem's arrow (true), or Reka's arrow props laid over it. */
  arrow?: boolean | Record<string, unknown>
  content?: Record<string, unknown>
  items?: DropdownMenuItem[] | DropdownMenuItem[][]
  /** The sheet's own items, in place of `items`: what a phone shows. */
  sheetItems?: DropdownMenuItem[] | DropdownMenuItem[][]
  /** A sheet from the bottom on a phone (true, the default); false, the dropdown everywhere. */
  sheet?: boolean
  /** The sheet's title (the dropdown has none). */
  title?: string
  /** Under the sheet's title. */
  description?: string
  /** The menu stays open when a checkbox is chosen: several choices, one visit. */
  keepOpen?: boolean
  /**
   * The sheet's check on the left of its X (SModal's `ok`), which closes
   * it: with `keep-open` by default; true or false says so, a string is its
   * accessible name.
   */
  ok?: boolean | string
  /** The accessible name of a submenu's back button in the sheet (SBackButton's `label`). */
  backLabel?: string
  /** A line under the sheet's header (SModal's `headerSeparator`). */
  headerSeparator?: boolean
  open?: boolean
  defaultOpen?: boolean
}>(), {
  ...stemScaleDefaults,
  arrow: undefined,
  content: undefined,
  items: () => [],
  sheetItems: undefined,
  sheet: true,
  title: undefined,
  description: undefined,
  keepOpen: false,
  headerSeparator: false,
  backLabel: undefined,
  ok: undefined,
  // Not false: a boolean left out would arrive as false and hold it closed.
  open: undefined,
  defaultOpen: false,
})
const emit = defineEmits<{'update:open': [value: boolean], ok: []}>()
const attrs = useAttrs()
const slots = useSlots()

/**
 * Open or not, for the dropdown and the sheet alike. Given (`open`), it is
 * the parent's — held open if it never listens; not given, the menu's own.
 * Not defineModel: that lets a closing through when `open` comes without a
 * listener.
 */
const own = ref(props.defaultOpen)
const open = computed({
  get: () => props.open ?? own.value,
  set: (value: boolean) => {
    own.value = value
    emit('update:open', value)
  },
})

const scale = useStemScale(props)

// `arrow` (true): Stem's arrow, kept off the corners (see SPopover).
const arrowed = computed(() => stemArrowProps(props.arrow, props.content))

const ui = computed(() => {
  const given = (attrs.ui ?? {}) as Record<string, unknown>
  const content = [given.content, ...stemMenuClasses(scale.value)].filter(Boolean).join(' ')
  return content ? {...given, content} : given
})

const phone = usePhone()
const asSheet = computed(() => props.sheet && phone.value)

type Row = DropdownMenuItem
type Nested = DropdownMenuItem | DropdownMenuItem[]

/** Items as groups, however they came. */
const asGroups = (list?: Nested[]) =>
  (!list?.length ? [] : Array.isArray(list[0]) ? list : [list]) as Row[][]

/**
 * The sheet's submenus, as SPushView's path: the way down from the menu's
 * own items, each step a place (`group-item`) and not an item, so the view
 * follows `items` when they change under it.
 */
const path = ref<string[]>([])
const view = computed(() => {
  let groups = asGroups((props.sheetItems ?? props.items) as Nested[])
  const parents: Row[] = []
  for (const step of path.value) {
    const [g, i] = step.split('-').map(Number) as [number, number]
    const item = groups[g]?.[i]
    const children = item?.children as Nested[] | undefined
    if (!item || !children?.length) break
    parents.push(item)
    groups = asGroups(children)
  }
  return {groups, parents}
})
const depth = computed(() => view.value.parents.length)
const parent = computed(() => view.value.parents.at(-1))

/**
 * The sheet's bands: the rows between two separators — a group's end, a
 * `separator` item, a `label`, which heads the band after it. `i` is the
 * item's place in its group `g`, as the dropdown's slots get it.
 */
type Band = {label?: Row, at: number, rows: {item: Row, g: number, i: number}[]}
const bands = computed<Band[]>(() => view.value.groups.flatMap((group, g) => {
  const out: Band[] = []
  let band: Band | undefined
  group.forEach((item, i) => {
    if (item.type === 'separator') return void (band = undefined)
    // A caption is the description of the row before it, not a heading.
    const last = band?.rows.at(-1)
    if (item.type === 'label' && item.caption && last) {
      last.item = {...last.item, description: [last.item.description, item.label].filter(Boolean).join(' · ')}
      return
    }
    if (item.type === 'label') return void out.push(band = {label: item, at: i, rows: []})
    if (!band) out.push(band = {at: i, rows: []})
    band.rows.push({item, g, i})
  })
  return out
}))

/**
 * The colour of a band's line, the one between its rows `a` and `b` (the
 * same row twice: the band's own line, above `t` or below `b`): the
 * error's when a destructive row touches it, alone in its band or not.
 */
const lineColors = {
  // The row's ground kept off its line: every line of the error's on the
  // sheet's ground, as the band's own two, and so of one intensity — on the
  // row's it would be stronger under a tinted row than under a grey one.
  row: ['border-(color:--s-row-line)', 'border-(color:--s-row-danger-line) bg-clip-padding'],
  t: ['border-t-(color:--s-row-line)', 'border-t-(color:--s-row-danger-line)'],
  b: ['border-b-(color:--s-row-line)', 'border-b-(color:--s-row-danger-line)'],
}
function lineClass(band: Band, a: number, b: number, side: keyof typeof lineColors = 'row') {
  const danger = band.rows[a]?.item.color === 'error' || band.rows[b]?.item.color === 'error'
  return lineColors[side][danger ? 1 : 0]
}

/**
 * The line under a band's row `r`, the last one's aside (the band's own).
 * Between two rows of one colour it is indented by the row's padding on
 * both sides — it starts under the icon, or the label without one — and the
 * rows read as one block. Drawn over the row's border, left transparent:
 * the row is as tall either way. Between a destructive row and a plain one
 * it runs edge to edge.
 */
const insetLines = ['after:bg-(--s-row-line)', 'after:bg-(--s-row-danger-line)']
function rowLine(band: Band, r: number) {
  if (r >= band.rows.length - 1) return undefined
  const danger = band.rows[r]!.item.color === 'error'
  if (danger !== (band.rows[r + 1]!.item.color === 'error')) return ['border-b', lineClass(band, r, r + 1)]
  return ['relative border-b border-transparent after:absolute after:inset-x-(--s-px) after:-bottom-px after:h-px', insetLines[danger ? 1 : 0]]
}

const push = (g: number, i: number) => void (path.value = [...path.value.slice(0, depth.value), `${g}-${i}`])
const pop = () => void (depth.value && (path.value = path.value.slice(0, depth.value - 1)))

const ULink = resolveComponent('ULink')

/** The sheet has a header with a title, given or drawn by a slot. */
const headed = computed(() => !!props.title || !!slots['sheet-title'])

/** The sheet's check: asked for, else with a menu that stays open. */
const okay = computed(() => props.ok ?? props.keepOpen)
function onOk() {
  emit('ok')
  open.value = false
}

const isSwitch = (item: DropdownMenuItem) => item.type === 'checkbox' && !!item.switch

/** Whether choosing an item leaves the menu open: the item's own
 `keepOpen`, else a switch (a setting, flipped in place), else the menu's
 `keep-open`, which is for its checkboxes. */
const keeps = (item: DropdownMenuItem) =>
  (item.keepOpen as boolean | undefined) ?? (isSwitch(item) || (props.keepOpen && item.type === 'checkbox'))

/** The slot the dropdown's items take when the wrapper draws their end
 (a suffix, a switch) and they name none of their own. */
const TRAIL = 's-menu-trail'
// Under the label of the item before: past its icon and the gap.
/** A checkbox's trailing room: its tick and the gap before it. */
const CHECK_ROOM = 'min-w-[calc(var(--s-icon-size)+var(--s-gap))]'
const indentClass = 'ps-[calc(var(--s-px)+var(--s-icon-size)+var(--s-gap))]'

/**
 * The items as the dropdown takes them, in the shape they came. Reka closes
 * a menu on any select it is not told to keep. A `readonly` item is a
 * disabled one that does not look it; an `indent`ed one starts where the
 * label above it does; a caption is a small label, tight under the item
 * before it (set in as that one's label, when it has an icon); a suffix and
 * a switch are drawn in the item's trailing slot, and the switch hides
 * Nuxt UI's check, which sits outside that slot.
 */
const shape = (item: Nested, i = 0, group: Nested[] = []): Nested => {
  if (Array.isArray(item)) return item.map(shape) as DropdownMenuItem[]
  const children = item.children as Nested[] | undefined
  const out = {...item} as DropdownMenuItem
  const classes: unknown[] = [item.class]
  if (children?.length) out.children = children.map(shape) as DropdownMenuItem[]
  if (item.type === 'label' && item.caption) {
    const before = group[i - 1] as DropdownMenuItem | undefined
    classes.push('-mt-(--s-py) pt-0 text-[length:calc(var(--s-text)-2px)] font-normal text-(--ui-text-muted)', (before?.icon || before?.avatar) && indentClass)
  }
  if (item.indent) classes.push(indentClass)
  if (item.readonly) {
    out.disabled = true
    classes.push('cursor-default data-disabled:opacity-100')
  }
  if (classes.some(Boolean)) out.class = classes.filter(Boolean)
  if ((isSwitch(item) || item.suffix) && !item.slot) out.slot = TRAIL
  if (isSwitch(item)) out.ui = {...item.ui, itemTrailingIcon: 'hidden'}
  // A checkbox keeps its tick's room, ticked or not — the tick and the gap
  // before it — so the menu is as wide whatever is chosen.
  else if (item.type === 'checkbox') out.ui = {...item.ui, itemTrailing: [CHECK_ROOM, item.ui?.itemTrailing].filter(Boolean).join(' ')}
  if (keeps(item) && !item.readonly) {
    out.onSelect = (event: Event) => {
      event.preventDefault()
      item.onSelect?.(event)
    }
  }
  return out
}
const dropdownItems = computed(() => (props.items as Nested[]).map(shape) as DropdownMenuItem[] | DropdownMenuItem[][])

/** A trailing slot's item, which Nuxt UI types as nothing for a slot name
 it does not declare. */
const trailed = (slotProps: unknown) => (slotProps as {item: DropdownMenuItem}).item

/**
 * The slots whose trailing part the wrapper draws: its own (TRAIL), and the
 * ones named by an item that has a suffix or a switch — its end is drawn
 * after the caller's `<slot>-trailing`, as the sheet does, so a suffix
 * shows in both and is written in neither.
 */
const trails = computed(() => {
  const named = new Set<string>()
  const walk = (item: Nested) => {
    if (Array.isArray(item)) return item.forEach(walk)
    if (item.slot && (isSwitch(item) || item.suffix)) named.add(item.slot as string)
    ;(item.children as Nested[] | undefined)?.forEach(walk)
  }
  ;(props.items as Nested[]).forEach(walk)
  return [TRAIL, ...named]
})

/** The dropdown's slots but the ones the wrapper fills itself. */
const passed = computed(() => Object.keys(slots).filter(name =>
  !name.startsWith(TRAIL) && !trails.value.some(trail => name === `${trail}-trailing`)))

/**
 * In the sheet, as in the dropdown: the item gets its select, a checkbox
 * its new state as well, and the sheet closes unless kept open — by the
 * item, the menu, or a select that was prevented.
 *
 * Closing on a choice, the sheet hands over: what the choice opens (a
 * modal) comes in once the sheet is gone, not across it (`sheetHandover`),
 * and the sheet does not take the focus back to its trigger from whatever
 * has it by then (`onCloseAutoFocus`) — taken back, the keyboard iOS
 * brought up for a field of the modal would drop.
 */
function choose(item: Row, g: number, i: number) {
  if (item.disabled || item.readonly) return
  if ((item.children as Nested[] | undefined)?.length) return push(g, i)
  const stays = keeps(item)
  if (!stays) sheetHandover()
  const select = new Event('select', {cancelable: true})
  item.onSelect?.(select)
  if (item.type === 'checkbox') item.onUpdateChecked?.(!item.checked)
  if (!stays && !select.defaultPrevented) open.value = false
}

/** With a description the row's icons stand on its label's line (20px in
 its 24), not half way down the two. */
const described = (item: Row) => !!(item.description || slots[slotOf(item, 'description')])

/** The name of an item's slot, or of one part of it: its own (`slot`), or `item`. */
const slotOf = (item: Row, part?: string) => [item.slot ?? 'item', part].filter(Boolean).join('-')

/** What the slots get as `ui`: the dropdown's keys, the sheet's classes. */
const cls = (base: string) => (given?: {class?: unknown}) =>
  [base, given?.class].flat(Infinity as 1).filter(Boolean).join(' ')
const sheetUi = {
  itemLeadingIcon: cls('size-5 shrink-0'),
  itemLeadingAvatar: cls('shrink-0'),
  itemLeadingAvatarSize: () => 'xs' as const,
  itemWrapper: cls('flex min-w-0 flex-1 flex-col'),
  itemLabel: cls('truncate'),
  itemDescription: cls('text-sm text-(--s-row-muted)'),
  itemTrailing: cls('ms-auto flex shrink-0 items-center gap-2'),
  itemTrailingIcon: cls('size-5 shrink-0'),
}

// Between the floating check and X, as in a modal's header.
const floatingGap = modalButtonGap('md')

const appConfig = useAppConfig()
const loadingIcon = computed(() => appConfig.ui?.icons?.loading ?? 'i-ph-circle-notch')
// A submenu's caret, drawn at 20px as the rows' icons.
const forthIcon = useStemIcon('chevronRight', 20)

/** The rows' scale, for what a slot draws on its variables: 16px text, 20px
 icons, 12px between them, 16px at the sides. */
const sheetScale = {'--s-text': '16px', '--s-icon-size': '20px', '--s-gap': '12px', '--s-px': '16px'}

/**
 * On the sheet itself (Reka's DialogContent). Opening, it takes the focus,
 * not its first control: the close button, which stood ringed at the top of
 * a sheet opened by a finger. Tab goes on to the rows from there, and so do
 * the arrows, Home and End, as in the dropdown; the right arrow enters a
 * row's submenu, the left one goes back.
 */
// Each opening starts from the menu's own items.
watch(open, (now) => {
  if (now) path.value = []
})

const sheetContent = {
  onOpenAutoFocus: (event: Event) => {
    event.preventDefault()
    ;(event.target as HTMLElement | null)?.focus({preventScroll: true})
  },
  // Closing, the focus goes back to the trigger — unless something else
  // has it already: the modal a choice opened, or what holds the focus for
  // its field (holdFocus).
  onCloseAutoFocus: (event: Event) => {
    const active = document.activeElement
    const sheet = event.target as HTMLElement | null
    if (active && active !== document.body && !sheet?.contains(active)) event.preventDefault()
  },
  onKeydown: (event: KeyboardEvent) => {
    const focused = document.activeElement as HTMLElement | null
    if (event.key === 'ArrowLeft' && depth.value) return pop()
    if (event.key === 'ArrowRight' && focused?.dataset.sheetSub != null) return focused.click()
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    const rows = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-sheet-row]:not(:disabled)')]
    if (!rows.length) return
    const at = rows.indexOf(document.activeElement as HTMLElement)
    const next = event.key === 'Home' ? 0
        : event.key === 'End' ? rows.length - 1
        : event.key === 'ArrowDown' ? Math.min(at + 1, rows.length - 1)
        : Math.max(at - 1, 0)
    event.preventDefault()
    rows[next]!.focus()
  },
}
</script>

<template>
  <!-- On a phone: bands of 48px rows on the elevated ground, edge to edge,
       a line above, below and between two rows; a destructive row on the
       error's tint, between two lines of the error's. A separator — a group's end, a `separator` item — is
       12px of the sheet's own ground between two bands. In SModal as a
       sheet: compact header, its line on request, no footer. -->
  <SModal
      v-if="asSheet"
      v-model:open="open"
      :title="title"
      :description="description"
      :header="headed"
      :ok="okay"
      header-compact
      :header-separator="headerSeparator"
      :footer="false"
      :ui="{body: 'p-0 sm:p-0 pb-4 sm:pb-4'}"
      :content="sheetContent"
      @ok="emit('ok')"
  >
    <slot/>

    <template v-if="$slots['sheet-title']" #title>
      <slot name="sheet-title"/>
    </template>
    <template v-if="$slots['sheet-description']" #description>
      <slot name="sheet-description"/>
    </template>
    <template v-if="$slots['sheet-actions']" #actions>
      <slot name="sheet-actions"/>
    </template>

    <template #body>
      <div v-if="!headed" class="pointer-events-none sticky top-0 z-10 -mb-13 flex justify-end p-2.5" :style="{gap: floatingGap}">
        <SOkButton v-if="okay" size="md" :label="typeof okay === 'string' ? okay : undefined" class="pointer-events-auto" @click="onOk"/>
        <SCloseButton size="md" class="pointer-events-auto" @click="open = false"/>
      </div>
      <!-- A submenu's view starts with SPushView's head: the way back and
           its name. Without a title the X (and the check) share its line. -->
      <SPushView
          v-model:path="path"
          :title="parent?.label"
          :back-label="backLabel"
          size="md"
          :ui="{head: ['[--s-push-inset:10px]', !headed && (okay ? 'pe-28' : 'pe-16')].filter(Boolean).join(' ')}"
      >
      <template v-if="$slots['sheet-head']" #head="head">
        <slot name="sheet-head" v-bind="head" :item="parent"/>
      </template>
      <template #view>
      <div :style="sheetScale" class="s-sheet-rows flex flex-col gap-3" :class="!depth && !headed && 'pt-13'">
        <slot name="content-top" :sub="depth > 0"/>
        <!-- A headed band stands twice as far from the one above as its
             heading from its own rows: the heading reads as the band's. -->
        <div v-for="(band, b) in bands" :key="b" class="flex flex-col" :class="band.label && b > 0 && 'mt-3'">
          <div
              v-if="band.label"
              class="flex items-center gap-2 px-4 pb-1.5 text-sm text-(--s-row-muted)"
              :class="[b === 0 && 'pt-3', band.label.class]"
          >
            <slot :name="slotOf(band.label)" :item="band.label" :index="band.at" :ui="sheetUi">
              <slot :name="slotOf(band.label, 'leading')" :item="band.label" :active="false" :index="band.at" :ui="sheetUi">
                <UIcon v-if="band.label.sheetIcon ?? band.label.icon" :name="band.label.sheetIcon ?? band.label.icon" class="size-4 shrink-0"/>
                <UAvatar v-else-if="band.label.avatar" v-bind="band.label.avatar" size="2xs"/>
              </slot>
              <span class="min-w-0 flex-1 truncate">
                <slot :name="slotOf(band.label, 'label')" :item="band.label" :active="false" :index="band.at">{{ band.label.label }}</slot>
              </span>
              <slot :name="slotOf(band.label, 'trailing')" :item="band.label" :active="false" :index="band.at" :ui="sheetUi"/>
            </slot>
          </div>
          <!-- A band: a line above, a line below, a line between two rows.
               The lines in iron at 20%, the light theme's border: the dark
               one's is the elevated ground itself, and would not show. A
               line a destructive row touches, above or below, is the
               error's (lineClass). -->
          <div v-if="band.rows.length" class="flex flex-col border-y" :class="[lineClass(band, 0, 0, 't'), lineClass(band, band.rows.length - 1, band.rows.length - 1, 'b')]">
            <!-- No tap highlight of the browser's: on a phone it is a
                 rounded box over a square row, and the row has its own
                 pressed ground. -->
            <!-- A checkbox says so and its state: the sheet is a dialog,
                 not a menu, so not `menuitemcheckbox`, which wants one. A
                 `readonly` row is no control: a div, with no pressed ground. -->
            <component
                :is="item.readonly ? 'div' : item.to || item.href ? ULink : 'button'"
                v-for="({item, g, i}, r) in band.rows"
                :key="`${g}-${i}`"
                :data-sheet-row="item.readonly ? undefined : ''"
                :data-sheet-sub="item.children?.length ? '' : undefined"
                :type="item.readonly || item.to || item.href ? undefined : 'button'"
                :to="item.to"
                :href="item.href"
                :target="item.target"
                :role="item.readonly ? undefined : isSwitch(item) ? 'switch' : item.type === 'checkbox' ? 'checkbox' : undefined"
                :aria-checked="item.type === 'checkbox' ? !!item.checked : undefined"
                :disabled="item.readonly ? undefined : item.disabled"
                class="flex min-h-12 w-full touch-manipulation gap-3 rounded-none px-4 py-2 text-left text-base outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ui-primary) disabled:*:opacity-30 aria-disabled:*:opacity-30"
                :class="[described(item) ? 'items-start [&>.iconify]:my-0.5' : 'items-center', item.color === 'error' ? 'bg-(--s-row-danger-bg) text-(--s-row-danger-text)' : 'bg-(--s-row-bg) text-(--s-row-text)', !item.readonly && (item.color === 'error' ? 'active:bg-(--ui-error)/20' : 'active:bg-(--ui-bg-accented)'), item.indent && 'ps-[calc(var(--s-px)+var(--s-icon-size)+var(--s-gap))]', rowLine(band, r), item.class]"
                @click="choose(item, g, i)"
            >
              <slot :name="slotOf(item)" :item="item" :index="i" :ui="sheetUi">
                <slot :name="slotOf(item, 'leading')" :item="item" :active="false" :index="i" :ui="sheetUi">
                  <UIcon v-if="item.loading" :name="loadingIcon" class="size-5 shrink-0 animate-spin"/>
                  <UIcon v-else-if="item.sheetIcon ?? item.icon" :name="item.sheetIcon ?? item.icon" class="size-5 shrink-0"/>
                  <UAvatar v-else-if="item.avatar" v-bind="item.avatar" size="xs"/>
                </slot>
                <span class="flex min-w-0 flex-1 flex-col">
                  <span class="truncate">
                    <slot :name="slotOf(item, 'label')" :item="item" :active="false" :index="i">{{ item.label }}</slot>
                  </span>
                  <span v-if="item.description || $slots[slotOf(item, 'description')]" class="text-sm" :class="item.color === 'error' ? 'text-(--s-row-danger-muted)' : 'text-(--s-row-muted)'">
                    <slot :name="slotOf(item, 'description')" :item="item" :active="false" :index="i">{{ item.description }}</slot>
                  </span>
                </span>
                <slot :name="slotOf(item, 'trailing')" :item="item" :active="false" :index="i" :ui="sheetUi"/>
                <span v-if="item.suffix" class="shrink-0" :class="item.color === 'error' ? 'text-(--s-row-danger-muted)' : 'text-(--s-row-muted)'">{{ item.suffix }}</span>
                <!-- Drawn only: the row is the control and says its state. -->
                <USwitch v-if="isSwitch(item)" :model-value="!!item.checked" tabindex="-1" aria-hidden="true" class="pointer-events-none shrink-0 py-0"/>
                <UIcon v-else-if="item.type === 'checkbox' && item.checked" name="i-ph-check" class="size-5 shrink-0"/>
                <UIcon v-else-if="item.children?.length" :name="forthIcon" class="size-5 shrink-0 text-(--ui-text-dimmed)"/>
              </slot>
            </component>
          </div>
        </div>
        <slot name="content-bottom" :sub="depth > 0"/>
      </div>
      </template>
      </SPushView>
    </template>
  </SModal>

  <UDropdownMenu
      v-else
      v-model:open="open"
      :size="scale.size"
      :items="dropdownItems"
      v-bind="$attrs"
      :arrow="arrowed.arrow as any"
      :content="arrowed.content as any"
      :ui="ui"
  >
    <template v-for="slot in passed" :key="slot" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>

    <!-- The items whose end the wrapper draws (TRAIL): the caller's own
         `item-*` slots still fill their other parts, and their end comes
         first, then the suffix, the shortcuts, the switch or the caret. -->
    <template v-if="$slots.item" #[TRAIL]="slotProps">
      <slot name="item" v-bind="slotProps ?? {}"/>
    </template>
    <template v-for="part in ['leading', 'label', 'description'].filter(part => $slots[`item-${part}`])" :key="part" #[`${TRAIL}-${part}`]="slotProps">
      <slot :name="`item-${part}`" v-bind="slotProps ?? {}"/>
    </template>
    <template v-for="trail in trails" :key="trail" #[`${trail}-trailing`]="slotProps">
      <slot :name="trail === TRAIL ? 'item-trailing' : `${trail}-trailing`" v-bind="slotProps ?? {}"/>
      <span v-if="trailed(slotProps).suffix" class="text-(--ui-text-muted)">{{ trailed(slotProps).suffix }}</span>
      <UKbd v-for="(kbd, k) in trailed(slotProps).kbds ?? []" :key="k" :size="scale.size === 'xs' ? 'sm' : 'md'" v-bind="typeof kbd === 'string' ? {value: kbd} : kbd"/>
      <USwitch v-if="isSwitch(trailed(slotProps))" :model-value="!!trailed(slotProps).checked" size="sm" tabindex="-1" aria-hidden="true" class="pointer-events-none py-0"/>
      <UIcon v-else-if="trailed(slotProps).children?.length" :name="forthIcon" class="size-(--s-icon-size) shrink-0"/>
    </template>
  </UDropdownMenu>
</template>
