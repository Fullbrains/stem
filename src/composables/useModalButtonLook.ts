import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'
import type {ButtonProps} from '@nuxt/ui'

/** A variant, a colour and a blur for the modal buttons below (SModalButton, SCloseButton). */
export interface ModalButtonLook {
  variant?: ButtonProps['variant']
  color?: ButtonProps['color']
  /** Off where they already sit on a blurred ground (a bar's): no blur of their own, one under each. */
  translucent?: boolean
}

const KEY: InjectionKey<ComputedRef<ModalButtonLook | undefined>> = Symbol('stem-modal-button-look')

/**
 * Gives the modal buttons inside a component a variant and a colour of the
 * place's: over a picture, say, a white one where soft would not read; on
 * a bar that blurs its ground, no blur of their own. A button's own
 * `variant`, `color` and `translucent` still win.
 */
export function provideModalButtonLook(look: MaybeRefOrGetter<ModalButtonLook | undefined>) {
  provide(KEY, computed(() => toValue(look)))
}

/** The look given by a component above, if any. */
export function injectModalButtonLook() {
  return inject(KEY, undefined)
}
