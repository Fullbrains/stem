import type {Directive} from 'vue'
import {OverlayScrollbars} from 'overlayscrollbars'

/**
 * `v-s-scrollbar` — the element's scrollbar drawn over its content, never
 * beside it (OverlayScrollbars).
 *
 * A classic scrollbar (Windows; macOS set to "Always") takes its width from
 * what it scrolls, and only while there is something to scroll: the content
 * changed width as the bar came and went, and from one system setting to
 * another. Here the native bar is hidden and Stem's is laid over the
 * content's edge, on every system: the layout is the same with or without
 * a bar.
 *
 * The element stays the scroller (its own viewport): no wrapper is put
 * around the content the framework renders. On touch screens the native
 * bars already overlay, and they are left alone.
 *
 *   v-s-scrollbar                                  always
 *   v-s-scrollbar="{ media: '(min-width: 1024px)' }"  only while the query
 *                                                  matches (a scroller that
 *                                                  is one only there)
 *   v-s-scrollbar="false"                          never
 *
 * SScrollArea draws it on its own.
 */
type Value = boolean | { media?: string } | undefined

const stops = new WeakMap<HTMLElement, () => void>()

const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

/** An axis the element's CSS does not let scroll stays so. */
function axis(value: string) {
  return value === 'hidden' || value === 'clip' ? 'hidden' as const : 'scroll' as const
}

function attach(el: HTMLElement) {
  if (OverlayScrollbars(el)) return
  const styles = window.getComputedStyle(el)
  OverlayScrollbars({target: el, elements: {viewport: el}}, {
    overflow: {x: axis(styles.overflowX), y: axis(styles.overflowY)},
    scrollbars: {theme: 's-scrollbar', autoHide: 'leave', autoHideDelay: 600, clickScroll: true},
  })
}

function detach(el: HTMLElement) {
  OverlayScrollbars(el)?.destroy()
}

function bind(el: HTMLElement, value: Value) {
  stops.get(el)?.()
  stops.delete(el)
  if (value === false || !fine()) return detach(el)
  const media = typeof value === 'object' ? value.media : undefined
  if (!media) return attach(el)
  const query = window.matchMedia(media)
  const sync = () => (query.matches ? attach(el) : detach(el))
  sync()
  query.addEventListener('change', sync)
  stops.set(el, () => query.removeEventListener('change', sync))
}

export const vSScrollbar: Directive<HTMLElement, Value> = {
  mounted(el, {value}) {
    bind(el, value)
  },
  updated(el, {value, oldValue}) {
    if (JSON.stringify(value) !== JSON.stringify(oldValue)) bind(el, value)
  },
  unmounted(el) {
    stops.get(el)?.()
    stops.delete(el)
    detach(el)
  },
  getSSRProps: () => ({}),
}

/** The classes that make an element scroll, as whole class names: a variant
    (`lg:overflow-y-auto`) scrolls only somewhere, and is left to the
    directive with its `media`. */
const SCROLLERS = ['overflow-auto', 'overflow-y-auto', 'overflow-scroll', 'overflow-y-scroll']
  .map(name => `[class~="${name}"]`)
  .join(',')

function scrollsNow(el: HTMLElement) {
  return el.tagName !== 'TEXTAREA' && /auto|scroll/.test(window.getComputedStyle(el).overflowY)
}

/**
 * Every scroller of the page gets Stem's bar, without a directive on each:
 * the elements with one of the overflow classes, as they are mounted, the
 * ones Nuxt UI's components render (a modal's body, a menu's list) too.
 * Turned on by the module's `overlayScrollbars` option.
 */
export function watchScrollbars(root: HTMLElement = document.body) {
  if (!fine()) return () => {}

  const visit = (node: Node) => {
    if (!(node instanceof HTMLElement)) return
    const found = node.matches(SCROLLERS) ? [node] : []
    for (const el of [...found, ...node.querySelectorAll<HTMLElement>(SCROLLERS)]) {
      if (scrollsNow(el)) attach(el)
    }
  }
  const leave = (node: Node) => {
    if (!(node instanceof HTMLElement)) return
    for (const el of [node, ...node.querySelectorAll<HTMLElement>('[data-overlayscrollbars]')]) {
      if (!stops.has(el)) detach(el)
    }
  }

  visit(root)
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      record.removedNodes.forEach(leave)
      record.addedNodes.forEach(visit)
    }
  })
  observer.observe(root, {childList: true, subtree: true})
  return () => observer.disconnect()
}
