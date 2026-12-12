import {computed, inject, provide, toValue, type ComputedRef, type InjectionKey, type MaybeRefOrGetter} from 'vue'
import type {ButtonProps} from '@nuxt/ui'

/** A variant and a colour for the modal buttons below (SModalButton, SCloseButton). */
export interface ModalButtonLook {
  variant?: ButtonProps['variant']
  color?: ButtonProps['color']
}

const KEY: InjectionKey<ComputedRef<ModalButtonLook | undefined>> = Symbol('stem-modal-button-look')

/**
 * Gives the modal buttons inside a component a variant and a colour of the
 * place's: over a picture, say, a white one where soft would not read. A
 * button's own `variant` and `color` still win.
 */
export function provideModalButtonLook(look: MaybeRefOrGetter<ModalButtonLook | undefined>) {
  provide(KEY, computed(() => toValue(look)))
}

/** The look given by a component above, if any. */
export function injectModalButtonLook() {
  return inject(KEY, undefined)
}
