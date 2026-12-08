<script setup lang="ts">
import {computed, provide, resolveComponent, useAttrs, useSlots, type StyleValue} from 'vue'
import {useAppConfig} from '#imports'
import {
  STEM_LIST, stemListBleedSides, stemListDefaults, stemListLine, stemListLineCount, stemListPresets, stemListTouchVars,
  type StemListActions, type StemListBleed, type StemListContext, type StemListHeader, type StemListLines, type StemListOptions,
  type StemListPreset, type StemListSeparator,
} from '../theme/list'
import {stemScaleClasses, stemScaleDefaults, stemScaleStyle, stemSpacePx, type StemScaleProps, type StemSpace} from '../theme/scale'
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
 * - `separator`: `between` or `every`. `gap`: space between items instead.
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
 *   `header` is its look; `collapsible` adds a caret and folds the rows
 *   (`v-model:open`, open at first).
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
  header?: StemListHeader
  /** A `pill` header's ground: `soft` tinted, `outline` the page's own. */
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
  variant: 'soft',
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
const appConfig = useAppConfig() as {stem?: {list?: {presets?: Record<string, StemListOptions>}}}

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
])
const itemsStyle = computed(() => props.gap != null ? {gap: `${stemSpacePx(props.gap)}px`} : undefined)

const hasHeader = computed(() => !!(props.label || slots.label || slots.header))
// A label with no box of its own: a pill and a title carry their own weight.
const quietHeader = computed(() => props.header === 'eyebrow' || props.header === 'rule')

const headerText: Record<StemListHeader, string> = {
  eyebrow: 'text-(--ui-text-muted)',
  rule: 'text-(--ui-text-muted)',
  title: 'font-semibold text-(--ui-text)',
  pill: 'font-semibold text-(--ui-text)',
}

const pillClass = computed(() => [
  's-pill s-corner ring ring-inset ring-(--ui-border) px-(--s-px) py-[calc(var(--s-py)/2)] transition-colors',
  props.variant === 'soft'
    ? 'bg-(--ui-bg-elevated)/60 hover:bg-(--ui-bg-elevated)'
    : 'bg-(--ui-bg) hover:bg-(--ui-bg-elevated)',
])
</script>

<template>
  <section
      class="s-list flex flex-col"
      :class="[rootClass, attrs.class]"
      :style="[rootStyle, attrs.style as StyleValue]"
      :data-labelled="hasHeader && quietHeader ? '' : undefined"
  >
    <!-- The header: on the rows' own side padding, so its label starts where theirs do. A quiet label
         (eyebrow, rule) on their vertical padding too: as tall as a row, what sits beside it centres on it. -->
    <component
        :is="collapsible ? 'button' : 'div'"
        v-if="hasHeader"
        :type="collapsible ? 'button' : undefined"
        class="s-list-header group/header flex items-center gap-(--s-gap) px-[var(--s-list-px,var(--s-px))] text-(length:--s-text) leading-(--s-line) text-start"
        :class="[
          quietHeader ? 'py-(--s-py)' : 'pb-(--s-py)',
          collapsible && 'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-(--ui-primary) rounded-sm',
          columns && 'grid [grid-template-columns:var(--s-list-columns)] gap-x-(--s-gap)',
        ]"
        :aria-expanded="collapsible ? open : undefined"
        @click="collapsible && (open = !open)"
    >
      <span
          class="flex min-w-0 items-center gap-[calc(var(--s-gap)*0.75)]"
          :class="[headerText[header], header === 'pill' && pillClass, header === 'rule' && !columns && 'flex-1']"
      >
        <UIcon
            v-if="collapsible"
            name="i-ph-caret-down"
            class="size-(--s-icon-size) shrink-0 text-(--ui-text-muted) transition-transform duration-200 motion-reduce:transition-none"
            :class="!open && '-rotate-90'"
        />
        <span class="min-w-0 truncate"><slot name="label">{{ label }}</slot></span>
        <SBadge
            v-if="count != null"
            size="xs"
            space-y="2xs"
            color="neutral"
            variant="subtle"
            :label="String(count)"
        />
        <span v-if="header === 'rule'" class="ms-1 h-px min-w-4 flex-1 bg-(--ui-border)"/>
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
