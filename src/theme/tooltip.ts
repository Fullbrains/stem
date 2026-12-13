export default {
  slots: {
    // The popover's surface (s-floating-menu) and squircle, at a tooltip's
    // size: a 6px corner on a 24px line, the popover's 10px on a panel.
    // Gone as the pointer moves: nothing to select (LAT-870).
    content: 's-floating-menu s-corner [--s-radius:6px] ring-0 select-none',
    // Stem's arrow (SArrow), outlined as the floating menu's 1px ring.
    arrow: 'fill-(--ui-bg) stroke-black/10 dark:stroke-white/10',
  },
}
