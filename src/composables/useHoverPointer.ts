import {onBeforeUnmount, onMounted, ref, type Ref} from 'vue'

const QUERY = '(hover: hover) and (pointer: fine)'

/**
 * Whether the primary pointer hovers and is precise: a mouse or a trackpad,
 * not a finger. An iPad with a trackpad says yes, a phone never.
 *
 * False on the server and until mounted, so what depends on it (a tooltip)
 * starts off and never flashes on a touch screen.
 */
export function useHoverPointer(): Ref<boolean> {
  const hover = ref(false)
  let media: MediaQueryList | undefined
  const update = () => { hover.value = !!media?.matches }
  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    media = window.matchMedia(QUERY)
    update()
    media.addEventListener('change', update)
  })
  onBeforeUnmount(() => media?.removeEventListener('change', update))
  return hover
}
