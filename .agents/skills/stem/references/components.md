# Stem Components Reference

Detailed API of every component and composable in `@fullbrains/stem`. Conventions and the reasons behind them are in `SKILL.md`; how the theme is built is in `theming.md`.

Every file in `src/components/` is auto-registered by the Nuxt module, and every export of `src/composables/` is auto-imported. "Passes through" means the wrapper declares only the props listed here: every other prop, attribute and listener reaches the wrapped component.

## The scale props

Every sized Stem component takes these (`StemScaleProps`, `src/theme/scale.ts`). The sections below say "scale props" and list only what is specific to the component.

| Prop | Type | Meaning |
|------|------|---------|
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` or a shift | Text, icon, padding, gap and radius at once |
| `textSize` | `StemSize` | Font size only |
| `iconSize` | `StemSize` or any CSS length | Icon size (and line height). A length is set inline as `--s-icon-size` |
| `space` | `0 \| '2xs' \| 'xs' … 'xl' \| '2xl' … '5xl'` or a shift | Padding on both axes, and gap |
| `spaceX` | same as `space` | Horizontal padding, and gap |
| `spaceY` | same as `space` | Vertical padding |
| `roundness` | `StemSize` or a shift | Squircle radius |
| `rounded` | `boolean` | Pill: round ends, never a squircle |
| `opticalLabel` | `'auto' \| 'always' \| 'never'` | Label trim beside an icon (`auto` when absent; the old boolean reads `true` → `auto`, `false` → `never`) |
| `opticalPill` | `boolean` | A pill's optical compensation: 8% of its height more padding-x, given back as a negative margin-x. Off when absent |

All default to `undefined`: an absent prop stays absent and can be inherited.

**Values.** Per size (`stemScale`): text 12 / 14 / 16 / 18 / 20px, icon 12 / 16 / 20 / 20 / 24px, radius 5 / 6 / 7 / 8 / 9px, and the size's own step of the space scale (`stemSizeSpace`): `sm` (8px) at xs, sm and md, `md` (10px) at lg and xl. Space steps in px: `0` 0, `2xs` 4, `xs` 6, `sm` 8, `md` 10, `lg` 12, `xl` 14, `2xl` 16, `3xl` 18, `4xl` 20, `5xl` 22; a token keeps its value at every size. A **shift** is a signed string (`'-1'`, `'+2'`, up to ±6) or a non-zero number (`:space-y="-1"`): that many steps from the value the component would have otherwise, clamped at the ends of the scale. `0` is always the absolute "none".

**Resolution** (`useStemScale`), per prop:

1. the component's own prop;
2. else the nearest parent that provides a scale: `SScale`, `SModal`, `SModalFooter`, `SAlert`, `SSearchBar`;
3. else the component's default (table below);
4. else nothing: Nuxt UI's own default applies (`md`, or a `UFieldGroup`'s size).

**A `size` of its own cuts the rest.** A component given a `size` (absolute, or a shift from its parent's size) takes nothing else from above: text, icon, space, roundness, `rounded` and the optical props start again from its size and its own defaults. A default size (SModalButton's sm) is not its own: it stands only where nothing came down, and a shift that came down moves it.

An absolute value replaces what is below it; a shift moves it. **A value set on the component replaces its default on that axis**: a button's default is `spaceY: '-1'`, so `space-y="-1"` written on it changes nothing and `"-2"` is one step tighter. Without a value of its own, a component's default shift is applied over what it inherits (under `<SScale space-y="-1">` a button is two steps below its size's own). A shift with no base left settles from `md` (`size`), from the size's own step of the space scale (`space*`), from the size's own radius (`roundness`). On each axis `space` is applied first, then `spaceX` / `spaceY` over it. A shift on a container reaches its children still a shift, so each child moves from its own size.

Only components pass a scale down (provide/inject): a plain `<div>` cannot. Use `<SScale>`.

**Defaults per component**

| Component | `size` | Other defaults | Result at the default size |
|-----------|--------|----------------|----------------------------|
| SButton | — (md) | `spaceY: '-1'` | 8 × 6px padding, 32px tall |
| SBadge | — (md) | `rounded`, `spaceY: '-1'` | pill, 32px tall (sm: 28px) |
| SModalButton, SCloseButton | sm | `spaceY: '-1'`, padding-x `py + height / 7`, soft, `rounded` | 10 × 6px, 28px tall (icon only 36 × 28) |
| SInput, SSelect, SSelectMenu, SInputMenu, SInputTags | — (md) | none | 36px tall |
| STextarea | — (md) | `spaceY: '+1'` | 10px padding-y |
| SDropdownMenu | — (md) | none | items 36px tall |
| STabs, SCheckbox, SSwitch, SRadioGroup | — (md) | `spaceY: '-1'` | tab / row 32px tall |
| SAlert | sm | `spaceX: '+2'`, `spaceY: '+4'`, `roundness: '+1'` | 12 × 16px padding, 7px radius |
| SLabel, SHint | xs | none | 12px text and icon, 8px gap |
| SEmpty | md | none | |
| SColorPicker | sm | none | 32px tall |
| SSearchBar | md (sm with `compact`) | `rounded` | 36px tall |
| SSearchChip | sm | `rounded`, `spaceX: '-1'`; in a bar also `spaceY: '-2'` (`'-1'` at xs) | 6px padding-x, 28px tall |
| SSearchFilter | sm | `rounded`, `spaceX: '-1'` | |
| SSearchOrder | sm | `rounded` | |

A control is `icon + 2 × padding-y` tall. With `spaceY: '-1'` it is twice its text: 24 / 28 / 32 / 36 / 40px (md: 20 + 2 × 6); with the size's own space, as a field, 4px more: 28 / 32 / 36 / 40 / 44px (md: 20 + 2 × 8). The px figures in this document are computed from the code, not measured on a rendered page.

```vue
<SButton size="sm" label="Save" icon="i-ph-floppy-disk"/>      <!-- 28px -->
<SButton size="sm" space-x="lg" space-y="xs" label="Wide"/>    <!-- 12 × 6px -->
<SInput size="md" text-size="sm" icon-size="lg"/>
<SBadge size="sm" :rounded="false" roundness="xl"/>           <!-- squircle, xl radius -->
<SScale size="-1" space-y="-1"><SButton label="A"/><SModalButton label="B"/></SScale>
```

## SScale

A scale for everything inside it. Renders one plain element carrying the scale's classes, so plain content inside can read the CSS variables too.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | | Passed to every Stem component inside that does not set its own |
| `as` | `string` | `'div'` | The element it renders |

**Slots:** `default`.

- Nested SScales override one another prop by prop.
- `<SScale size="-1">` makes an SButton sm and an SModalButton xs: the shift reaches each child and moves its own default.
- `<SScale optical-pill>` turns the pill's optical compensation on for every pill inside.
- The element gets `s-size-{size}` (when a size is resolved), the single-axis classes, `s-optical-label-*` and `s-control`.

## SButton

`UButton` on the scale, plus confirm dialogs, a loading spinner, a caret and a 1:1 mode.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `spaceY: '-1'` | |
| `icon` | `string` | — | Leading icon, drawn in SButton's own `leading` slot |
| `label` | `string` | — | Label; with `square`, the accessible name only |
| `trailingIcon` | `string` | — | Trailing icon |
| `caret` | `boolean` | — | Trailing `i-ph-caret-down`, pushed to the right edge (`ml-auto`); wins over `trailingIcon` |
| `square` | `boolean` | — | 1:1: padding-y on every side, icon only |
| `loading` | `boolean` | — | Spinner in place of the icon; the button is disabled and ignores clicks |
| `destructive` | `boolean` | — | `color="error"` (an explicit `color` still wins), and passed to the confirm dialog |
| `confirmTitle`, `confirmMessage`, `confirmIcon`, `confirmLabel`, `confirmCancelLabel`, `confirmMatch`, `confirmPlaceholder` | `string` | — | The confirm dialog's options (see `useConfirmModal`). `confirmLabel` falls back to `label` |
| `onConfirm` | `() => Promise<void> \| void` | — | When set, a click opens the confirm dialog instead of emitting `click` |

**Emits:** `click: [e: MouseEvent]` — not while `loading`, and not when `onConfirm` is set.

**Slots:** `leading` (replaces icon and spinner; counts as an icon for the label trim: an avatar), `default` (label content, wrapped in a truncating label span; not rendered with `square`), `trailing`.

**Passes through:** every other `UButton` prop and attribute (`color`, `variant`, `to`, `disabled`, `type`, `block`, `class`…).

- Without a label it keeps padding-x and padding-y, so it is wider than tall (md: 36 × 32). `square` makes it 1:1 (md: 32 × 32); with `rounded`, a circle. Unlike UButton's `square`, it never turns on by itself.
- `square` drops the trailing icon and the caret, hides `label` and sets it as `aria-label`.
- The label can shrink (`min-w-0`): in a button narrower than its text it truncates, clipped along the line only, so descenders are not cut.
- The icon's wrapper animates its width, so an icon or a spinner arriving does not jump.
- With `onConfirm` the click's propagation is stopped before the dialog opens.

```vue
<SButton label="Save" icon="i-ph-floppy-disk" trailing-icon="i-ph-arrow-right"/>
<SButton label="Options" caret variant="soft"/>
<SButton icon="i-ph-plus" label="Add" square rounded/>            <!-- circle, aria-label "Add" -->
<SButton label="Delete" destructive
         confirm-title="Delete it?" confirm-message="This cannot be undone."
         :on-confirm="remove"/>
