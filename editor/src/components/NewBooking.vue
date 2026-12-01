<script setup>
import { ref } from 'vue'
import { useUiStore } from '@kris/editor'
import { api } from '../api'
import Modal from './Modal.vue'
import TimeSelect from './TimeSelect.vue'

/** Una prenotazione presa al telefono: confermata subito, senza casella delle condizioni. */
const props = defineProps({ date: { type: String, default: '' } })
const emit = defineEmits(['close', 'saved'])
const ui = useUiStore()
const form = ref({ people: 2, date: props.date, time: '', first_name: '', last_name: '', phone: '', email: '', notes: '', send_email: true })
const info = ref('')
const saving = ref(false)

async function save() {
  saving.value = true
  try {
    const r = await api.post('bookings-create', { ...form.value, people: Number(form.value.people) })
    let text = `Prenotazione salvata per le ${r.booking.time}.`
    if (r.email === true) text += ' Il cliente riceve la conferma.'
    if (r.email === false) text += ' La conferma per email non è partita.'
    if (r.warning) text += ' ' + r.warning
    emit('saved', text)
    emit('close')
  } catch (e) {
    ui.toast(e.message)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Modal title="Nuova prenotazione" width="560px" @close="emit('close')">
    <form id="pz-new" class="pz-form" @submit.prevent="save">
      <div class="pz-grid3">
        <label class="field-label">Persone<input v-model="form.people" class="input" type="number" min="1" required /></label>
        <label class="field-label">Data<input v-model="form.date" class="input" type="date" required /></label>
        <TimeSelect v-model="form.time" :date="form.date" :people="Number(form.people)" @info="info = $event" />
      </div>
      <p v-if="info" class="muted pz-small pz-m0">{{ info }}</p>
      <div class="pz-grid2">
        <label class="field-label">Nome<input v-model="form.first_name" class="input" autocomplete="off" required /></label>
        <label class="field-label">Cognome<input v-model="form.last_name" class="input" autocomplete="off" /></label>
        <label class="field-label">Telefono<input v-model="form.phone" class="input" type="tel" autocomplete="off" /></label>
        <label class="field-label">Email <span class="muted">Facoltativa</span><input v-model="form.email" class="input" type="email" autocomplete="off" /></label>
      </div>
      <label class="field-label">Note<textarea v-model="form.notes" class="input" rows="2"></textarea></label>
      <label class="pz-check"><input v-model="form.send_email" type="checkbox" /> <span>Invia la conferma per email, se c'è l'indirizzo</span></label>
    </form>
    <template #foot>
      <button type="button" class="btn btn-white" @click="emit('close')">Annulla</button>
      <button type="submit" form="pz-new" class="btn btn-primary" :disabled="saving || !form.time">Salva prenotazione</button>
    </template>
  </Modal>
</template>
