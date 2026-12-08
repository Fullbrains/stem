<script setup lang="ts">
import type {ShowcaseControl} from '~/utils/showcase-controls'

const presets = [{label: 'nessuno', value: undefined}, 'nav', 'results', 'log', 'settings']
const sizes = [{label: 'del preset', value: undefined}, 'xs', 'sm', 'md', 'lg', 'xl']
const spaces = [{label: 'del preset', value: undefined}, '0', '3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '-1', '+1', '+2']
const lineOptions = [{label: 'del preset', value: undefined}, '1', '2', '3', 'all']

const controls: ShowcaseControl[] = [
  {group: 'Preset', key: 'preset', type: 'select', options: presets, initial: 'nav'},

  {group: 'Scala', key: 'size', type: 'select', options: sizes},
  {group: 'Scala', key: 'space', type: 'select', options: spaces},
  {group: 'Scala', key: 'spaceY', label: 'space-y', type: 'select', options: spaces},
  {group: 'Scala', key: 'iconSize', label: 'icon-size', type: 'select', options: [{label: 'della size', value: undefined}, 'xs', 'sm', 'md', 'xl', '18px']},
  {group: 'Scala', key: 'roundness', type: 'select', options: [{label: 'della size', value: undefined}, 'xs', 'sm', 'md', 'lg', 'xl']},
  {group: 'Scala', key: 'touch', type: 'boolean'},

  {group: 'Testo', key: 'lines', type: 'select', options: lineOptions},
  {group: 'Testo', key: 'descriptionLines', label: 'description-lines', type: 'select', options: [{label: 'del preset', value: undefined}, '0', '1', '2', '3', 'all']},
  {group: 'Testo', key: 'strong', type: 'boolean'},
  {group: 'Testo', key: 'dimmed', type: 'boolean'},

  {group: 'Azioni', key: 'actions', type: 'select', options: [{label: 'del preset', value: undefined}, 'hover', 'always', 'none']},

  {group: 'Contenitore', key: 'separator', type: 'select', options: [{label: 'del preset', value: undefined}, 'between', 'every']},
  {group: 'Contenitore', key: 'band', type: 'boolean'},
  {group: 'Contenitore', key: 'center', type: 'boolean'},
  {group: 'Contenitore', key: 'square', type: 'boolean'},
  {group: 'Contenitore', key: 'metaBelow', label: 'meta-below', type: 'boolean'},
  {group: 'Contenitore', key: 'bleed', type: 'select', options: [{label: 'nessuno', value: undefined}, 'x', 'y', 'both', 'top', 'bottom']},
  {group: 'Contenitore', key: 'label', type: 'text', initial: 'Oggi', placeholder: 'nessuna'},
  {group: 'Contenitore', key: 'header', type: 'select', options: ['eyebrow', 'rule', 'title', 'pill'], default: 'eyebrow'},
  {group: 'Contenitore', key: 'collapsible', type: 'boolean'},
]

const state = useShowcaseState<Record<string, any>>('list', () => controlDefaults(controls))

const menu = [[
  {label: 'Rinomina', icon: 'i-ph-pencil-simple'},
  {label: 'Sposta in una pratica', icon: 'i-ph-folder'},
], [
  {label: 'Elimina', icon: 'i-ph-trash', color: 'error' as const},
]]

const chats = [
  {label: 'Responsabilità del vettore per ritardo nella consegna', description: 'Art. 1693 c.c. e convenzione CMR', icon: 'i-ph-chat-circle', meta: '10:42', to: '#', menu, active: true},
  {label: 'Clausola penale e riduzione ad equità', description: 'Art. 1384 c.c.', icon: 'i-ph-chat-circle', meta: 'ieri', to: '#', menu},
  {label: 'Usucapione di servitù di passaggio non apparente: orientamenti a confronto dopo le Sezioni Unite', description: 'Artt. 1061 e 1158 c.c.', icon: 'i-ph-magnifying-glass', meta: '3 dic', to: '#', menu},
  {label: 'Licenziamento per giusta causa', icon: 'i-ph-chat-circle', meta: '28 nov', to: '#', menu, loading: true},
]

const people = [
  {name: 'Giovanni Rauzino', aside: 'tu, titolare', email: 'g.rauzino@studiolegale.it', until: '24/01/2027', licence: 'Prova gratuita'},
  {name: 'Anna Neri', email: 'a.neri@studiolegale.it', until: 'Rinnovo 27/12/2026', licence: 'Standard'},
  {name: 'Mario Rossi', email: 'm.rossi@studiolegale.it', until: '04/01/2027', licence: 'Professional'},
]

const licences = [
  {label: 'Professional', avatar: {text: 'P'}, children: [
    {label: '365 giorni', description: '3 totali, 2 in uso — 588 €'},
    {label: '30 giorni', description: '1 totale, 1 in uso — 59 €'},
  ]},
  {label: 'Standard', avatar: {text: 'S'}, children: [
    {label: '365 giorni', description: '2 totali, 1 in uso — 348 €'},
    {label: '30 giorni', description: 'Nessuna', disabled: true},
  ]},
]

// A switch left off says nothing: the preset's own value stands.
function overPreset(props: Record<string, any>) {
  return Object.fromEntries(Object.entries(props).filter(([, value]) => value !== false))
}

const saved = ref(new Set(['a']))
const checked = ref(new Set(['Rossi vs Bianchi']))
function toggle(set: Set<string>, key: string) {
  set.has(key) ? set.delete(key) : set.add(key)
}
</script>

<template>
  <ShowcasePage
      title="List"
      description="Una lista sulla scala di Stem. La lista decide ciò che è uguale per tutte le righe (scala, righe di testo, azioni, linee); la riga porta solo il suo contenuto. SListRow è la riga standard, SListItem il posto vuoto per una riga propria, SBand la fascia."
  >
    <ShowcasePlayground v-model="state" tag="SList" :controls="controls">
      <template #default="{props}">
        <div class="w-[min(36rem,calc(100vw-7.5rem))]">
          <SList v-bind="overPreset(props)" :items="chats"/>
        </div>
      </template>
    </ShowcasePlayground>

    <ShowcaseSection
        title="Preset"
        description="Un nome per una combinazione che torna. Ogni prop scritta sulla lista sostituisce la sua parte."
    >
      <ShowcaseStage body-class="grid grid-cols-1 gap-10 p-8 lg:grid-cols-2 items-start">
        <SList preset="nav" label="nav" :items="chats"/>
        <SList preset="results" label="results" :items="chats"/>
        <SList preset="log" label="log" :items="chats"/>
        <div class="min-w-0 [--s-gutter:1rem] px-4">
          <SList preset="settings" label="settings" :count="chats.length" :items="chats"/>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Scala"
        description="size sposta testo, icona, spazio e raggio insieme; il padding di una riga è lo spazio della sua size, come una voce di menu."
    >
      <ShowcaseScale :items="['xs', 'sm', 'md', 'lg', 'xl']">
        <template #item="{item}">
          <SList class="w-64" :size="item as any" :items="chats.slice(0, 2)" description-lines="1"/>
        </template>
      </ShowcaseScale>
    </ShowcaseSection>

    <ShowcaseSection
        title="Righe di testo"
        description="lines: una riga sfuma a destra, due e tre troncano, all va a capo."
    >
      <ShowcaseScale :items="['1', '2', '3', 'all']">
        <template #item="{item}">
          <SList class="w-64" size="sm" :lines="item as any" :items="[chats[2]!]" description-lines="0"/>
        </template>
      </ShowcaseScale>
    </ShowcaseSection>

    <ShowcaseSection
        title="Azioni"
        description="hover: menu e #actions compaiono al passaggio, al posto del meta, e tornano per la tastiera. Un'azione con data-pinned è un dato della riga e resta (un segnalibro salvato). #trailing è sempre visibile."
    >
      <ShowcaseStage body-class="grid grid-cols-1 gap-10 p-8 lg:grid-cols-3 items-start">
        <SList v-for="mode in (['hover', 'always', 'none'] as const)" :key="mode" preset="nav" :actions="mode" :label="mode">
          <SListRow
              v-for="id in ['a', 'b']"
              :key="id"
              :label="id === 'a' ? 'Cass. civ., sez. III, n. 1234/2024' : 'Art. 2043 c.c.'"
              icon="i-ph-scales"
              meta="12 nov"
              to="#"
              :menu="menu"
          >
            <template #actions>
              <SButton
                  size="sm"
                  variant="ghost"
                  color="neutral"
                  rounded
                  square
                  :icon="saved.has(id) ? 'i-ph-bookmark-simple-fill' : 'i-ph-bookmark-simple'"
                  label="Segnalibro"
                  :data-pinned="saved.has(id) ? '' : undefined"
                  @click="toggle(saved, id)"
              />
            </template>
          </SListRow>
        </SList>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Sotto la riga"
        description="#below: qualsiasi cosa, da dove comincia il testo. Se sono altre righe sanno di essere un livello dentro, nessuna linea le separa dal padre e il blocco si illumina intero."
    >
      <ShowcaseStage body-class="grid grid-cols-1 gap-10 p-8 lg:grid-cols-2 items-start">
        <SList preset="nav" separator="between" label="Segnalibri" header="pill" collapsible>
          <SListRow label="Cass. civ., sez. un., n. 9479/2023" icon="i-ph-scales" aside="di Anna Neri" meta="oggi" to="#" :menu="menu">
            <template #badge>
              <SBadge size="xs" space-y="2xs" color="info" variant="subtle" label="Sentenza"/>
            </template>
            <template #below>
              <SListRow label="Massima 2 — clausole vessatorie" icon="i-ph-arrow-bend-down-right" to="#" :menu="menu"/>
              <SListRow label="«il giudice dell'esecuzione ha il potere di…»" icon="i-ph-arrow-bend-down-right" to="#" :menu="menu"/>
            </template>
          </SListRow>
          <SListRow label="Art. 1341 c.c." icon="i-ph-book-open" meta="ieri" to="#" :menu="menu">
            <template #below>
              <div class="px-(--s-list-px) pb-2">
                <SAlert color="neutral" variant="soft" size="sm" title="Nota" description="Da citare nella memoria per la clausola 7 del contratto."/>
              </div>
            </template>
          </SListRow>
          <SListRow label="Ricerca: usucapione servitù non apparente" icon="i-ph-magnifying-glass" meta="3 dic" to="#" :menu="menu"/>
        </SList>

        <div class="min-w-0 [--s-gutter:1rem] px-4">
          <SList preset="settings" label="Licenze" :count="6" :items="licences">
            <template #item="{item}">
              <SListRow :label="item.label" :avatar="item.avatar">
                <template #below>
                  <SList preset="settings" :band="false" class="pb-1">
                    <SListRow v-for="row in item.children" :key="row.label" v-bind="row">
                      <template v-if="!row.disabled" #actions>
                        <SButton size="sm" label="Acquista"/>
                      </template>
                    </SListRow>
                  </SList>
                </template>
              </SListRow>
            </template>
          </SList>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Nella pagina"
        description="gutter: da bordo a bordo attraverso la gronda (--s-gutter), le righe allineate a ciò che la pagina mette sulla gronda, senza il fondo della fascia. bleed: tirata indietro dello spazio delle sue righe, così il testo si allinea al testo intorno. nested: una riga un livello dentro, accanto al padre nei dati piatti."
    >
      <ShowcaseStage body-class="grid grid-cols-1 gap-10 p-8 lg:grid-cols-3 items-start">
        <div class="min-w-0 rounded-lg border border-(--ui-border) py-2 [--s-gutter:1.25rem] px-5">
          <p class="pb-2 text-sm text-(--ui-text-muted)">gutter</p>
          <SList preset="nav" gutter :items="chats.slice(0, 3)"/>
        </div>
        <div class="min-w-0">
          <p class="pb-3 text-sm text-(--ui-text-muted)">bleed="x": il testo delle righe sotto questa riga di testo, il lavaggio nel margine.</p>
          <SList preset="nav" bleed="x" :items="chats.slice(0, 3).map(chat => ({...chat, icon: undefined, active: false}))"/>
        </div>
        <SList preset="log" label="nested">
          <SListRow label="Cerca «responsabilità del vettore»" icon="i-ph-magnifying-glass" meta="12 risultati"/>
          <SListRow nested label="Apre Cass. civ., sez. III, n. 1234/2024" icon="i-ph-arrow-bend-down-right"/>
          <SListRow nested label="Apre l'art. 1693 c.c." icon="i-ph-arrow-bend-down-right"/>
          <SListRow label="Scrive la risposta" icon="i-ph-pencil-simple" loading/>
        </SList>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Sopra il titolo"
        description="#eyebrow: una riga sopra la label, per i badge e la provenienza. tinted mette una riga in evidenza."
    >
      <ShowcaseStage body-class="p-8">
        <SList preset="results" class="w-full max-w-2xl">
          <SListRow
              v-for="(row, i) in chats.slice(0, 3)"
              :key="row.label"
              :label="row.label"
              description="In tema di trasporto di cose, il vettore risponde della perdita e dell'avaria delle cose consegnategli dal momento in cui le riceve a quello in cui le riconsegna al destinatario, se non prova che la perdita o l'avaria è derivata da caso fortuito."
              to="#"
              :tinted="i === 0"
          >
            <template #eyebrow>
              <SBadge v-if="i === 0" size="xs" space-y="2xs" color="info" variant="soft" label="Miglior risultato"/>
              <SBadge size="xs" space-y="2xs" color="neutral" variant="subtle" label="Sentenza"/>
              <span class="truncate">Cassazione civile, sez. III</span>
            </template>
            <template #actions>
              <SButton size="sm" variant="ghost" color="neutral" rounded square icon="i-ph-bookmark-simple" label="Segnalibro"/>
            </template>
          </SListRow>
        </SList>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Riga propria e colonne"
        description="SListItem dà spazio, linea e colonne; il contenuto è di chi la usa. columns è dichiarato una volta: intestazione e righe lo condividono. Senza valore, lo schema è --s-list-columns scritto per classe, e cambia con la larghezza."
    >
      <ShowcaseStage body-class="p-8">
        <div class="w-full min-w-0 [--s-gutter:1.5rem] px-6">
          <SList
              preset="settings"
              label="Persone"
              :count="people.length"
              columns
              class="[--s-list-columns:minmax(0,1fr)_auto_auto] md:[--s-list-columns:minmax(0,1fr)_11rem_10rem_1.75rem]"
          >
            <template #header><span class="max-md:hidden">Scadenza</span></template>
            <SListItem v-for="person in people" :key="person.email">
              <span class="flex min-w-0 items-center gap-3">
                <UAvatar :alt="person.name" size="md"/>
                <span class="flex min-w-0 flex-col">
                  <span class="truncate"><span class="font-semibold">{{ person.name }}</span><span v-if="person.aside" class="text-(--ui-text-muted)"> — {{ person.aside }}</span></span>
                  <span class="truncate text-xs text-(--ui-text-muted)">{{ person.email }}</span>
                </span>
              </span>
              <span class="text-(--ui-text-muted) max-md:hidden">{{ person.until }}</span>
              <SButton size="sm" variant="soft" color="neutral" rounded caret :label="person.licence"/>
              <SButton size="sm" variant="soft" color="neutral" rounded square icon="i-ph-list" label="Menu"/>
            </SListItem>
          </SList>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Righe che si spuntano, righe pulsante"
        description="Un click senza to fa della riga un pulsante. checked tiene il posto del segno a destra."
    >
      <ShowcaseStage body-class="p-8">
        <SList preset="nav" class="w-72">
          <SListRow
              v-for="name in ['Rossi vs Bianchi', 'Eredità Verdi', 'Condominio via Roma 12']"
              :key="name"
              :label="name"
              icon="i-ph-folder"
              :checked="checked.has(name)"
              @click="toggle(checked, name)"
          />
        </SList>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Band"
        description="La fascia da sola, per ciò che non è una lista. Attraversa la gronda della pagina (--s-gutter) e rimette il contenuto su di essa."
    >
      <ShowcaseStage body-class="p-8">
        <div class="w-full min-w-0 [--s-gutter:1.5rem] px-6">
          <SBand class="flex flex-col gap-0.5 py-4">
            <span class="text-2xl font-semibold tabular-nums">588,00 €</span>
            <span class="text-sm text-(--ui-text-muted)">Prossimo addebito il 24 gennaio 2027</span>
          </SBand>
        </div>
      </ShowcaseStage>
    </ShowcaseSection>
  </ShowcasePage>
</template>
