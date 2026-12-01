<script setup>
import { computed, provide, shallowRef } from 'vue'
import { KIcon } from '@kris/editor'
import Bookings from './views/Bookings.vue'
import MonthCalendar from './views/MonthCalendar.vue'
import Availability from './views/Availability.vue'
import Emails from './views/Emails.vue'
import Settings from './views/Settings.vue'

/**
 * Il pannello delle prenotazioni a schermo intero (#/app/prenotazioni/…). L'indirizzo dopo
 * il nome del plugin sceglie la scheda: '' e 'calendario' (Prenotazioni), 'disponibilita',
 * 'email', 'impostazioni'. Le azioni in alto a destra le mette la scheda aperta.
 */
const props = defineProps({
  plugin: { type: Object, required: true },
  view: { type: String, default: '' },
  path: { type: String, default: '' },
  query: { type: Object, default: () => ({}) },
  go: { type: Function, required: true },
})

const TABS = [
  { key: '', label: 'Prenotazioni' },
  { key: 'disponibilita', label: 'Disponibilità' },
  { key: 'email', label: 'Email' },
  { key: 'impostazioni', label: 'Impostazioni' },
]
const section = computed(() => props.path.split('/')[0] || '')
const tab = computed(() => (section.value === 'calendario' ? '' : TABS.some((t) => t.key === section.value) ? section.value : ''))
const current = computed(() => ({ '': section.value === 'calendario' ? MonthCalendar : Bookings, disponibilita: Availability, email: Emails, impostazioni: Settings })[tab.value])

/** Le azioni della barra in alto: [{ label, icon, primary, run }] */
const actions = shallowRef([])
provide('pz-actions', actions)
provide('pz-go', (p, q) => props.go(p, q))
</script>

<template>
  <div class="pz">
    <header class="pz-head">
      <a class="btn btn-white" href="#/"><KIcon name="back" />Torna all'editor</a>
      <h1 class="pz-title">Prenotazioni</h1>
      <div class="pz-head-actions">
        <button v-for="a in actions" :key="a.label" type="button" class="btn" :class="a.primary ? 'btn-primary' : 'pz-ghost'" @click="a.run()">
          <KIcon v-if="a.icon" :name="a.icon" />{{ a.label }}
        </button>
      </div>
    </header>
    <nav class="pz-tabs" aria-label="Sezioni">
      <a
        v-for="t in TABS"
        :key="t.key"
        :href="`#/app/prenotazioni${t.key ? '/' + t.key : ''}`"
        :class="{ 'is-on': tab === t.key }"
        :aria-current="tab === t.key ? 'page' : undefined"
        @click.prevent="props.go(t.key)"
        >{{ t.label }}</a
      >
    </nav>
    <component :is="current" :key="tab" :query="props.query" />
  </div>
</template>
