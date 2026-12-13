<script lang="ts">
import type {AvatarProps, BadgeProps, DropdownMenuItem} from '@nuxt/ui'

/** SListRow's own content props. */
export interface StemListRowProps {
  label?: string
  description?: string
  icon?: string
  avatar?: AvatarProps
  badge?: string | number | BadgeProps
  aside?: string
  meta?: string
  to?: string | Record<string, unknown>
  href?: string
  target?: string
  menu?: DropdownMenuItem[] | DropdownMenuItem[][]
  active?: boolean
  checked?: boolean
  loading?: boolean
  disabled?: boolean
  tinted?: boolean
  children?: StemListRowItem[]
  onClick?: (event: MouseEvent) => void
}

/** A row as data (SList `items`, a row's `children`): its props and a key. */
export interface StemListRowItem extends StemListRowProps {
  key?: string | number
}

export default {inheritAttrs: false}
</script>

<script setup lang="ts">
import {computed, inject, resolveComponent, useSlots} from 'vue'
import {STEM_LIST, stemListClamp, stemListLineCount, stemListStray, type StemListActions, type StemListLines} from '../theme/list'
import {stemLabelShift, stemScale, type StemSize} from '../theme/scale'

/**
 * The standard row of an SList: an SListItem with a leading icon or avatar,
 * a label, a description, and at the right a meta and the row's actions.
 * Named as a menu item's parts are, so a row and a menu item read alike.
 *
 * - `label`, `description`, `icon` or `avatar`, `badge` (before the label),
 *   `aside` (after it on the same text, quieter: «you», an author), `meta` (at the right: a
 *   date, an amount).
 * - `to` or `href` make it a link, a click listener a button: the label is
 *   the link and it covers the whole row, so the actions over it stay real
 *   buttons of their own. Without either the row only reads.
 * - `menu`: the items behind its three dots. `#actions`: its own buttons.
 *   Both show as the list's `actions` says (the row's own `actions` for an
 *   exception); on hover they take the meta's place.
 * - `nested`: a level in beside its parent (see SListItem). `interactive`:
 *   lights under the pointer though the row itself leads nowhere (its
 *   actions do).
 * - `active` (the open one), `checked` (a mark at the right), `loading` (a
 *   spinner in the icon's place), `disabled`, `tinted` (set apart).
 * - `lines`, `description-lines`: the list's, unless set here.
 * - `icon-size`, `text-size`: this row's, off the list's scale.
 *
 * Slots: `#leading` (in the icon's place), `#eyebrow` (a line over the
 * label: badges, a source), `#badge`, `#label`, `#aside`, `#description`,
 * `#trailing` (a fact about the row, always shown; takes its own clicks),
 * `#actions`, `#under` (the row's own, under its line from where the label starts: lit with it, over its link), `#below` (under the row, see SListItem; `children` puts rows
 * there).
 *
 * The icon stands on the label's first line; an avatar, or a `#leading`
 * of its own, on the middle of the text.
 */
const props = withDefaults(defineProps<StemListRowProps & {
  lines?: StemListLines
  descriptionLines?: StemListLines
  actions?: StemListActions
  nested?: boolean
  interactive?: boolean
  iconSize?: StemSize | (string & {})
  textSize?: StemSize
  /** The menu's title, in its sheet on a phone; the label by default. */
  menuTitle?: string
  /** The accessible name of the three dots. */
  menuLabel?: string
}>(), {
  label: undefined,
  description: undefined,
  icon: undefined,
  avatar: undefined,
  badge: undefined,
  aside: undefined,
  meta: undefined,
  to: undefined,
  href: undefined,
  target: undefined,
  menu: undefined,
  // Undefined, not false: `checked` set, even false, keeps the mark's place.
  checked: undefined,
  children: undefined,
  onClick: undefined,
  lines: undefined,
  descriptionLines: undefined,
  actions: undefined,
  interactive: undefined,
  iconSize: undefined,
  textSize: undefined,
  menuTitle: undefined,
  menuLabel: 'Menu',
})

const slots = useSlots()
const ULink = resolveComponent('ULink')
const parent = inject(STEM_LIST, null)
const list = computed(() => parent?.value ?? stemListStray)

