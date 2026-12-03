<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { KIcon, useUiStore } from '@kris/editor'
import { api, EMAILS, STATUS, dayLabel } from '../api'
import Modal from './Modal.vue'
import TimeSelect from './TimeSelect.vue'

/** Il dettaglio di una prenotazione, nel pannello da destra. */
const props = defineProps({ id: { type: Number, required: true } })
const emit = defineEmits(['close', 'changed', 'review'])
const ui = useUiStore()

const b = ref(null)
const form = ref({ people: 0, date: '', time: '', internal_notes: '' })
const saving = ref(false)
const cancelOpen = ref(false)
const cancelForm = ref({ send: true, reason: '' })

async function load() {
  try {
    b.value = await api.get('bookings-get', { id: props.id })
    form.value = { people: b.value.people, date: b.value.date, time: b.value.time, internal_notes: b.value.internal_notes }
  } catch (e) {
    ui.toast(e.message)
    emit('close')
  }
}
onMounted(load)

const editable = computed(() => b.value && ['pending', 'confirmed'].includes(b.value.status))
/** Com'è finita una prenotazione annullata o rifiutata: chi, quando e perché. */
const outcome = computed(() => {
  if (!['cancelled', 'rejected'].includes(b.value?.status)) return null
  const h = b.value.history.findLast((x) => /^(Annullata|Rifiutata)/.test(x.what))
  return h && { what: b.value.reason ? h.what.replace(`: ${b.value.reason}`, '') : h.what, when: when(h.at), by: h.by }
})
/** «3 dicembre, 16:42» da «2026-12-03 16:42» */
const when = (at) => `${dayLabel(at.slice(0, 10)).replace(/^\S+ /, '')}, ${at.slice(11)}`
const canCancel = computed(() => b.value && ['pending', 'confirmed', 'arrived'].includes(b.value.status))
const moved = computed(() => b.value && (form.value.date !== b.value.date || form.value.time !== b.value.time || Number(form.value.people) !== b.value.people))
const dirty = computed(() => b.value && (moved.value || form.value.internal_notes !== b.value.internal_notes))

async function save() {
  saving.value = true
  try {
    const r = await api.post('bookings-update', { id: props.id, ...form.value, people: Number(form.value.people) })
    let text = 'Modifiche salvate.'
    if (r.email === true) text += ' Il cliente riceve la nuova conferma.'
    if (r.email === false) text += ' La nuova conferma non è partita.'
    if (r.warning) text += ' ' + r.warning
    emit('changed', text)
    emit('close')
  } catch (e) {
    ui.toast(e.message)
  } finally {
    saving.value = false
  }
}

async function setStatus(status, message, extra = {}) {
  saving.value = true
  try {
    const r = await api.post('bookings-status', { id: props.id, status, ...extra })
    emit('changed', message + (r.email === false ? ' L’email non è partita.' : ''))
    emit('close')
  } catch (e) {
    ui.toast(e.message)
  } finally {
    saving.value = false
  }
}

async function confirmCancel() {
  const people = b.value.people
  const time = b.value.time
  await setStatus('cancelled', `Prenotazione annullata. ${people} ${people === 1 ? 'posto' : 'posti'} di nuovo liberi alle ${time}.`, {
    send_email: cancelForm.value.send && !!b.value.email,
    reason: cancelForm.value.reason,
  })
}

async function resend() {
  try {
    const r = await api.post('bookings-resend', { id: props.id })
    ui.toast(r.email ? 'Email inviata di nuovo.' : 'L’email non è partita neanche stavolta: controlla l’indirizzo o l’hosting.')
    await load()
    emit('changed')
  } catch (e) {
    ui.toast(e.message)
  }
}

watch(
  () => form.value.date,
  (d, old) => {
    if (old && d !== old) form.value.time = ''
  }
)
</script>

