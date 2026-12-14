<script setup lang="ts">
import {computed, provide, resolveComponent, useAttrs, useSlots, type StyleValue} from 'vue'
import {useAppConfig} from '#imports'
import {
  STEM_LIST, stemListBleedSides, stemListDefaults, stemListHeaderOptions, stemListHeaderVars, stemListLine, stemListLineCount,
  stemListPresets, stemListTouchVars,
  type StemListActions, type StemListBleed, type StemListContext, type StemListHeader, type StemListHeaderOptions,
  type StemListHeaderValue, type StemListLines, type StemListOptions,
  type StemListPreset, type StemListSeparator,
} from '../theme/list'
import {stemScale, stemScaleClasses, stemScaleDefaults, stemScaleStyle, stemSpacePx, type StemScaleProps, type StemSpace} from '../theme/scale'
import {useStemIcon} from '../composables/useStemIcon'
import {stemScaleKeys, useStemScale} from '../composables/useStemScale'
import type {StemListRowItem} from './SListRow.vue'

/**
 * A list on the Stem scale. It decides what is uniform across its rows —
 * the scale, how much text they show, when their actions show, the lines —
 * and the rows (SListRow, or SListItem with content of its own) draw it.
 *
 * - `size`, `text-size`, `icon-size`, `space`, `space-x`, `space-y`,
 *   `roundness`: the scale, as on any Stem control. A row's padding is its
 *   size's own space (md: 8px), as a menu item's.
 * - `lines`, `description-lines`: lines before the cut (1 fades out, 2 and
 *   3 clamp, `all` wraps; a description at 0 is hidden).
 * - `actions`: `hover`, `always`, `none` (see StemListActions).
 * - `separator`: `between` or `every`; `separator-inset` false runs the line
 *   edge to edge. `gap`: space between items; with a separator the line sits
 *   in the middle of it, off the rows.
 * - `band`: on a band, edge to edge (see SBand); the header stays above it.
 * - `gutter`: edge to edge across the page's gutter without the band's
 *   ground (`touch`: below lg only). `square`: the rows' wash with square
 *   corners. `bleed`: pulled back by the rows' own padding (`x`, `y`,
 *   `top`, `bottom`, `both`), to line up with the text around it.
 * - `meta-below`: below sm a row's meta goes under its text.
 * - `columns`: a grid-template-columns every item and the header share
 *   (fixed and fr tracks line up). Bare, the template is `--s-list-columns`
 *   set by class: one that changes with the width.
 * - `label`, `count`, `#header`: the list's header — its name, how many,
 *   and what stands at its right (in a list with columns, their heads).
 *   `header` is its look (`eyebrow`, `rule`, `title`, `pill`), a header
 *   preset's name (app.config `stem.list.headers`, StemListHeaderOptions:
 *   look, size, spaceX, spaceY, gap, weight, variant) or those options
 *   inline, over a preset (`{preset: 'group', spaceY: 'xl'}`).
 *   `collapsible` adds a caret and folds the rows (`v-model:open`, open at
 *   first). `#heading="{open, toggle, label, count, attrs}"` draws the
 *   header itself (an SButton with `v-bind="attrs"`).
 * - `preset`: a named combination of the above (stemListPresets, or the
 *   app's own in app.config `stem.list.presets`); a prop replaces its part.
 * - `items`: rows as data, drawn as SListRow (or by `#item`).
 * - `as`: `ul` (default), `ol`, `div`.
 *
 * The list does not pass its scale to the controls inside its rows: a
 * button in a row keeps its own size.
 */
