<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { KIcon, useUiStore } from '@kris/editor'
import { api, STATUS, addDays, dayLabel, plural } from '../api'
import BookingDetail from '../components/BookingDetail.vue'
import ReviewDialog from '../components/ReviewDialog.vue'
import NewBooking from '../components/NewBooking.vue'
import ExportDialog from '../components/ExportDialog.vue'

/** La schermata di arrivo: le prenotazioni di un giorno (oggi, o ?date=…). */
const props = defineProps({ query: { type: Object, default: () => ({}) } })
const ui = useUiStore()
const go = inject('pz-go')
const actions = inject('pz-actions')

const data = ref(null)
const error = ref('')
const modal = ref(props.query.new ? 'new' : null) // 'review' | 'detail' | 'new' | 'csv'
const selected = ref(null)
const busy = ref(null)

const date = computed(() => (/^\d{4}-\d{2}-\d{2}$/.test(props.query.date || '') ? props.query.date : ''))
const heading = computed(() => {
  if (!data.value) return ''
  const label = dayLabel(data.value.date)
  return data.value.date === data.value.today ? `Oggi, ${label}` : label.charAt(0).toUpperCase() + label.slice(1)
})

async function load() {
  error.value = ''
  try {
    data.value = await api.get('bookings-day', date.value ? { date: date.value } : {})
  } catch (e) {
    error.value = e.message
  }
}
watch(date, load, { immediate: true })

actions.value = [
  { label: 'Esporta CSV', run: () => (modal.value = 'csv') },
  { label: 'Nuova prenotazione', icon: 'plus', primary: true, run: () => (modal.value = 'new') },
]
onBeforeUnmount(() => (actions.value = []))

function shift(n) {
  go('', { date: addDays(data.value.date, n) })
}

function open(row) {
  selected.value = row.id
  modal.value = 'detail'
}

async function quick(row, status, message) {
  busy.value = row.id
  try {
    const r = await api.post('bookings-status', { id: row.id, status })
    ui.toast(message + (r.email === false ? ' L’email non è partita: riprova dal dettaglio.' : ''))
    await load()
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = null
  }
}

function changed(text) {
  if (text) ui.toast(text)
  load()
}
</script>

<template>
  <div class="pz-body">
    <div v-if="error" class="alert alert-error" role="alert"><KIcon name="warning" /><p>{{ error }}</p></div>
    <template v-if="data">
      <div class="pz-daybar">
        <button type="button" class="pz-icon-btn" aria-label="Giorno precedente" @click="shift(-1)"><KIcon name="back" /></button>
        <h2 class="pz-h2">{{ heading }}</h2>
        <button type="button" class="pz-icon-btn pz-flip" aria-label="Giorno successivo" @click="shift(1)"><KIcon name="back" /></button>
        <span class="muted">{{ plural(data.count, 'prenotazione', 'prenotazioni') }} · {{ plural(data.people, 'persona', 'persone') }}</span>
        <span class="pz-spacer"></span>
        <button v-if="data.date !== data.today" type="button" class="btn btn-white btn-small" @click="go('')">Oggi</button>
        <button type="button" class="btn btn-white" @click="go('calendario', { month: data.date.slice(0, 7) })"><KIcon name="calendar" />Calendario</button>
      </div>

      <button v-if="data.pending.count" type="button" class="pz-banner" @click="modal = 'review'">
        <span class="pz-dot" aria-hidden="true"></span>
        <span class="pz-banner-text"
          ><strong>{{ plural(data.pending.count, 'richiesta da approvare', 'richieste da approvare') }}</strong>
          <span class="muted"> · la prima per {{ data.pending.first }}</span></span
        >
        <span class="pz-banner-cta">Rivedi</span>
      </button>

      <p v-if="!data.day.open" class="pz-note">
        {{ data.day.reason === 'rest' ? 'Giorno di riposo.' : data.day.reason === 'manual' ? 'Giorno chiuso da te.' : 'Giorno in chiusura.' }}
        {{ data.day.message }} Le prenotazioni già fatte restano qui sotto.
      </p>

      <section class="pz-card pz-table-card" aria-label="Prenotazioni del giorno">
        <p v-if="!data.rows.length" class="pz-empty">Nessuna prenotazione in questo giorno.</p>
        <table v-else class="pz-table">
          <thead>
            <tr><th class="pz-c-time">Ora</th><th>Nome</th><th class="pz-c-num">Persone</th><th>Telefono</th><th>Stato</th><th class="pz-c-act"><span class="sr-only">Azioni</span></th></tr>
          </thead>
          <tbody>
            <tr v-for="r in data.rows" :key="r.id" :class="{ 'is-dim': r.status === 'cancelled' || r.status === 'rejected' }">
              <td class="mono pz-strong">{{ r.time }}</td>
              <td>
                <button type="button" class="pz-link" @click="open(r)">{{ r.name }}</button>
                <span v-if="r.email_failed" class="pz-sub pz-danger"><KIcon name="warning" />Email non partita</span>
                <span v-if="r.notes" class="pz-sub">{{ r.notes }}</span>
              </td>
              <td class="mono">{{ r.people }}</td>
              <td class="mono pz-small"><a v-if="r.phone" :href="`tel:${r.phone.replace(/\s/g, '')}`">{{ r.phone }}</a></td>
              <td><span class="pz-status" :class="`is-${STATUS[r.status]?.tone}`">{{ STATUS[r.status]?.label }}</span></td>
              <td class="pz-c-act">
                <button v-if="r.status === 'confirmed'" type="button" class="btn btn-white btn-small" :disabled="busy === r.id" @click="quick(r, 'arrived', `${r.name}: arrivati.`)">Arrivati</button>
                <button v-else-if="r.status === 'pending'" type="button" class="btn btn-primary btn-small" :disabled="busy === r.id" @click="quick(r, 'confirmed', `${r.name}: prenotazione confermata.`)">Accetta</button>
                <button v-else-if="r.status === 'arrived' || r.status === 'noshow'" type="button" class="btn pz-ghost btn-small" :disabled="busy === r.id" @click="quick(r, 'confirmed', `${r.name}: di nuovo confermata.`)">Ripristina</button>
                <button type="button" class="btn btn-white btn-small" :aria-label="`Gestisci la prenotazione di ${r.name}`" @click="open(r)">Gestisci</button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
    <p v-else-if="!error" class="muted">Carico…</p>

    <ReviewDialog v-if="modal === 'review'" @close="modal = null" @changed="load" />
    <BookingDetail v-if="modal === 'detail'" :id="selected" @close="modal = null" @changed="changed" @review="modal = 'review'" />
    <NewBooking v-if="modal === 'new'" :date="data?.date" @close="modal = null" @saved="changed" />
    <ExportDialog v-if="modal === 'csv'" :date="data?.date" @close="modal = null" />
  </div>
</template>
