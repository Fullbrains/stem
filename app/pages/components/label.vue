<script setup lang="ts">
import type {LabelColor, LabelSize} from '../../../src/components/SLabel.vue'
import type {ShowcaseControl} from '~/utils/showcase-controls'

const colors: LabelColor[] = ['muted', 'primary', 'info', 'success', 'warning', 'danger']
const sizes: LabelSize[] = ['xs', 'sm', 'md', 'lg']

const icons = [
  {label: 'calendar-blank', value: 'i-ph-calendar-blank'},
  {label: 'timer', value: 'i-ph-timer'},
  {label: 'user-circle', value: 'i-ph-user-circle'},
  {label: 'nessuna', value: undefined},
]

const controls: ShowcaseControl[] = [
  {group: 'Aspetto', key: 'icon', type: 'select', options: icons, default: 'i-ph-calendar-blank'},
  {group: 'Aspetto', key: 'color', type: 'select', options: [{label: 'del contenitore', value: undefined}, ...colors]},
  {group: 'Aspetto', key: 'size', type: 'select', options: sizes, default: 'xs'},
  {group: 'Aspetto', key: 'iconSize', label: 'icon-size', type: 'select', options: [{label: 'da size', value: undefined}, 'xs', 'sm', 'md', 'lg', 'xl']},
  {group: 'Aspetto', key: 'trailing', type: 'boolean'},
  {group: 'Aspetto', key: 'wrap', type: 'boolean'},

  {group: 'Demo', key: 'label', label: 'testo', type: 'text', initial: '27 novembre'},
]

const state = useShowcaseState<Record<string, any>>('label', () => controlDefaults(controls))

const current = computed(() => {
  const out: Record<string, unknown> = {}
  for (const c of controls) {
    if (c.prop === false) continue
    const v = state.value[c.key]
    if (v !== undefined && v !== '') out[c.key] = v
  }
  return out
})

const items = [
  [{label: 'Riunione settimanale', slot: 'meeting'}],
  [{label: 'Revisione', slot: 'meeting'}],
]
</script>

<template>
  <ShowcasePage
      title="Label"
      description="Un'icona e un testo sulla scala: una data, una durata, un conteggio. È uno span, quindi sta dentro un bottone o una voce di menu. SHint è un SLabel: un paragrafo che va a capo, in un colore con la sua icona."
  >
    <ShowcasePlayground v-model="state" tag="SLabel" :controls="controls">
      <template #default="{props}">
        <SLabel v-bind="props"/>
      </template>
    </ShowcasePlayground>

    <ShowcaseSection
        title="Size"
        description="Testo, icona e gap della size; la riga è alta quanto l'icona della size."
    >
      <ShowcaseScale :items="sizes">
        <template #item="{item}">
          <SLabel v-bind="current" :size="item as LabelSize"/>
        </template>
      </ShowcaseScale>
    </ShowcaseSection>

    <ShowcaseSection
        title="Color"
        description="Senza color prende il colore del contenitore; con un colore, quello di SHint."
    >
      <ShowcaseStage body-class="flex flex-wrap items-center gap-6 p-8">
        <SLabel v-for="c in colors" :key="c" v-bind="current" :color="c" :label="c"/>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="Nel contesto"
        description="Dentro un bottone e nelle voci di un menu, dove un paragrafo non può stare."
    >
      <ShowcaseStage body-class="flex items-start gap-8 p-8">
        <SButton variant="subtle" color="secondary" size="sm">
          <span class="flex flex-col items-start gap-1 py-1 text-left">
            <span class="font-semibold">Riunione settimanale</span>
            <span class="flex gap-3 text-(--ui-text-muted)">
              <SLabel icon="i-ph-calendar-blank" label="27 novembre"/>
              <SLabel icon="i-ph-timer" label="45 min"/>
            </span>
          </span>
        </SButton>
        <SDropdownMenu :items="items" :sheet="false">
          <SButton label="Apri il menu" variant="subtle" color="secondary" size="sm" caret/>
          <template #meeting-label="{item}">
            <span class="flex flex-col gap-0.5">
              <span>{{ item.label }}</span>
              <span class="flex gap-3 text-(--ui-text-muted)">
                <SLabel icon="i-ph-calendar-blank" label="27 novembre"/>
                <SLabel icon="i-ph-timer" label="45 min"/>
              </span>
            </span>
          </template>
        </SDropdownMenu>
      </ShowcaseStage>
    </ShowcaseSection>
  </ShowcasePage>
</template>
