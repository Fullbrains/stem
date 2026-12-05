<script setup lang="ts">
import theme from '#build/ui/dropdown-menu'
import type {DropdownMenuItem} from '@nuxt/ui'
import type {ShowcaseControl} from '~/utils/showcase-controls'
import {holdFocus, focusInPlace} from '../../../src/select-sheet'

const sizes = themeKeys(theme, 'size')
const colors = themeKeys(theme, 'color')

const notifications = ref(true)
const compactView = ref(false)

const itemSets: Record<string, DropdownMenuItem[] | DropdownMenuItem[][]> = {
  'base': [
    {label: 'Profilo', icon: 'i-ph-user'},
    {label: 'Impostazioni', icon: 'i-ph-gear', disabled: true},
    {type: 'separator'},
    {label: 'Esci', icon: 'i-ph-sign-out', color: 'error'},
  ],
  'gruppi e label': [
    [
      {type: 'label', label: 'Mario Rossi', avatar: {text: 'MR'}},
    ],
    [
      {label: 'Profilo', icon: 'i-ph-user', kbds: ['meta', 'p']},
      {label: 'Fatturazione', icon: 'i-ph-credit-card', kbds: ['meta', 'b']},
      {label: 'Impostazioni', icon: 'i-ph-gear', kbds: ['meta', ',']},
    ],
    [
      {label: 'Esci', icon: 'i-ph-sign-out', color: 'error', kbds: ['shift', 'meta', 'q']},
    ],
  ],
  'descrizioni': [
    {label: 'Duplica', icon: 'i-ph-copy', description: 'Crea una copia nello stesso progetto'},
    {label: 'Sposta', icon: 'i-ph-arrow-square-right', description: 'Portalo in un altro progetto'},
    {label: 'Archivia', icon: 'i-ph-archive', description: 'Lo ritrovi nell\'archivio'},
  ],
  'checkbox': [
    {type: 'label', label: 'Vista'},
    {
      type: 'checkbox', label: 'Notifiche', icon: 'i-ph-bell',
      get checked() { return notifications.value },
      onUpdateChecked: (v: boolean) => (notifications.value = v),
      onSelect: (e: Event) => e.preventDefault(),
    },
    {
      type: 'checkbox', label: 'Vista compatta', icon: 'i-ph-rows',
      get checked() { return compactView.value },
      onUpdateChecked: (v: boolean) => (compactView.value = v),
      onSelect: (e: Event) => e.preventDefault(),
    },
  ],
  'sottomenu': [
    {label: 'Nuovo', icon: 'i-ph-plus', children: [
      {label: 'Documento', icon: 'i-ph-file-text'},
      {label: 'Cartella', icon: 'i-ph-folder'},
      {label: 'Da modello', icon: 'i-ph-squares-four', children: [
        {label: 'Riunione'},
        {label: 'Progetto'},
      ]},
    ]},
    {label: 'Condividi', icon: 'i-ph-share-network', children: [
      {label: 'Copia link', icon: 'i-ph-link'},
      {label: 'Invia per email', icon: 'i-ph-envelope'},
    ]},
    {type: 'separator'},
    {label: 'Elimina', icon: 'i-ph-trash', color: 'error'},
  ],
  'link e caricamento': [
    {label: 'Documentazione', icon: 'i-ph-book-open', to: 'https://ui.nuxt.com', target: '_blank'},
    {label: 'Sincronizzazione', icon: 'i-ph-arrows-clockwise', loading: true},
    {label: 'Pagina iniziale', icon: 'i-ph-house', to: '/'},
  ],
}

