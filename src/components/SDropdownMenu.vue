<script setup lang="ts">
import {computed, ref, resolveComponent, useAttrs} from 'vue'
import type {DropdownMenuItem} from '@nuxt/ui'
import {type StemScaleProps, stemScaleDefaults, stemMenuClasses} from '../theme/scale'
import {stemArrowProps} from '../arrow'
import {useStemScale} from '../composables/useStemScale'
import {usePhone} from '../composables/usePhone'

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
 * with 56px rows, rather than a small menu hanging off a small button. The
 * same `items`: commands (`onSelect`), links (`to`), checkboxes (`checked`,
 * `onUpdateChecked`, a tick when on), `label` headings, `separator`s,
 * groups, `color: 'error'`, `disabled`; an item's `children` follow it,
 * set in. Choosing one closes the sheet. `title` and `description` head
 * it; without a title, only a close button, top right. The named slots
 * (an item's own, `content-top`) are the dropdown's: the sheet draws its
 * rows itself. `:sheet="false"` keeps the dropdown on a phone too.
 */
defineOptions({inheritAttrs: false})

const props = withDefaults(defineProps<StemScaleProps & {
  /** Stem's arrow (true), or Reka's arrow props laid over it. */
  arrow?: boolean | Record<string, unknown>
  content?: Record<string, unknown>
  items?: DropdownMenuItem[] | DropdownMenuItem[][]
  /** A sheet from the bottom on a phone (true, the default); false, the dropdown everywhere. */
  sheet?: boolean
  /** The sheet's title (the dropdown has none). */
  title?: string
  /** Under the sheet's title. */
  description?: string
  open?: boolean
  defaultOpen?: boolean
}>(), {
  ...stemScaleDefaults,
  arrow: undefined,
  content: undefined,
  items: () => [],
  sheet: true,
  title: undefined,
  description: undefined,
  // Not false: a boolean left out would arrive as false and hold it closed.
  open: undefined,
  defaultOpen: false,
})
const emit = defineEmits<{'update:open': [value: boolean]}>()
const attrs = useAttrs()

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

type Row = DropdownMenuItem & {indent?: boolean}

/** The items as groups, however they came; a submenu's children follow
 its item (as a heading), set in. */
const groups = computed<Row[][]>(() => {
  const list = props.items as (DropdownMenuItem | DropdownMenuItem[])[]
  const asGroups = (Array.isArray(list[0]) ? list : [list]) as DropdownMenuItem[][]
  return asGroups.map(group => group.flatMap((item): Row[] => {
    const children = item.children as DropdownMenuItem[] | DropdownMenuItem[][] | undefined
    if (!children?.length) return [item]
    const flat = (Array.isArray(children[0]) ? (children as DropdownMenuItem[][]).flat() : children) as DropdownMenuItem[]
    return [{...item, type: 'label'}, ...flat.map(child => ({...child, indent: true}))]
  }))
})

/** A hairline before a row: not at the top, nor after a heading or a separator. */
const lineBefore = (group: Row[], i: number) =>
  i > 0 && !['separator', 'label'].includes(group[i - 1]!.type ?? '')

const ULink = resolveComponent('ULink')

function choose(item: Row, event: Event) {
  if (item.disabled) return
  if (item.type === 'checkbox') item.onUpdateChecked?.(!item.checked)
  else item.onSelect?.(event)
  open.value = false
}
</script>

<template>
  <!-- On a phone: 56px rows, as the systems' action sheets; a hairline
       between two rows, inset to the text and held 6px off them; a wider
       gap between groups. In SModal as a sheet: compact header with its
       line, no footer. -->
  <SModal
      v-if="asSheet"
      v-model:open="open"
      :title="title"
      :description="description"
      :header="!!title"
      header-compact
      header-separator
      :footer="false"
      :ui="{body: 'p-2 sm:p-2 pb-4 sm:pb-4'}"
  >
    <slot/>

    <template #body>
      <div v-if="!title" class="pointer-events-none sticky top-0 z-10 -mb-12 flex justify-end">
        <SCloseButton class="pointer-events-auto" @click="open = false"/>
      </div>
      <div
          v-for="(group, g) in groups"
          :key="g"
          class="flex flex-col"
          :class="!title && g === 0 && 'pt-10'"
      >
        <USeparator v-if="g > 0" class="mx-4 my-3 w-auto"/>
        <template v-for="(item, i) in group" :key="i">
          <USeparator v-if="item.type === 'separator'" class="mx-4 my-3 w-auto"/>
          <p
              v-else-if="item.type === 'label'"
              class="px-4 pt-2 pb-1 text-sm text-(--ui-text-muted)"
          >{{ item.label }}</p>
          <template v-else>
            <!-- `decorative`: a separator announced between every two rows
                 would be noise to a screen reader. -->
            <USeparator v-if="lineBefore(group, i)" decorative class="mx-4 my-1.5 w-auto shrink-0"/>
            <component
                :is="item.to || item.href ? ULink : 'button'"
                :type="item.to || item.href ? undefined : 'button'"
                :to="item.to"
                :href="item.href"
                :target="item.target"
                :role="item.type === 'checkbox' ? 'menuitemcheckbox' : undefined"
                :aria-checked="item.type === 'checkbox' ? !!item.checked : undefined"
                :disabled="item.disabled"
                class="flex min-h-14 w-full items-center gap-3 s-corner px-4 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-(--ui-primary) active:bg-(--ui-bg-elevated) disabled:opacity-45"
                :class="[item.color === 'error' ? 'text-(--ui-error)' : 'text-(--ui-text)', item.indent && 'ps-12', item.class]"
                @click="choose(item, $event)"
            >
              <UIcon v-if="item.icon" :name="item.icon" class="size-5 shrink-0"/>
              <UAvatar v-else-if="item.avatar" v-bind="item.avatar" size="xs"/>
              <span class="flex min-w-0 flex-1 flex-col">
                <span class="truncate">{{ item.label }}</span>
                <span v-if="item.description" class="text-sm text-(--ui-text-muted)">{{ item.description }}</span>
              </span>
              <UIcon v-if="item.type === 'checkbox' && item.checked" name="i-ph-check" class="size-5 shrink-0"/>
            </component>
          </template>
        </template>
      </div>
    </template>
  </SModal>

  <UDropdownMenu
      v-else
      v-model:open="open"
      :size="scale.size"
      :items="items"
      v-bind="$attrs"
      :arrow="arrowed.arrow as any"
      :content="arrowed.content as any"
      :ui="ui"
  >
    <template v-for="(_, slot) in $slots" #[slot]="slotProps">
      <slot :name="slot" v-bind="slotProps ?? {}"/>
    </template>
  </UDropdownMenu>
</template>
