import type {InjectionKey, ComputedRef} from 'vue'
import {stemScale, stemScaleVars, stemSizeSpace, stemSizeStep, stemSpacePx, stemSpaceShift, stemSpaceStep, type StemScaleProps, type StemScaleResolved, type StemSize, type StemSpace, type StemSpaceValue} from './scale'

/**
 * SList: what a list decides for its rows, so they stay uniform by
 * construction — the scale, how much text a row shows, when its actions
 * show, where the lines go. A row reads it (STEM_LIST) and keeps only its
 * own content and state.
 */

/** Lines of text before the cut: 1 fades out, 2 and 3 clamp, `all` wraps; 0 hides (a description). */
export type StemListLines = 0 | 1 | 2 | 3 | 'all' | '0' | '1' | '2' | '3'

/**
 * When a row's actions show (its menu, its `#actions`): `hover` with the
 * pointer over the row or the keyboard inside it, in the meta's place —
 * always where there is no hover (touch); `always`; `none`, no actions.
 * An action marked `data-pinned` is a fact about the row and stays.
 */
export type StemListActions = 'hover' | 'always' | 'none'

/** Lines between top-level items (`between`), or under every one, the last too (`every`). */
export type StemListSeparator = 'between' | 'every'

/** The list's header: `eyebrow` a quiet label, `rule` one with a line to the edge, `title` a heading, `pill` a rounded button. */
export type StemListHeader = 'eyebrow' | 'rule' | 'title' | 'pill'

/**
 * A header as a whole, in one object — what an app names once in app.config
 * (`stem.list.headers`) and a list takes by name (`header="group"`), or
 * inline (`:header="{preset: 'group', spaceY: 'xl'}"`).
 * - `look`: its shape (StemListHeader).
 * - `size`: its text, icon and line, a size of its own over the list's.
 * - `spaceX`, `spaceY`: a pill's padding (a step, or a shift from the
 *   size's own space); `spaceX` is also the gap of what it holds.
 * - `gap`: from the caret to the label (the space by default).
 * - `weight`: the label's, `semibold` or `normal` (the look's by default).
 * - `variant`: a pill's ground, `soft` tinted or `outline` the page's own.
 * - `count`: the count's SBadge props (`color`, `variant`…) over its own
 *   (xs, neutral, subtle).
 */
export interface StemListHeaderOptions {
  preset?: string
  look?: StemListHeader
  size?: StemSize
  spaceX?: StemSpaceValue
  spaceY?: StemSpaceValue
  gap?: StemSpaceValue
  weight?: 'normal' | 'semibold'
  variant?: 'soft' | 'outline'
  count?: Record<string, unknown>
}

/** A header's value on SList: a look, a preset's name, or the options themselves. */
export type StemListHeaderValue = StemListHeader | (string & {}) | StemListHeaderOptions

const stemListLooks: readonly StemListHeader[] = ['eyebrow', 'rule', 'title', 'pill']

/**
 * The options a header value comes to: a preset (the app's, else a look of
 * that name) under what is set inline. Presets may name a preset of their own.
 */
export function stemListHeaderOptions(
  value: StemListHeaderValue | undefined,
  presets: Record<string, StemListHeaderOptions> = {},
  depth = 0,
): StemListHeaderOptions {
  if (value == null) return {look: 'eyebrow'}
  if (typeof value === 'string') {
    const own = presets[value]
    if (own && depth < 4) return {...stemListHeaderOptions(own.preset ?? own.look ?? 'eyebrow', presets, depth + 1), ...own}
    return {look: stemListLooks.includes(value as StemListHeader) ? value as StemListHeader : 'eyebrow'}
  }
  const base = value.preset ? stemListHeaderOptions(value.preset, presets, depth + 1) : {look: 'eyebrow' as const}
  return {...base, ...Object.fromEntries(Object.entries(value).filter(([, v]) => v != null))}
}

/** A header's own scale as inline variables, over the list's: only what its options set. */
export function stemListHeaderVars(o: StemListHeaderOptions, listSize: StemSize | undefined): Record<string, string> {
  const size = o.size ?? listSize ?? 'md'
  const base = stemSizeSpace(size)
  const px = (v: StemSpaceValue) => {
    const by = stemSpaceShift(v)
    return `${stemSpacePx(by == null ? v as StemSpace : stemSpaceStep(base, by))}px`
  }
  return {
    ...(o.size ? {'--s-text': `${stemScale[o.size].text}px`, '--s-icon-size': `${stemScale[o.size].icon}px`, '--s-line': `${stemScale[o.size].icon}px`} : {}),
    ...(o.spaceX != null ? {'--s-px': px(o.spaceX), '--s-gap': px(o.spaceX)} : {}),
    ...(o.spaceY != null ? {'--s-py': px(o.spaceY)} : {}),
    ...(o.gap != null ? {'--s-list-header-gap': px(o.gap)} : {}),
  }
}

/**
 * Optical compensation: a list set in running text pulled back by its
 * rows' own padding, so their text lines up with the text around it and
 * the hover wash spills into the margin. `x` the sides, `y` above and
 * below, `both`; `top` or `bottom` alone; several in an array.
 */
export type StemListBleedSide = 'x' | 'y' | 'both' | 'top' | 'bottom'
export type StemListBleed = StemListBleedSide | StemListBleedSide[]

/** The sides a bleed pulls. */
export function stemListBleedSides(bleed: StemListBleed | undefined): {x: boolean, top: boolean, bottom: boolean} {
  const asked = new Set([bleed ?? []].flat())
  const has = (...names: StemListBleedSide[]) => names.some(name => asked.has(name))
  return {x: has('x', 'both'), top: has('y', 'both', 'top'), bottom: has('y', 'both', 'bottom')}
}

