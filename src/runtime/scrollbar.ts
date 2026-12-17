import {defineNuxtPlugin, useRuntimeConfig} from '#app'
import {vSScrollbar, watchScrollbars} from '../directives/scrollbar'

/** Registers v-s-scrollbar (see directives/scrollbar) and, with the module's
    `overlayScrollbars` option, gives every scroller the bar on its own. On
    the server it draws nothing. */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('s-scrollbar', import.meta.client ? vSScrollbar : {getSSRProps: () => ({})})

  if (import.meta.client && useRuntimeConfig().public.stem?.overlayScrollbars) {
    nuxtApp.hook('app:mounted', () => {
      watchScrollbars()
    })
  }
})
