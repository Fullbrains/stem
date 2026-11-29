/**
 * `embedded`: a field set inside something else that already draws the
 * box — a form cell, a note card, a toolbar. No border, background, ring,
 * radius, padding nor height of its own, and the text of whatever holds it:
 * the container decides how it looks, the field only takes the typing.
 *
 * Important, since the scale's padding and height come from compound
 * variants that would otherwise win; the `supports-` pair undoes the
 * optical line trim (s-line-text), which sets padding-y of its own.
 */
export const embeddedBase = 'p-0! min-h-0! h-auto! rounded-none! ring-0! shadow-none! bg-transparent! text-[length:inherit]! leading-[inherit]! supports-[padding:round(down,1lh,1px)]:py-0! supports-[padding:round(down,1lh,1px)]:leading-[inherit]!'

/** The given `ui` with the embedded base laid under its own `base`. */
export function embeddedUi(ui: unknown, on: boolean): Record<string, unknown> | undefined {
  const given = (ui ?? undefined) as Record<string, unknown> | undefined
  if (!on) return given
  return {...given, base: [embeddedBase, given?.base].filter(Boolean).join(' ')}
}