const controls: ShowcaseControl[] = [
  {group: 'Aspetto', key: 'size', type: 'select', options: sizes, default: 'md'},

  {group: 'Contenuto', key: 'items', label: 'voci', type: 'select', options: Object.keys(itemSets), default: 'base', prop: false},
  {group: 'Contenuto', key: 'arrow', type: 'boolean'},
  {group: 'Contenuto', key: 'filter', label: 'filter (ricerca)', type: 'boolean'},
  {group: 'Contenuto', key: 'checkedIcon', label: 'checked-icon', type: 'select', options: [
    {label: 'check (default)', value: undefined}, {label: 'check-circle', value: 'i-ph-check-circle'},
  ]},
  {group: 'Contenuto', key: 'externalIcon', label: 'external-icon', type: 'select', default: true, options: [
    {label: 'sì', value: true}, {label: 'no', value: false}, {label: 'arrow-up-right', value: 'i-ph-arrow-up-right'},
  ]},

  {group: 'Posizione', key: 'side', type: 'select', prop: false, default: 'bottom', options: ['bottom', 'top', 'right', 'left']},
  {group: 'Posizione', key: 'align', type: 'select', prop: false, default: 'start', options: ['start', 'center', 'end']},
  {group: 'Posizione', key: 'sideOffset', label: 'side-offset', type: 'select', prop: false, default: 8, options: [
    {label: '4', value: 4}, {label: '8', value: 8}, {label: '16', value: 16},
  ]},

  {group: 'Stato', key: 'pinned', label: 'tieni aperto', type: 'boolean', prop: false},
  {group: 'Stato', key: 'keepOpen', label: 'keep-open', type: 'boolean'},
  {group: 'Stato', key: 'modal', type: 'boolean', default: true},
  {group: 'Stato', key: 'disabled', type: 'boolean'},
  ...scaleControls(),
]

const state = useShowcaseState<Record<string, any>>('dropdown-menu', () => controlDefaults(controls))

const items = computed(() => itemSets[state.value.items as string] ?? itemSets.base!)

// content è un oggetto: lo compongo dai tre controlli di posizione.
const content = computed(() => ({
  side: state.value.side ?? 'bottom',
  align: state.value.align ?? 'start',
  sideOffset: state.value.sideOffset ?? 8,
}))

const codeExtra = computed(() => {
  const parts: string[] = []
  if (content.value.side !== 'bottom') parts.push(`side: '${content.value.side}'`)
  if (content.value.align !== 'center') parts.push(`align: '${content.value.align}'`)
  if (content.value.sideOffset !== 8) parts.push(`sideOffset: ${content.value.sideOffset}`)
  const attrs = [':items="items"']
  if (parts.length) attrs.push(`:content="{${parts.join(', ')}}"`)
  return attrs.join(' ')
})

// Tenuto aperto: controllato e non modale, così i due temi restano aperti insieme.
const pinned = computed(() => state.value.pinned ? {open: true, modal: false} : {})

// Le anteprime fisse: aperte, non modali, nella pagina (portal off) per
// ereditare il tema del pannello, e senza rubare il focus all'apertura.
const still = {
  open: true,
  modal: false,
  portal: false,
  // Shown open, side by side: dropdowns on a phone too, not a stack of sheets.
  sheet: false,
}

function stillContent(extra: Record<string, unknown> = {}) {
  return {side: 'bottom', align: 'start', sideOffset: 6, onOpenAutoFocus: (e: Event) => e.preventDefault(), ...extra} as any
}

// Il foglio su telefono: più scelte in una visita, e gli slot delle voci.
const columns = ref(new Set(['nome', 'stato']))
const columnCounts: Record<string, number> = {nome: 128, stato: 4, autore: 12, data: 31}
const columnItems = computed<DropdownMenuItem[][]>(() => [
  ['nome', 'stato', 'autore', 'data'].map(key => ({
    type: 'checkbox' as const,
    label: key[0]!.toUpperCase() + key.slice(1),
    slot: 'column' as const,
    count: columnCounts[key],
    checked: columns.value.has(key),
    onUpdateChecked: (on: boolean) => {
      const next = new Set(columns.value)
      if (on) next.add(key)
      else next.delete(key)
      columns.value = next
    },
  })),
  [
    {label: 'Mostra tutte', icon: 'i-ph-eye', keepOpen: true, onSelect: () => (columns.value = new Set(Object.keys(columnCounts)))},
    {label: 'Fatto', icon: 'i-ph-check'},
  ],
])
// Sul telefono «Fatto» è la spunta in testa al foglio: la voce non serve.
const columnSheetItems = computed(() => columnItems.value.map(group => group.filter(item => item.label !== 'Fatto')))

