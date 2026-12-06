import {menuItemSlots, menuItemSizes, menuItemHighlight} from './menu-items'

export default {
  slots: {
    ...menuItemSlots,
    itemLeadingIcon: 'shrink-0 text-default',
    // What ends the item (a suffix, shortcuts, a caret) stands twice the gap
    // from the label: the gap alone is what ties the icon to it. Not in a
    // select's menu, as wide as its field: there it would cut the label.
    itemTrailing: 'not-empty:ps-(--s-gap)',
  },
  variants: {
    // A destructive item's description is the error's too, a step lighter
    // than its label (as in the sheet), not the muted of a plain one.
    color: {
      error: {
        item: '**:data-[slot=itemDescription]:text-error/75',
      },
    },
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
