import {computed, inject, ref, watch, type ComputedRef} from 'vue'
import {formBusInjectionKey, formFieldInjectionKey} from '@nuxt/ui/composables'
import {usePhone} from './composables/usePhone'

/**
 * What SSelect, SSelectMenu and SInputMenu share to open a sheet on a phone
 * (SSelectSheet) instead of the menu hanging off the field. Not in
 * `composables/`: it is theirs, not an auto-import.
 */

/** The props the three declare to read them, where they used to pass by
 as attrs: the sheet needs the items and the value the field has. */
export type SelectSheetProps = {
  /** A sheet from the bottom on a phone (true, the default); false, the menu everywhere. */
  sheet?: boolean
  /** The sheet's title: without one, the label of the UFormField around the field, else its placeholder. */
  title?: string
  /** Under the sheet's title. */
  description?: string
  items?: unknown[]
  modelValue?: unknown
  defaultValue?: unknown
  multiple?: boolean
  valueKey?: string
  labelKey?: string
  descriptionKey?: string
  selectedIcon?: string
  open?: boolean
  defaultOpen?: boolean
}

export const selectSheetDefaults = {
  sheet: true,
  title: undefined,
  description: undefined,
  items: undefined,
  modelValue: undefined,
  defaultValue: undefined,
  multiple: false,
  valueKey: undefined,
  labelKey: undefined,
  descriptionKey: undefined,
  selectedIcon: undefined,
  // Not false: a boolean left out would arrive as false and hold it closed.
  open: undefined,
  defaultOpen: false,
} as const

type Listener = ((...args: unknown[]) => void) | ((...args: unknown[]) => void)[] | undefined

/** What SSelectMenu and SInputMenu read besides: the search and the new item. */
export type SelectSheetMenuProps = {
  by?: string | ((a: unknown, b: unknown) => boolean)
  filterFields?: string[]
  ignoreFilter?: boolean
  createItem?: boolean | 'always' | {position?: 'top' | 'bottom', when?: 'empty' | 'always'}
}

export const selectSheetMenuDefaults = {
  by: undefined,
  filterFields: undefined,
  ignoreFilter: false,
  createItem: false,
} as const

/** A listener left in the attrs (`onUpdate:modelValue`), one or several. */
export function call(listener: unknown, ...args: unknown[]) {
  for (const fn of [listener as Listener].flat()) fn?.(...args)
}

export function useSelectSheet(
    props: SelectSheetProps,
    attrs: Record<string, unknown>,
    options: {
      /** False where the field is not a choice among items (SInputMenu's `autocomplete`: a text with suggestions). */
      applies?: () => boolean
      /** Whether the sheet's search takes the focus: held from the tap (holdFocus). */
      hold?: () => boolean
    } = {},
) {
  const phone = usePhone()
  const asSheet = computed(() => !!props.sheet && phone.value && (options.applies?.() ?? true))

  /**
   * The value, the field's and the sheet's: the parent's when given, else
   * kept here — the field is always handed it, so a choice made in the
   * sheet shows in a field nobody models.
   */
  const local = ref(props.modelValue !== undefined ? props.modelValue : props.defaultValue)
  watch(() => props.modelValue, (value) => { local.value = value })
  const value = computed(() => props.modelValue !== undefined ? props.modelValue : local.value)

  /** Open or not, the menu and the sheet alike (see SDropdownMenu). */
  const own = ref(!!props.defaultOpen)
  const open = computed(() => props.open ?? own.value)

  // The form around it, for a choice made in the sheet: the field itself
  // tells it of those made in the menu. Injected, not `useFormField`,
  // which takes the form field away from the field under this one.
  const formField = inject(formFieldInjectionKey, undefined) as ComputedRef<{name?: string, labelId?: string}> | undefined
  const formBus = inject(formBusInjectionKey, undefined) as {emit: (event: Record<string, unknown>) => void} | undefined

  const label = ref<string>()
  const title = computed(() => props.title ?? label.value ?? (attrs.placeholder as string | undefined))

  /** From the field: its menu opened or closed. On a phone it never opens (held shut), and asks for the sheet. */
  function onFieldOpen(next: boolean) {
    if (next && asSheet.value) {
      const id = formField?.value?.labelId
      label.value = (id && document.getElementById(id)?.textContent?.trim()) || undefined
      if (options.hold?.()) holdFocus()
    }
    own.value = next
  }

  /** The sheet asked for by something that is not the field's own trigger (SInputMenu's input, tapped). */
  function openSheet() {
    if (!asSheet.value) return
    const was = open.value
    onFieldOpen(true)
    if (!was) call(attrs['onUpdate:open'], true)
  }

  /** From the sheet: closed (or opened by its `v-model`). */
  function onSheetOpen(next: boolean) {
    own.value = next
    call(attrs['onUpdate:open'], next)
  }

  /** From the field: a choice in its menu, a tag removed, its × pressed. */
  function onFieldValue(next: unknown) {
    local.value = next
  }

  /** From the sheet: a choice. What the field does on one of its own. */
  function onSheetValue(next: unknown) {
    local.value = next
    call(attrs['onUpdate:modelValue'], next)
    call(attrs.onChange, new Event('change'))
    const name = formField?.value?.name
    if (formBus && name) {
      formBus.emit({type: 'change', name})
      formBus.emit({type: 'input', name})
    }
  }

  return {asSheet, value, open, title, onFieldOpen, onSheetOpen, onFieldValue, onSheetValue, openSheet}
}