```

## SModalButton

`SButton`, soft and a pill: the button of a header, an alert, a toolbar.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `size` | size or shift | `'sm'` (inherited first) | |
| `space`, `spaceX`, `spaceY` | space or shift | `spaceY: '-1'` | Given by the caller they replace the default; a shift moves from what it inherits, else from the size's own (`'-1'` is the default) |

**Passes through:** every other SButton prop and event (`label`, `icon`, `caret`, `color`, `variant`, `loading`, `to`, `text-size`, `icon-size`…); a `variant` given by the caller wins over soft. It forwards no slots: use `label` and `icon`.

- sm: 10 × 6px, 28px tall; padding-x is padding-y plus a seventh of the height at every size (md 10.6 × 6px, 32px tall, 41 × 32 icon only; lg 13.1 × 8px, 46 × 36), unless `space`/`space-x` is given or inherited. The gap stays the size's own. Icon only, pass `aria-label`.
- It resolves the whole scale itself and hands it to SButton (size, space, text, icon, roundness, the optical props): the SButton has a size of its own and inherits nothing by itself.

```vue
<SModalButton label="Remove" icon="i-ph-trash"/>
<SModalButton icon="i-ph-arrow-square-out" aria-label="Open" size="md"/>
```

## SCloseButton

`SModalButton` with the app's close icon (`appConfig.ui.icons.close`, else `i-ph-x`): the close control of every Stem surface.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `label` | `string` | Nuxt UI's `modal.close` in the app's locale | Accessible name (`aria-label`), never shown |
| `icon` | `string` | `appConfig.ui.icons.close` | This button's icon; for every X of the app, set `ui.icons.close` in `app.config.ts` |

**Passes through:** everything else, to SModalButton and SButton (`size`, scale props, `disabled`, `@click`). No slots. Placement is the caller's.

```vue
<SCloseButton @click="open = false"/>
```

## SPushView

Views pushed one over another, as an iOS navigation stack: one at a time, the next in from the right while the last leaves by the left, back the other way, the box going from one's height to the other's (300ms; at once under reduced motion), so the sheet, popover or card that holds it grows or shrinks with them. The views are anything: each is a slot. SDropdownMenu's sheet is built on it.

```vue
<SPushView v-model:path="path" :title="titles[path.at(-1)]">
  <template #default="{push}">
    <button @click="push('account')">Account</button>
  </template>
  <template #account="{push, back}">…</template>
  <template #password>…</template>
</SPushView>
```

| Prop | Type | Default | Description |
|---|---|---|---|
| `path` | `string[]` | — | The views pushed, by name, in order; empty, the root (`v-model:path`). Not given, the component keeps its own |
| `defaultPath` | `string[]` | `[]` | Where to start, without `path` |
| `title` | `string` | — | The current view's title, in its head |
| `head` | `boolean` | `true` | The head below the root: SBackButton at the top left (8px from the edges) and the title |
| `backLabel` | `string` | `'Back'` | The back button's accessible name |
| `size` | `StemSize` | — | The back button's size (SModalButton's own, sm, when not given) |
| `ui` | `{head?, view?}` | — | Classes on the head and on the view. The head's padding is `--s-push-inset` (8px): `ui.head: '[--s-push-inset:10px]'` |

**Emits:** `update:path: [value: string[]]`. **Exposes:** `push(name)`, `back()`, `reset()`.

**Slots:** one per view, named as the path's last name (`default` for the root); `view` for any view without a slot of its name (one slot for all: read `name` and `path`); `head` in place of the head. All get `{name, path, depth, push, back, reset}`. A view cannot be named `default`, `view` or `head`.

- Navigating is setting the path: `push` and `back` from a slot's params, a link that sets `path` from outside, several steps at once. Longer or as long, the new view comes from the right; shorter, from the left.
- If the focus was inside, it goes to the back button after a push and to the component after going back.
- It draws nothing of its own but the head: no ground, no padding.

## SBackButton

SCloseButton's twin for the way back: an SModalButton with the app's left caret (`ui.icons.chevronLeft`), soft as the X. SDropdownMenu's sheet shows it at the top left of a submenu's view.

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | `string` | `'Back'` | Accessible name (aria-label), not shown |
| `icon` | `string` | `ui.icons.chevronLeft` | This button's icon |

Everything else passes through to SModalButton.

## SOkButton

SCloseButton's twin: `SModalButton` with the app's check icon (`appConfig.ui.icons.check`, else `i-ph-check-bold`), primary and solid. The "done" control of a surface that stays open while its reader chooses.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `label` | `string` | `'OK'` | Accessible name (`aria-label`), never shown |
| `icon` | `string` | `appConfig.ui.icons.check` | This button's icon; for every check of the app, set `ui.icons.check` in `app.config.ts` (Nuxt UI's ticks read it too) |

**Passes through:** everything else, to SModalButton and SButton. No slots. Same size and padding as SCloseButton at the same `size`.

- SModal and SModalHeader draw it on the left of the X with `ok` (true, or its accessible name), the X's size and a seventh of their height from it; the title and the description give it the room. SModal emits `ok`, then closes (`close`, `update:open`); SModalHeader only emits `ok`.
- SDropdownMenu's sheet shows it with `keep-open` (`:ok="false"` hides it, `ok` alone shows it without), and emits `ok`; the select sheets show it with `multiple`.

```vue
<SModal v-model:open="open" ok title="Columns" @ok="apply">…</SModal>
```

## SCopyButton

Copies a text to the clipboard and shows a check in place of its icon while the copy is fresh. An icon-only `SButton`.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `text` | `string \| (() => string \| null \| Promise<string \| null>)` | required | What to copy. A function is called on click; `null` copies nothing |
| `label` | `string` | `'Copy'` | Accessible name (`aria-label`), never shown |
| `color` | `ButtonProps['color']` | `'neutral'` | |
| `variant` | `ButtonProps['variant']` | `'soft'` | |
| `size` | `ButtonProps['size']` | — | |
| `icon` | `string` | `'i-ph-copy'` | |
| `copiedIcon` | `string` | `'i-ph-check'` | |
| `duration` | `number` | `1500` | How long the check stays, in ms |

**Emits:** `copied: [text: string]`, `error: [error: unknown]`.

**Passes through:** everything else SButton takes (`space`, `square`, `rounded`, `class`…). No slots.

- Falls back to `document.execCommand('copy')` where the Clipboard API is refused.
- A failure is emitted as `error` and leaves the icon alone.

```vue
<SCopyButton :text="url" label="Copy link" square/>
<SCopyButton :text="() => fetchSecret()" @copied="toast.add({title: 'Copied'})"/>
```

## SBadge

`UBadge` on the scale: same text, icon, padding-x and gap as an SButton of the size.

**Props:** the scale props only (defaults `rounded`, `spaceY: '-1'`).

**Slots:** `leading`, `default`, `trailing`.

**Passes through:** every `UBadge` prop (`label`, `icon`, `trailingIcon`, `avatar`, `color`, `variant`…).

- A pill by default; `:rounded="false"` for a squircle. A parent SScale's `rounded` wins over the default.
- sm: 6px padding-y, 28px tall; `space-y="sm"` gives the size's own (32px). No caret.
- The label is clipped along the line only (`overflow-x: clip`), so descenders are not cut.

```vue
<SBadge label="Draft" icon="i-ph-file" size="sm"/>
<SBadge label="Draft" size="sm" :rounded="false" space-y="sm" variant="subtle"/>
```

## SInput

`UInput` on the scale.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | none | |
| `embedded` | `boolean` | `false` | Inside a box that is not its own (see *Embedded fields*) |

**Slots, events, other props:** all `UInput`'s, passed through (`inheritAttrs: false`, every slot forwarded with its params). **Exposes:** `inputRef`, the `<input>` itself, as UInput does.

- md is 36px tall: 4px taller than a button, whose space-y is a step below.
- Border and focus are drawn as an inset ring and an outer shadow: neither changes the field's size.
- The text is placed as a button's label (see `singleLineText` in `theming.md`).

```vue
<SInput v-model="name" placeholder="Name" icon="i-ph-user"/>
<SInput v-model="q" size="sm" variant="soft" trailing-icon="i-ph-magnifying-glass"/>
```

### Embedded fields

`embedded` on SInput, STextarea, SSelectMenu (its trigger) and SInputTags: a field set inside something that already draws the box (a form cell, a note card, a toolbar). The wrapper passes `variant="none"` and lays `embeddedBase` under the caller's `ui.base`: no border, background, ring, radius, padding nor height of its own, and the font size and line height of what holds it. A select menu's panel keeps the scale. `embeddedBase` and `embeddedUi(ui, on)` are exported for a bare Nuxt UI field that must sit in a box the same way.

```vue
<td class="px-3 py-2 text-sm"><SInput v-model="row.name" embedded class="w-full"/></td>
```

## STextarea

`UTextarea` on the scale.

**Props:** the scale props (default `spaceY: '+1'`) and `embedded` (`boolean`, default `false`; see *Embedded fields*). Everything else is `UTextarea`'s, passed through with every slot. **Exposes:** `textareaRef` and `autoResize()`, as UTextarea does.

- md: 10px padding-y, 8px padding-x (lg and xl: 12 × 10px).
- Leading and trailing icons sit at the top, one padding-y from the edge.

```vue
<STextarea v-model="notes" :rows="4" placeholder="Notes"/>
```

## SSelect, SSelectMenu, SInputMenu

`USelect`, `USelectMenu` and `UInputMenu` on the scale: the trigger and the menu's items. Below `sm` the menu is a sheet from the bottom instead.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | none (no default shift) | For the trigger and the menu's items |
| `sheet` | `boolean` | `true` | A sheet on a phone (`usePhone`); `false`: the menu everywhere |
| `title` | `string` | — | The sheet's title; without one, the label of the `UFormField` around the field, else the `placeholder` |
| `description` | `string` | — | Under the sheet's title |
| `embedded` | `boolean` | `false` | SSelectMenu only: the trigger only, see *Embedded fields* |

**Passes through:** every other prop and event of the Nuxt UI component, and every slot; the item slots go to the sheet too. The wrappers declare the props the sheet reads (`items`, `modelValue`, `defaultValue`, `multiple`, `valueKey`, `labelKey`, `descriptionKey`, `selectedIcon`, `open`, `defaultOpen`; SSelectMenu and SInputMenu also `by`, `filterFields`, `ignoreFilter`, `createItem`; SSelectMenu `searchInput`) and hand them on unchanged.

- The trigger is as tall as an SInput (md: 36px); the items are controls of the same size.
- The menu floats in a portal, out of reach of the trigger's classes: the scale classes are added to `ui.content` as well (`stemMenuClasses`; a `ui.content` given by the caller is kept). The menu never takes the pill: a `rounded` trigger opens a squircle menu.
- An `iconSize` given as a CSS length is set inline on the trigger only; the menu takes tokens.
- SInputMenu with `multiple` holds its tags as SInputTags does (the same pills, a seventh of their height apart); the field's height becomes a minimum, as tall with tags as without. The tags' padding-y there follows the size only, not `space-y`.

- The sheet (SSelectSheet, an SModal: compact header, no footer) draws the same `items` in 48px rows in bands, as SDropdownMenu's sheet (lines above and below, and between two rows one indented 16px on both sides; 12px between two bands, a `label` heading its band, the first band right under the header; no tap highlight, a disabled row's content at 30%, icons on the label's line beside a description; without a header the check and the X at the header's size, 10px from the edges): plain values or objects, flat or in groups, `label` headings, `separator`s, `disabled`, `icon`, `avatar` or `chip`, the description; a tick on what is chosen. Without a title (and without a search) it has no header, only a close button at the top right. The scale props do not reach it, and `virtualize` does not apply: every row is rendered.
- One choice closes the sheet. With `multiple` every tap sets or clears a tick and the sheet stays open; its check (SOkButton, on the left of the X), its X, Esc or a tap outside close it. Each tap is already the value: the check only closes.
- SSelectMenu's search is a bar fixed under the sheet's header (none with `:search-input="false"`), and the sheet is then 85svh tall, so the list does not jump as it narrows. It filters as the menu does (`filter-fields`, `ignore-filter` with `v-model:search-term`), empty again at every opening; `searchInput.placeholder` is its placeholder. It takes the focus, and the phone's keyboard, only with `:search-input="{autofocus: true}"`. `create-item` adds the row that creates what was typed (`@create`); creating closes the sheet, or with `multiple` empties the search.
- SInputMenu's field is not typed into on a phone (`readonly`): a tap opens the sheet, whose search bar takes the focus and the keyboard once the sheet is in place (the focus is held from the tap by an invisible input, which iOS needs to raise the keyboard after the animation). With `mode="autocomplete"` there is no sheet: that is a text with suggestions, and keeps its menu.
- The menu's slots fill the sheet's rows, with the same names and params: `item`, `item-leading`, `item-label`, `item-description`, `item-trailing`, `content-top`, `content-bottom`, `empty`, `create-item-label`. `ui` holds the sheet's own classes under the menu's keys; a whole-row `item` slot draws its own tick. The rows' variables are `--s-text` 16px, `--s-icon-size` 20px, `--s-gap` 12px, `--s-px` 16px.
- In the sheet the rows are `role="option"` with `aria-selected`, in a `listbox`. Opening, the sheet itself takes the focus (or the search, as above); the arrows, Home and End move through the rows, from the search too, and Enter in the search chooses the first row found.
- `arrow` (true) on SSelect, SSelectMenu and SInputMenu draws Stem's arrow, as on SDropdownMenu (an object is Reka's arrow props laid over it; `arrowPadding: 16` is added to `content` unless given). A menu with an arrow does not clip (`overflow-visible`): its list takes the menu's corners instead, so the arrow shows from the first frame of the opening animation.
- A choice made in the sheet emits `update:modelValue` and `change`, and tells the `UForm` around it (`change`, `input`), as one made in the menu. `modelModifiers` are not applied to it.
- The field is always handed its value and its open state by the wrapper (the parent's, or the wrapper's own when not modelled), so `default-value` and `default-open` work as before; on a phone the menu is held shut and its opening asks for the sheet. The component has two roots (the field, and the sheet when on a phone).
- `usePhone` is false on the server and until mounted: the menu's field renders first, the sheet takes over on a phone.

```vue
<SSelect v-model="status" :items="['Todo', 'Done']" placeholder="Status"/>
<SSelectMenu v-model="tags" multiple :items="allTags" title="Tags" create-item @create="addTag"/>
<SSelectMenu v-model="owner" :items="people" value-key="id" size="sm" icon="i-ph-user"/>
<SInputMenu v-model="city" :items="cities" placeholder="City"/>
```

## SInputTags

`UInputTags` on the scale.

**Props:** the scale props and `embedded` (`boolean`, default `false`; see *Embedded fields*). Everything else is `UInputTags`'s, passed through with every slot. **Exposes:** `inputRef`, as UInputTags does.

- A tag is a soft pill with the field's text, icon size, padding-x and gap; its padding-y is two steps below the field's (md: 4px, a 28px tag in a 36px field; sm: 24 in 32).
- The field gives that padding-y back, so it is as tall with tags as without.
- Tags are a seventh of their height apart (md: 4px, sm: 3.4px), not the field's gap.
- The wrapper sets `--s-tag-py` from `spaceY ?? space ?? the size's own step` (0px at `xs` and below, `sm` 4, `md` 6, `lg` 8, `xl` 10); steps above xl have no entry and keep the theme's per-size value (4px at xs, sm and md, 6px at lg and xl), which is also what a field without a resolved size gets.

