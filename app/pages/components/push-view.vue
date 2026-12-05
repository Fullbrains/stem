<script setup lang="ts">
// Le viste dell'esempio: contenuto qualsiasi, non voci di menu.
const path = ref<string[]>([])
const titles: Record<string, string> = {account: 'Account', password: 'Password', notifiche: 'Notifiche'}
const title = computed(() => titles[path.value.at(-1) ?? ''])

const email = ref(true)
const push = ref(false)

const links = [
  {label: 'radice', to: []},
  {label: 'account', to: ['account']},
  {label: 'account / password', to: ['account', 'password']},
  {label: 'notifiche', to: ['notifiche']},
]

const sheetOpen = ref(false)
const sheetPath = ref<string[]>([])
watch(sheetOpen, now => now && (sheetPath.value = []))
</script>

<template>
  <ShowcasePage
      title="PushView"
      description="Viste che si spingono una sull'altra, come la navigazione di iOS: la nuova entra da destra, la vecchia esce a sinistra, e il riquadro passa dall'altezza dell'una a quella dell'altra. Ogni vista è uno slot con contenuto qualsiasi; si naviga con il path."
  >
    <ShowcaseSection
        title="Path e link"
        description="v-model:path è l'elenco delle viste spinte, per nome; vuoto è la radice. Dentro una vista push e back arrivano dai parametri dello slot; da fuori basta impostare il path, anche di più passi insieme."
    >
      <ShowcaseStage body-class="flex flex-col items-center gap-4 p-8">
        <div class="flex flex-wrap justify-center gap-2">
          <SButton
              v-for="link in links"
              :key="link.label"
              :label="link.label"
              size="sm"
              :variant="path.join('/') === link.to.join('/') ? 'solid' : 'subtle'"
              color="secondary"
              @click="path = link.to"
          />
        </div>
        <div class="w-80 overflow-hidden rounded-2xl bg-(--ui-bg) shadow-sm ring-1 ring-(--ui-border)">
          <SPushView v-model:path="path" :title="title">
            <template #default="{push: go}">
              <div class="flex flex-col gap-3 p-4">
                <p class="text-base font-semibold">Impostazioni</p>
                <p class="text-sm text-(--ui-text-muted)">La radice: una vista come le altre, senza pulsante indietro.</p>
                <SButton label="Account" icon="i-ph-user" trailing-icon="i-ph-caret-right" variant="subtle" color="secondary" @click="go('account')"/>
                <SButton label="Notifiche" icon="i-ph-bell" trailing-icon="i-ph-caret-right" variant="subtle" color="secondary" @click="go('notifiche')"/>
              </div>
            </template>
            <template #account="{push: go}">
              <div class="flex flex-col gap-3 p-4">
                <SInput model-value="Mario Rossi" placeholder="Nome"/>
                <SInput model-value="mario@example.com" placeholder="Email"/>
                <SButton label="Cambia password" variant="subtle" color="secondary" trailing-icon="i-ph-caret-right" @click="go('password')"/>
              </div>
            </template>
            <template #password="{back, reset}">
              <div class="flex flex-col gap-3 p-4">
                <SInput type="password" placeholder="Nuova password"/>
                <div class="flex gap-2">
                  <SButton label="Salva" @click="back"/>
                  <SButton label="Torna all'inizio" variant="subtle" color="secondary" @click="reset"/>
                </div>
              </div>
            </template>
            <template #notifiche>
              <div class="flex flex-col gap-4 p-4">
                <SSwitch v-model="email" label="Email"/>
                <SSwitch v-model="push" label="Push"/>
                <p class="text-sm text-(--ui-text-muted)">Una vista più bassa: il riquadro si accorcia.</p>
              </div>
            </template>
          </SPushView>
        </div>
        <span class="font-mono text-[11px] text-(--ui-text-muted)">path: [{{ path.map(p => `'${p}'`).join(', ') }}]</span>
      </ShowcaseStage>
    </ShowcaseSection>

    <ShowcaseSection
        title="In un modal"
        description="Dentro SModal (un foglio dal basso su telefono) l'altezza del foglio segue la vista. ui.head lascia posto alla X sulla riga del pulsante indietro."
    >
      <ShowcaseStage>
        <SButton label="Apri" variant="subtle" color="secondary" @click="sheetOpen = true"/>
        <SModal v-model:open="sheetOpen" :header="false" :footer="false" :ui="{body: 'p-0 sm:p-0'}">
          <template #body>
            <div class="pointer-events-none sticky top-0 z-10 -mb-11 flex justify-end p-2">
              <SCloseButton class="pointer-events-auto" @click="sheetOpen = false"/>
            </div>
            <SPushView v-model:path="sheetPath" :title="sheetPath.at(-1) === 'dettagli' ? 'Dettagli' : 'Condividi'" :ui="{head: 'pe-14'}">
              <template #default="{push: go}">
                <div class="flex flex-col gap-3 p-4 pt-12">
                  <p class="text-base font-semibold">Progetto Aurora</p>
                  <SButton label="Dettagli" variant="subtle" color="secondary" trailing-icon="i-ph-caret-right" @click="go('dettagli')"/>
                  <SButton label="Condividi" variant="subtle" color="secondary" trailing-icon="i-ph-caret-right" @click="go('condividi')"/>
                </div>
              </template>
              <template #dettagli>
                <div class="flex flex-col gap-2 p-4 text-sm text-(--ui-text-muted)">
                  <p>Creato il 3 marzo da Mario Rossi.</p>
                  <p>12 documenti, 3 cartelle.</p>
                  <p>Ultima modifica ieri alle 18:40.</p>
                  <p>Visibile a tutto il gruppo.</p>
                </div>
              </template>
              <template #condividi>
                <div class="flex flex-col gap-3 p-4">
                  <SInput placeholder="Email"/>
                  <SButton label="Invita"/>
                </div>
              </template>
            </SPushView>
          </template>
        </SModal>
      </ShowcaseStage>
    </ShowcaseSection>
  </ShowcasePage>
</template>
