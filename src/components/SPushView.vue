<script setup lang="ts">
import {computed, nextTick, ref, watch} from 'vue'
import type {StemSize} from '../theme/scale'

/**
 * Views pushed one over another, as an iOS navigation stack: one view at a
 * time, the next coming in from the right while the last leaves by the
 * left, and back the other way; the box goes from one's height to the
 * other's, so what holds it (a sheet, a popover, a card) grows or shrinks
 * with them. The views are anything: each is a slot.
 *
 * `path` (`v-model:path`) says where it stands: the names of the views
 * pushed, in order; empty, the root. The view shown is the slot named as
 * the path's last name (`default` for the root), or `view` — one slot for
 * every view — when there is none of that name. Each gets `{name, path,
 * depth, push, back, reset}`: `push('name')` goes a view deeper, `back()`
 * one up, `reset()` to the root; the same three are exposed. Setting the
 * path from outside navigates as well, by more than one step too.
 *
 * Below the root a view starts with its head: a back button (SBackButton)
 * at the top left and `title`, the current view's. `head` (slot, same
 * params) replaces it, `:head="false"` drops it. `ui.head` and `ui.view`
 * take classes (room for a close button on the head's line, say); the
 * head's padding is `--s-push-inset`, 8px.
 */
const props = withDefaults(defineProps<{
  /** The views pushed, by name, in order; empty, the root. */
  path?: string[]
  /** The path to start from, when `path` is not given. */
  defaultPath?: string[]
  /** The current view's title, in its head. */
  title?: string
  /** The head below the root: back button and title. */
  head?: boolean
  /** The back button's accessible name (SBackButton's `label`). */
  backLabel?: string
  /** The back button's size (SModalButton's own, sm, when not given). */
  size?: StemSize
  ui?: {head?: string, view?: string}
}>(), {
  path: undefined,
  defaultPath: () => [],
  title: undefined,
  head: true,
  backLabel: undefined,
  size: undefined,
  ui: undefined,
})
const emit = defineEmits<{'update:path': [value: string[]]}>()

const own = ref([...props.defaultPath])
const path = computed<string[]>({
  get: () => props.path ?? own.value,
  set: (value) => {
    own.value = value
    emit('update:path', value)
  },
})
const name = computed(() => path.value.at(-1))
const depth = computed(() => path.value.length)

const stage = ref<HTMLElement>()

// Deeper, or elsewhere at the same depth: from the right. Up: from the left.
// Before the view changes, so the leaving one takes the right way out.
const forward = ref(true)
watch(path, (now, before) => {
  forward.value = now.length >= before.length
  // What had the focus leaves with its view: the new view's way back takes
  // it, or the stage. Only if it was in here.
  const el = stage.value
  if (!el?.contains(document.activeElement)) return
  nextTick(() => {
    const back = now.length > before.length ? el.querySelector<HTMLElement>('[data-push-back]') : null
    ;(back ?? el).focus({preventScroll: true})
  })
}, {flush: 'pre'})

const push = (view: string) => void (path.value = [...path.value, view])
const back = () => void (depth.value && (path.value = path.value.slice(0, -1)))
const reset = () => void (depth.value && (path.value = []))
defineExpose({push, back, reset})

const params = computed(() => ({name: name.value, path: path.value, depth: depth.value, push, back, reset}))

const sliding = 'transition-transform duration-(--s-duration-base) ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'

// The stage holds the leaving view's height, goes to the entering one's,
// then lets go.
function holdHeight() {
  const el = stage.value
  if (el) el.style.height = `${el.offsetHeight}px`
}
function toHeight(entering: Element) {
  const el = stage.value
  if (!el) return
  void el.offsetHeight
  el.style.height = `${(entering as HTMLElement).offsetHeight}px`
}
function freeHeight() {
  if (stage.value) stage.value.style.height = ''
}
</script>

<template>
  <!-- One view at rest, two while one pushes the other out, the leaving one
       lifted off the flow. -->
  <div
      ref="stage"
      tabindex="-1"
      class="relative overflow-hidden outline-none transition-[height] duration-(--s-duration-base) ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
  >
    <Transition
        :enter-active-class="sliding"
        :leave-active-class="`${sliding} absolute inset-x-0 top-0`"
        :enter-from-class="forward ? 'translate-x-full' : '-translate-x-full'"
        :leave-to-class="forward ? '-translate-x-full' : 'translate-x-full'"
        @before-leave="holdHeight"
        @enter="toHeight"
        @after-enter="freeHeight"
    >
      <div :key="path.join('/')" :class="ui?.view">
        <template v-if="depth && head">
          <slot name="head" v-bind="params">
            <!-- The back button as far from the left edge and from the top
                 as a sheet's X from its corner. -->
            <div class="flex items-center gap-2 p-(--s-push-inset,8px)" :class="ui?.head">
              <SBackButton data-push-back :size="size" :label="backLabel" @click="back"/>
              <span v-if="title" class="min-w-0 truncate text-base font-semibold text-(--ui-text)">{{ title }}</span>
            </div>
          </slot>
        </template>
        <slot v-if="name && $slots[name]" :name="name" v-bind="params"/>
        <slot v-else-if="!name && $slots.default" v-bind="params"/>
        <slot v-else name="view" v-bind="params"/>
      </div>
    </Transition>
  </div>
</template>
