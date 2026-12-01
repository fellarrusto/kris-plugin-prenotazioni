<script setup>
import { inject, onMounted, reactive, ref } from 'vue'
import { useUiStore } from '@kris/editor'
import { api } from '../api'
import Modal from './Modal.vue'

/** Le richieste in attesa: accetta, oppure rifiuta con un motivo. */
const emit = defineEmits(['close', 'changed'])
const ui = useUiStore()
const go = inject('pz-go')
const rows = ref(null)
const state = reactive({}) // id => { mode: 'rejecting' | 'done', label, pick, custom, busy }

onMounted(async () => {
  try {
    rows.value = (await api.get('bookings-pending')).rows
  } catch (e) {
    ui.toast(e.message)
    rows.value = []
  }
})

const s = (id) => (state[id] ??= { mode: '', label: '', pick: 0, custom: '', busy: false })

async function decide(r, status) {
  const st = s(r.id)
  let reason = ''
  if (status === 'rejected') {
    const presets = r.reasons || []
    if (st.pick < presets.length) reason = presets[st.pick]
    else if (st.pick === presets.length + 1) {
      reason = st.custom.trim()
      if (!reason) return ui.toast('Scrivi il motivo, oppure scegli «Nessun motivo».')
    }
  }
  st.busy = true
  try {
    const out = await api.post('bookings-status', { id: r.id, status, reason })
    const mail = out.email === false ? 'email non partita' : out.email ? 'email inviata' : 'senza email'
    st.mode = 'done'
    st.label = (status === 'confirmed' ? 'Accettata, ' : 'Rifiutata, ') + mail
    st.ok = status === 'confirmed'
    emit('changed')
  } catch (e) {
    ui.toast(e.message)
  } finally {
    st.busy = false
  }
}
</script>

<template>
  <Modal title="Richieste da approvare" width="600px" @close="emit('close')">
    <p class="muted pz-m0">Finché non decidi, i posti restano occupati. Il cliente riceve un'email con la tua risposta.</p>
    <p v-if="rows && !rows.length" class="pz-empty">Nessuna richiesta in attesa.</p>
    <div v-for="r in rows || []" :key="r.id" class="pz-req">
      <div class="pz-req-top">
        <div class="pz-grow">
          <div class="pz-strong">{{ r.name }} <span class="muted">· {{ r.people }} persone</span></div>
          <div class="muted pz-small">{{ r.when }} · <span class="mono">{{ r.phone }}</span></div>
          <div v-if="r.notes" class="muted pz-small">«{{ r.notes }}»</div>
        </div>
        <div v-if="!s(r.id).mode" class="pz-row-btns">
          <button type="button" class="btn btn-white btn-small" @click="s(r.id).mode = 'rejecting'">Rifiuta</button>
          <button type="button" class="btn btn-primary btn-small" :disabled="s(r.id).busy" @click="decide(r, 'confirmed')">Accetta</button>
        </div>
        <span v-else-if="s(r.id).mode === 'done'" class="pz-small" :class="s(r.id).ok ? 'pz-ok' : 'pz-danger'">{{ s(r.id).label }}</span>
      </div>
      <div v-if="s(r.id).mode === 'rejecting'" class="pz-reject">
        <fieldset class="pz-fieldset">
          <legend class="pz-strong">Motivo <span class="muted">· lo legge il cliente nell'email</span></legend>
          <label v-for="(text, k) in r.reasons" :key="k" class="pz-radio"><input v-model="s(r.id).pick" type="radio" :name="`rsn-${r.id}`" :value="k" />{{ text }}</label>
          <label class="pz-radio"><input v-model="s(r.id).pick" type="radio" :name="`rsn-${r.id}`" :value="r.reasons.length" />Nessun motivo nell'email</label>
          <label class="pz-radio"><input v-model="s(r.id).pick" type="radio" :name="`rsn-${r.id}`" :value="r.reasons.length + 1" />Altro motivo…</label>
        </fieldset>
        <textarea v-if="s(r.id).pick === r.reasons.length + 1" v-model="s(r.id).custom" class="input" rows="2" aria-label="Scrivi il motivo" placeholder="Scrivi il motivo"></textarea>
        <a href="#/app/prenotazioni/impostazioni" class="muted pz-small" @click.prevent="emit('close'), go('impostazioni')">Modifica l'elenco dei motivi in Impostazioni</a>
        <div class="pz-row-btns pz-end">
          <button type="button" class="btn pz-ghost btn-small" @click="s(r.id).mode = ''">Indietro</button>
          <button type="button" class="btn btn-danger btn-small" :disabled="s(r.id).busy" @click="decide(r, 'rejected')">Rifiuta e avvisa il cliente</button>
        </div>
      </div>
    </div>
    <template #foot><button type="button" class="btn btn-primary" @click="emit('close')">Fatto</button></template>
  </Modal>
</template>
