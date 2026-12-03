<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { KIcon, KSwitch, RichText, useSiteStore, useUiStore } from '@kris/editor'
import { api } from '../api'
import Modal from '../components/Modal.vue'

/** Impostazioni: come arrivano le prenotazioni, attività e modulo, motivi di rifiuto, dati. */
const ui = useUiStore()
const site = useSiteStore()
const data = ref(null)
const modal = ref(null) // { key, … copia dei valori }
const busy = ref(false)
const LANGS = { it: 'Italiano', en: 'English' }

onMounted(async () => {
  try {
    data.value = await api.get('settings-get')
  } catch (e) {
    ui.toast(e.message)
  }
})

const s = computed(() => data.value?.settings || {})
const pages = computed(() => Object.keys(site.schema?.pages || {}).filter((p) => p !== '404'))
const rows = computed(() => [
  { key: 'name', label: 'Nome dell’attività', value: s.value.business_name || 'Da compilare' },
  { key: 'phone', label: 'Telefono', value: s.value.business_phone || 'Da compilare' },
  { key: 'sender', label: 'Email inviate da', value: s.value.sender_email ? `${s.value.sender_name || s.value.business_name} · ${s.value.sender_email}` : 'Indirizzo del sito' },
  { key: 'notify', label: 'Avvisami delle nuove prenotazioni', value: s.value.notify ? s.value.notify_email + (s.value.notify_decide ? ' · gestiscono dall’email' : '') : 'Spento' },
  { key: 'notes', label: 'Campo note nel modulo', value: s.value.notes_field ? 'Attivo' : 'Spento' },
  { key: 'terms', label: 'Condizioni da accettare', value: `Versione ${data.value?.terms?.version || 1}` },
  { key: 'page', label: 'Pagina dei link nelle email', value: s.value.manage_page ? `/${s.value.manage_page}` : data.value?.link_page ? `Quella del modulo (/${data.value.link_page})` : 'Quella del modulo' },
])
const TITLES = { name: 'Nome dell’attività', phone: 'Telefono dell’attività', sender: 'Mittente delle email', notify: 'Avvisi per te', notes: 'Campo note', terms: 'Condizioni da accettare', page: 'Pagina dei link nelle email', reasons: 'Motivi di rifiuto', keep: 'Conservazione dei dati' }

function edit(key) {
  const v = data.value
  modal.value = {
    key,
    settings: { ...v.settings, notify_email: v.settings.notify_email.replaceAll(', ', '\n') },
    lang: 'it',
    terms: { it: { ...v.terms.it }, en: { ...v.terms.en } },
    reasons: { it: (v.reasons.it || []).join('\n'), en: (v.reasons.en || []).join('\n') },
    termsKey: 0,
  }
}