/** The input that holds the focus from the tap to the sheet's search. One at a time. */
let bridge: HTMLInputElement | undefined

/**
 * iOS gives an input the focus, and brings the keyboard up, only from a
 * `focus()` called inside the user's tap; after the sheet's enter animation
 * the call is ignored. Moving the focus from one input to another keeps it,
 * though: so the tap focuses an invisible input here, and the sheet moves
 * the focus onto its search once in place (focusInPlace). 16px, or iOS
 * zooms the page onto it; `inputMode` none, so no keyboard for the bridge
 * itself.
 */
export function holdFocus() {
  releaseFocus()
  bridge = document.createElement('input')
  bridge.setAttribute('aria-hidden', 'true')
  bridge.inputMode = 'none'
  bridge.tabIndex = -1
  bridge.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none'
  document.body.append(bridge)
  // Whatever asked may still be open (a sheet, a menu), and its focus trap
  // (Reka's FocusScope, listening on the document) would pull the focus
  // straight back inside. The move's focusout and focusin stop at the
  // window, before the document: they fire within the `focus()` call, so
  // nothing else is held back.
  const hide = (event: Event) => event.stopPropagation()
  window.addEventListener('focusout', hide, true)
  window.addEventListener('focusin', hide, true)
  bridge.focus({preventScroll: true})
  window.removeEventListener('focusout', hide, true)
  window.removeEventListener('focusin', hide, true)
}

let handover: ReturnType<typeof setTimeout> | undefined

/**
 * A sheet closing to hand over to another overlay — a menu's item that
 * opens a modal. Opened at once, the two crossfade: the rows sliding away
 * under the question coming in. So for the time of the sheet's leave and of
 * the next one's enter the root says so (`data-s-sheet-handover`), and
 * base.css holds an opening dialog back until the sheet is gone. Called
 * before the item runs.
 */
export function sheetHandover() {
  const root = document.documentElement
  const ms = Number.parseFloat(getComputedStyle(root).getPropertyValue('--s-sheet-duration')) || 300
  root.setAttribute('data-s-sheet-handover', '')
  clearTimeout(handover)
  handover = setTimeout(() => root.removeAttribute('data-s-sheet-handover'), ms * 2 + 100)
}

/** Drops the bridge, once the focus has moved on (or nobody took it). */
export function releaseFocus() {
  bridge?.remove()
  bridge = undefined
}

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

/**
 * Moves the focus onto a field of the sheet once the sheet is in place —
 * after its enter animation (the dialog's own, read a task after the call;
 * none with reduced motion; a second and a half at most, should one never
 * finish — a sheet handing over holds the next one back first):
 * focused while the sheet slid in, the field ended up under the rising
 * keyboard. The field is a getter, read once the sheet has rendered.
 */
export async function focusInPlace(field: () => HTMLElement | null | undefined) {
  await wait(0)
  const content = field()?.closest<HTMLElement>('[role="dialog"]')
  await Promise.race([
    Promise.allSettled(content?.getAnimations().map(animation => animation.finished) ?? []),
    wait(1500),
  ])
  field()?.focus()
  releaseFocus()
}