const props = withDefaults(defineProps<StemScaleProps & {
  preset?: StemListPreset
  lines?: StemListLines
  descriptionLines?: StemListLines
  actions?: StemListActions
  separator?: StemListSeparator | false
  /** The lines' sides: `true` in by the rows' padding, as the text (the default); `false` edge to edge. */
  separatorInset?: boolean
  strong?: boolean
  dimmed?: boolean
  touch?: boolean
  band?: boolean
  center?: boolean
  gutter?: boolean | 'touch'
  square?: boolean
  metaBelow?: boolean
  bleed?: StemListBleed
  gap?: StemSpace
  columns?: boolean | string
  label?: string
  count?: number
  /** A look, a header preset's name (app.config `stem.list.headers`), or its options (StemListHeaderOptions). */
  header?: StemListHeaderValue
  /** A `pill` header's ground: `soft` tinted, `outline` the page's own. Over the header's own. */
  variant?: 'soft' | 'outline'
  collapsible?: boolean
  items?: StemListRowItem[]
  as?: 'ul' | 'ol' | 'div'
}>(), {
  ...stemScaleDefaults,
  preset: undefined,
  lines: undefined,
  descriptionLines: undefined,
  actions: undefined,
  separator: undefined,
  separatorInset: true,
  // Undefined, not false: an absent prop leaves the preset's.
  strong: undefined,
  dimmed: undefined,
  touch: undefined,
  band: undefined,
  center: undefined,
  gutter: undefined,
  square: undefined,
  metaBelow: undefined,
  bleed: undefined,
  gap: undefined,
  columns: undefined,
  label: undefined,
  count: undefined,
  header: 'eyebrow',
  variant: undefined,
  items: undefined,
  as: 'ul',
})

const open = defineModel<boolean>('open', {default: true})

const slots = useSlots()
const attrs = useAttrs()
const UCollapsible = resolveComponent('UCollapsible')

// The class and the style are the list's box's; the rest (a role, a label)
// goes to the element that holds the items. Read at each render: attrs are
// not reactive.
const itemsAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([name]) => name !== 'class' && name !== 'style'))
const appConfig = useAppConfig() as {stem?: {list?: {presets?: Record<string, StemListOptions>, headers?: Record<string, StemListHeaderOptions>}}}

const preset = computed<StemListOptions>(() => {
  if (!props.preset) return stemListDefaults
  const own = appConfig.stem?.list?.presets?.[props.preset]
  const builtIn = (stemListPresets as Record<string, StemListOptions>)[props.preset]
  return {...stemListDefaults, ...builtIn, ...own}
})

/** A prop of the list, else the preset's. */
function option<K extends keyof StemListOptions>(key: K): StemListOptions[K] {
  return (props as StemListOptions)[key] ?? preset.value[key]
}

// The preset's scale as the component's defaults: the list's own scale
// props, and what it inherits, layer over it as on any Stem control.
const presetScale = computed(() => Object.fromEntries(stemScaleKeys.map(k => [k, preset.value[k]])) as StemScaleProps)
const scale = useStemScale(props, new Proxy({} as StemScaleProps, {
  get: (_, key: string) => presetScale.value[key as keyof StemScaleProps],
}))

const separator = computed(() => props.separator === false ? undefined : props.separator ?? preset.value.separator)
const band = computed(() => !!option('band'))
const touch = computed(() => !!option('touch'))
const gutter = computed(() => option('gutter'))
const bleed = computed(() => stemListBleedSides(option('bleed')))

const context = computed<StemListContext>(() => ({
  scale: scale.value,
  lines: stemListLineCount(option('lines'), 1),
  descriptionLines: stemListLineCount(option('descriptionLines'), 2),
  actions: option('actions') ?? 'always',
  strong: !!option('strong'),
  dimmed: !!option('dimmed'),
  touch: touch.value,
  center: !!option('center'),
  metaBelow: !!option('metaBelow'),
  itemTag: props.as === 'div' ? 'div' : 'li',
  level: 0,
}))
provide(STEM_LIST, context)

