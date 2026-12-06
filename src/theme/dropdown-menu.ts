import {menuItemSlots, menuItemSizes, menuItemHighlight} from './menu-items'

export default {
  slots: {
    ...menuItemSlots,
    itemLeadingIcon: 'shrink-0 text-default',
    // What ends the item (a suffix, shortcuts, a caret) stands twice the gap
    // from the label: the gap alone is what ties the icon to it. Not in a
    // select's menu, as wide as its field: there it would cut the label.
    itemTrailing: 'not-empty:ps-(--s-gap)',
    // A destructive item's description is the error's too, a step lighter
    // than its label (as in the sheet), not the muted of a plain one. Read
    // off the item's own `text-error`, not set through the `color` variant:
    // Nuxt UI declares that one as a string, and an object laid over it
    // does not always reach the item.
    itemDescription: `${menuItemSlots.itemDescription} in-[.text-error]:text-error/75`,
  },
  variants: {
    active: {
      false: {
        item: menuItemHighlight,
        itemLeadingIcon: [
          'text-default group-data-highlighted:text-default group-data-[state=open]:text-default',
          'transition-colors',
        ],
      },
      true: {
        itemLeadingIcon: 'text-default',
      },
    },
    size: menuItemSizes,
  },
}