// Voci estese: readonly, indent, suffix, switch, caption, sheetIcon, e una
// voce che apre un modale con un campo.
const compact = ref(true)
const notify = ref(false)
const renameOpen = ref(false)
const renameField = useTemplateRef<HTMLElement>('renameField')
function rename() {
  // Nel tap: su iOS la tastiera sale solo così; il campo la prende a modale fermo.
  holdFocus()
  renameOpen.value = true
  focusInPlace(() => renameField.value?.querySelector('input'))
}
const extendedItems = computed<DropdownMenuItem[][]>(() => [
  [
    {label: 'mario@example.com', icon: 'i-ph-user', readonly: true, suffix: 'Pro'},
    {type: 'label', label: 'Solo da leggere: niente hover né select', caption: true},
  ],
  [
    {label: 'Licenze', icon: 'i-ph-key', suffix: '2 libere'},
    {label: 'Studio Rossi', indent: true, suffix: '3'},
    {label: 'Studio Bianchi', indent: true, suffix: '5'},
    {label: 'Esporta', icon: 'i-ph-export', sheetIcon: 'i-ph-export-fill', suffix: '.pdf'},
    {label: 'Rinomina…', icon: 'i-ph-pencil-simple', onSelect: rename},
  ],
  [
    {type: 'checkbox', switch: true, label: 'Vista compatta', icon: 'i-ph-rows', checked: compact.value, onUpdateChecked: (v: boolean) => (compact.value = v)},
    {type: 'checkbox', switch: true, label: 'Notifiche', icon: 'i-ph-bell', checked: notify.value, onUpdateChecked: (v: boolean) => (notify.value = v)},
  ],
])

const colorItems = computed<DropdownMenuItem[]>(() => colors.map(c => ({
  label: c, icon: 'i-ph-circle', color: c as any,
})))
</script>

