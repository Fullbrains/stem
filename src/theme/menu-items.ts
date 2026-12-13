import {stemScaleIcon, stemSizeClass, stemSizes, type StemSize} from './scale'

/**
 * Menu items on the Stem scale: an item is a control like any other — same
 * text, icon, padding, gap and radius as a button of the same size. The menu
 * floats in a portal, out of the trigger's reach, so the size class goes on
 * the `content` itself; the menu's corners are the item's plus the group
 * padding (s-corner-outer), so items and menu stay concentric.
 *
 * The highlight is the item's own background (squircle), not Nuxt UI's
 * ::before (which can only be plainly rounded).
 */
/**
 * The menu's own corners, taken by what is inside a menu that has an arrow
 * and so does not clip (see `content`): its list, and SelectMenu's focus
 * scope, which stands between the two.
 */
// Written out: Tailwind reads only literals.
export const menuArrowCorners = '[[data-slot=content]:has(>span>[data-slot=arrow])_&]:rounded-[inherit] [[data-slot=content]:has(>span>[data-slot=arrow])_&]:[corner-shape:inherit]'

export const menuItemSlots = {
  // With an arrow the menu does not clip: the arrow hangs outside it, and
  // while the menu scales in or out (a transform: the menu becomes the
  // arrow's containing block) Nuxt UI's `overflow-hidden` cut it off — it
  // popped in once the animation was over. The list clips itself instead,
  // to the menu's own corners.
  content: 's-floating-menu s-corner-outer has-[>span>[data-slot=arrow]]:overflow-visible',
  viewport: menuArrowCorners,
  // Stem's arrow, outlined as the floating menu's ring (see popover.ts).
  arrow: 'fill-(--ui-bg) stroke-black/10 dark:stroke-white/10',
  group: 'p-1',
  // With a description the item's icons stand on its label's line (the
  // line is as tall as the icon), not halfway down the two.
  item: 'cursor-pointer select-none items-center has-data-[slot=itemDescription]:items-start font-normal s-corner before:hidden data-disabled:opacity-50',
  // Entries and captions are controls, not content: no selection (LAT-870).
  label: 'select-none',
  empty: 'select-none',
  itemLeadingIcon: '',
  // The optical label trim on the side of the leading icon or avatar;
  // `alone` without (written out: Tailwind reads only literals). On the
  // wrapper, not the label: the description under it starts where the
  // label does, and the shift is in the item's own text size for both.
  itemWrapper: 'ms-[calc(var(--s-label-alone-start,0em)*-1)] me-[calc(var(--s-label-alone-end,0em)*-1)] [[data-slot=itemLeadingIcon]+&]:ms-[calc(var(--s-label-icon-start,0em)*-1)] [[data-slot=itemLeadingAvatar]+&]:ms-[calc(var(--s-label-icon-start,0em)*-1)]',
  // A step of the text scale (2px) below the label.
  itemDescription: 'text-[length:calc(var(--s-text)-2px)]',
}

/** The highlighted, not-yet-chosen item: what a pointer or the keyboard is on. */
export const menuItemHighlight = 'data-highlighted:not-data-disabled:bg-elevated data-[state=open]:bg-elevated'

function menuItemSize(token: StemSize) {
  const row = 'text-(length:--s-text) leading-(--s-icon-size) px-(--s-px) py-(--s-py) gap-(--s-gap)'
  return {
    content: stemSizeClass(token),
    item: row,
    // A group label is text at the padding: its padding-left less the shift.
    label: `${row} ps-[calc(var(--s-px)-var(--s-label-alone-start,0em))]`,
    empty: row,
    itemLeadingIcon: stemScaleIcon,
    itemTrailingIcon: stemScaleIcon,
  }
}

export const menuItemSizes = Object.fromEntries(stemSizes.map(s => [s, menuItemSize(s)])) as Record<StemSize, ReturnType<typeof menuItemSize>>
