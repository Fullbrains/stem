// Theme (plain JS objects)
export { stem } from './theme'
export { stemIcons, stemColors } from './config'

// The Stem scale: one size for every control (text, icon, padding, gap, radius)
export {
  stemScale,
  stemSizes,
  stemScaleClasses,
  stemMenuClasses,
  stemScaleStyle,
  stemScaleVars,
  stemSpaceStep,
  type StemSize,
  type StemSpace,
  type StemSpaceValue,
  type StemSizeValue,
  type StemScaleProps,
} from './theme/scale'

// Lists: the presets of SList (an app adds its own under `stem.list.presets`
// in app.config) and what a list hands its rows, for a row of its own kind.
export {
  stemListPresets,
  stemListDefaults,
  STEM_LIST,
  type StemListOptions,
  type StemListContext,
  type StemListLines,
  type StemListActions,
  type StemListSeparator,
  type StemListHeader,
  type StemListHeaderOptions,
  type StemListHeaderValue,
  stemListHeaderOptions,
  stemListHeaderVars,
  type StemListPreset,
  type StemListBleed,
  type StemListBleedSide,
} from './theme/list'

// Alert classes — UAlert and UToast share them; a toast takes another
// variant than its own through `ui: alertClasses(color, variant)`.
export {
  alertClasses,
  alertColors,
  alertVariants,
  type AlertColor,
  type AlertVariant,
} from './theme/alert-colors'

// Input container classes — for components that must LOOK like a Stem input
// without being one (a popover trigger, a token field). SColorPicker already
// builds on them; exporting keeps every such container in step with the real
// inputs instead of drifting on copied classes.
export {
  inputContainerClasses,
  inputIconColors,
  type InputColor,
  type InputVariant,
  type ContainerClasses,
} from './theme/input-container'

// `embedded` fields (SInput, STextarea, SSelectMenu, SInputTags): the classes,
// for a bare Nuxt UI field that must sit in a box the same way.
export { embeddedBase, embeddedUi } from './theme/embedded'

// Stem's arrow for floating panels: SPopover, STooltip and SDropdownMenu use
// it for `arrow`; a bare Nuxt UI overlay takes `:arrow="stemArrow"`.
export {stemArrow, stemArrowProps, arrowShape, STEM_ARROW_SHAPE, STEM_ARROW_PADDING} from './arrow'

// Components
export { default as SModal } from './components/SModal.vue'
export { default as SModalHeader } from './components/SModalHeader.vue'
export { default as SModalFooter } from './components/SModalFooter.vue'
export { default as SBadge } from './components/SBadge.vue'
export { default as SButton } from './components/SButton.vue'
export { default as SInput } from './components/SInput.vue'
export { default as STextarea } from './components/STextarea.vue'
export { default as SSelect } from './components/SSelect.vue'
export { default as SSelectMenu } from './components/SSelectMenu.vue'
export { default as SInputMenu } from './components/SInputMenu.vue'
export { default as SInputTags } from './components/SInputTags.vue'
export { default as SDropdownMenu } from './components/SDropdownMenu.vue'
export { default as STabs } from './components/STabs.vue'
export { default as SCheckbox } from './components/SCheckbox.vue'
export { default as SSwitch } from './components/SSwitch.vue'
export { default as SRadioGroup } from './components/SRadioGroup.vue'
export { default as SCloseButton } from './components/SCloseButton.vue'
export { default as SOkButton } from './components/SOkButton.vue'
export { default as SBackButton } from './components/SBackButton.vue'
export { default as SPushView } from './components/SPushView.vue'
// A field that takes the focus, and the phone's keyboard, in an overlay
// opened from a sheet or a menu: hold the focus in the tap, move it once
// the overlay is in place.
export { holdFocus, focusInPlace, releaseFocus, sheetHandover } from './select-sheet'
export { default as SConfirmModal } from './components/SConfirmModal.vue'
export { default as SAlertModal } from './components/SAlertModal.vue'
export { default as SSpinner } from './components/SSpinner.vue'
export { default as SIcon } from './components/SIcon.vue'
export { default as SSearchBar } from './components/SSearchBar.vue'
export { default as SSearchChip } from './components/SSearchChip.vue'
export { default as SSearchFilter } from './components/SSearchFilter.vue'
export { default as SSearchOrder } from './components/SSearchOrder.vue'
export { default as SEmpty } from './components/SEmpty.vue'
export { default as SHint } from './components/SHint.vue'
export { default as SLabel } from './components/SLabel.vue'
export { default as SColorPicker } from './components/SColorPicker.vue'
export { default as SScrollArea } from './components/SScrollArea.vue'
export { default as SPopover } from './components/SPopover.vue'
export { default as SArrow } from './components/SArrow.vue'
export { default as SAlert } from './components/SAlert.vue'
export { default as SCopyButton } from './components/SCopyButton.vue'
export { default as SModalButton } from './components/SModalButton.vue'
export { default as SScale } from './components/SScale.vue'
export { default as STooltip } from './components/STooltip.vue'
export { default as SList } from './components/SList.vue'
export { default as SListItem } from './components/SListItem.vue'
export { default as SListRow } from './components/SListRow.vue'
export { default as SBand } from './components/SBand.vue'

// Types
export type { SSearchFilterOption, SSearchFilterGroup } from './components/SSearchFilter.vue'
export type { SearchTintColor } from './theme/search-tint'
export type { HintColor, HintSize } from './components/SHint.vue'
export type { StemListRowItem, StemListRowProps } from './components/SListRow.vue'
export { labelColors, type LabelColor, type LabelSize } from './components/SLabel.vue'

// Composables
export { useConfirmModal } from './composables/useConfirmModal'
export { useAlertModal } from './composables/useAlertModal'
export { useStemScale, STEM_SCALE, stemScaleKeys } from './composables/useStemScale'
export { useStemIcon, stemIconPx, type StemIconName, type StemSizedIcons } from './composables/useStemIcon'
export { useHoverPointer } from './composables/useHoverPointer'
export { usePhone } from './composables/usePhone'

// Icon loader (used by SIcon via provide/inject)
export { STEM_ICON_LOADER, type StemIconLoader } from './icon-loader'