<template>
  <Modal v-if="b && !cancelOpen" :title="b.name" drawer width="460px" @close="emit('close')">
    <template #subtitle>
      <p class="muted pz-m0">{{ STATUS[b.status]?.label }} · <span class="mono">{{ b.code }}</span> · {{ b.source === 'panel' ? 'dal pannello' : 'dal sito' }}</p>
    </template>
    <div v-if="outcome" class="pz-note pz-outcome">
      <span class="pz-strong">{{ outcome.what }}</span>
      <span>{{ outcome.when }}<template v-if="outcome.by"> · {{ outcome.by }}</template></span>
      <span>{{ b.reason ? `Motivo: ${b.reason}` : 'Nessun motivo indicato' }}</span>
    </div>
    <div class="pz-contacts">
      <a v-if="b.phone" :href="`tel:${b.phone.replace(/\s/g, '')}`">{{ b.phone }}</a>
      <a v-if="b.email" :href="`mailto:${b.email}`">{{ b.email }}</a>
      <span v-if="b.notes" class="muted">«{{ b.notes }}»</span>
    </div>
    <div v-if="b.email_failed" class="pz-alert pz-alert-danger">
      <span>L'ultima email al cliente non è partita.</span>
      <button type="button" class="btn btn-white btn-small" @click="resend">Riprova l'invio</button>
    </div>
    <div class="pz-grid3">
      <label class="field-label">Persone<input v-model="form.people" class="input" type="number" min="1" :disabled="!editable" /></label>
      <label class="field-label">Data<input v-model="form.date" class="input" type="date" :disabled="!editable" /></label>
      <TimeSelect v-model="form.time" :date="form.date" :people="Number(form.people)" :exclude="b.id" :current="b.date === form.date ? b.time : ''" :disabled="!editable" />
    </div>
    <p v-if="editable" class="muted pz-small pz-m0">Se cambi data, ora o persone il cliente riceve una nuova conferma.</p>
    <div v-if="b.status === 'confirmed'" class="pz-row-btns">
      <button type="button" class="btn btn-primary" :disabled="saving" @click="setStatus('arrived', `${b.name}: arrivati.`)">Segna come arrivati</button>
      <button type="button" class="btn btn-white" :disabled="saving" @click="setStatus('noshow', `${b.name}: non presentati.`)">Non presentati</button>
    </div>
    <div v-else-if="b.status === 'pending'" class="pz-row-btns">
      <button type="button" class="btn btn-primary" :disabled="saving" @click="setStatus('confirmed', 'Prenotazione confermata. Il cliente riceve l’email.')">Accetta</button>
      <button type="button" class="btn btn-white" @click="emit('review')">Rifiuta…</button>
    </div>
    <div v-else-if="b.status === 'arrived' || b.status === 'noshow'" class="pz-row-btns">
      <button type="button" class="btn btn-white" :disabled="saving" @click="setStatus('confirmed', `${b.name}: di nuovo confermata.`)">Torna a confermata</button>
    </div>
    <label class="field-label">Note interne<textarea v-model="form.internal_notes" class="input" rows="2" placeholder="Le vede solo chi usa il pannello"></textarea></label>
    <div v-if="b.emails.length" class="pz-sent">
      <span class="pz-strong pz-small">Email al cliente</span>
      <details v-for="(m, i) in b.emails" :key="'m' + i" class="pz-history">
        <summary :class="{ 'pz-danger': !m.ok }">{{ EMAILS[m.type] || m.type }} · {{ when(m.at) }}{{ m.ok ? '' : ' · non partita' }}</summary>
        <div class="pz-sent-body">
          <span class="muted pz-small">A {{ m.to }}</span>
          <template v-if="m.text"><span class="pz-strong">{{ m.subject }}</span><span class="pz-sent-text">{{ m.text.trim() }}</span></template>
          <span v-else class="muted">Il testo si conserva solo per le email inviate dalla versione 1.1.2.</span>
        </div>
      </details>
    </div>
    <details class="pz-history">
      <summary>Cronologia</summary>
      <ul>
        <li v-if="b.terms_version">Condizioni accettate: versione {{ b.terms_version }}</li>
        <li v-for="(h, i) in b.history" :key="'h' + i"><span class="mono">{{ h.at }}</span><span>{{ h.what }}<template v-if="h.by"> · {{ h.by }}</template></span></li>
      </ul>
    </details>
    <template #foot>
      <button v-if="canCancel" type="button" class="btn pz-ghost pz-danger" @click="cancelOpen = true">Annulla prenotazione</button>
      <span class="pz-spacer"></span>
      <button type="button" class="btn btn-primary" :disabled="!dirty || saving || (editable && !form.time)" @click="save">Salva le modifiche</button>
    </template>
  </Modal>

  <Modal v-if="b && cancelOpen" :title="`Annullare la prenotazione di ${b.name}?`" alert width="460px" @close="cancelOpen = false">
    <p class="pz-m0">
      {{ b.people === 1 ? 'Il posto' : `I ${b.people} posti` }} delle {{ b.time }} di {{ dayLabel(b.date) }} tornano prenotabili sul sito. Non si può tornare indietro:
      per ripristinarla dovrai crearne una nuova.
    </p>
    <label v-if="b.email" class="pz-check"><input v-model="cancelForm.send" type="checkbox" /> <span>Invia l'email «Annullata» a {{ b.email }}</span></label>
    <label class="field-label">Motivo <span class="muted">Facoltativo, compare nell'email.</span><input v-model="cancelForm.reason" class="input" placeholder="Per esempio: ci ha chiamato per disdire" /></label>
    <template #foot>
      <button type="button" class="btn btn-white" @click="cancelOpen = false">Tieni la prenotazione</button>
      <button type="button" class="btn btn-danger" :disabled="saving" @click="confirmCancel"><KIcon name="close" />Annulla prenotazione</button>
    </template>
  </Modal>
</template>