const lines = computed(() => stemListLineCount(props.lines, list.value.lines as 1) || 1)
const descriptionLines = computed(() => stemListLineCount(props.descriptionLines, list.value.descriptionLines as 1))
const actions = computed(() => props.actions ?? list.value.actions)

const isLink = computed(() => !!(props.to || props.href))
const interactive = computed(() => !props.disabled && (isLink.value || !!props.onClick))

const hasMenu = computed(() => !!props.menu?.length && actions.value !== 'none')
const hasActions = computed(() => actions.value !== 'none' && (hasMenu.value || !!slots.actions))
const hasLeading = computed(() => !!(slots.leading || props.avatar || props.icon || props.loading))
// An avatar or a leading of its own is a block, not a glyph: on the middle of the text.
const leadingBlock = computed(() => !!(slots.leading || props.avatar))
const hasDescription = computed(() => descriptionLines.value !== 0 && !!(props.description || slots.description))
const hasTrailing = computed(() => !!(props.meta || slots.trailing || props.checked != null || hasActions.value))
// Below sm the meta goes under the text (the list's `meta-below`); alone at the right, its column goes with it.
const metaBelow = computed(() => list.value.metaBelow && !!props.meta)
const metaOnly = computed(() => !!props.meta && !slots.trailing && props.checked == null && !hasActions.value)
// Nothing but actions at the end: hidden with them, the trailing leaves the whole width to the text.
const actionsOnly = computed(() => hasActions.value && !props.meta && !slots.trailing && props.checked == null)

const badge = computed(() => props.badge == null
  ? undefined
  : typeof props.badge === 'object' ? props.badge : {label: String(props.badge)})

// The avatar a step of Nuxt UI's scale above the row's size: 28px in a sm row, 32px in md.
const avatarSize = computed(() => (({xs: 'xs', sm: 'sm', md: 'md', lg: 'md', xl: 'lg'}) as const)[list.value.scale.size ?? 'md'])

const rowStyle = computed(() => ({
  ...(props.textSize ? {'--s-text': `${stemScale[props.textSize].text}px`} : {}),
  ...(props.iconSize ? {'--s-icon-size': props.iconSize in stemScale ? `${stemScale[props.iconSize as StemSize].icon}px` : props.iconSize} : {}),
}))

// Where `#below` starts: under the label. After an icon, the icon and its gap in; without one, flush.
const indent = computed(() => hasLeading.value && !leadingBlock.value ? undefined : leadingBlock.value ? 'calc(var(--s-list-leading, 2rem) + var(--s-gap))' : '0px')

const linkAttrs = computed(() => isLink.value
  ? {to: props.to, href: props.href, target: props.target, raw: true}
  : {type: 'button' as const})
</script>

