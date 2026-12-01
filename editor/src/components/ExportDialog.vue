<script setup>
import { ref } from 'vue'
import { useUiStore } from '@kris/editor'
import { api, download, parse, ymd } from '../api'
import Modal from './Modal.vue'

/** Il CSV delle prenotazioni di un periodo (si apre con Excel o Numbers). */
const props = defineProps({ date: { type: String, default: '' } })
const emit = defineEmits(['close'])
const ui = useUiStore()
const base = parse(props.date || ymd(new Date()))
const form = ref({
  from: ymd(new Date(base.getFullYear(), base.getMonth(), 1)),
  to: ymd(new Date(base.getFullYear(), base.getMonth() + 1, 0)),
  status: 'all',
})
const busy = ref(false)

async function run() {
  if (form.value.to < form.value.from) return ui.toast('La fine viene prima dell’inizio.')
  busy.value = true
  try {
    const r = await api.get('bookings-export', form.value)
    download(r.filename, r.csv)
    ui.toast(`File ${r.filename} scaricato: ${r.count} ${r.count === 1 ? 'prenotazione' : 'prenotazioni'}.`)
    emit('close')
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <Modal title="Esporta CSV" width="440px" @close="emit('close')">
    <div class="pz-grid2">
      <label class="field-label">Dal<input v-model="form.from" class="input" type="date" /></label>
      <label class="field-label">Al<input v-model="form.to" class="input" type="date" /></label>
    </div>
    <label class="field-label"
      >Stato
      <select v-model="form.status" class="input">
        <option value="all">Tutti gli stati</option>
        <option value="active">Solo confermate e arrivati</option>
      </select>
    </label>
    <p class="muted pz-m0">Il file si apre con Excel o Numbers.</p>
    <template #foot>
      <button type="button" class="btn btn-white" @click="emit('close')">Annulla</button>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="run">Scarica il file</button>
    </template>
  </Modal>
</template>
