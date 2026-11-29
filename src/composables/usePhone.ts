import {onBeforeUnmount, onMounted, ref, type Ref} from 'vue'

/**
 * Whether the window is narrower than the theme's `sm` breakpoint — where
 * SModal becomes a sheet from the bottom, so a menu does too. Read from
 * `--breakpoint-sm`, so an app that moves `sm` moves this with it; 40rem
 * (Tailwind's) if the theme has none.
 *
 * False on the server and until mounted: the dropdown renders first, the
 * sheet takes over on a phone once the page runs.
 */
export function usePhone(): Ref<boolean> {
  const phone = ref(false)
  let media: MediaQueryList | undefined
  const update = () => { phone.value = !!media?.matches }
  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const sm = getComputedStyle(document.documentElement).getPropertyValue('--breakpoint-sm').trim() || '40rem'
    media = window.matchMedia(`not all and (min-width: ${sm})`)
    update()
    media.addEventListener('change', update)
  })
  onBeforeUnmount(() => media?.removeEventListener('change', update))
  return phone
}