const rootClass = computed(() => [
  `s-size-${scale.value.size ?? 'md'}`,
  ...stemScaleClasses(scale.value),
  touch.value && 's-list-touch',
  band.value && 's-list-band',
  (band.value || gutter.value === true) && 's-list-gutter',
  gutter.value === 'touch' && 's-list-gutter-touch',
  option('square') && 's-list-square',
  bleed.value.x && 's-list-bleed-x',
  bleed.value.top && 's-list-bleed-top',
  bleed.value.bottom && 's-list-bleed-bottom',
  props.columns && 's-list-columns',
])
const rootStyle = computed(() => ({
  ...stemScaleStyle(scale.value),
  '--s-line-base': `${stemListLine(scale.value.size)}px`,
  ...(touch.value ? stemListTouchVars(scale.value) : {}),
  ...(typeof props.columns === 'string' ? {'--s-list-columns': props.columns} : {}),
}))

const itemsClass = computed(() => [
  separator.value && `s-list-sep-${separator.value}`,
  band.value && 's-list-band-items',
  props.gap != null && separator.value && 's-list-gapped',
  separator.value && !props.separatorInset && 's-list-sep-full',
])
// With lines too, the gap holds the line in its middle: one more px for it, half the gap on each side.
const itemsStyle = computed(() => {
  if (props.gap == null) return undefined
  const px = stemSpacePx(props.gap)
  return separator.value ? {'gap': `${px + 1}px`, '--s-list-gap': `${px}px`} : {gap: `${px}px`}
})

const hasHeader = computed(() => !!(props.label || slots.label || slots.header || slots.heading))
// The header as a whole: its preset, under what is set inline, under the `variant` prop.
const head = computed(() => stemListHeaderOptions(props.header, appConfig.stem?.list?.headers))
const look = computed<StemListHeader>(() => head.value.look ?? 'eyebrow')
const headVariant = computed(() => props.variant ?? head.value.variant ?? 'soft')
const headStyle = computed(() => stemListHeaderVars(head.value, scale.value.size))
// The caret: the app's own at the header's icon size (`stem.icons`), else `ui.icons`.
const caretIcon = useStemIcon('chevronDown', () => stemScale[head.value.size ?? scale.value.size ?? 'md'].icon)
// A label with no box of its own: a pill and a title carry their own weight.
const quietHeader = computed(() => look.value === 'eyebrow' || look.value === 'rule')
function toggle() {
  open.value = !open.value
}

const headerText: Record<StemListHeader, string> = {
  eyebrow: 'text-(--ui-text-muted)',
  rule: 'text-(--ui-text-muted)',
  title: 'text-(--ui-text)',
  pill: 'text-(--ui-text)',
}
// A title and a pill carry weight, a quiet label does not; the header's own `weight` over either.
const headWeight = computed(() => head.value.weight ?? (quietHeader.value ? 'normal' : 'semibold'))

const weightClass = {normal: '', semibold: 'font-semibold'} as const

// A pill ending in its count: the count concentric with the pill's round
// end, as far from the right edge as from the top and bottom. The count (xs,
// 20px, `--s-list-count-h`) is the line's height or more.
const pillCountClass = 'pe-[calc(var(--s-py)/2+max(0px,(var(--s-line)-var(--s-list-count-h,20px))/2))]'
const pillClass = computed(() => [
  's-pill s-corner ring ring-inset ring-(--ui-border) px-(--s-px) py-[calc(var(--s-py)/2)] transition-colors',
  headVariant.value === 'soft'
    ? 'bg-(--ui-bg-elevated)/60 hover:bg-(--ui-bg-elevated)'
    : 'bg-(--ui-bg) hover:bg-(--ui-bg-elevated)',
])
</script>

