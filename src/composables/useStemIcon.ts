import {computed, toValue, type ComputedRef, type MaybeRefOrGetter} from 'vue'
import {useAppConfig} from '#imports'
import {stemIcons} from '../config'
import {stemScale, stemSizes, type StemScaleResolved, type StemSize} from '../theme/scale'

/** An icon Stem draws by itself: one of its `ui.icons` tokens. */
export type StemIconName = keyof typeof stemIcons

/**
 * An app's own icons, per token and per pixel size, in app.config
 * `stem.icons`: `{chevronDown: {12: 'i-app-caret-down-12', 16: 'i-app-caret-down-16'}}`.
 * A size the app has not drawn falls back to `ui.icons`, then to Stem's
 * default (Phosphor). A plain string stands for every size.
 */
export type StemSizedIcons = Partial<Record<StemIconName, string | Record<number, string>>>

/** The icon size in pixels of a resolved scale (its `icon-size`, else its size's), or undefined for a free CSS length. */
export function stemIconPx(p: Pick<StemScaleResolved, 'size' | 'iconSize'>, fallback: StemSize = 'md'): number | undefined {
  const i = p.iconSize
  if (i == null) return stemScale[p.size ?? fallback].icon
  if (stemSizes.includes(i as StemSize)) return stemScale[i as StemSize].icon
  const px = /^(\d+(?:\.\d+)?)px$/.exec(String(i))
  return px ? Number(px[1]) : undefined
}

/**
 * The icon for a token at a pixel size: the app's own at that size
 * (`stem.icons`), else the app's for the token (`ui.icons`), else Stem's.
 */
export function useStemIcon(name: StemIconName, px?: MaybeRefOrGetter<number | undefined>): ComputedRef<string> {
  const appConfig = useAppConfig() as {ui?: {icons?: Record<string, string>}, stem?: {icons?: StemSizedIcons}}
  return computed(() => {
    const own = appConfig.stem?.icons?.[name]
    const size = toValue(px)
    const sized = typeof own === 'string' ? own : (size != null ? own?.[size] : undefined)
    return sized ?? appConfig.ui?.icons?.[name] ?? stemIcons[name]
  })
}
