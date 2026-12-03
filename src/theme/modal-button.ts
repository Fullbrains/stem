import {stemScale, stemSizeSpace, stemSpacePx, stemSpaceShift, stemSpaceStep, type StemSize, type StemSpace, type StemSpaceValue} from './scale'

/**
 * SModalButton's height at a size: its icon and its padding-y, a step below
 * the size's unless `spaceY` says otherwise (a step, or a shift over that
 * default, as SModalButton takes it).
 */
export function modalButtonHeight(size: StemSize, spaceY?: StemSpaceValue): number {
  const by = stemSpaceShift(spaceY)
  const py = spaceY != null && by == null
    ? stemSpacePx(spaceY as StemSpace)
    : stemSpacePx(stemSpaceStep(stemSizeSpace(size), (by ?? 0) - 1))
  return stemScale[size].icon + 2 * py
}

/**
 * Between a row of SModalButtons (a modal's header, an alert's actions): a
 * seventh of their height, what a pill takes beside its padding-y on each
 * side, so the row keeps its proportions at every size (sm 4px, md 5px).
 */
export function modalButtonGap(size: StemSize, spaceY?: StemSpaceValue): string {
  return `${modalButtonHeight(size, spaceY) / 7}px`
}

/**
 * Between an alert's buttons, beside the title and under the text alike: a
 * little more air than in a modal's header, half as much again (3/14 of
 * their height: sm 6px, md 7.7px) — an alert's actions are choices to tell
 * apart, a header's a toolbar.
 */
export function alertButtonGap(size: StemSize, spaceY?: StemSpaceValue): string {
  return `${modalButtonHeight(size, spaceY) * 3 / 14}px`
}
