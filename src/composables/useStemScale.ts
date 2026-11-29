import {computed, inject, provide, type ComputedRef, type InjectionKey} from 'vue'
import {stemSizeStep, stemSpaceShift, stemSpaceStep, type StemScaleProps, type StemScaleResolved, type StemSize, type StemSizeValue, type StemSpace, type StemSpaceValue, stemSizeSpace} from '../theme/scale'

/** The scale props a component resolves, and passes down. */
export const stemScaleKeys = [
  'size', 'textSize', 'iconSize', 'space', 'spaceX', 'spaceY', 'roundness', 'rounded', 'opticalLabel', 'opticalPill',
] as const satisfies readonly (keyof StemScaleProps)[]

export const STEM_SCALE: InjectionKey<ComputedRef<StemScaleProps>> = Symbol('stem-scale')

type Space = StemSpaceValue | undefined
type Step = (from: never, by: number) => unknown

/**
 * Lays a value over the one below it: an absolute one replaces it, a shift
 * moves it (or adds to a shift still waiting for its base).
 */
function layer<T>(below: T | undefined, v: T | undefined, step: Step): T | undefined {
  if (v == null) return below
  const by = stemSpaceShift(v)
  if (by == null) return v
  if (below == null) return v
  const base = stemSpaceShift(below)
  // Shifts that cancel out leave nothing to move: as if none were given.
  if (base != null) return (base + by === 0 ? undefined : base + by) as T
  return step(below as never, by) as T
}

/**
 * A component's default under what it inherits. Absolute, it stands only
 * where nothing came down, and a shift that came down moves it; a shift
 * moves what came down.
 */
function layerDefault<T>(parent: T | undefined, v: T | undefined, step: Step): T | undefined {
  if (v == null) return parent
  if (stemSpaceShift(v) != null) return layer(parent, v, step)
  if (parent != null && stemSpaceShift(parent) != null) return layer(v, parent, step)
  return parent ?? v
}

const spaceStep = stemSpaceStep as Step
const sizeStep = stemSizeStep as Step

/** A shift with no base left: from the size's own space (md without a size). */
function settle(v: Space, size: StemSize | undefined): StemSpace | undefined {
  if (v == null) return undefined
  const by = stemSpaceShift(v)
  return by == null ? v as StemSpace : stemSpaceStep(stemSizeSpace(size ?? 'md'), by)
}

/** A size shift with no base left: from md, Nuxt UI's default. */
function settleSize(v: StemSizeValue | undefined): StemSize | undefined {
  if (v == null) return undefined
  const by = stemSpaceShift(v)
  return by == null ? v as StemSize : stemSizeStep('md', by)
}

/**
 * The scale props of a Stem component, inherited: each one is the
 * component's own if given, else its nearest parent's (an SScale, or a Stem
 * container), else the component's default. A component without any of them
 * leaves it undefined, and Nuxt UI's own default (or a UFieldGroup's size)
 * applies.
 *
 * A `size` of its own (absolute, or a shift from the parent's) cuts the
 * rest: the component takes nothing else from above — text, icon, space,
 * roundness, rounded, the optical props — and starts from its size and its
 * own defaults. Without one it inherits everything. A default size (an
 * SModalButton's sm) is not its own: it stands where nothing came down.
 *
 * `size`, `roundness`, `space`, `space-x` and `space-y` also take a shift
 * ('-1', '+2'): steps from what the component inherits, else from its
 * size's own (a size: md). A value set on the component replaces its
 * default on that axis, so `space-y="-1"` on a button is its default and
 * '-2' one step tighter. A shift on a container reaches its children still
 * a shift, so each moves from its own size. Without a value of its own, a
 * component's default shift (a button's '-1' y) applies over what it
 * inherits.
 *
 * With `provide`, the component passes what it resolved to its children
 * (shifts with no base left kept as shifts).
 */
export function useStemScale(
  props: StemScaleProps,
  defaults: StemScaleProps = {},
  options: {provide?: boolean} = {},
): ComputedRef<StemScaleResolved> {
  const parent = inject(STEM_SCALE, null)

  // Before shifts are settled: what a container passes down.
  const layered = computed(() => {
    const out: Record<string, unknown> = {}
    const p = (props.size == null ? parent?.value : undefined) ?? {}
    for (const k of stemScaleKeys) {
      if (k === 'size' || k === 'roundness' || k === 'space' || k === 'spaceX' || k === 'spaceY') continue
      out[k] = props[k] ?? p[k] ?? defaults[k]
    }
    out.size = layer(layerDefault(parent?.value.size, defaults.size, sizeStep), props.size, sizeStep)
    // The component's own value replaces its default and moves from what it
    // inherits; without one, the default over what it inherits. On each
    // axis `space` first, the axis' own prop over it.
    out.roundness = props.roundness != null
      ? layer(p.roundness, props.roundness, sizeStep)
      : layerDefault(p.roundness, defaults.roundness, sizeStep)
    const ownSpace = props.space != null
    const space = ownSpace ? layer(p.space, props.space, spaceStep) : layerDefault(p.space, defaults.space, spaceStep)
    const axis = (inherited: Space, fallback: Space, own: Space): Space => {
      const base = ownSpace ? layer(inherited, props.space, spaceStep) : undefined
      if (own != null) return layer(ownSpace ? base : inherited, own, spaceStep)
      if (ownSpace) return base
      return layerDefault(layerDefault(inherited, defaults.space, spaceStep), fallback, spaceStep)
    }
    const x = axis(p.spaceX ?? p.space, defaults.spaceX, props.spaceX)
    const y = axis(p.spaceY ?? p.space, defaults.spaceY, props.spaceY)
    out.space = space
    out.spaceX = x === space ? undefined : x
    out.spaceY = y === space ? undefined : y
    return out as StemScaleProps
  })

  const resolved = computed(() => {
    const l = layered.value
    const size = settleSize(l.size)
    const roundnessShift = stemSpaceShift(l.roundness)
    return {
      ...l,
      size,
      // A roundness shift with no base left: from the size's own radius.
      roundness: roundnessShift == null ? l.roundness : stemSizeStep(size ?? 'md', roundnessShift),
      space: settle(l.space, size),
      spaceX: settle(l.spaceX, size),
      spaceY: settle(l.spaceY, size),
    } as StemScaleResolved
  })

  if (options.provide) provide(STEM_SCALE, layered)
  return resolved
}