<template>
  <SListItem
      :interactive="props.interactive ?? (interactive || active)"
      :nested="nested"
      :active="active"
      :tinted="tinted"
      :disabled="disabled"
      :indent="indent"
      class="flex gap-(--s-gap) text-(length:--s-text) leading-(--s-line) text-(--ui-text)"
      :class="[list.center ? 'items-center' : 'items-start', (props.interactive ?? (interactive || active)) && 'pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]']"
      :style="rowStyle"
      :data-actions="actions"
      :data-swap="meta && hasActions ? '' : undefined"
      v-bind="$attrs"
  >
    <span
        v-if="hasLeading"
        class="shrink-0"
        :class="[
          leadingBlock && !slots.under ? 'flex self-center' : 's-list-first-line',
          list.dimmed && !leadingBlock && 'text-(--ui-text-dimmed)',
        ]"
    >
      <slot name="leading">
        <SSpinner v-if="loading" class="size-(--s-icon-size)"/>
        <UAvatar v-else-if="avatar" :size="avatarSize" v-bind="avatar"/>
        <UIcon v-else-if="icon" :name="icon" class="size-(--s-icon-size) shrink-0"/>
      </slot>
    </span>

    <!-- The text: trimmed by the letter's air beside an icon, as a button's label. -->
    <span
        class="s-list-text flex min-w-0 flex-1 flex-col gap-0.5"
        :class="hasLeading && !leadingBlock ? stemLabelShift.iconStart : undefined"
    >
      <span v-if="slots.eyebrow" class="flex min-w-0 items-center gap-1 pb-0.5 text-[length:calc(var(--s-text)-2px)] text-(--ui-text-muted)">
        <slot name="eyebrow"/>
      </span>

      <!-- With `#under` the row is more than its line: what stands beside the text keeps to the first line.
           And a grid: what is under the line starts where the label does, past the badge. -->
      <span
          class="min-w-0 items-start gap-x-[calc(var(--s-gap)*0.75)]"
          :class="slots.under
            ? ['grid gap-y-(--s-gap)', slots.badge || badge ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-[minmax(0,1fr)]']
            : 'flex'"
      >
        <span v-if="slots.badge || badge" class="s-list-first-line shrink-0 gap-1">
          <slot name="badge">
            <SBadge size="xs" space-y="2xs" color="neutral" variant="subtle" v-bind="badge"/>
          </slot>
        </span>
        <!-- The link is the row's width, the text inside it is what trims: a mask on the link would hide its focus ring. -->
        <component
            :is="interactive ? (isLink ? ULink : 'button') : 'span'"
            v-bind="interactive ? linkAttrs : undefined"
            class="block min-w-0 flex-1"
            :class="interactive && 's-list-link'"
            :aria-current="active ? 'true' : undefined"
            :aria-pressed="!isLink && interactive && checked != null ? checked : undefined"
            @click="interactive && !isLink && onClick?.($event)"
        >
          <span :class="stemListClamp(lines)">
            <span :class="list.strong && 'font-semibold'"><slot name="label">{{ label }}</slot></span>
            <span v-if="slots.aside || aside" class="ms-[0.4em] text-(--ui-text-muted)"><slot name="aside">{{ aside }}</slot></span>
          </span>
        </component>
        <div v-if="slots.under" class="s-list-under s-list-over col-start-[-2]">
          <slot name="under"/>
        </div>
      </span>

      <span
          v-if="hasDescription"
          class="text-[length:calc(var(--s-text)-2px)] text-(--ui-text-muted)"
          :class="stemListClamp(descriptionLines)"
      >
        <slot name="description">{{ description }}</slot>
      </span>

      <span v-if="metaBelow" class="s-list-lines-1 text-[length:calc(var(--s-text)-2px)] text-(--ui-text-muted) sm:hidden">{{ meta }}</span>
    </span>

    <span
        v-if="hasTrailing"
        class="s-list-trailing ms-auto shrink-0 gap-1"
        :class="[list.center && !slots.under ? 'flex items-center self-center' : 's-list-first-line', metaBelow && metaOnly && 'max-sm:hidden']"
        :data-actions-only="actionsOnly ? '' : undefined"
    >
      <span v-if="meta" class="s-list-meta whitespace-nowrap text-[length:calc(var(--s-text)-2px)] text-(--ui-text-muted)" :class="metaBelow && 'max-sm:hidden'">{{ meta }}</span>

      <span v-if="hasActions" class="s-list-actions s-list-over">
        <slot name="actions"/>
        <SDropdownMenu
            v-if="hasMenu"
            size="sm"
            arrow
            :items="menu"
            :title="menuTitle ?? label"
            :content="{align: 'center', sideOffset: 4}"
        >
          <SButton
              size="sm"
              variant="ghost"
              color="neutral"
              rounded
              square
              icon="i-ph-dots-three-vertical"
              :label="menuLabel"
          />
        </SDropdownMenu>
      </span>

      <span v-if="slots.trailing" class="s-list-over flex items-center gap-1">
        <slot name="trailing"/>
      </span>

      <UIcon
          v-if="checked != null"
          name="i-ph-check"
          class="size-(--s-icon-size) shrink-0"
          :class="!checked && 'invisible'"
      />
    </span>

    <template v-if="slots.below || children?.length" #below>
      <slot name="below">
        <SListRow v-for="(child, index) in children" :key="child.key ?? index" v-bind="child"/>
      </slot>
    </template>
  </SListItem>
</template>