```vue
<SInputTags v-model="tags" placeholder="Add a tag"/>
```

## SCheckbox, SSwitch, SRadioGroup

`UCheckbox`, `USwitch` and `URadioGroup` on the scale.

**Props:** the scale props only (default `spaceY: '-1'`). Everything else passes through with every slot.

- Box, track and dot are as big as the size's icon (md: 20px); the switch's track is 1.75 times as wide.
- The row has the size's text, gap and padding-y, no padding-x: md is 32px tall, as a button.
- Radio options side by side are a padding-x apart.

```vue
<SCheckbox v-model="agree" label="I agree"/>
<SSwitch v-model="enabled" label="Enabled" size="sm"/>
<SRadioGroup v-model="plan" :items="['Free', 'Pro']" orientation="horizontal"/>
```

## SDropdownMenu

`UDropdownMenu` on the scale: its items are controls of the size. Below `sm` it is a sheet from the bottom instead.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | none | For the items |
| `arrow` | `boolean \| Record<string, unknown>` | — | `true`: Stem's arrow; an object is Reka's arrow props laid over it |
| `content` | `Record<string, unknown>` | — | Reka's content props; with an arrow, `arrowPadding: 16` is added unless given |
| `items` | `DropdownMenuItem[] \| DropdownMenuItem[][]` | `[]` | The dropdown's and the sheet's |
| `sheetItems` | `DropdownMenuItem[] \| DropdownMenuItem[][]` | — | The sheet's own items, in place of `items`: a set for the phone alone |
| `sheet` | `boolean` | `true` | A sheet on a phone (`usePhone`); `false`: the dropdown everywhere |
| `title` | `string` | — | The sheet's title (the dropdown has none) |
| `description` | `string` | — | Under the sheet's title |
| `keepOpen` | `boolean` | `false` | The menu stays open when a checkbox is chosen (several choices in one visit); commands and links still close it. Dropdown and sheet alike |
| `ok` | `boolean \| string` | `keepOpen` | The sheet's check on the left of its X (SOkButton), which closes it; a string is its accessible name |
| `headerSeparator` | `boolean` | `false` | A line under the sheet's header (with a `title`) |
| `open` | `boolean` | `undefined` | Controlled state (`v-model:open`); given without a listener, it holds the menu as it is |
| `defaultOpen` | `boolean` | `false` | |