/** What a preset, or the list's own props, settle for the rows. */
export interface StemListOptions extends StemScaleProps {
  lines?: StemListLines
  descriptionLines?: StemListLines
  actions?: StemListActions
  separator?: StemListSeparator
  /** Semibold labels: rows known by their name. */
  strong?: boolean
  /** Leading icons in the dimmed text colour: marks beside a text, not signs. */
  dimmed?: boolean
  /** Below lg, rows a size up with two steps more space: sized for a finger. */
  touch?: boolean
  /** On a band: a ground a little darker, a line above and below, edge to edge. */
  band?: boolean
  /** Leading and trailing centred on the row instead of on its first line. */
  center?: boolean
  /**
   * Edge to edge across the page's gutter (`--s-gutter`), the rows keeping
   * to it, their wash square: a list that runs to the edges of its page or
   * box. `touch`: below lg only. A band is one already.
   */
  gutter?: boolean | 'touch'
  /** Square corners on the rows' wash: a list that runs to the edges of a box of its own. */
  square?: boolean
  /** Below sm the meta under the text, a small line: at the right it never wraps, and would take the label's width. */
  metaBelow?: boolean
  bleed?: StemListBleed
}

/**
 * Named combinations. Each prop set on the list replaces the preset's.
 * - `nav`: a menu of places — small, one line, actions on hover.
 * - `results`: what a search found — roomy, two lines and a preview, lines between.
 * - `log`: read, not used — small, the whole text, no actions.
 * - `settings`: things to manage — a band, lines between, actions always there.
 * An app adds its own in app.config (`stem.list.presets`).
 */
export const stemListPresets = {
  nav: {size: 'sm', spaceY: '+1', lines: 1, descriptionLines: 1, actions: 'hover', touch: true, metaBelow: true},
  results: {size: 'md', space: '2xl', lines: 2, descriptionLines: 3, actions: 'hover', separator: 'between', strong: true, metaBelow: true},
  log: {size: 'sm', spaceY: '+1', lines: 'all', descriptionLines: 'all', actions: 'none', dimmed: true},
  settings: {size: 'sm', spaceY: '+1', lines: 1, descriptionLines: 1, actions: 'always', separator: 'between', strong: true, band: true, center: true},
} as const satisfies Record<string, StemListOptions>

export type StemListPreset = keyof typeof stemListPresets | (string & {})

/** Without a preset: md, one line and two of description, actions always there. */
export const stemListDefaults = {
  size: 'md',
  lines: 1,
  descriptionLines: 2,
  actions: 'always',
} as const satisfies StemListOptions

/** What a list hands its items. */
export interface StemListContext {
  scale: StemScaleResolved
  lines: StemListLines
  descriptionLines: StemListLines
  actions: StemListActions
  strong: boolean
  dimmed: boolean
  touch: boolean
  center: boolean
  metaBelow: boolean
  /** `li` in a ul or ol, `div` otherwise and inside a row's `#below`. */
  itemTag: 'li' | 'div'
  /** 0 in the list, one more inside each `#below`. */
  level: number
}

export const STEM_LIST: InjectionKey<ComputedRef<StemListContext>> = Symbol('stem-list')

/** A stray item, outside any list: the list's defaults. */
export const stemListStray: StemListContext = {
  scale: {size: 'md'},
  lines: 1,
  descriptionLines: 2,
  actions: 'always',
  strong: false,
  dimmed: false,
  touch: false,
  center: false,
  metaBelow: false,
  itemTag: 'div',
  level: 0,
}

/**
 * The line height of a row's text: the size's own icon, as everywhere on
 * the scale (sm 16px, md 20px), whatever `icon-size` says — a bigger or
 * smaller icon stays centred on the first line.
 */
export function stemListLine(size: StemSize | undefined): number {
  return stemScale[size ?? 'md'].icon
}

/**
 * The scale of a `touch` list below lg, as the `--s-touch-*` variables
 * src/css/list.css swaps in: a size up (text, icon, line) and two steps more
 * space on both axes.
 */
export function stemListTouchVars(scale: StemScaleResolved): Record<string, string> {
  const base = scale.size ?? 'md'
  const size = stemSizeStep(base, 1)
  const up = (v: StemSpace | undefined) => stemSpaceStep(v ?? stemScale[base].step, 2)
  const sx = scale.spaceX ?? scale.space
  const sy = scale.spaceY ?? scale.space
  const vars = stemScaleVars(size, {
    ...scale,
    textSize: scale.textSize ? stemSizeStep(scale.textSize, 1) : undefined,
    iconSize: scale.iconSize && scale.iconSize in stemScale ? stemSizeStep(scale.iconSize as StemSize, 1) : scale.iconSize,
    space: undefined,
    spaceX: up(sx),
    spaceY: up(sy),
  })
  return {
    '--s-touch-text': vars['--s-text']!,
    '--s-touch-icon-size': vars['--s-icon-size']!,
    '--s-touch-px': vars['--s-px']!,
    '--s-touch-py': vars['--s-py']!,
    '--s-touch-gap': vars['--s-gap']!,
    '--s-touch-line': `${stemListLine(size)}px`,
  }
}

/** Number of lines, or `all`; a string from a template reads as its number. */
export function stemListLineCount(v: StemListLines | undefined, fallback: 0 | 1 | 2 | 3 | 'all'): 0 | 1 | 2 | 3 | 'all' {
  if (v == null) return fallback
  return v === 'all' ? 'all' : Number(v) as 0 | 1 | 2 | 3
}

/** The class that cuts a text at its lines (src/css/list.css). */
export function stemListClamp(lines: 0 | 1 | 2 | 3 | 'all'): string {
  return lines === 'all' ? 's-list-wrap' : `s-list-lines-${lines || 1}`
}
