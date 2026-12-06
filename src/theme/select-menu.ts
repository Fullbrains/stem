import {inputSlots, inputCompoundVariants, inputVariants} from './input-commons'
import {selectOutlineHover, selectOpenRing, selectSizes, selectLabelCompounds} from './select-commons'
import {menuItemSlots, menuItemHighlight, menuArrowCorners} from './menu-items'

export default {
  slots: {
    ...inputSlots,
    ...menuItemSlots,
    base: `${inputSlots.base} cursor-pointer`,
    focusScope: menuArrowCorners,
  },
  compoundVariants: [...inputCompoundVariants, ...selectOutlineHover, ...selectOpenRing, ...selectLabelCompounds],
  variants: {
    ...inputVariants,
    active: {
      false: {
        item: menuItemHighlight,
      },
    },
    size: selectSizes,
  },
}