**Emits:** `update:open: [value: boolean]`, `ok` (the sheet's check).

**Passes through:** every other `UDropdownMenu` prop and event, to the dropdown only; the slots, to the dropdown and to the sheet.

- The scale classes go on `ui.content` (the menu is in a portal; `stemMenuClasses`, so never the pill); the trigger is whatever the default slot holds and is not touched.
- An item is as tall as an input of the size (md: 36px): the menu has no space-y shift of its own.
- Only scale tokens reach the menu: an `iconSize` given as a CSS length is not applied.
- The sheet is an SModal (compact header, no footer; `header-separator` for a line under it) that draws its rows itself from `sheet-items`, else from the same `items`: commands (`onSelect`), links (`to`, `href`), checkboxes (`checked`, `onUpdateChecked`, a tick when on), `label` headings, `separator`s, groups, `color: 'error'`, `disabled`, `icon` or `avatar`, `description`. Without a `title` it has no header, only a close button at the top right. The scale props do not reach it.
- The sheet's rows are 48px tall, edge to edge on the elevated ground, in bands: a line above and below (iron at 20%, in both themes) and one between two rows, which between two rows of one colour is indented by the row's padding (16px) on both sides, so it starts under the icon. A band ends at a group's end, at a `separator` and at a `label`, which heads the band after it: 12px of the sheet's ground between two bands, 24px above a heading and 6px under it. The first band stands right under the header (or under the close button's line), with no space above. A `color: 'error'` row stands on the error's tint, its description and suffix in the error's too (75%), and the lines it touches, above and below, are the error's (at 25%), alone in its band or among other rows: edge to edge between it and a plain row, indented between two of them. A `disabled` row keeps its ground and has its content at 30%. With a `description` the row's icons stand on the label's line, not half way down the two. No hover: pressed, a row darkens. Without a `title` the close button (and the check, and a submenu's back button) are the header's own size (md) and as far from the edges (10px).
- The sheet's colours are CSS variables, set anywhere above it (`:root` too); unset, the theme's: `--s-sheet-bg`, `--s-sheet-line`, `--s-sheet-text`, `--s-sheet-muted` (descriptions, suffixes, headings) for a plain row, `--s-sheet-danger-bg`, `--s-sheet-danger-line`, `--s-sheet-danger-text`, `--s-sheet-danger-muted` for a `color: 'error'` one. The first four hold for the selects' sheet too. The rows read them through `.s-sheet-rows` (base.css), as `--s-row-*`.
- In the sheet an item with `children` is a row with a caret that pushes its children in as a view of their own (SPushView), from the right, over the last one, the sheet growing or shrinking to the new height (300ms; at once under reduced motion). The view starts with its head: a back button (SBackButton, at the top left as the X at the top right; `back-label` is its accessible name) and the item's label. Submenus nest; each opening starts from the menu's own items. The right arrow enters a focused row's submenu, the left one goes back. The row's caret is `ui.icons.chevronRight`, the back button's `ui.icons.chevronLeft`.
- Choosing an item closes the menu, in both forms, unless it is kept open: by `keep-open` (checkboxes only), by the item's own `keepOpen: true` (any item; `false` closes a checkbox under `keep-open`), or by an `onSelect` that calls `event.preventDefault()`, as in Reka. A checkbox gets its `onSelect` and its `onUpdateChecked` both. A kept-open sheet closes with its check (`ok`), its X, Esc or a tap outside.
- The dropdown's slots fill the sheet's rows too, with the same names and params: `item`, `item-leading`, `item-label`, `item-description`, `item-trailing`, the ones an item names with `slot` (`<slot>`, `<slot>-leading`, `<slot>-label`, `<slot>-description`, `<slot>-trailing`), `content-top` and `content-bottom` (`{sub}`: true in a submenu's view). `active` is always false and `ui` holds the sheet's own classes under the dropdown's keys (`itemLeadingIcon`, `itemWrapper`, `itemLabel`, `itemDescription`, `itemTrailing`, `itemTrailingIcon`…). A whole-row slot (`item`, `<slot>`) draws its own tick. What a slot draws on the scale's variables is sized as the rows: `--s-text` 16px, `--s-icon-size` 20px, `--s-gap` 12px, `--s-px` 16px. `label` items take the same slots.
- The sheet's own parts have slots as well: `sheet-title` and `sheet-description` (in place of the props; `sheet-title` alone gives the sheet its header), `sheet-actions` (buttons on the left of the check and the X, with a header), `sheet-head` (a submenu's head, in place of the back button and the name: `{item, name, path, depth, push, back, reset}`, `item` the submenu's own). The tick and a submenu's caret come after `item-trailing`; a whole-row slot replaces them too.
- The rows take no tap highlight from the browser (on a phone a rounded box over a square row): pressed, they darken.
- An item takes more keys than Nuxt UI's, in the dropdown and in the sheet alike:

  | Key | On | What |
  |---|---|---|
  | `readonly` | an item | Only to read: no hover, no select, no pressed ground, and not faded as a `disabled` one (in the sheet a `div`, not a button) |
  | `indent` | an item | Set in under the item before it (past its icon and the gap), without being a submenu |
  | `suffix` | an item | A few muted words at the row's end («2 libere», «.pdf»), no slot needed |
  | `switch` | a `checkbox` | Drawn as a USwitch in place of the tick; flipped in place, the menu left open (`keepOpen: false` closes it). `role="switch"` in the sheet |
  | `caption` | a `label` | A small muted line tight under the item before it (set in as its label). In the sheet it is that item's `description`, not the heading of the next band |
  | `sheetIcon` | an item, a `label` | The sheet's icon for the row (20px), in place of `icon` (16px in the dropdown) |

  In the dropdown an item with a `suffix` or a `switch` and no `slot` of its own is drawn through an internal slot (`s-menu-trail`): `item`, `item-leading`, `item-label`, `item-description` and `item-trailing` still fill it, then come the suffix, the `kbds`, the switch or the submenu's caret. With a `slot` of its own the same holds: its `<slot>-trailing` comes first, then the suffix, the `kbds`, the switch or the caret, as in the sheet — so a suffix is never written into `<slot>-trailing`, where the sheet would show it twice.
- A sheet closing on a choice hands over to what the choice opens (a modal): the item runs first, in the tap; the next dialog waits for the sheet's leave (`data-s-sheet-handover` on the root, `sheetHandover()`, a rule in `base.css`) instead of crossing it; and the sheet does not take the focus back to its trigger when something else has it by then. For a modal with a field, call `holdFocus()` in the item's `onSelect` and `focusInPlace(() => input)` once the modal opens: on iOS the keyboard comes up only for a focus that started in the tap. Both are exported, with `releaseFocus()`.
- In the sheet a checkbox row is a button with `role="checkbox"` and `aria-checked` (the sheet is a dialog, not a menu). Opening, the sheet itself takes the focus, not its close button; Tab, the arrows, Home and End move through the rows.
- In the dropdown an item with a `description` has its icon and its end (suffix, shortcuts, caret) on the label's line, not halfway down; the description is a text step (2px) below the label and starts where the label does; a `color: 'error'` item's description is the error's at 75%. What ends an item stands twice the gap from the label (16px at md). The description's size and alignment hold in the selects' menus too.
- `usePhone` is false on the server and until mounted: the dropdown renders first, the sheet takes over on a phone.

```vue
<SDropdownMenu :items="items" arrow size="sm">
  <SButton label="Actions" caret variant="soft" size="sm"/>
</SDropdownMenu>
```

## SPopover, STooltip

`UPopover` and `UTooltip` with Stem's arrow.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `arrow` | `boolean \| Record<string, unknown>` | — | `true`: Stem's arrow; an object is Reka's arrow props laid over it |
| `content` | `Record<string, unknown>` | — | Reka's content props; with an arrow, `arrowPadding: 16` is added unless given |
| `disabled` | `boolean` | — | STooltip only: off |
| `touch` | `boolean` | — | STooltip only: on without a hovering pointer too |

**Passes through:** every other prop, event and slot.

- Without `arrow` SPopover is the Nuxt UI component as themed.
- STooltip is off where the primary pointer does not hover (`useHoverPointer`: a phone, a tablet used with a finger), whatever the width: there a tooltip would open on the tap that already does the thing. It is off on the server and until mounted too. `touch` keeps it on.
- A bare Nuxt UI overlay takes the same arrow as `:arrow="stemArrow"`.

```vue
<SPopover arrow>
  <SButton label="Open"/>
  <template #content><div class="p-4">Content</div></template>
</SPopover>
<STooltip text="Copy" arrow><SButton icon="i-ph-copy" label="Copy" square/></STooltip>
```

## SArrow

The SVG Reka renders as the arrow of a popover, tooltip or menu. Not used directly: it is the `as` of `stemArrow`.

**Props:** none. It reads `class`, `width`, `height` and `data-slot` from its attributes (Reka's), and draws `STEM_ARROW_SHAPE`.

- Reka's arrow points down: the shape, drawn pointing up, is flipped.
- The fill and stroke come from the overlay theme's `arrow` slot: Stem sets `fill-(--ui-bg) stroke-black/10 dark:stroke-white/10` for popover, dropdown menu, the selects' menus and context menu; a tooltip keeps Nuxt UI's own.
- The outline is a 2px line under the fill, clipped above the surface's own ring.

## STabs

`UTabs` on the scale: each tab is a button of the size.

**Props:** the scale props only (default `spaceY: '-1'`). Everything else passes through with every slot.

- A tab has a button's text, icon, padding, height and squircle (md: 32px). The pill list wraps the tabs with a 2px inset, so it is 4px taller and concentric with the active tab.
- `rounded` makes the list and the tabs pills.
- An item's `badge` becomes a soft badge (`{variant: 'soft', …}`; the item's own badge props win), a size below the tab's (`ui.trailingBadgeSize`, unless given), a pill, with space-x and space-y a step below that size's own (md tab: an sm badge, 6px padding). Its padding-y comes back as a negative margin, so a tab with a badge is as tall as one without. In the active tab its text takes the tab's colour.

```vue
<STabs v-model="tab" :items="[{label: 'All', value: 'all', badge: 12}, {label: 'Mine', value: 'mine'}]"/>
<STabs :items="items" variant="link" size="sm"/>
```

## SAlert

`UAlert` on the scale, with a content slot under the text and SModalButton actions.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'sm'`, `spaceX: '+2'`, `spaceY: '+4'`, `roundness: '+1'` | Set inline on the root (`stemScaleVars`) |
| `description` | `string` | — | |
| `orientation` | `'horizontal' \| 'vertical'` | — (UAlert's: vertical) | |
| `close` | `boolean \| Record<string, unknown>` | `false` | The X: `true`, or the SModalButton props it takes |
| `closeIcon` | `string` | `appConfig.ui.icons.close`, else `i-ph-x` | |
| `buttons` | `{size?, spaceX?, spaceY?}` | — | The scale of all the buttons at once (X, actions, slot params); each a step or a shift from its default |
| `descriptionTextSize` | size or shift | `'-1'` | The description's text, from the alert's |
| `iconPosition` | `'start' \| 'top'` | `'start'` | `top`: the icon or avatar on a row of its own above the text, at its size; the text under it across the whole width; the X and horizontal actions stay on the icon's row |
| `ui` | `Record<string, string \| undefined>` | — | Classes per UAlert slot, merged with SAlert's own |

**Emits:** `update:open: [value: boolean]` — `false` when the X is clicked.

**Slots:** `default` (content under the description; params `{button, primary, tint}`), `actions` (params `{button, primary}`), `close`, `description`; every other UAlert slot (`leading`, `title`) is forwarded.

**Passes through:** every other `UAlert` prop (`title`, `icon`, `avatar`, `color`, `variant`, `actions`…).

- Colours `neutral`, `primary`, `secondary`, `info`, `success`, `warning`, `error` (the last four are the theme's own colours); variants `outline` (default), `soft`, `subtle`, `solid`.
- sm: 12 × 16px padding, 7px radius. Its children inherit its size and type, not its space or radius.
- Actions (from `actions`) and the X are SModalButtons of the alert's size with their own defaults (sm: 28px tall), 3/14 of their height apart (sm: 6px; `alertButtonGap`, half as much again as a modal header's seventh). In `horizontal` their row is exactly the title's line and they are centred on it, so a one-line alert is no taller for them.
- In the `#actions` slot bind `button` on a plain SModalButton and `primary` on the default action (primary, solid); each carries size, the `buttons` space and the solid tint. The default slot gets the same two and `tint`: the class a soft control takes on this alert (on a solid one the grey ground would vanish; `undefined` otherwise), for a control of another size than the actions'.
- On a solid alert the X and the soft actions take the tone's tint, a solid action the ground's opposite.
- The description is a text step below the title, on lines of that step's icon plus 4px (sm alert: 12px on 16px lines).
- With `orientation="horizontal"` and a default slot the alert is laid out as a grid and the slot spans the text's and the actions' columns; otherwise the slot stays under the description in the text's column.
- The avatar is twice the icon (sm: 32px).
- Without `orientation` the alert is vertical (UAlert's default), and SAlert lays its buttons out accordingly.

```vue
<SAlert title="Upload failed" description="The file is too large." icon="i-ph-warning-circle"
        color="error" orientation="horizontal" close :actions="[{label: 'Retry'}]"/>

<SAlert title="What went wrong?" orientation="horizontal" close>
  <template #actions="{button, primary}">
    <SModalButton v-bind="button" label="Skip"/>
    <SModalButton v-bind="primary" label="Send"/>
  </template>
  <ReasonChips/>
</SAlert>
```

A toast has no such slot: its `description` takes a render function. `UToast` has no `variant` either: pass `ui: alertClasses(color, variant)` to `toast.add()`. Toasts and bare `UAlert`s are sm, with SAlert's sm defaults as theme classes (same padding, radius and description; see `alert-colors.ts` in `theming.md`).

## SLabel

An icon and a text on the Stem scale: a date, a duration, a count, the meta line of a card or of a menu item.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'xs'` | `spaceX` is the gap |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'xs'` (inherited first) | |
| `icon` | `string` | — | |
| `label` | `string` | — | Or the default slot |
| `color` | `'muted' \| 'primary' \| 'info' \| 'success' \| 'warning' \| 'danger'` | — | None: the text colour of what holds it |
| `as` | `string` | `'span'` | The tag |
| `trailing` | `boolean` | `false` | The icon after the text |
| `wrap` | `boolean` | `false` | On as many lines as it needs, the icon on the first; otherwise one line, truncated |

**Slots:** `default` (the text, instead of `label`).

Exported: `labelColors` (each colour's text class and hint icon), types `LabelColor`, `LabelSize`.

- Inline (`inline-flex`; a block-level `flex` with `wrap`), no padding or margin of its own; the text is trimmed by the letter's air on the icon's side.
- The lines are as tall as the size's icon (`--s-label-line`) whatever `icon-size` says: a bigger or smaller icon stays centred on the first line.
- `primary` is the default text colour, `muted` the muted one; `info`, `success`, `warning` and `danger` are the theme's info, success, warning and error (their 700 shade in light mode, 600 for danger).

```vue
<SLabel icon="i-ph-calendar-blank" label="12 May"/>
<SLabel icon="i-ph-clock" color="muted" size="sm" trailing>3 min</SLabel>
```

## SHint

One small line telling where a rule applies: an SLabel as a `<p>` that wraps, in a colour with that colour's icon.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'xs'` | `spaceX` is the gap |
| `color` | `'muted' \| 'primary' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'muted'` | The whole line's colour, and its icon |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'xs'` (inherited first) | |
| `icon` | `string \| false` | the colour's own | `i-ph-info` (muted, primary, info), `i-ph-check-circle`, `i-ph-warning`, `i-ph-warning-circle`; `false` for the text alone |

**Slots:** `default` (the text). Types `HintColor`, `HintSize` are exported.

- A `<p>` with no padding or margin of its own.
- The icon sits on the first line. `iconSize` changes the icon alone: the lines stay as tall as the size's icon (`--s-label-line`) and the icon stays centred on the first one.
- The colours are SLabel's: `info` is the theme's info (sky with `stemColors`).

```vue
<SHint>You can save it in many folders at once.</SHint>
<SHint color="warning" size="sm">This link expires in 24 hours.</SHint>
```

## SEmpty

Empty state: a glyph, a label, an optional description and an action.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'md'` | Text and gap; `iconSize` sets the glyph (a token: that size's icon; or a CSS length) |
| `label` | `string` | — | Alone, a muted line; with a description, the title |
| `description` | `string` | — | The line under the title, a text step below, muted |
| `icon` | `string \| false` | `i-ph-empty-light` (vertical), `i-ph-empty` (horizontal) | Another glyph; `false` for none (the spinner still shows while loading) |
| `loading` | `boolean` | — | An SSpinner of the glyph's size instead of the icon |
| `stroke` | `number` | `1` | The spinner's stroke |
| `orientation` | `'vertical' \| 'horizontal'` | `'vertical'` | |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` (inherited first) | |

**Slots:** `default` (replaces the label), `description`, `after` (e.g. a button).

- The glyph is an illustration with a scale of its own: horizontal 16 / 20 / 24 / 28 / 32px, vertical 32 / 40 / 48 / 56 / 64px (xs … xl).
- The gap is the size's (`--s-gap`); vertical is centred, and with a description the text block is at most `max-w-sm` wide.
- Glyph and muted text are `--ui-text-muted`; a title over a description is `--ui-text`, semibold.

```vue
<SEmpty label="No results"/>
<SEmpty label="Nothing here yet" description="Create your first project." icon="i-ph-folder-open">
  <template #after><SButton label="Create" icon="i-ph-plus" size="sm" variant="soft"/></template>
</SEmpty>
<SEmpty label="Loading" loading orientation="horizontal" size="sm"/>
```

## SList

A list on the scale: it decides what is uniform across its rows, the rows draw it. Rows are `SListRow` (standard content) or `SListItem` (content of their own).

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'md'` | A row's padding is its size's space (md: 8px), as a menu item's; text, icon, gap and the wash's radius follow. Not provided to controls inside the rows |
| `preset` | `'nav' \| 'results' \| 'log' \| 'settings' \| string` | — | A named combination of the options below; each prop set on the list replaces the preset's |
| `lines` | `1 \| 2 \| 3 \| 'all'` | `1` | Lines of the label: 1 fades out at the right (a mask), 2 and 3 clamp, `all` wraps |
| `description-lines` | `0 \| 1 \| 2 \| 3 \| 'all'` | `2` | The same for the description; `0` hides it |
| `actions` | `'hover' \| 'always' \| 'none'` | `'always'` | When a row's menu and `#actions` show. `hover`: with the pointer over the row, the keyboard inside it or a menu open, in the meta's place; always where there is no hover |
| `separator` | `'between' \| 'every' \| false` | — | Lines between top-level items, or under every one (the last too). Never between a row and what is in its `#below` |
| `gap` | space token | — | Space between items instead of lines (cards) |
| `strong` | `boolean` | — | Semibold labels |
| `dimmed` | `boolean` | — | Leading icons in the dimmed colour |
| `touch` | `boolean` | — | Below lg, rows a size up with two steps more space |
| `center` | `boolean` | — | Leading and trailing centred on the row, not on its first line |
| `band` | `boolean` | — | The rows on a band: ground, a line above and below, edge to edge across `--s-gutter`; the header stays above it |
| `gutter` | `boolean \| 'touch'` | — | Edge to edge across `--s-gutter` without the band's ground, rows keeping to the gutter, wash square. `touch`: below lg only |
| `square` | `boolean` | — | Square corners on the rows' wash (a list running to the edges of its own box) |
| `bleed` | `'x' \| 'y' \| 'both' \| 'top' \| 'bottom'` or an array | — | Pulled back by the rows' own padding, so their text lines up with the text around |
| `meta-below` | `boolean` | — | Below sm a row's meta goes under its text |
| `columns` | `string \| boolean` | — | A `grid-template-columns` every SListItem and the header share. Bare: the template is `--s-list-columns` set by class (responsive) |
| `label`, `count` | `string`, `number` | — | The header: its name, how many (an SBadge) |
| `header` | `'eyebrow' \| 'rule' \| 'title' \| 'pill'` | `'eyebrow'` | A quiet label; one with a line to the edge; a heading; a rounded button (`variant`: `soft` or `outline`). The quiet ones (`eyebrow`, `rule`) are as tall as a row, so a control beside the label centres on it, and a list labelled so that follows another list sets itself apart (twice as far from the rows above as from its own): stack such lists without a gap |
| `collapsible` | `boolean` | — | The header is a button with a caret; `v-model:open` (open at first). The rows stay mounted |
| `items` | `StemListRowItem[]` | — | Rows as data: SListRow's props, `key`, `children` |
| `as` | `'ul' \| 'ol' \| 'div'` | `'ul'` | The element that holds the items; other attrs (a `role`, an `aria-label`) go to it, `class` and `style` to the list's box |

**Slots:** `default` (the rows), `item` (`{item, index}`, for `items`), `label`, `header` (at the header's right; with `columns`, one child per column after the first).

**Presets** (`stemListPresets`):

| Preset | Options |
|--------|---------|
| `nav` | `size: 'sm'`, `spaceY: '+1'`, 1 line + 1, actions on hover, `touch`, `metaBelow` |
| `results` | `size: 'md'`, `space: '2xl'`, 2 lines + 3, actions on hover, `separator: 'between'`, `strong`, `metaBelow` |
| `log` | `size: 'sm'`, `spaceY: '+1'`, the whole text, no actions, `dimmed` |
| `settings` | `size: 'sm'`, `spaceY: '+1'`, 1 line + 1, actions always, `separator: 'between'`, `strong`, `band`, `center` |

An app adds its own, or corrects these, in `app.config.ts`:

```ts
export default defineAppConfig({
  stem: {list: {presets: {reader: {size: 'sm', spaceY: '+1', strong: true, actions: 'hover', bleed: 'x'}}}},
})
```

CSS variables: `--s-gutter` (the page's side padding, declared once by the app; 0 by default), `--s-list-wash`, `--s-list-wash-active`, `--s-list-tint`, `--s-list-measure` (the widest a row's text runs; none by default), `--s-list-columns`.

## SListRow

The standard row: an SListItem with a leading icon or avatar, a label, a description, and at the right a meta and the row's actions. Named as a menu item's parts are.

| Prop | Type | Meaning |
|------|------|---------|
| `label`, `description` | `string` | |
| `icon`, `avatar` | `string`, `AvatarProps` | The icon stands on the label's first line; an avatar (or a `#leading`) on the middle of the text |
| `badge` | `string \| number \| BadgeProps` | Before the label |
| `aside` | `string` | After the label on the same text, muted («tu», an author) |
| `meta` | `string` | At the right: a date, an amount |
| `to`, `href`, `target` | | A link: the label is the link and covers the whole row |
| `@click` | | Without `to`: the label is a `<button>` covering the row |
| `menu` | dropdown items | The three dots (an SDropdownMenu); `menu-title`, `menu-label` |
| `active`, `checked`, `loading`, `disabled`, `tinted` | `boolean` | The open row; a mark at the right (`aria-pressed` on a button row); a spinner in the icon's place; half opacity, no link; set apart |
| `lines`, `description-lines`, `actions` | | This row's, instead of the list's |
| `icon-size`, `text-size` | | This row's, off the list's scale |
| `nested` | `boolean` | A level in beside its parent (flat data): indented, no `between` line above |
| `interactive` | `boolean` | Lights under the pointer though the row leads nowhere (its actions do) |
| `children` | `StemListRowItem[]` | Rows under it, as data |

**Slots:** `leading`, `eyebrow` (a line over the label: badges, a source), `badge`, `label`, `aside`, `description`, `actions` (shown as the list's `actions` says; mark one `data-pinned` to keep it visible), `trailing` (always shown, takes its own clicks), `below` (under the row, from where its text starts: more rows or anything else).

## SListItem

A place in a list with content of its own: the list's scale, padding, line and columns around a default slot.

**Props:** `bare` (no padding), `nested`, `interactive`, `active`, `tinted`, `disabled`, `indent` (where `#below` starts). **Slots:** `default` (with `columns`, one cell per child), `below`. Attrs go to the row's box.

Rows inside a `#below` are a level in: indented to the parent's text, never parted from it by a line, and the whole block lights under the pointer.

## SBand

The band alone, for what is not a list (a figure, a chart): `--ui-bg-elevated` at 60%, a line above and below, edge to edge across `--s-gutter` with its content back on it. `as` (default `div`).

```vue
<SList preset="nav" label="Oggi" header="rule" :items="chats"/>
<SList preset="settings" label="Licenze" :count="6">
  <SListRow label="Professional" :avatar="{text: 'P'}">
    <template #below>
      <SList preset="settings" :band="false">
        <SListRow label="365 giorni" description="3 totali, 2 in uso">
          <template #actions><SButton size="sm" label="Acquista"/></template>
        </SListRow>
      </SList>
    </template>
  </SListRow>
</SList>
<SBand class="py-4">…</SBand>
```

## SSpinner

Animated SVG spinner. Self-contained (its keyframes are in its own `<style>`): usable without the Stem module, from `@fullbrains/stem/components/SSpinner`.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `size` | `StemSize` or any CSS length | `'var(--s-icon-size, 1em)'` | A token is that size's icon in px |
| `stroke` | `number` | `1` | Stroke width, in the 24-unit viewBox |
| `grow` | `boolean` | `false` | Animates in from zero width (500ms) |

- By default it follows the ambient icon size, so a spinner swapped in for an icon keeps the same box.
- Sized through CSS `width` / `height`; the colour is `currentColor`.

```vue
<SSpinner/>
<SSpinner size="lg" :stroke="2"/>
<SSpinner size="2em" grow/>
```

## SIcon

A local SVG rendered inline, so it takes `currentColor`. Usable without the Stem module, from `@fullbrains/stem/components/SIcon`.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `name` | `string` | required | The icon's name for the injected loader: with the module, its path under the icons directory without `.svg` (`logo`, `brand/wordmark`) |
| `proportional` | `boolean` | `false` | The SVG fills its container (100% × 100%) |
| `constrained` | `boolean` | `false` | With `proportional`: `width: auto` (Safari, in flex containers) |

**Emits:** `ready` — after the SVG is in the DOM, and also when loading fails.

- The source comes from the `StemIconLoader` injected with `STEM_ICON_LOADER`; without a loader, or when it returns `null`, nothing is rendered.
- The module (or `@fullbrains/stem/standalone`) provides a loader built from `<srcDir>/<iconsDir>/**/*.svg`; `iconsDir` defaults to `assets/icons`.
- Fills and strokes set to `black`, `#000` or `#000000` are remapped to `currentColor`.
- The SVG is injected with `v-html`: only trusted sources.

```vue
<SIcon name="logo" class="w-24"/>
<SIcon name="brand/wordmark" proportional constrained class="h-6"/>
```

## SModal

A sheet built on `USlideover`, with a header, a body and a footer.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | none | Passed to everything inside; the padding is four steps above the size's own space |
| `title`, `description`, `icon` | `string` | — | The header's (`description` is sanitized HTML) |
| `side` | `'top' \| 'right' \| 'bottom' \| 'left'` | `'top'` | |
| `width` | `'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl' … '7xl' \| 'full' \| number` | `'xl'` | A Tailwind `max-w-*` step, `full`, or pixels |
| `header` | `boolean` | `true` | Render the header |
| `closeable` | `boolean` | `true` | The X in the header |
| `ok` | `boolean \| string` | — | A primary check on the left of the X (SOkButton), which emits `ok` and closes; a string is its accessible name |
| `footer` | `boolean` | `true` | Render the footer |
| `headerCompact` | `boolean \| 'mobileOnly'` | — | Icon inline with the title; `'mobileOnly'`: below sm only |
| `headerWrap` | `boolean` | — | The title wraps instead of being cut |
| `headerSeparator` | `boolean` | — | A line under the header |
| `footerSeparator` | `boolean` | `true` | A line over the footer |
| `buttons` | `{size?, spaceX?, spaceY?}` | — | The footer buttons' scale (SModalFooter's `buttons`) |
| `headerButtons` | `{size?, spaceX?, spaceY?}` | — | The header buttons' scale (X and `#actions`): size the modal's by default; each a step or a shift |
| `disabled` | `boolean` | `false` | Not dismissible, and the X disabled |
| `open` | `boolean` | `undefined` | Controlled state (`v-model:open`) |
| `defaultOpen` | `boolean` | — | |
| `ui` | `Partial<Record<'content' \| 'header' \| 'body' \| 'footer', string>>` | — | Classes added to the slideover's own |
| `content` | `Record<string, unknown>` | — | USlideover's `content` (Reka's DialogContent props and events, as `onOpenAutoFocus`), laid under the modal's own: its `style` is merged, and keeps the width, the radius and `--s-modal-p` |

**Emits:** `close`, `update:open: [value: boolean]` (closing emits both), `ok` (the header's check; the modal then closes).

- With `:header="false"` (and no `header-separator` nor `after-header`) the modal has no header at all, and no close button of Nuxt UI's: what closes it is in its body (an SCloseButton), or Esc and a tap outside.

**Slots:** `default` (the trigger; optional), `title`, `description`, `actions` (header buttons beside the X), `after-header`, `body`, `footer` (params `{button, primary}`).

- Padding, all around header, body and footer: 16px at xs, sm and md, 18px at lg and xl; a `space` given on the modal replaces it. It is on the panel as `--s-modal-p`: the body is padded already; `after-header` content adds its own (`px-(--s-modal-p)`). `ui.body: 'p-0 sm:p-0'` for a body that runs edge to edge.
- Without `v-model:open` it opens by itself: from its default slot (the trigger) or with `default-open`.
- The panel's radius is twice the size's (md: 14px, before the squircle factor).
- With `side="top"` (default) it slides from the bottom below sm, where it is a bottom sheet with square lower corners, and from the top from sm.
- The header's title is a text step above the modal's size (md: 18px; the size's own when compact), semibold; the description a step below, muted.
- Header buttons are the modal's size by default, or `header-buttons` (`{size, spaceX, spaceY}`, a step or a shift each: `:header-buttons="{size: '-1'}"` for a size below); `#actions` content inherits it. They sit at the top, centred on a row as tall as the title's line, as far from the right edge as from the top. In an md modal the X is 41 × 32.
- Footer buttons: see SModalFooter.

```vue
<SModal v-model:open="open" title="Edit profile" description="Update your details." icon="i-ph-user" width="lg">
  <template #body><SInput v-model="name" class="w-full"/></template>
  <template #footer="{button, primary}">
    <SButton v-bind="primary" label="Save" @click="save"/>
    <SButton v-bind="button" label="Cancel" @click="open = false"/>
  </template>
</SModal>
```

## SModalHeader

The modal's header. Used by SModal; reads the scale from its parent (it takes no scale props).

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `title` | `string` | — | |
| `description` | `string` | — | HTML, sanitized (DOMPurify; escaped to text on the server) |
| `icon` | `string` | — | 40px above the title; 24px inline when compact |
| `compact` | `boolean \| 'mobileOnly'` | — | The icon inline with the title |
| `closeable` | `boolean` | `true` | Shows an SCloseButton |
| `ok` | `boolean \| string` | — | Shows an SOkButton on the left of the X |
| `disabled` | `boolean` | `false` | Disables the close button |
| `wrap` | `boolean` | — | The title on as many lines as it needs |
| `buttons` | `{size?, spaceX?, spaceY?}` | — | The scale of the close and the actions at once: `size` (the modal's by default; a size or a shift from it), `spaceX`, `spaceY` |

**Emits:** `close`, `ok`. **Slots:** `title`, `description`, `actions`.

- The actions and the close sit in an `SScale` of the buttons' size, a seventh of their height apart (`modalButtonGap`; md modal: md buttons, 32px tall, 4.6px), the modal's padding from the text.
- Their row is as tall as the title's line (1.25 × the title's text) and they overhang it equally above and below, so the header is no taller for them.

## SModalFooter

The modal's footer. Used by SModal; reads the scale from its parent.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `separator` | `boolean` | `true` | A line above |
| `buttons` | `{size?, spaceX?, spaceY?}` | — | Each a step or a shift, replacing the default (size: the modal's; spaceX: `'+1'`; spaceY: a button's own) |

**Slots:** `default`, with params `{button, primary}`: `button` is `{size, spaceX, variant: 'soft'}`, `primary` is `{size, spaceX, color: 'primary', variant: 'solid'}`; both carry `spaceY` when `buttons.spaceY` is given.

- Buttons bound to them are SButtons of the modal's size, md: 10 × 6px, 32px tall.
- Its padding is the modal's (md: 16px); the gap between its children is four steps below it (md: 8px, lg: 10px).
- Other Stem controls inside inherit the modal's size and type, with their own space.

## SConfirmModal

The confirmation dialog `useConfirmModal()` and SButton's `onConfirm` open. An SModal with a confirm and a cancel button.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `title` | `string` | `'Confirm'` | |
| `message` | `string` | `'Are you sure?'` | HTML, sanitized |
| `label` | `string` | `'Confirm'` | The confirm button |
| `cancelLabel` | `string` | `'Cancel'` | |
| `icon` | `string` | — | |
| `destructive` | `boolean` | — | The confirm button in `error` |
| `confirmMatch` | `string` | — | The user must type this exact text to enable the confirm button |
| `confirmPlaceholder` | `string` | — | The typing field's placeholder |
| `headerSeparator` | `boolean` | — | A line under the title; the message then moves into the body |
| `headerCompact` | `boolean \| 'mobileOnly'` | — | SModal's compact header |
| `onConfirm` | `() => Promise<void> \| void` | — | Awaited before closing; the dialog is disabled and the button loading meanwhile |

**Emits:** `close: [confirmed: boolean]`.

- Enter in the typing field confirms, once the text matches.
- If `onConfirm` throws, the dialog stays open.

## SAlertModal

A message with one button, opened by `useAlertModal()`.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `title` | `string` | `'Info'` | |
| `message` | `string` | — | The header's description (sanitized HTML) |
| `icon` | `string` | — | |
| `confirmLabel` | `string` | `'OK'` | |
| `confirmColor` | `string` | — (primary) | |

**Emits:** `close`.

## SScrollArea

`UScrollArea` with fades at the top and bottom edges while there is more to scroll.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| `fade` | `boolean` | `true` | |
| `fadeSize` | `string` | `'1.5rem'` | The fade's height |
| `fadeColor` | `string` | the first non-transparent background up the DOM, else `var(--ui-bg)` | `color` mode only |
| `fadeMode` | `'color' \| 'mask'` | `'color'` | `color` paints a gradient of the surface over the content; `mask` fades the content itself to transparent |

**Slots:** `default`. **Passes through:** every `UScrollArea` prop and attribute (`class`, `orientation`, `ui`…).

- Give it a height: a fade shows only while the content overflows and is not at that edge (300ms transition).
- `color` needs a surface of one colour. The fades are sticky inside the viewport and compensate the scroller's padding.
- `mask` (`.s-scroll-mask`) lets whatever is behind show through, and leaves a strip whole along the scrollbar.

```vue
<SScrollArea class="h-64"><Row v-for="r in rows" :key="r.id" :row="r"/></SScrollArea>
<SScrollArea class="h-48" fade-mode="mask" fade-size="3rem">…</SScrollArea>
```

## SColorPicker

A hex colour field: swatch, text input, reset and a popover `UColorPicker`.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'sm'` | |
| `modelValue` | `string` | required | `v-model`, a lowercase `#rrggbb` (or `''` with `allowEmpty`) |
| `defaultValue` | `string` | — | Shows a reset button while the value differs |
| `allowEmpty` | `boolean` | — | An empty field is valid and emits `''` |
| `placeholder` | `string` | — | |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'sm'` (inherited first) | |
| `variant` | `'outline' \| 'soft' \| 'subtle' \| 'ghost' \| 'none'` | `'outline'` | |
| `color` | `'primary' \| 'error' \| 'success'` | `'primary'` | |
| `disabled` | `boolean` | `false` | |

**Emits:** `update:modelValue: [value: string]`.

- As tall as an input of the size (sm: 32px), from `inputContainerClasses`: same border, hover and focus as a Stem input.
- The swatch is a circle as big as the size's icon; clicking it opens the popover, the caret toggles it.
- The typed text is validated on blur and on Enter: six hex digits, with or without `#`, emitted lowercase. Invalid text turns the ring rose and emits nothing.
- The popover is as wide as the field and takes the field's scale classes.

```vue
<SColorPicker v-model="color" placeholder="#hex"/>
<SColorPicker v-model="color" default-value="#3b82f6" size="md" variant="soft"/>
```

## SSearchBar

A search field that holds filter chips and collapses them into a funnel panel when the input runs out of room.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `rounded`; size md | |
| `modelValue` | `string` | `''` | `v-model` |
| `placeholder` | `string` | `'Search...'` | |
| `minInputWidth` | `number` | `280` | Below this input width, in px, the filters collapse |
| `variant` | `'outline' \| 'soft' \| 'subtle' \| 'ghost'` | `'outline'` | |
| `activeFilterCount` | `number` | `0` | Shown as a count on the funnel button when above 0 |
| `filtersLabel` | `string` | `'Filters'` | The funnel button's accessible name |
| `compact` | `boolean` | `false` | The sm size, when no `size` is given or inherited |
| `icon` | `string` | `appConfig.ui.icons.search`, else `i-ph-magnifying-glass` | |
| `hideClear` | `boolean` | `false` | Hides the button that empties the field |

**Slots:** `filters` (inline; moved into the panel when collapsed), `more` (always in the panel), `trailing` (always visible, after the filters).

- md is 36px tall, as an input; a pill unless `:rounded="false"`. Border and focus are inset rings, as an input's.
- The funnel button shows when the filters are collapsed or `#more` has content; it opens a panel under the row.
- It passes its size and type to what it holds, not its space. Chips in the row take the bar's size and tighten (space-y two steps below: 28px in a 36px bar, 24 in 32; one step at xs, 24 in 28); chips in the panel do not, and their menus open from the chip's left edge. Chips in the row are 4px apart and 4px from the bar's right edge.
- The clear button shows while there is text.

```vue
<SSearchBar v-model="query" placeholder="Search projects" :active-filter-count="status.size">
  <template #filters>
    <SSearchFilter v-model="status" :options="statusOptions" label="Status"/>
    <SSearchOrder v-model="order" :options="orderOptions"/>
  </template>
</SSearchBar>
```

## SSearchChip

A filter chip: `SButton` soft, pill, with a caret.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'sm'`, `rounded`, `spaceX: '-1'` | |
| `leadingIcon` | `string` | — | The button's leading icon |
| `trailingIcon` | `string` | — | Declared; the chip always draws its caret |
| `active` | `boolean` | — | A darker ground (the menu is open) |
| `color` | `SearchTintColor` | — | A soft ground in `primary`, `secondary`, `success`, `info`, `warning` or `error`, its text at AA (see `activeColor`); neutral or none is the grey soft |
| `label` | `string` | — | |
| `labelIcon` | `string` | — | Drawn before the label, which then shows only while everything is selected; label and value become the `aria-label` |
| `selectedValues` | `string[]` | — | |
| `count` | `number` | — | The total number of options |
| `threshold` | `number` | `3` | Above it, the values are replaced by `selectedTemplate` |
| `allLabel` | `string` | `'All'` | Shown when `selectedValues.length === count` |
| `selectedTemplate` | `string` | `'% selected'` | `%` is replaced by the count |

**Slots:** `default` — rendered instead of the label and value when `label`, `selectedValues` or `count` is missing.

- sm: 6px padding-x and gap, 28px tall; inside an SSearchBar's row it takes the bar's size, with space-y two steps below (one at xs).
- Every other SButton prop and event passes through.

```vue
<SSearchChip label="Status" :selected-values="['Active', 'Pending']" :count="5"/>
```

## SSearchFilter

A dropdown filter: a chip, a menu of options and a reset button.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'sm'`, `rounded`, `spaceX: '-1'` | For the chip, the menu and the reset |
| `modelValue` | `Set<string>` | required | `v-model`. Empty means "all" |
| `options` | `readonly SSearchFilterOption[]` | required | `{value, label, icon?, iconClass?, group?}` |
| `label` | `string` | required | |
| `icon` | `string` | — | Drawn before the label; one selected option shows its own icon |
| `multiple` | `boolean` | `true` | `false`: one value, the menu closes on select |
| `placeholder` | `string` | `'None selected'` | Single mode, nothing selected |
| `allLabel` | `string` | `'All'` | |
| `groups` | `readonly SSearchFilterGroup[]` | — | `{value, label}`; options join one by `group` |
| `nullable` | `boolean` | `false` | Adds a "no value" option |
| `nullLabel` | `string` | `'Not Contacted'` | |
| `nullValue` | `string` | `'not_contacted'` | |
| `nullIcon` | `string` | `'i-ph-dots-three'` | |
| `nullIconClass` | `string` | `'text-(--ui-text-muted)'` | |
| `counts` | `Record<string, number>` | — | A count beside each option; "all" shows their sum |
| `chipClass` | `string` | — | Classes for the root pill |
| `threshold` | `number` | `3` | The chip's |
| `contentClass` | `string` | `'min-w-48'` | Classes for the menu |
| `alignEnd` | `boolean` | — | The menu aligned to the pill's end (inline in a bar only) |
| `resetLabel` | `string` | `'Reset'` | The reset button's accessible name |
| `selectedTemplate` | `string` | — (the chip's) | |
| `arrow` | `boolean \| Record<string, unknown>` | — | Stem's arrow on the menu (see SDropdownMenu) |
| `activeColor` | `SearchTintColor` | `'neutral'` | Chip and reset in this colour while filtering (a partial selection): a /10 ground (/15 on hover and open), the text in the 700 shade (800 for warning) in light mode and the 400 in dark, so it reads at WCAG AA. Neutral is the resting grey |

**Models:** `v-model` (`Set<string>`), `v-model:open` (`boolean`). **Emits:** `update:modelValue: [value: Set<string>]`.

**Slots:** `chip` (params `{values: string[]}`; replaces label and values while something is filtered), `item` (params `{option, checked}`; a whole row), `leading` (params `{option}`; the row's icon).

**Types:** `SSearchFilterOption`, `SSearchFilterGroup`, `SearchTintColor` (exported).

- Multiple: selecting every option resets to the empty set, unless there is only one option. A group header toggles its whole group.
- The reset (X) shows on a partial multiple selection and animates its width; the menu is anchored to the whole pill, so it does not move.
- Without its label text (an `icon` or the `chip` slot, while filtering) the chip shows the label in a tooltip.
- Attributes land on the root pill (`inheritAttrs: false`).
- The menu is an SDropdownMenu with the chip's scale, never its pill. Below `sm` it is therefore SDropdownMenu's sheet, titled by the `label`, with the same rows: counts, ticks, group headers and the `item` / `leading` slots. A multiple selection keeps it open (its check, on the left of the X, or the X close it); a single choice and "All" close it, as in the dropdown. SSearchOrder's menu is a sheet titled by its `label` too, and closes on the choice.

```vue
<SSearchFilter v-model="status" label="Status" :counts="{active: 12, done: 5}"
               :options="[{value: 'active', label: 'Active', icon: 'i-ph-circle'}, {value: 'done', label: 'Done'}]"/>
<SSearchFilter v-model="owner" label="Owner" :options="people" :multiple="false" align-end/>
```

## SSearchOrder

A single-choice dropdown for the sort order, with an SSearchChip as trigger.

| Prop | Type | Default | Meaning |
|------|------|---------|---------|
| scale props | | `size: 'sm'`, `rounded` | For the chip and the menu (the menu is never a pill) |
| `modelValue` | `string` | required | `v-model` |
| `options` | `{value: string, label: string}[]` | required | |
| `label` | `string` | `'Order by'` | The chip's label |
| `contentClass` | `string` | `'min-w-36 w-full'` | Classes for the menu |
| `chipClass` | `string` | — | Classes for the root |

**Models:** `v-model` (`string`), `v-model:open` (`boolean`, default `false`).

- The menu aligns to the end inline, to the start in a search bar's panel.

```vue
<SSearchOrder v-model="order" :options="[{value: 'new', label: 'Newest'}, {value: 'old', label: 'Oldest'}]"/>
```

## Composables

### useStemScale

```ts
function useStemScale(
  props: StemScaleProps,
  defaults: StemScaleProps = {},
  options: {provide?: boolean} = {},
): ComputedRef<StemScaleResolved>
```

Resolves a component's scale props as described in *The scale props*: own prop, else the injected parent's (nothing but the size, when `props.size` is set), else `defaults`, with shifts settled into steps. With `{provide: true}` it provides what it layered (shifts with no base kept as shifts) to its children under `STEM_SCALE`. `defaults` may use getters to stay reactive.

Also exported from the file: `STEM_SCALE` (`InjectionKey<ComputedRef<StemScaleProps>>`) and `stemScaleKeys` (the ten scale props). A container that passes only part of its scale provides its own value:

```ts
const scale = useStemScale(props, {size: 'sm', spaceY: '-1'})
provide(STEM_SCALE, computed(() => ({...scale.value, space: undefined, spaceX: undefined, spaceY: undefined})))
```

### useConfirmModal

```ts
const {confirm} = useConfirmModal()
await confirm({
  title: 'Delete bot?',
  message: 'Type <b>My Bot</b> to confirm.',   // sanitized HTML
  label: 'Delete', cancelLabel: 'Keep',
  icon: 'i-ph-trash',
  destructive: true,
  confirmMatch: 'My Bot', confirmPlaceholder: 'Bot name',
  headerSeparator: false, headerCompact: 'mobileOnly',
  onConfirm: () => api.delete(id),             // required
})
```

Opens an `SConfirmModal` through Nuxt UI's `useOverlay` (destroyed on close). The promise resolves when the dialog closes, with no value: do the work in `onConfirm`.

### useAlertModal

```ts
const {alert} = useAlertModal()
await alert('Saved')
await alert({title: 'Error', message: 'Something went wrong', icon: 'i-ph-warning', confirmLabel: 'Close', confirmColor: 'error'})
```

Opens an `SAlertModal`; a string is the `message`. Resolves when it closes.

### useHoverPointer

```ts
function useHoverPointer(): Ref<boolean>
```

Whether the primary pointer hovers and is precise (`(hover: hover) and (pointer: fine)`): a mouse or a trackpad, not a finger. False on the server and until mounted; follows the media query afterwards. STooltip reads it.

### usePhone

```ts
function usePhone(): Ref<boolean>
```

Whether the window is narrower than the theme's `sm` breakpoint, where SModal is a sheet from the bottom. Read from `--breakpoint-sm` on the root element (40rem if the theme has none). False on the server and until mounted. SDropdownMenu, SSelect, SSelectMenu and SInputMenu read it.

### searchBarContext

`SEARCH_BAR_COMPACT` (`InjectionKey<Ref<boolean>>`, true in an sm or xs bar) and `SEARCH_BAR_PANEL` (`InjectionKey<boolean>`, true inside the funnel panel): what SSearchBar provides to the chips in its slots.

## Package exports

`@fullbrains/stem` (`src/index.ts`) exports:

- the theme: `stem`, `stemColors`, `stemIcons`;
- the scale helpers: `stemScale`, `stemSizes`, `stemScaleClasses`, `stemMenuClasses`, `stemScaleStyle`, `stemScaleVars`, `stemSpaceStep`, types `StemSize`, `StemSpace`, `StemSpaceValue`, `StemSizeValue`, `StemScaleProps`;
- the alert classes: `alertClasses`, `alertColors`, `alertVariants`, types `AlertColor`, `AlertVariant`;
- the input container: `inputContainerClasses`, `inputIconColors`, types `InputColor`, `InputVariant`, `ContainerClasses`;
- the embedded field: `embeddedBase`, `embeddedUi`;
- the list: `stemListPresets`, `stemListDefaults`, `STEM_LIST`, types `StemListOptions`, `StemListContext`, `StemListLines`, `StemListActions`, `StemListSeparator`, `StemListHeader`, `StemListPreset`, `StemListBleed`, `StemListBleedSide`, `StemListRowItem`, `StemListRowProps`;
- the arrow: `stemArrow`, `stemArrowProps`, `arrowShape`, `STEM_ARROW_SHAPE`, `STEM_ARROW_PADDING`;
- all 44 components: SList, SListItem, SListRow, SBand, SPushView, SModal, SModalHeader, SModalFooter, SModalButton, SCloseButton, SOkButton, SBackButton, SConfirmModal, SAlertModal, SButton, SCopyButton, SBadge, SInput, STextarea, SSelect, SSelectMenu, SInputMenu, SInputTags, SDropdownMenu, SPopover, STooltip, SArrow, STabs, SCheckbox, SSwitch, SRadioGroup, SAlert, SLabel, SHint, SEmpty, SSpinner, SIcon, SColorPicker, SScrollArea, SScale, SSearchBar, SSearchChip, SSearchFilter, SSearchOrder;
- `labelColors` and the types `LabelColor`, `LabelSize`, `HintColor`, `HintSize`, `SSearchFilterOption`, `SSearchFilterGroup`, `SearchTintColor`;
- the composables: `useConfirmModal`, `useAlertModal`, `useStemScale` (with `STEM_SCALE`, `stemScaleKeys`), `useHoverPointer`, `usePhone`;
- the icon loader: `STEM_ICON_LOADER`, type `StemIconLoader`.

`@fullbrains/stem/theme` (`src/theme/index.ts`) exports `stem`, the alert classes and the same scale helpers, plus `stemScaleDefaults`, `stemLabelShift` and the type `StemOpticalLabel`. `stemSizeSpace`, `stemSizeStep`, `stemSpacePx`, `modalButtonHeight`, `modalButtonGap`, `alertButtonGap` and `searchTint` are internal: neither entry exports them.

Subpaths: `@fullbrains/stem/nuxt`, `/standalone`, `/theme`, `/icon-loader`, `/components/SIcon`, `/components/SSpinner`.

## Removed

- `compact` on SButton and SBadge → `space`, `space-x`, `space-y` (a step or a shift).
- `disc` on SButton → `square` with `rounded`.
- SModal `size` as the panel's width → `width`; `size` is now the scale.
- The pill's optical compensation by default → `optical-pill` (2.0.0: off unless asked for).