<template>
  <ShowcasePage
      title="DropdownMenu"
      wraps="SDropdownMenu"
      description="UDropdownMenu con il tema di Stem: il pannello ha l'ombra, il bordo e gli angoli superellittici dei menu fluttuanti, le voci seguono la regola d'oro delle size e l'icona è alta quanto il testo."
  >
    <ShowcasePlayground v-model="state" tag="SDropdownMenu" :controls="controls" :code-extra="codeExtra">
      <template #default="{props}">
        <SDropdownMenu
            v-bind="{...props, ...pinned}"
            :items="items"
            :content="{...content, onOpenAutoFocus: (e: Event) => state.pinned && e.preventDefault()} as any"
            :portal="false"
        >
          <SButton label="Azioni" variant="subtle" color="secondary" :size="props.size as any" trailing-icon="i-ph-caret-down" :disabled="props.disabled as boolean"/>
        </SDropdownMenu>
      </template>
    </ShowcasePlayground>

    <ShowcaseSection
        title="Size"
        description="I menu aperti, uno per size, con le voci scelte sopra. Ogni voce è un controllo della scala: alla stessa size è alta come un button."
    >
      <ShowcaseStage body-class="flex flex-wrap items-start justify-center gap-x-6 gap-y-4 p-8">
        <div v-for="size in sizes" :key="size" class="flex h-[22rem] w-44 flex-col items-start gap-1">
          <span class="font-mono text-[11px] font-medium text-(--ui-text-muted)">{{ size }}</span>
          <SDropdownMenu
              v-bind="still"
              :items="items"
              :size="size as any"
              :arrow="state.arrow"
              :checked-icon="state.checkedIcon"
              :content="stillContent()"
          >
            <SButton :label="size.toUpperCase()" variant="subtle" color="secondary" :size="size as any" trailing-icon="i-ph-caret-down"/>
          </SDropdownMenu>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Colori delle voci"
        description="Il colore è di ogni voce (item.color), non del menu: tinge etichetta e icona."
    >
      <ShowcaseStage body-class="flex justify-center p-8">
        <div class="flex h-[19rem] flex-col items-start">
          <SDropdownMenu v-bind="still" :items="colorItems" :size="state.size" :content="stillContent()">
            <SButton label="Colori" variant="subtle" color="secondary" :size="state.size" trailing-icon="i-ph-caret-down"/>
          </SDropdownMenu>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Tipi di voce"
        description="Gruppi con label e scorciatoie, descrizioni, checkbox, sottomenu, link esterni e caricamento. Clicca per aprirli."
    >
      <ShowcaseStage>
        <SDropdownMenu
            v-for="(set, name) in itemSets"
            :key="name"
            :items="set"
            :size="state.size"
            :portal="false"
            :content="{align: 'start', sideOffset: 8}"
        >
          <SButton :label="name" variant="subtle" color="secondary" :size="state.size" trailing-icon="i-ph-caret-down"/>
        </SDropdownMenu>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Foglio su telefono"
        description="Sotto sm il menu è un foglio dal basso, con title e description in testa e la X per chiudere. keep-open lascia aperto il menu sulle checkbox (qui anche «Mostra tutte», con keepOpen sulla voce; «Fatto» chiude: sul telefono la voce non c'è, perché sheet-items dà al foglio voci sue e lì chiude la spunta in testa); un sottomenu entra come una vista, con la riga per tornare indietro; gli slot delle voci e content-top / content-bottom valgono nel foglio come nel dropdown. Stringi la finestra per vederlo."
    >
      <ShowcaseStage>
        <SDropdownMenu
            :items="columnItems"
            :sheet-items="columnSheetItems"
            :size="state.size"
            keep-open
            title="Colonne"
            description="Scegli quali colonne mostrare"
            :content="{align: 'start', sideOffset: 8}"
        >
          <SButton :label="`Colonne (${columns.size})`" variant="subtle" color="secondary" :size="state.size" trailing-icon="i-ph-caret-down"/>
          <template #content-top>
            <p class="px-(--s-px) py-1 text-sm text-(--ui-text-muted)">{{ columns.size }} di 4 visibili</p>
          </template>
          <template #column-trailing="{item}">
            <span class="text-(--ui-text-muted) tabular-nums">{{ (item as any).count }}</span>
          </template>
        </SDropdownMenu>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Voci estese"
        description="Oltre a quelle di Nuxt UI, nel dropdown e nel foglio: readonly (solo da leggere, non sbiadita), indent (rientrata sotto la voce prima), suffix (poche parole muted a fine riga), switch su una checkbox (si accende sul posto, il menu resta aperto), caption su una label (riga piccola sotto la voce prima; nel foglio è la sua descrizione), sheetIcon (l'icona della riga nel foglio). «Rinomina…» apre un modale: il foglio si chiude prima e il campo prende il focus."
    >
      <ShowcaseStage>
        <SDropdownMenu :items="extendedItems" :size="state.size" :content="{align: 'start', sideOffset: 8}">
          <SButton label="Voci estese" variant="subtle" color="secondary" :size="state.size" trailing-icon="i-ph-caret-down"/>
        </SDropdownMenu>
      </ShowcaseStage>
    </ShowcaseSection>
    <!-- Uno solo, fuori dai due pannelli (chiaro e scuro). -->
    <SModal v-model:open="renameOpen" title="Rinomina" :footer="false">
      <template #body>
        <div ref="renameField" class="p-4">
          <SInput model-value="Progetto Aurora" class="w-full"/>
        </div>
      </template>
    </SModal>

    <ShowcaseSection
        title="Posizione"
        description="content.side e content.align decidono dove si apre rispetto al trigger; arrow aggiunge la freccia."
    >
      <ShowcaseStage>
        <template v-for="side in ['bottom', 'top', 'right', 'left']" :key="side">
          <SDropdownMenu
              :items="itemSets.base"
              :size="state.size"
              :portal="false"
              arrow
              :content="{side: side as any, align: 'center', sideOffset: 4}"
          >
            <SButton :label="side" variant="subtle" color="secondary" :size="state.size"/>
          </SDropdownMenu>
        </template>
      </ShowcaseStage>
    </ShowcaseSection>
  </ShowcasePage>
</template>
