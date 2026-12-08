<script setup lang="ts">
import {computed, inject, provide, useSlots} from 'vue'
import {STEM_LIST, stemListLine, stemListStray, stemListTouchVars} from '../theme/list'
import {stemScaleClasses, stemScaleStyle} from '../theme/scale'

/**
 * A place in an SList: what is the list's — the scale, the padding, the
 * line, the columns — around whatever is put in it. SListRow is one with
 * the standard content; a row of its own kind (a person with columns, a
 * line of a form) uses this.
 *
 * - default slot: the content, in the row's padding. In a list with
 *   `columns` each child is a cell.
 * - `#under`: the row's own, under its line from where its text starts: in
 *   the row's box, lit with it, over its link (a note on it).
 * - `#below`: under the row, from where its text starts, out of the row's
 *   own link: notes, answers, a form — or more rows, which know they are a
 *   level in and are never parted from this one by a line.
 * - `bare`: no padding, for content that brings its own.
 * - `nested`: a level in though it stands beside its parent in the markup
 *   (rows from flat data): indented as under `#below`, and never parted
 *   from the row above by a `between` line.
 */
const props = withDefaults(defineProps<{
  bare?: boolean
  nested?: boolean
  /** Lights under the pointer: set by what makes the row do something (SListRow). */
  interactive?: boolean
  active?: boolean
  tinted?: boolean
  disabled?: boolean
  /** How far `#below` starts in; the leading icon and its gap by default. */
  indent?: string
}>(), {
  indent: undefined,
})

const slots = useSlots()
const parent = inject(STEM_LIST, null)
const list = computed(() => parent?.value ?? stemListStray)

// What is under this row is a level in, and never an <li> (the wrapper is
// not a list: it may hold anything).
provide(STEM_LIST, computed(() => ({...list.value, level: list.value.level + 1, itemTag: 'div' as const})))

const scaleClasses = computed(() => [
  `s-size-${list.value.scale.size ?? 'md'}`,
  ...stemScaleClasses(list.value.scale),
  list.value.touch && 's-list-touch',
])
const scaleStyle = computed(() => ({
  ...stemScaleStyle(list.value.scale),
  '--s-line-base': `${stemListLine(list.value.scale.size)}px`,
  ...(list.value.touch ? stemListTouchVars(list.value.scale) : {}),
}))

const belowStyle = computed(() => ({
  paddingInlineStart: props.indent ?? 'calc(var(--s-icon-size) + var(--s-gap))',
}))
</script>

<template>
  <component
      :is="list.itemTag"
      class="s-list-item"
      :class="scaleClasses"
      :style="scaleStyle"
      :data-nested="nested || undefined"
  >
    <div
        class="s-list-box"
        :class="[
          bare && 'p-0!',
          slots.under && 'flex-wrap',
          '[.s-list-columns_&]:grid [.s-list-columns_&]:items-center [.s-list-columns_&]:gap-x-(--s-gap) [.s-list-columns_&]:[grid-template-columns:var(--s-list-columns)]',
        ]"
        :data-interactive="interactive || undefined"
        :data-active="active || undefined"
        :data-tinted="tinted || undefined"
        :data-disabled="disabled || undefined"
        v-bind="$attrs"
    >
      <slot/>
      <div v-if="slots.under" class="s-list-under s-list-over basis-full [.s-list-columns_&]:col-span-full" :style="belowStyle">
        <slot name="under"/>
      </div>
    </div>
    <div v-if="slots.below" class="s-list-below flex flex-col" :style="belowStyle">
      <slot name="below"/>
    </div>
  </component>
</template>

<script lang="ts">
export default {inheritAttrs: false}
</script>
