<script setup>
import { ref } from 'vue'
import { useUiStore } from '@kris/editor'
import { api } from '../api'
import Modal from './Modal.vue'

/** Annulla più prenotazioni e scrive ai clienti (orari disattivati, giorni e periodi chiusi). */
const props = defineProps({
  list: { type: Array, required: true }, // [{ id, when, name, people }]
  reason: { type: String, default: '' },
})
const emit = defineEmits(['close', 'done'])
const ui = useUiStore()
const why = ref(props.reason)
const busy = ref(false)
const n = props.list.length

async function run() {
  busy.value = true
  try {
    const r = await api.post('bookings-cancel-many', { ids: props.list.map((x) => x.id), reason: why.value, send_email: true })
    let text = `${r.cancelled} ${r.cancelled === 1 ? 'prenotazione annullata' : 'prenotazioni annullate'}, email inviate.`
    if (r.failed) text = `${r.cancelled} annullate; ${r.failed} email non sono partite: le trovi segnate nell'elenco.`
    emit('done', text)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <Modal :title="`Annullare ${n === 1 ? 'una prenotazione' : n + ' prenotazioni'} e avvisare i clienti?`" alert width="480px" @close="emit('close')">
    <div class="pz-list-box">
      <div v-for="x in props.list" :key="x.id" class="pz-list-row">
        <span class="mono pz-small pz-w-when">{{ x.when }}</span><span class="pz-grow">{{ x.name }}</span><span class="muted">{{ x.people }} pers.</span>
      </div>
    </div>
    <p class="pz-m0">Ognuno riceve l'email «Annullata». Non si può tornare indietro.</p>
    <label class="field-label">Motivo <span class="muted">Facoltativo, compare nell'email</span><input v-model="why" class="input" /></label>
    <template #foot>
      <button type="button" class="btn btn-white" @click="emit('close')">Non annullare</button>
      <button type="button" class="btn btn-danger" :disabled="busy" @click="run">Annulla e invia le email</button>
    </template>
  </Modal>
</template>
