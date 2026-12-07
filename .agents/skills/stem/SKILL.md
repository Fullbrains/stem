---
name: stem
description: This skill should be used when the user works with @fullbrains/stem, a Nuxt module that extends Nuxt UI v4 with opinionated theming, custom components (SButton, SModal, SSpinner), and design conventions. Use when adding stem to a project, configuring its theme, using SButton/SModal/SConfirmModal, customizing Stem's Tailwind Variants overrides, or following Stem's sizing and color conventions.
---

# @fullbrains/stem

A Nuxt module that layers opinionated design tokens, theme overrides, and custom components on top of Nuxt UI v4. It provides a consistent visual language across Fullbrains projects.

## Installation

Install as an npm package, then register as a Nuxt module. Both steps are required — the npm install alone does nothing without the module registration.

```bash
pnpm add @fullbrains/stem
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@fullbrains/stem/nuxt'],
  css: ['~/assets/css/main.css'],
})
```

`@fullbrains/stem/nuxt` must come after `@nuxt/ui` in the modules array. Once registered, Stem auto-registers its components, composables, theme overrides, icons, and CSS. No manual import needed.

By default the module expects the project's SVG icons in `assets/icons` (resolved relative to `srcDir`, so `app/assets/icons` in a standard Nuxt 4 project). Override with a path **relative to `srcDir`**:

```ts
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@fullbrains/stem/nuxt'],
  stem: {iconsDir: 'assets/my-icons'},  // → <srcDir>/assets/my-icons
})
```

Internally, the full module delegates icon handling to the Stem **standalone** sub-module described below.

### CSS setup

Stem injects its own CSS (fonts via `@fullbrains/vimana`, animations, base styles) before the app's CSS, so app-level overrides always win.

```css
/* app/assets/css/main.css */
@import "tailwindcss";
@import "@nuxt/ui";
/* app-level overrides here */
```

### Optional: extend theme in app.config.ts

Stem's theme is injected at module level. To add project-specific overrides on top:

```ts
// app/app.config.ts
export default defineAppConfig({
  ui: {
    button: { /* project-level overrides */ },
  },
})
```

## Component Preference

When a Stem component exists for a given purpose, always prefer it over the raw Nuxt UI equivalent. Every sized Stem component takes the **scale props** (see *The Stem scale*): `size`, `text-size`, `icon-size`, `space`, `space-x`, `space-y`, `roundness`, `rounded`, `optical-label`, `optical-pill`.

