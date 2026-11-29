import {fieldLabelCompounds, singleLineFieldCompounds} from './sizes'
import {inputSlots, inputCompoundVariants, inputVariants, singleLineHeight} from './input-commons'
import {selectOpenRing, fieldSelectSizes} from './select-commons'
import {menuItemSlots, menuItemHighlight} from './menu-items'
import {tagGap, tagPy, tagSize, tagSlots} from './input-tags'
import {stemSizes} from './scale'

// `multiple`: the field holds tags, as SInputTags — the same pills, and the
// field gives their padding-y back, so it is as tall with tags as without
// (sm: 24px tags in a 32px field, 4px above and below). It wraps, so the
// height is a minimum, and the single-line text placement does not apply.
const tagFieldPad = 'calc(var(--s-py)-var(--s-tag-py,0px))'
const multipleCompounds = [
  {
    multiple: true,
    class: {
      base: `h-auto min-h-[calc(var(--s-icon-size)+2*var(--s-py))] py-[${tagFieldPad}]! supports-[padding:round(down,1lh,1px)]:pt-[${tagFieldPad}]! supports-[padding:round(down,1lh,1px)]:pb-[${tagFieldPad}]! supports-[padding:round(down,1lh,1px)]:leading-(--s-icon-size)! ${tagGap}`,
      tagsItem: tagSlots.item,
      tagsItemText: tagSlots.itemText,
      tagsItemDelete: tagSlots.itemDelete,
      tagsInput: tagSlots.input,
    },
  },
]

function size(token: (typeof stemSizes)[number]) {
  const tag = tagSize(token)
  return {
    ...fieldSelectSizes[token],
    root: `${fieldSelectSizes[token].root} ${tagPy[token]}`,
    tagsItem: tag.item,
    tagsItemDelete: tag.itemDelete,
    tagsItemDeleteIcon: tag.itemDeleteIcon,
  }
}

export default {
  slots: {
    ...inputSlots,
    ...menuItemSlots,
    base: `${inputSlots.base} ${singleLineHeight}`,
  },
  compoundVariants: [...inputCompoundVariants, ...fieldLabelCompounds, ...singleLineFieldCompounds, ...selectOpenRing, ...multipleCompounds],
  variants: {
    ...inputVariants,
    active: {
      false: {
        item: menuItemHighlight,
      },
    },
    size: Object.fromEntries(stemSizes.map(k => [k, size(k)])),
  },
}