async function save(patch, message = 'Impostazione salvata.') {
  busy.value = true
  try {
    data.value = await api.post('settings-save', patch)
    modal.value = null
    ui.toast(message)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
function saveModal() {
  const m = modal.value
  if (m.key === 'terms') return save({ terms: m.terms }, 'Condizioni salvate. Le prenotazioni già fatte restano legate alla versione accettata.')
  if (m.key === 'reasons') return save({ reasons: m.reasons }, 'Motivi salvati.')
  return save({ settings: m.settings })
}
// Il limite per la conferma automatica: 0 sul server vuol dire nessun limite
const limit = ref({ on: false, people: '' })
watch(
  () => s.value.auto_max_people,
  (n) => (limit.value = { on: n > 0, people: n || '' }),
)
function toggleLimit() {
  if (!limit.value.on && s.value.auto_max_people) save({ settings: { auto_max_people: 0 } }, 'Da ora tutte le prenotazioni sono confermate subito.')
}
function saveLimit() {
  const n = Number(limit.value.people)
  if (!Number.isInteger(n) || n < 1) return ui.toast('Scrivi un numero di persone, da 1 in su.')
  save({ settings: { auto_max_people: n } }, `Da ora le prenotazioni per più di ${n} ${n === 1 ? 'persona' : 'persone'} aspettano la tua approvazione.`)
}
function setMode(mode) {
  if (mode === s.value.mode) return
  save({ settings: { mode } }, mode === 'auto' ? (s.value.auto_max_people ? `Da ora le prenotazioni fino a ${s.value.auto_max_people} persone sono confermate subito.` : 'Da ora le prenotazioni sono confermate subito.') : 'Da ora le nuove prenotazioni aspettano la tua approvazione.')
}
</script>

<template>
  <div class="pz-body pz-narrow">
    <template v-if="data">
      <div v-if="!data.link_page || !s.business_name" class="pz-alert pz-alert-warn">
        <KIcon name="warning" />
        <span class="pz-grow">
          <template v-if="!data.link_page">Apri una volta la pagina del sito con il modulo di prenotazione: serve ai link nelle email. </template>
          <template v-if="!s.business_name">Scrivi il nome dell'attività: compare nelle email.</template>
        </span>
      </div>

      <h2 class="pz-section">Come arrivano le prenotazioni</h2>
      <section class="pz-card">
        <div class="pz-modes" role="radiogroup" aria-label="Conferma delle prenotazioni">
          <button type="button" role="radio" class="pz-mode" :aria-checked="s.mode !== 'manual' ? 'true' : 'false'" @click="setMode('auto')">
            <span class="pz-strong">Confermate subito</span><span class="muted pz-small">Il cliente riceve la conferma appena prenota.</span>
          </button>
          <button type="button" role="radio" class="pz-mode" :aria-checked="s.mode === 'manual' ? 'true' : 'false'" @click="setMode('manual')">
            <span class="pz-strong">Le approvi tu</span><span class="muted pz-small">Il cliente riceve «richiesta ricevuta», poi la tua risposta.</span>
          </button>
        </div>
      </section>
      <form v-if="s.mode !== 'manual'" class="pz-card pz-rows" @submit.prevent="saveLimit">
        <label class="pz-setrow pz-limit-on">
          <input v-model="limit.on" type="checkbox" :disabled="busy" @change="toggleLimit" />
          <span class="pz-grow">Chiedi la mia approvazione per i gruppi numerosi<span class="muted pz-small pz-block">Sopra il limite il cliente riceve «richiesta ricevuta» e decidi tu.</span></span>
        </label>
        <div v-if="limit.on" class="pz-setrow pz-wrap">
          <label for="pz-limit" class="pz-grow">Conferma subito fino a</label>
          <span class="pz-row-btns">
            <input id="pz-limit" v-model="limit.people" class="input pz-limit-n" type="number" min="1" max="500" step="1" required />
            <span>persone</span>
            <button type="submit" class="btn btn-primary" :disabled="busy || Number(limit.people) === s.auto_max_people">Salva</button>
          </span>
        </div>
        <div v-if="limit.on && Number(limit.people) >= data.max_people" class="pz-alert pz-alert-warn pz-limit-warn">
          <KIcon name="warning" />
          <span class="pz-grow">Dal sito si prenota al massimo per {{ data.max_people }} persone: con questo limite nessuna richiesta aspetta l'approvazione. Abbassalo, oppure alza il massimo in Disponibilità.</span>
        </div>
      </form>

      <h2 class="pz-section">Attività e modulo</h2>
      <section class="pz-card pz-rows">
        <div v-for="r in rows" :key="r.key" class="pz-setrow">
          <span class="pz-grow">{{ r.label }}</span>
          <span class="pz-value">{{ r.value }}</span>
          <button type="button" class="btn pz-ghost" :aria-label="`Modifica ${r.label}`" @click="edit(r.key)">Modifica</button>
        </div>
      </section>

      <div class="pz-section-head">
        <div class="pz-grow">
          <h2 class="pz-section">Motivi di rifiuto</h2>
          <p class="muted pz-small pz-m0">Li scegli quando rifiuti una richiesta. Finiscono nell'email al cliente.</p>
        </div>
        <button type="button" class="btn btn-white" @click="edit('reasons')">Modifica i motivi</button>
      </div>
      <section class="pz-card pz-rows">
        <div v-for="r in data.reasons.it" :key="r" class="pz-setrow">{{ r }}</div>
        <div class="pz-setrow muted">Nessun motivo · Altro motivo… <span class="pz-small">sempre disponibili</span></div>
      </section>

      <h2 class="pz-section">Dati dei clienti</h2>
      <section class="pz-card pz-rows">
        <div class="pz-setrow">
          <span class="pz-grow">Anonimizza le prenotazioni dopo<span class="muted pz-small pz-block">Nome, telefono, email e note vengono tolti; restano data e persone.</span></span>
          <span class="pz-value">{{ s.retention_months }} mesi</span>
          <button type="button" class="btn pz-ghost" aria-label="Modifica conservazione" @click="edit('keep')">Modifica</button>
        </div>
      </section>
    </template>
    <p v-else class="muted">Carico…</p>

    <Modal v-if="modal" :title="TITLES[modal.key]" :width="modal.key === 'terms' ? '640px' : '480px'" @close="modal = null">
      <template v-if="modal.key === 'name'">
        <label class="field-label">Nome dell'attività<input v-model="modal.settings.business_name" class="input" /></label>
        <p class="muted pz-small pz-m0">Compare nelle email e nella pagina per annullare.</p>
      </template>
      <template v-else-if="modal.key === 'phone'">
        <label class="field-label">Telefono<input v-model="modal.settings.business_phone" class="input" type="tel" /></label>
        <p class="muted pz-small pz-m0">Lo mostriamo a chi non può più prenotare o annullare online.</p>
      </template>
      <template v-else-if="modal.key === 'sender'">
        <label class="field-label">Nome del mittente<input v-model="modal.settings.sender_name" class="input" :placeholder="modal.settings.business_name" /></label>
        <label class="field-label">Indirizzo del mittente<input v-model="modal.settings.sender_email" class="input" type="email" /></label>
        <p class="muted pz-small pz-m0">Usa un indirizzo del dominio del sito: le email finiscono meno spesso nello spam. Vuoto: noreply@ del sito.</p>
        <label class="field-label">Le risposte dei clienti arrivano a<input v-model="modal.settings.reply_to" class="input" type="email" /></label>
      </template>
      <template v-else-if="modal.key === 'notify'">
        <KSwitch v-model="modal.settings.notify" label="Avvisi" text="Avvisami a ogni nuova prenotazione e annullamento" />
        <template v-if="modal.settings.notify">
          <label class="field-label">Un indirizzo per riga<textarea v-model="modal.settings.notify_email" class="input" rows="3"></textarea></label>
          <KSwitch v-model="modal.settings.notify_decide" label="Gestione dall'email" text="Possono accettare, rifiutare e annullare dall'email, senza accesso all'editor" />
          <p v-if="modal.settings.notify_decide" class="muted pz-small pz-m0">Se la richiesta è da approvare arrivano i link per accettare o rifiutare, validi 7 giorni; se è già confermata, il link per annullarla, valido fino all'orario prenotato. Chi legge l'email può decidere: metti solo indirizzi di persone fidate. Se togli un indirizzo, i suoi link smettono di funzionare.</p>
        </template>
      </template>
      <template v-else-if="modal.key === 'notes'">
        <KSwitch v-model="modal.settings.notes_field" label="Campo note" text="Mostra il campo note nel modulo" />
        <p class="muted pz-small pz-m0">Il cliente può scrivere allergie, seggiolone, occasioni. Lo vedi nell'elenco sotto il nome.</p>
      </template>
      <template v-else-if="modal.key === 'terms'">
        <div class="seg pz-self-start" role="group" aria-label="Lingua">
          <button v-for="(name, l) in LANGS" :key="l" type="button" :aria-pressed="modal.lang === l ? 'true' : 'false'" @click="(modal.lang = l), modal.termsKey++">{{ name }}</button>
        </div>
        <label class="field-label">Testo della casella<input v-model="modal.terms[modal.lang].label" class="input" /></label>
        <div class="field-label">
          <span>Condizioni</span>
          <div :key="modal.termsKey"><RichText :id="`pz-terms-${modal.lang}`" v-model="modal.terms[modal.lang].text" label="Condizioni" /></div>
        </div>
        <p class="muted pz-small pz-m0">Il cliente le apre dal modulo prima di accettare. Se le cambi, le prenotazioni già fatte restano legate alla versione accettata (oggi la {{ data.terms.version }}).</p>
      </template>
      <template v-else-if="modal.key === 'page'">
        <label class="field-label"
          >Pagina del sito
          <select v-model="modal.settings.manage_page" class="input">
            <option value="">Quella con il modulo di prenotazione</option>
            <option v-for="p in pages" :key="p" :value="p">/{{ p }}</option>
          </select>
        </label>
        <p class="muted pz-small pz-m0">Da qui il cliente vede e annulla la sua prenotazione, e chi riceve gli avvisi la gestisce. È una pagina pubblica, ma mostra una prenotazione solo a chi arriva dal link nell'email. Se ne vuoi una dedicata, deve contenere il blocco <code>&lt;div k-plugin="prenotazioni:gestione"&gt;&lt;/div&gt;</code>.</p>
      </template>
      <template v-else-if="modal.key === 'reasons'">
        <div class="seg pz-self-start" role="group" aria-label="Lingua">
          <button v-for="(name, l) in LANGS" :key="l" type="button" :aria-pressed="modal.lang === l ? 'true' : 'false'" @click="modal.lang = l">{{ name }}</button>
        </div>
        <label class="field-label">Un motivo per riga<textarea v-model="modal.reasons[modal.lang]" class="input" rows="7"></textarea></label>
        <p class="muted pz-small pz-m0">L'ordine è quello che vedi quando rifiuti. «Nessun motivo» e «Altro motivo…» ci sono sempre.</p>
      </template>
      <template v-else-if="modal.key === 'keep'">
        <label class="field-label"
          >Anonimizza dopo
          <select v-model.number="modal.settings.retention_months" class="input">
            <option :value="6">6 mesi</option>
            <option :value="12">12 mesi</option>
            <option :value="24">24 mesi</option>
          </select>
        </label>
        <p class="muted pz-small pz-m0">Le prenotazioni più vecchie perdono nome, telefono, email e note. I numeri per giorno e orario restano. Indicalo nell'informativa privacy del sito.</p>
      </template>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = null">Annulla</button>
        <button type="button" class="btn btn-primary" :disabled="busy" @click="saveModal">Salva</button>
      </template>
    </Modal>
  </div>
</template>