| Instead of... | Use...       | Why |
|---------------|--------------|-----|
| `UButton`     | `SButton`    | Scale props, loading spinner, confirm dialogs, caret, icons on both sides. `square`: 1:1, icon only; with `rounded` a circle |
| `UBadge`      | `SBadge`     | Scale props; a pill by default, space-y a step below the size (sm: 28px); icons on both sides |
| `UInput`, `UTextarea` | `SInput`, `STextarea` | Scale props; border and focus never change the field's size |
| `USelect`, `USelectMenu`, `UInputMenu` | `SSelect`, `SSelectMenu`, `SInputMenu` | Scale props, on the trigger and on the menu's items; the menu stays a squircle under a pill trigger. `SInputMenu` with `multiple` holds its tags as SInputTags does: pills, field as tall with tags as without. Below `sm` the menu is a sheet from the bottom (`title`, `description`, same item slots; 48px rows in bands, as SDropdownMenu's sheet; search bar in the sheet for SSelectMenu and SInputMenu; `multiple` stays open); `:sheet="false"` keeps the menu |
| `UInputTags` | `SInputTags` | Scale props; tags one line tall, so the field keeps its height, a seventh of their height apart (`tagGap`; SInputMenu `multiple` too) |
| `UDropdownMenu` | `SDropdownMenu` | Items are controls of the scale; `arrow` draws Stem's arrow; below `sm` a sheet from the bottom (`title`, `description`, same slots; rows in bands, submenus pushed in as views; `sheet-items` for a set of its own); `keep-open` for several checkboxes in one visit; items also take `readonly`, `indent`, `suffix`, `switch` (a checkbox as a USwitch), `sheetIcon`, and `caption` on a label; a sheet closing on a choice hands over to the modal it opens (`holdFocus`, `focusInPlace`) |
| `UPopover`, `UTooltip` | `SPopover`, `STooltip` | `arrow` draws Stem's arrow (rounded tip, sides curving into the edge) instead of Reka's V, 16px off the corners; everything else passes through |
| `UTabs` | `STabs` | Each tab is a button of the same size in every way (height, padding, squircle, weight); the pill list wraps them with a 2px inset, concentric (a button plus 4px tall). A tab's badge is an SBadge a size below the tab's, with its defaults (pill, space-y -1) and space-x -1 (xs: 4px), soft (no border; in the active tab its text takes the tab's), its padding-y given back as a negative margin-y, so the tab keeps its height (an xs badge, 20px, in an sm tab) |
| `UCheckbox`, `USwitch`, `URadioGroup` | `SCheckbox`, `SSwitch`, `SRadioGroup` | Box/track/dot as big as the size's icon, row as tall as a button |
| `UAlert` | `SAlert` | Scale props (radius, padding and gap as a button's), SModalButton actions and X, content slot under the text |
| — | `SLabel` | An icon and a text on the scale (a date, a duration, a count): a `<span>`, so it fits in a button or a menu item; `color` (none: the container's), `trailing`, `wrap`; one line truncated by default; xs by default |
| — | `SHint` | An SLabel: one small line telling where a rule applies: `color` (muted default, primary, info, success, warning, danger) with its own icon, `icon` for another; xs by default. `icon-size` changes only the icon: the lines keep the size's icon height and the icon stays centred on the first one |
| `UModal` / `USlideover` | `SModal` | Structured header/body/footer, responsive slide animation, close handling |
| header buttons | `SModalButton`, `SCloseButton`, `SOkButton`, `SBackButton` | Thin wrappers of SButton: soft, pill, space-y one step below, padding-x in proportion to the height (padding-y + height / 7) |
| custom spinner | `SSpinner`  | Follows the ambient icon size; `size` takes a scale token |
| `UIcon` (for local SVGs) | `SIcon` | Inline SVG rendering with currentColor, loader provided by the consumer app |
| custom search/filter UI | `SSearchBar` + `SSearchFilter` + `SSearchOrder` | Responsive search with collapsible filters; chips and menus on the scale |
| a hand-written `<ul>` of rows, a settings section | `SList` + `SListRow` (or `SListItem`), `SBand` | Rows on the scale; the list decides scale, lines of text, when actions show, separators; presets (`nav`, `results`, `log`, `settings`, the app's own); header with count, collapsible; `#below` for nested rows or anything under a row |
| empty state placeholder | `SEmpty` | Icon + label + action slot; text on the scale, glyph on its own scale |
| `UColorPicker` (inline) | `SColorPicker` | Hex input + swatch + popover picker, on the scale |
| `UScrollArea` | `SScrollArea` | Gradient fade overlays at scroll edges |

Stem components wrap and extend their Nuxt UI counterparts — all original props, attrs, events and slots are passed through.

### Standalone usage (without Nuxt UI)

For Nuxt projects that do **not** use `@nuxt/ui` but still want Stem's standalone components (today: `SIcon`, `SSpinner`; more to come), register the dedicated sub-module:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@fullbrains/stem/standalone'],
})
```

This:
- Auto-registers `SIcon` and `SSpinner` as global components.
- Generates a plugin that globs `<srcDir>/assets/icons/**/*.svg` and provides the loader `SIcon` needs.

Override the icons directory (path **relative to `srcDir`**):

```ts
modules: [
  ['@fullbrains/stem/standalone', {iconsDir: 'assets/my-icons'}],
]
// or
modules: ['@fullbrains/stem/standalone'],
stemStandalone: {iconsDir: 'assets/my-icons'},
```

The sub-module is the canonical home for every Stem component that does **not** depend on `@nuxt/ui`. Projects that use the full `@fullbrains/stem/nuxt` module get it installed transitively — no need to register both.

### Manual integration (fallback)

If the sub-module doesn't fit (non-Nuxt app, custom icon source like a CDN, etc.), the individual pieces remain importable via subpath exports:

```ts
import SIcon from '@fullbrains/stem/components/SIcon'
import SSpinner from '@fullbrains/stem/components/SSpinner'
import { STEM_ICON_LOADER, type StemIconLoader } from '@fullbrains/stem/icon-loader'
```

`SSpinner` is fully self-contained. `SIcon` needs a loader provided by the consumer — typical Nuxt setup via a hand-written plugin:

```ts
// app/plugins/stem-icons.ts
import { STEM_ICON_LOADER, type StemIconLoader } from '@fullbrains/stem/icon-loader'

const icons = import.meta.glob('~/assets/icons/**/*.svg', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

export default defineNuxtPlugin((nuxtApp) => {
  const loader: StemIconLoader = async (name) => {
    const match = Object.entries(icons).find(([path]) => path.endsWith(`/${name}.svg`))
    return match ? await match[1]() : null
  }
  nuxtApp.vueApp.provide(STEM_ICON_LOADER, loader)
})
```

Prefer the sub-module approach whenever possible — this manual pattern exists for edge cases.

For components without a Stem wrapper (e.g., `UInput`, `USelect`, `UTabs`, `UAlert`), use the Nuxt UI component directly — Stem's theme overrides are applied automatically via `app.config.ui`.

## Design Conventions

### The Stem scale

At a given `size`, **every** control — button, badge, input, select, menu item, tab, checkbox row, search chip — has the same text, icon, padding, gap and radius. The line height equals the icon, so a control is exactly `icon + 2 × padding-y` tall. **The sizes are a zoom on the text: a control is twice its text tall** (24 / 28 / 32 / 36 / 40px). The icons stay where a 1px stroke stays sharp (12, 16, 20, 24; md and lg share 20), so the padding takes up the difference: each size has its own step of the space scale (xs, sm, md: `sm` 8px; lg, xl: `md` 10px; `stemSizeSpace(size)`), and the space tokens keep their own values (`space="md"` is 10px at any size). **Controls (button, tab, checkbox/switch/radio row) default to space-y a step below their size**: padding-y is the step below's, so a control is `icon + 2 × padding-y(size − 1)` tall (the height column). **Inputs (input, select, select menu, input menu, tags, color picker) keep the size's own space-y**, a step taller (md: 36px against a button's 32); a textarea one above its size's. A one-line `<input>` places its text as a button's label: line-height normal, padding-top (height − 1lh) / 2 rounded down to the device pixel (`--s-device-px`: 1px, 0.5px at 2x), padding-bottom the rest, the height unchanged. Left to centre it, the browser rounded up and the text sat half a pixel lower where the half falls between pixels (sm, lg). The rule is `singleLineText` (`src/theme/sizes.ts`, class `s-line-text`), also on the search bar's and the color picker's own inputs; it needs CSS `round()` and `lh`, and without them the browser centres the text as before.

| size | text | icon (= leading) | padding / gap (own step) | radius | height (control) | height (input) |
|------|------|------------------|--------------------------|--------|------------------|----------------|
| xs   | 12px (text-xs)   | 12px | 8px (sm) | 5px | 24px | 28px |
| sm   | 14px (text-sm)   | 16px | 8px (sm) | 6px | 28px | 32px |
| md   | 16px (text-base) | 20px | 8px (sm) | 7px | 32px | 36px |
| lg   | 18px (text-lg)   | 20px | 10px (md)| 8px | 36px | 40px |
| xl   | 20px (text-xl)   | 24px | 10px (md)| 9px | 40px | 44px |

The space scale has two more steps below xs: `2xs` (4px) and `0`.

Each axis moves on its own, defaulting to `size`:

```vue
<SButton size="sm" label="Salva" icon="i-ph-floppy-disk"/>          <!-- 28px -->
<SButton size="sm" space-x="lg" space-y="xs" icon="i-ph-x"/>        <!-- 40 × 28 -->
<SButton size="xs" space="2xs" label="Tag"/>                        <!-- 20px -->
<SInput size="md" text-size="sm" icon-size="lg"/>
<SBadge size="sm" roundness="xl"/> <SBadge size="sm" rounded/>      <!-- squircle / pill -->
```

Rules that hold everywhere:
- **Optical label** (`optical-label`: `auto` default, `always`, `never`). A letter carries air inside its box (Vimana: 0.09em before a stem, `--s-label-bearing-start`; `--s-label-bearing-end` the same as the start), so the gap between a label and an icon looks wider than it is. The label is trimmed by that air **on the side of the icon only**: its left after a leading icon, its right before a trailing icon or caret (a select's chevron included), both with both. The side facing the padding stays as it is. A side without an icon gets the opposite: the air a Phosphor icon carries inside its box (3/32 of the icon size, sm 1.5px), so a label alone sits as far from the edge as an icon's drawing would. `auto` does both; `always` also trims the bare sides by the bearing; `never` none. Setting a bearing to 0 turns that side off app-wide. The old boolean still reads (true → auto, false → never).
- **Inherited from a parent.** Every scale prop a component does not set comes from its nearest parent `SScale` (`<SScale size="sm" space="xs">…</SScale>`, a plain div by default, `as` for another tag), else from the component's own default (md, or sm for SModalButton, the search chips and SAlert…). SModal and SSearchBar pass theirs the same way (SModal's panel width is `width`; a search bar passes its size but not its space, and its chips tighten inside it). Nested SScales override prop by prop; a prop set on the component always wins. **A `size` of its own (absolute or a shift) cuts the rest:** the component then takes nothing else from above (text, icon, space, roundness, rounded, the optical props) and starts from its size and its own defaults; without one it inherits everything. A default size (SModalButton's sm) is not its own. Wrappers that give their inner control a size (SModalButton, SSearchChip) pass it the whole resolved scale. Through provide/inject (`useStemScale`, `STEM_SCALE`), so it reaches menus in portals and the defaults computed in JS. A plain HTML attribute on a div is not read: the server render cannot see an ancestor's attributes.
- **Relative size and space.** `size` takes a shift too: `size="-1"` is a size below the one the control would have (its parent's, else its own default; md without one), so `<SScale size="-1">` makes an SButton sm and an SModalButton xs. `space`, `space-x` and `space-y` also take a shift: `space-y="-1"` (or `:space-y="-1"`) is one step tighter than what the control inherits, else than its size's own; `"+2"` two steps looser. **A value set on the control replaces its default** on that axis: a button's default is `space-y="-1"`, so writing `-1` on it changes nothing and `-2` is one step tighter than its default. The space scale runs 0, 2xs (4), xs … xl (6–14), and on to 2xl … 5xl (16–22) for containers, so a shift past xl keeps growing. On an `SScale` the shift reaches each child still a shift, so every control moves from its own size (`<SScale space-y="-1">` tightens an sm button 8→6 and an lg one 12→10). A component's default shift (SModalButton's `space-y="-1"`, the search chips' `space-x="-1"` and `space-y="-2"` inside a bar) applies over what it inherits, unless the control sets its own. Only a component (SScale) can pass a scale down: a plain `<div>` with an attribute cannot, since provide/inject exists only between components — use `<SScale as="div">`, which renders just that element.
- **Squircle only.** Corners are `s-corner` (superellipse) with the size's radius. Where `corner-shape` is supported the radius is multiplied by `--s-squircle-radius` (1.6) and the corner is `superellipse(--s-squircle)` (1.5), both global on `:root`: the superellipse leaves the side later, so it needs a bigger radius to look the same size (sm: 6 × 1.6 = 9.6px); elsewhere a plain radius. `s-corner-outer` is radius × the same factor + the inset, unscaled, so a surface stays concentric with what it holds (sm menu: 9.6 + 4 = 13.6px); `rounded` makes a pill (round ends, never a squircle). By default a pill has a squircle's padding and its box is its layout box. **`optical-pill`** (a scale prop, off by default; on a control, or on an `SScale` for all it holds) adds the pill's optical compensation: more horizontal padding (`--s-pill-x`, 8% of its height: sm 2.2px, xl 4.2px), since its round ends take more of the corners than a squircle and the content would look closer to the edge, taken back as a negative margin-x: the layout box and the content stay where a squircle's would be (icons and text line up with a squircle above or below), only the pill's ends spill over the sides. The height never changes; an icon-only circle (space-x = space-y) gets neither and stays a circle; an icon-only pill wider than tall (an SModalButton's X) gets it like a label. Pill tabs put it on each trigger (the list keeps the same inset on every side, so the active pill stays concentric with it). A negative margin widens only a box whose content sets its width: a pill with a set width shifts left instead of spilling on both sides. For a full-width pill use `s-pill-full` instead of `w-full` (container width plus both spills; plain `w-full` on a squircle).
- **Borders and focus never resize a field.** The border is a 1px inset ring; focus darkens it and adds a 3.5px halo outside (box-shadow).
- **Icons align by their box.** Padding and gap are measured to the icon's box, with no hidden margin: an icon sits in the same place with or without a label, in every control.

How it works: `src/css/scale.css` defines `s-size-*` (all variables) and `s-text-*`, `s-icon-*`, `s-space-*`, `s-space-x-*`, `s-space-y-*`, `s-roundness-*`, `s-pill` (one axis each), in `@layer components`. Themes read the variables: `--s-text`, `--s-icon-size`, `--s-px`, `--s-py`, `--s-gap`, `--s-radius`. The wrappers turn the props into those classes.

Exported from `@fullbrains/stem` and `/theme`: `stemScale`, `stemSizes`, `stemScaleClasses(props)`, `stemScaleStyle(props)`, `stemScaleVars(size, props)`, `stemSpaceStep(size, by)`, types `StemSize`, `StemSpace`, `StemScaleProps`.

Exceptions: **SEmpty**'s glyph is an illustration with its own scale (horizontal 16–32px, vertical 32–64px); its text and gap follow the scale.

### Color System

Stem maps semantic colors to specific Tailwind palettes:

| Semantic  | Palette | Notes |
|-----------|---------|-------|
| primary   | `stem`  | Dark bg in light, light bg in dark |
| secondary | `iron`  | Inverse of primary: white bg in light, dark bg in dark |
| neutral   | `muto`  | Mid-tone, same in both modes |
| success   | emerald | |
| info      | sky     | |
| error     | rose    | |

`stem`, `iron` and `muto` are Stem's own palettes, registered in `colors-theme.css`, with `smut`: a cool grey in 25-step increments (50, 75, 100 … 950), mode-stable. `--ui-text-muted` is its lightest step that keeps WCAG AA (4.5:1) on white and on elevated surfaces: `smut-525` in light, `smut-400` in dark. In light mode they are built on tar (a custom oklch ramp), iron's own cool grey (hue 248, slate's lightness at each step, chroma a twentieth of the distance to white, or to black below the middle: one tint at every step) and gray; in dark mode `colors.css` overrides all three with zinc.

**Light-mode primary uses Tailwind `gray`, not the `stem` ramp.** Solid backgrounds, default text, indicators and rings resolve to `gray-800`, with `gray-700` for hover. The `stem` ramp still drives dark mode (`stem-100`/`stem-300`/`stem-900`), and `stem-600` is deliberately kept for `neutral solid` and `neutral outline` in badge and alert — that is the one place primary and neutral stay visually distinct, since `muto` *is* Tailwind gray.

| Role | Light | Dark |
|------|-------|------|
| primary solid bg | `gray-800` | `stem-100` |
| primary solid hover | `gray-700` | `stem-300` |
| default text (`--ui-text`) | `gray-800` | (unchanged) |
| muted text (`--ui-text-muted`) | `smut-525` | `smut-400` |
| neutral solid (badge/alert) | `stem-600` | `stem-600` |

Theme overrides use hardcoded palette classes (not CSS variable-based semantic classes) to ensure buttons, badges, alerts, and tabs all share the exact same visual appearance for each color+variant combination.

The `secondary` color is the visual inverse of `primary`:

| Variant | Light mode | Dark mode |
|---------|-----------|-----------|
| **solid** | bg-white, text default | bg-slate-800, text-slate-100 |
| **soft** | Same as primary/neutral (bg-slate-400/20, transparent) | Same |
| **subtle** | bg-white + ring-inset ring-(--ui-border) | bg-slate-800 + ring-inset ring-(--ui-border) |
| **outline** (badge only) | No override (transparent, Nuxt UI default with slate palette) | Same |

Currently themed for button and badge.

### Floating Menus

All floating panels (dropdown menus, select menus, input menus, popovers) use the `.s-floating-menu` CSS class for consistent shadow and border treatment. This class is defined in Stem's `base.css`. A menu takes its trigger's scale (`stemMenuClasses`) but never the pill: a chip in a search bar or a pill select opens a squircle menu.

### Utility CSS Classes

Stem exports utility CSS classes in `base.css` for building custom containers that match input styling:

| Class | Effect |
|-------|--------|
| `.s-outline` | Resting input border (slate-500/30, hover: slate-500/50, rounded 6px, 200ms transition) |
| `.s-outline-focus` | Focused input border + glow (slate-500/80 border, 3.5px slate-500/20 shadow) |
| `.s-outline-focus-within` | Same as `.s-outline-focus` but triggers on `:focus-within` (for containers with inner inputs) |
| `.s-outline-hover` | Same as `.s-outline-focus` but triggers on `:hover` (for clickable containers) |

Compose them to create custom containers that look like Stem inputs:

```html
<!-- Container that behaves like a Stem input -->
<div class="s-outline s-outline-focus-within">
  <span>Tag</span>
  <input type="text" class="border-none outline-none" />
</div>
```

When combining `.s-outline` with `.s-outline-focus-within`, the focus state automatically wins over the hover state.

### Scroll Fade

`.s-scroll-fade` is the fade `SScrollArea` draws at its edges, exported for any other scroller (e.g. a page whose `<main>` scrolls): content slides under it instead of being cut. `.s-scroll-fade` fades from the top edge down; add `.s-scroll-fade--bottom` for the bottom edge. Custom properties: `--s-fade-color` (default `var(--ui-bg)`) and `--s-fade-size` (default `1.5rem`). The ramp is three quarters smoothstep, one quarter linear: soft at both ends. Show/hide it yourself (e.g. opacity on scroll position).

```html
<div class="s-scroll-fade pointer-events-none sticky top-0 -mb-4 [--s-fade-size:1rem]" />
```

### Icon Set

Stem uses Phosphor Icons (`@iconify-json/ph`) as its icon set, mapped via `stemIcons` in the config. Format: `i-ph-{name}`.

## Components

### SBadge

`UBadge` on the Stem scale, with the same text, icon, padding-x, gap as an SButton of the size. Default `rounded` (pill) and `space-y="-1"`: a step tighter than the size's own (sm: 6px, 28px tall; `space-y="-1"` written on it is the same, `-2` a step tighter). `:rounded="false"` for a squircle. Icons on both sides (`icon`, `trailing-icon`); no caret. Soft and subtle in success, info, warning or error: the text is the colour's 700 (300 in dark), readable on the /10 ground; no text override needed.

```vue
<SBadge label="Bozza" icon="i-ph-file" size="sm"/>             <!-- pill, 28px -->
<SBadge label="Bozza" size="sm" :rounded="false" space-y="sm"/> <!-- squircle, 32px -->
```

**Props:** the scale props. All `UBadge` props pass through (`label`, `icon`, `trailingIcon`, `variant`, `color`, `size`…).

### SButton

`UButton` on the Stem scale, plus confirm dialogs, loading spinner and caret. A `#leading` slot (an avatar) counts as an icon for the label trim. The label can shrink: in a button narrower than its text it truncates (`min-w-0`).

```vue
<SButton label="Salva" icon="i-ph-floppy-disk"/>
<SButton label="Salva" icon="i-ph-floppy-disk" trailing-icon="i-ph-arrow-right"/>
<SButton label="Opzioni" caret/>                       <!-- trailing chevron, pushed right -->
<SButton icon="i-ph-plus" aria-label="Aggiungi"/>       <!-- no label: square -->
<SButton icon="i-ph-plus" aria-label="Aggiungi" rounded/> <!-- circle -->
<SButton label="Salvataggio…" loading/>
<SButton
  label="Elimina" destructive
  confirm-title="Eliminare?" confirm-message="Non si può annullare."
  :on-confirm="handleDelete"
/>
```

**Props:** the scale props, `icon`, `label`, `trailingIcon`, `caret`, `loading`, `destructive`, `confirmTitle`, `confirmMessage`, `confirmIcon`, `confirmLabel`, `confirmCancelLabel`, `confirmMatch`, `confirmPlaceholder`, `onConfirm`.

Without a label the button keeps padding-x and padding-y, as tall as with a label and so wider than tall (space-y is a step below by default). `square` makes it 1:1: icon only, padding-y on every side (md: 36 × 36), no trailing icon or caret, the `label` not shown but kept as the accessible name (aria-label); a squircle, a circle with `rounded`. `rounded` alone is the pill (wider than tall). Unlike UButton's `square`, it never turns on by itself. There is no `compact` any more: `space` does its job.

### SModalButton and SCloseButton

`SModalButton` is SButton soft and `rounded`, `size` sm by default, with space-y one step below and padding-x its padding-y plus a seventh of its height, so it keeps its shape at every size (icon only: sm 36 × 28, md 46 × 36, lg 57 × 44; the gap the size's own) unless `space`, `space-x` or `space-y` is given. `SCloseButton` is SModalButton with an X and an accessible name (`label`, default from Nuxt UI's locale). `SOkButton` is its twin, primary and solid with a check (`label` 'OK'): SModal's `ok` puts it on the left of the X, emits `ok` and closes; SDropdownMenu's sheet shows it with `keep-open`, the select sheets with `multiple`. `SBackButton` is the way back, soft with a left caret (`label` 'Back'): at the top left of a pushed view (SPushView: views pushed one over another, as an iOS navigation stack, navigated by `v-model:path`; SDropdownMenu's sheet uses it for its submenus). Everything else passes through to SButton.

### Arrow

`arrow` on SPopover, STooltip or SDropdownMenu draws Stem's arrow (`SArrow`): a rounded tip and sides that meet the panel's edge with a concave curve, filled with the surface and outlined as the floating menu's 1px ring, kept 16px off the corners (`arrowPadding`). An object is Reka's arrow props, laid over it. A bare Nuxt UI overlay takes it as `:arrow="stemArrow"` (exported with `stemArrowProps`, `arrowShape`, `STEM_ARROW_SHAPE`, `STEM_ARROW_PADDING`).

```vue
<SPopover arrow><SButton label="Apri"/><template #content>…</template></SPopover>
```

### SModal

Slide-over modal built on `USlideover` with header/footer structure. `content` (USlideover's: Reka's DialogContent props and events, as `onOpenAutoFocus`) is laid under the modal's own, so the panel keeps its width, radius and `--s-modal-p`, which the body's content can read (`px-(--s-modal-p)`).

```vue
<SModal
  v-model:open="isOpen"
  title="Edit Profile"
  description="Update your information"
  icon="i-ph-user"
  size="md"
  @close="isOpen = false"
>
  <template #body>
    <!-- form content -->
  </template>
  <template #footer="{button, primary}">
    <SButton v-bind="primary" label="Save" :on-confirm="save" />
    <SButton v-bind="button" label="Cancel" @click="isOpen = false" />
  </template>
</SModal>
```

**Props:** `title`, `description`, `icon`, `side` (top/right/bottom/left, default: top), `width` (sm/md/lg/xl/2xl/3xl/4xl/5xl/6xl/7xl/full/number, default xl), the scale props (`size`, `space`… passed to everything inside), `header`, `closeable`, `footer`, `headerCompact` (boolean or `'mobileOnly'` — compact header: icon inline beside the title), `headerSeparator`, `footerSeparator`, `buttons`, `disabled`, `open`, `defaultOpen`

**Slots:** `title`, `after-header`, `body`, `footer`

Header, body and footer are padded all around by three steps of space above the modal's size (sm 14px, md 16px, lg 18px); the modal's `space` props move it. The `#body` and `#after-header` slots get it as `--s-modal-p` (`px-(--s-modal-p)`); the body is padded already, so its content adds none; a body that runs edge to edge (a list, a table, a scroll area) takes `:ui="{body: 'p-0 sm:p-0'}"`. Without `v-model:open` the modal opens by itself: from its default slot (the trigger) or with `default-open`. The panel's squircle is twice the size's radius (sm 12px, md 16px, before the squircle factor). The header's buttons (`#actions` and close) are the modal's size by default; `header-buttons` moves them (`{size, spaceX, spaceY}`, each a step or a shift: `:header-buttons="{size: '-1'}"` for a size below). `#actions` content inherits it. The close is an SModalButton (pill) of that size, with its defaults (md modal: md, 46 × 36 icon only); it and the `#actions` buttons, a seventh of their height apart (md modal: 5px; `modalButtonGap`), sit at the top, centred on a row as tall as the title's line (the same place with or without an icon), the modal's padding from the text, overhanging the row without making the header taller, and as far from the right edge as from the top (the padding less that overhang). The header's title is a text step above the modal's size (the size's own in the compact header), semibold; its description a step below, muted, right under the title with no gap (md: 18px and 14px).

The footer's buttons are SButtons of the modal's size, space-x '+1' over a button's own, space-y a button's own (md: 10 × 6px, 32px tall), four steps below the footer's padding apart (md: 8px). The `#footer` slot gets them as params — `<template #footer="{button, primary}">`, bind `primary` on the default action (primary, solid), `button` (soft) on the others; `buttons` (on SModal or SModalFooter) moves the group: `size`, `spaceX`, `spaceY`, each a step or a shift. Other Stem controls in the footer inherit the modal's size with their own space. SConfirmModal and SAlertModal use these.

### SConfirmModal

Used internally by `SButton` via `useConfirmModal()`. Renders an `SModal` with confirm/cancel buttons.

### SAlert, UAlert and UToast

An alert inline (`UAlert`) and an alert arriving as a toast (`UToast`) look the same: both themes are built from `src/theme/alert-colors.ts`. A toast is the `outline` alert with a shadow.

- **Colors:** `neutral`, `primary`, `secondary`, `info` (sky), `success`, `warning`, `error`.
- **Variants:** `outline` (default: surface + colored ring, color in the icon only), `soft` (light tint over the surface), `subtle` (tint + ring), `solid` (color as ground).
- **Orientation:** `horizontal` (actions beside the text) or `vertical` (actions under it). Icon, actions and X always line up with the title.
- **Icon on top.** `icon-position="top"` puts the icon (or avatar) on a row of its own above the text, at its own size (`icon-size` changes it), the text under it across the alert's whole width with a bare side's label trim, the scale's gap below the icon; the X and the horizontal actions stay in their corner, on the icon's row. Without an icon it does nothing. `start` (beside the text) is the default.
- **Space and buttons.** SAlert's default is space-x '+2', space-y '+4', roundness '+1' (sm: 12 × 16px, 8px radius; neither passes to its children). On a solid alert the soft actions and the X take the tone's tint, a solid action (the default one, primary) the ground's opposite (`alertSolidAction`); the description is muted on solid primary and secondary. An `#actions` slot gets the same as params: `<template #actions="{button, primary}">` — bind `button` on a plain SModalButton (also one inside an SDropdownMenu, with `caret`), `primary` on the default action (primary, solid); each carries size, space and the solid tint. Actions and X are SModalButtons of the alert's size with SModalButton's own defaults (sm: 10 × 6px, 28px tall), as everywhere else, 3/14 of their height apart beside the title and under the text alike (sm: 6px; `alertButtonGap`, half as much again as a modal header's seventh), centred on the title's line at any height, the X as far from the right edge as from the top (`alertActionsInset`, `--s-alert-button-h`); the alert's space stays its own. `buttons` moves the whole group (X, actions, slot params) from those defaults: `:buttons="{spaceY: '+1'}"`, also `size` and `spaceX`, each a step or a shift. The avatar is twice the icon (sm: 32px), its initials at the text's size. The description is a text step below the title by default (`description-text-size`, a size or a shift, '-1': sm alert, 12px on 16px lines). Any Stem control in its slots inherits the alert's size; the default slot gets the `#actions` params too, plus `tint` (the class a soft control takes on this alert: on a solid one the iron ground would vanish). SAlert takes the scale props; toasts and bare UAlerts are sm, with SAlert's sm defaults as classes (same padding, radius, description and button gap), and take a variant per toast with `ui: alertClasses(color, variant)`. `roundness` takes a shift too ('+1': a step rounder than the size's own).
- `UToast` has no `variant` prop: pass `ui: alertClasses(color, variant)` (exported from `@fullbrains/stem`) to `toast.add()` for a soft/subtle/solid toast.

`SAlert` is `UAlert` plus a default slot rendered under the description (chips, a progress bar, a short list). In `horizontal` it spans to the alert's right edge, under the actions and the X too. Every UAlert prop and slot passes through. A toast does the same through `description`, which takes a render function.

```vue
<SAlert title="What went wrong?" description="Pick one or more reasons." icon="i-ph-chat-circle"
        color="neutral" close :actions="[{label: 'Send'}]">
  <ReasonChips/>
</SAlert>
```

```ts
toast.add({title: 'Upload failed', icon: 'i-ph-warning-circle', color: 'error', close: true,
  ui: alertClasses('error', 'solid')})
```

### SAlertModal

Simple message modal with a single OK button. Used programmatically via `useAlertModal()`.

```ts
const { alert } = useAlertModal()
await alert('Operation completed')
await alert({ title: 'Error', message: 'Something went wrong', icon: 'i-ph-warning', confirmColor: 'error' })
```

**Props:** `title` (default: 'Info'), `message`, `icon`, `confirmLabel` (default: 'OK'), `confirmColor`

### SSpinner

SVG-based animated spinner. Defaults to the ambient icon size, so a spinner swapped in for an icon keeps exactly the same box.

```vue
<SSpinner />               <!-- var(--s-icon-size, 1em), inherits text color -->
<SSpinner size="2em" />    <!-- Explicit size -->
<SSpinner grow />          <!-- Animates in from 0 width -->
```

The `size` default is `var(--s-icon-size, 1em)`, applied via CSS `style` (the SVG `width`/`height` attributes do not accept `var()`). The `1em` fallback keeps it standalone-safe outside the Stem theme.

### SIcon

Renders a local SVG icon inline so it inherits `currentColor`. SIcon does not bundle any icons — it resolves them through a `StemIconLoader` provided by the host app via `STEM_ICON_LOADER` (see *Standalone usage*). Does not require Stem as a Nuxt module.

```vue
<!-- Standalone import (no Stem module needed) -->
<script setup>
import SIcon from '@fullbrains/stem/components/SIcon'
</script>

<!-- Auto-registered when Stem module is active -->
<SIcon name="logo" />
<SIcon name="brand/wordmark" proportional />
<SIcon name="ui/arrow" proportional constrained />
```

**Props:** `name` (required — icon identifier resolved by the injected loader, typically a path relative to `assets/icons/` without `.svg`), `proportional` (SVG fills container), `constrained` (prevents SVG expansion in flex — Safari fix)

**Emits:** `ready` — emitted after SVG loads (or on error, to avoid blocking)

SVG fills/strokes set to `black`/`#000`/`#000000` are automatically remapped to `currentColor`, so the icon inherits text color.

### SSearchBar

Responsive search bar with collapsible inline filters. Uses `ResizeObserver` to collapse filters into a funnel dropdown when the input space falls below `minInputWidth`.

```vue
<SSearchBar v-model="query" placeholder="Search projects...">
  <template #filters>
    <SSearchFilter v-model="statusFilter" :options="statusOptions" label="Status" />
    <SSearchOrder v-model="sortOrder" :options="sortOptions" />
  </template>
  <template #more>
    <!-- Extra filters shown only in funnel dropdown -->
  </template>
  <template #trailing>
    <!-- Buttons always visible after input -->
  </template>
</SSearchBar>
```

**Props:** `modelValue` (string, v-model), `size` and the scale props, `placeholder`, `minInputWidth` (default: 280), `variant` ('outline' | 'soft' | 'subtle' | 'ghost', default: 'outline'), `activeFilterCount` (number, default: 0 — shows count badge on funnel button)

**Slots:** `filters` (inline, collapse into funnel on small widths), `more` (always in funnel dropdown), `trailing` (always visible after input)

Supports the same `variant` prop as Stem inputs (`outline`, `soft`, `subtle`, `ghost`), always with primary (slate) color. Focus ring matches input behavior exactly.

On the Stem scale: `size` (md by default, sm with `compact`) makes the bar as tall as an input of that size (md: 36px). Its chips take the bar's size, space-y two steps below (md: 28px in 36; one step at xs, 20px in 24), 4px apart and 4px from the bar's right edge. A filter's menu is a plain Stem menu (the chip's scale, not its pill).

### SSearchChip

Filter chip wrapping `SButton` (variant="soft", pill, `size` sm by default, space-x and gap a step below the size's (sm: 6px); scale props pass through). Displays a label + selected values summary. When the count exceeds `threshold`, shows "N selected" instead of listing all values.

```vue
<SSearchChip label="Status" :selected-values="['Active', 'Pending']" :count="5" />
```

**Props:** `leadingIcon`, `trailingIcon`, `active`, `label`, `labelIcon` (drawn before the label, which then shows only while everything is selected), `selectedValues` (string[]), `count`, `threshold` (default: 3), `allLabel` (default: 'All'), `selectedTemplate` (default: '% selected')

### SSearchFilter

Multi-select dropdown filter with chip trigger, optional groups, nullable option, counts, and animated reset button.

```vue
<SSearchFilter
  v-model="selectedStatuses"
  :options="[{value: 'active', label: 'Active', icon: 'i-ph-check-circle'}]"
  label="Status"
  :counts="{active: 12, pending: 5}"
/>
```

**Props:** `modelValue` (Set\<string\>, v-model), `options` (SSearchFilterOption[]), `label`, `icon` (drawn before the label, which shows only while everything is selected and otherwise in a tooltip; one selected option shows its own icon), `allLabel`, `groups` (SSearchFilterGroup[]), `nullable`, `nullLabel`, `nullValue`, `nullIcon`, `nullIconClass`, `counts` (Record\<string, number\>), `chipClass`, `threshold`, `contentClass`, `alignEnd` (boolean — align dropdown to end), `activeColor` (1.1.0: `primary`, `secondary`, `success`, `info`, `warning`, `error` or `neutral`, the default — the colour of chip and reset while the filter filters, a soft ground with text at AA; SSearchChip takes the same as `color`)

**v-model:open** — controls dropdown open state

**Slots:** `#leading` — custom leading content for filter items (receives `{option}`); `#chip` — draws the selection in place of the label and value text (receives `{values}`); with everything selected the chip shows its default text

Empty Set = "All selected". When all options are selected, resets to empty Set — unless there is only one option, which stays checkable.

### SSearchOrder

Single-select dropdown for sort order, using `SSearchChip` as trigger.

```vue
<SSearchOrder
  v-model="sortOrder"
  :options="[{value: 'newest', label: 'Newest first'}, {value: 'oldest', label: 'Oldest first'}]"
/>
```

**Props:** `modelValue` (string, v-model), `options` ({value, label}[]), `contentClass`, `chipClass`

### SEmpty

Empty state placeholder with icon, label, and optional action slot.

```vue
<!-- Vertical (default) -->
<SEmpty label="No results found" />

<!-- With action button -->
<SEmpty label="Nothing here yet" icon="i-ph-folder-open">
  <template #after>
    <SButton label="Create new" size="sm" variant="soft" icon="i-ph-plus" />
  </template>
</SEmpty>

<!-- Horizontal -->
<SEmpty label="Empty list" orientation="horizontal" />

<!-- Custom slot text -->
<SEmpty>
  <span>Custom <strong>formatted</strong> text</span>
</SEmpty>
```

**Props:** `icon` (default: `i-ph-empty-light` vertical, `i-ph-empty` horizontal), `label`, `loading`, `orientation` ('vertical' | 'horizontal', default: 'vertical'), `size` (xs/sm/md/lg/xl, default: md), `iconSize` (string — token or CSS length, overrides the glyph size)

**Slots:** `default` (replaces label), `after` (content after text, e.g. a button)

The empty-state glyph is an illustration, not an inline icon, so it keeps a scale of its own instead of following `--s-icon-size` — still on the same 4px step:

| size | horizontal | vertical |
|------|-----------|----------|
| xs   | 16px      | 32px     |
| sm   | 20px      | 40px     |
| md   | 24px      | 48px     |
| lg   | 28px      | 56px     |
| xl   | 32px      | 64px     |

Vertical uses the light icon variant for visual weight. `iconSize` overrides either orientation. Text and icon use `text-(--ui-text-muted)` color. Gap is the scale's (`--s-gap`).

### SList, SListRow, SListItem, SBand

A list on the scale. The **list** decides what is uniform across its rows; a **row** carries only its content and state. Full reference: [references/components.md](references/components.md).

```vue
<!-- A preset names a combination; any prop on the list replaces its part -->
<SList preset="nav" label="Oggi" header="rule">
  <SListRow label="Clausola penale" icon="i-ph-chat-circle" meta="ieri" to="/chat/1" :menu="menu" active/>
</SList>

<!-- Rows as data -->
<SList preset="results" :items="[{label: 'Art. 1384 c.c.', description: '…', to: '/a'}]"/>

<!-- Under a row: more rows (a level in, no line between) or anything else -->
<SListRow label="Cass. 9479/2023" to="/s/1">
  <template #below>
    <SListRow label="Massima 2" to="/s/1#m2"/>
  </template>
</SListRow>

<!-- A row of its own kind, on shared columns, on a band -->
<SList preset="settings" label="Persone" :count="3" columns="minmax(0,1fr) 10rem auto">
  <template #header><span>Scadenza</span></template>
  <SListItem v-for="p in people" :key="p.id">…three cells…</SListItem>
</SList>
```

- **Scale**: `size` and the single axes, as on any control; a row's padding is its size's space. `touch`: below lg a size up, sized for a finger.
- **Text**: `lines`, `description-lines` — `1` fades out at the right, `2`/`3` clamp, `all` wraps, `0` hides the description.
- **Actions**: `actions="hover | always | none"` for the row's `menu` and `#actions`. On hover they take the meta's place; where there is no hover they always show. An action with `data-pinned` (a saved bookmark) stays visible. `#trailing` is always shown.
- **State** (row): `active`, `loading`, `tinted`, `disabled`, `checked`.
- **Container**: `separator` (`between`, `every`), `gap`, `band`, `gutter`, `square`, `bleed`, `columns`, `label` + `count` + `#header`, `header` (`eyebrow`, `rule`, `title`, `pill`), `collapsible` with `v-model:open`.
- **Presets**: `nav`, `results`, `log`, `settings`; an app adds its own in `app.config.ts` under `stem.list.presets`.
- A row with `to`/`href` is a link, with `@click` a button: the label covers the whole row, the actions over it stay their own buttons. Without either it only reads.
- The list does not pass its scale to controls inside its rows: a button in a row keeps its own size.
- `SBand`: the band alone (ground, lines above and below, edge to edge across `--s-gutter`) for what is not a list. Declare `--s-gutter` once, as the page's side padding.

### SColorPicker

Hex color input with inline swatch, text input, and popover `UColorPicker`. Supports the same `variant`, `color`, `size`, and `disabled` props as Stem inputs.

```vue
<SColorPicker v-model="color" placeholder="#hex" />

<!-- With variant, color, size -->
<SColorPicker v-model="color" variant="soft" color="error" size="lg" />

<!-- With default value (shows reset button when changed) -->
<SColorPicker v-model="color" default-value="#3b82f6" />

<!-- Allow empty -->
<SColorPicker v-model="color" allow-empty placeholder="Optional" />
```

**Props:** `modelValue` (string, v-model), `placeholder`, `size` (xs/sm/md/lg/xl, default: sm), `iconSize` (string — token or CSS length, overrides `--s-icon-size`), `variant` ('outline' | 'soft' | 'subtle' | 'ghost' | 'none', default: 'outline'), `color` ('primary' | 'error' | 'success', default: 'primary'), `disabled`, `defaultValue` (shows reset button when value differs), `allowEmpty` (permits empty string)

Variant/color classes come from shared `input-container.ts` (same visual appearance as UInput). The swatch opens the popover on click; the caret toggles it. Focus ring, placeholder color, and icon colors all follow the semantic color.

The caret and reset icons follow `--s-icon-size` (set on the container by the size variant, overridable with `iconSize`). The swatch is as big as the size's icon.

### SScrollArea

Wraps `UScrollArea` with gradient fade overlays at top/bottom edges. Fades appear/disappear based on scroll position with a 300ms transition. Uses `position: sticky` inside the viewport so the gradient doesn't cover the scrollbar.

```vue
<!-- Basic: give it a fixed height -->
<SScrollArea class="h-64">
  <div v-for="item in items" :key="item.id">{{ item.name }}</div>
</SScrollArea>

<!-- Custom fade size and color -->
<SScrollArea class="h-48" fade-size="3rem" fade-color="var(--color-neutral-100)">
  <slot />
</SScrollArea>

<!-- Disable fade -->
<SScrollArea class="h-48" :fade="false">
  <slot />
</SScrollArea>
```

**Props:** `fade` (boolean, default: true), `fadeSize` (string, default: '1.5rem'), `fadeColor` (string, default: 'var(--ui-bg)' — auto dark mode). All other props/attrs forwarded to `UScrollArea` (supports `items`, `virtualize`, `orientation`, `ui`).

### useConfirmModal

Composable for programmatic confirmation dialogs.

```ts
const { confirm } = useConfirmModal()

await confirm({
  title: 'Delete item?',
  message: 'This cannot be undone.',
  label: 'Delete',
  destructive: true,
  onConfirm: () => api.delete(id),
})

// Type-to-confirm pattern (user must type exact string to enable confirm button)
await confirm({
  title: 'Delete Bot',
  message: 'This action is irreversible. Type <b>My Bot</b> to confirm.',
  label: 'Delete',
  destructive: true,
  confirmMatch: 'My Bot',
  confirmPlaceholder: 'Type the bot name',
  onConfirm: () => deleteBot(id),
})
```

### useAlertModal

Composable for programmatic alert/message modals.

```ts
const { alert } = useAlertModal()

await alert('Simple message')
await alert({ title: 'Error', message: 'Something went wrong', icon: 'i-ph-warning', confirmColor: 'error' })
```

## Theme Overrides

Stem overrides these Nuxt UI component themes via `app.config.ui`:

- **avatar** — Custom bg (bg-slate-500/10), fallback text with leading-normal instead of leading-none
- **button** — Hardcoded slate primary/secondary/neutral colors, em-based sizing, rounded-[8px], cursor-pointer, smooth transitions
- **checkbox** — Primary indicator uses gray-800 (light) / stem-100 (dark) to match button solid colors
- **input / textarea** — Custom placeholder colors, rounded-[6px], shadow-based focus rings (not outline), border-based outline variant
- **select / selectMenu / inputMenu** — Inherit input styling + floating menu + open-state ring
- **inputTags** — Pill-shaped tags (rounded-full, bg-slate-400/20), delete icon follows `--s-icon-size`
- **badge** — Always rounded-full, em-based padding, hardcoded slate colors matching button (includes secondary)
- **alert / toast** — One look from `alert-colors.ts`: outline default, soft/subtle tint over an opaque surface, solid; actions and X as pills on the alert's scale, centred on the title
- **tabs** — Slate-900 indicator for primary, cursor-pointer on all variants, golden rule text sizes + shared icon scale
- **dropdownMenu** — Floating menu styling, highlighted items
- **contextMenu** — Same theme as dropdownMenu
- **popover** — Floating menu styling (s-floating-menu), ring-0
- **slideover** — Dark overlay, rounded content, slide animations
- **switch** — cursor-pointer
- **formField** — Slate-600 label color, small error text

## Additional References

For detailed theme source code, component internals, and the full Tailwind Variants configuration:

- **`references/theming.md`** — Complete theme files for every component, color mappings, sizing system
- **`references/components.md`** — Detailed component API, slots, props, and usage patterns