<template>
  <section
      class="s-list flex flex-col"
      :class="[rootClass, attrs.class]"
      :style="[rootStyle, attrs.style as StyleValue]"
      :data-labelled="hasHeader ? '' : undefined"
  >
    <!-- The header: on the rows' own side padding, so its label starts where theirs do. A quiet label
         (eyebrow, rule) on their vertical padding too: as tall as a row, what sits beside it centres on it. -->
    <!-- `#heading`: the caller's own, with what it needs to fold the list (an SButton set as it likes). -->
    <div v-if="slots.heading" class="s-list-header flex items-center px-[var(--s-list-px,var(--s-px))] pb-(--s-py)" :style="headStyle">
      <slot
          name="heading"
          :open="open"
          :toggle="toggle"
          :label="label"
          :count="count"
          :attrs="collapsible ? {'aria-expanded': open, 'onClick': toggle} : {}"
      />
    </div>
    <component
        :is="collapsible ? 'button' : 'div'"
        v-else-if="hasHeader"
        :type="collapsible ? 'button' : undefined"
        class="s-list-header group/header flex items-center gap-(--s-gap) px-[var(--s-list-px,var(--s-px))] text-(length:--s-text) leading-(--s-line) text-start"
        :class="[
          quietHeader ? 'py-(--s-py)' : 'pb-(--s-py)',
          collapsible && 'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-(--ui-primary) rounded-sm',
          columns && 'grid [grid-template-columns:var(--s-list-columns)] gap-x-(--s-gap)',
        ]"
        :style="headStyle"
        :aria-expanded="collapsible ? open : undefined"
        @click="collapsible && toggle()"
    >
      <span
          class="flex min-w-0 items-center gap-[calc(var(--s-gap)*0.75)]"
          :class="[headerText[look], weightClass[headWeight], look === 'pill' && pillClass, look === 'pill' && count != null && pillCountClass, look === 'rule' && !columns && 'flex-1']"
      >
        <!-- From the caret to the label the header's gap, the space by default: a row's icon to its text. -->
        <UIcon
            v-if="collapsible"
            :name="caretIcon"
            class="me-[calc(var(--s-list-header-gap,var(--s-gap))-var(--s-gap)*0.75)] size-(--s-icon-size) shrink-0 text-(--ui-text-muted) transition-transform duration-(--s-duration-fast) motion-reduce:transition-none"
            :class="!open && '-rotate-90'"
        />
        <span class="min-w-0 truncate"><slot name="label">{{ label }}</slot></span>
        <!-- From the label to the count the same gap as from the caret to the label; 1px more at the end: optical. -->
        <span v-if="count != null" class="flex shrink-0 ms-[calc(var(--s-list-header-gap,var(--s-gap))-var(--s-gap)*0.75)] me-px">
            <SBadge
                size="xs"
                space-y="2xs"
                color="secondary"
                variant="subtle"
                v-bind="head.count"
                :label="String(count)"
            />
        </span>
        <span v-if="look === 'rule'" class="ms-1 h-px min-w-4 flex-1 bg-(--ui-border)"/>
      </span>
      <!-- At the right; in a list with columns each child takes a column after the label's. -->
      <span v-if="slots.header" class="text-(--ui-text-muted)" :class="columns ? 'contents' : 'ms-auto flex min-w-0 items-center gap-(--s-gap)'">
        <slot name="header"/>
      </span>
    </component>

    <!-- Collapsible: Reka's, for the height and the ARIA; the rows stay mounted, so folding loses no state of theirs. -->
    <component :is="UCollapsible" v-if="collapsible" v-model:open="open" :unmount-on-hide="false">
      <template #content>
        <component :is="as" class="s-list-items flex flex-col" :class="itemsClass" :style="itemsStyle" v-bind="itemsAttrs()">
          <slot>
            <template v-for="(item, index) in items" :key="item.key ?? index">
              <slot name="item" :item="item" :index="index">
                <SListRow v-bind="item"/>
              </slot>
            </template>
          </slot>
        </component>
      </template>
    </component>
    <component :is="as" v-else class="s-list-items flex flex-col" :class="itemsClass" :style="itemsStyle" v-bind="itemsAttrs()">
      <slot>
        <template v-for="(item, index) in items" :key="item.key ?? index">
          <slot name="item" :item="item" :index="index">
            <SListRow v-bind="item"/>
          </slot>
        </template>
      </slot>
    </component>
  </section>
</template>

<script lang="ts">
export default {inheritAttrs: false}
</script>
