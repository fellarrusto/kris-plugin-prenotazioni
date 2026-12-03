<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { KIcon, RichText, useUiStore } from '@kris/editor'
import { api } from '../api'
import Modal from '../components/Modal.vue'

/** I modelli delle email, per lingua, con i segnaposto. */
const ui = useUiStore()
const TEMPLATES = [
  { key: 'confirm', name: 'Conferma', to: 'Al cliente' },
  { key: 'received', name: 'Richiesta ricevuta', to: 'Al cliente, solo su approvazione' },
  { key: 'rejected', name: 'Rifiutata', to: 'Al cliente' },
  { key: 'cancelled', name: 'Annullata', to: 'Al cliente' },
  { key: 'admin', name: 'Nuova prenotazione', to: 'A te' },
]
const LANGS = { it: 'Italiano', en: 'English' }
const data = ref(null)
const type = ref('confirm')
const lang = ref('it')
const form = ref({ subject: '', body: '' })
const editorKey = ref(0)
const phOpen = ref(false)
const lastFocus = ref('body')
const subjectEl = ref(null)
const modal = ref(null) // 'preview' | 'test'
const preview = ref(null)
const testTo = ref('')
const busy = ref(false)

const tpl = computed(() => TEMPLATES.find((t) => t.key === type.value))
const langs = computed(() => (type.value === 'admin' ? ['it'] : ['it', 'en']))
const saved = computed(() => data.value?.templates?.[type.value]?.[lang.value])
const dirty = computed(() => saved.value && (form.value.subject !== saved.value.subject || form.value.body !== saved.value.body))
const placeholders = computed(() => {
  const all = data.value?.placeholders || {}
  return Object.keys(all)
    .filter((k) => k !== 'motivo' || type.value === 'rejected' || type.value === 'cancelled')
    .map((k) => ({ key: k, example: k === 'link_gestione' ? 'link per annullare' : all[k] }))
})

function fill() {
  if (!saved.value) return
  form.value = { subject: saved.value.subject, body: saved.value.body }
  editorKey.value++
}
onMounted(async () => {
  try {
    data.value = await api.get('emails-get')
    testTo.value = data.value.notify_email || ''
    fill()
  } catch (e) {
    ui.toast(e.message)
  }
})

async function pick(key) {
  if (dirty.value && !(await ui.confirm({ title: 'Lasciare le modifiche?', text: 'Le modifiche a questo modello non sono salvate.', confirmLabel: 'Lascia le modifiche' }))) return
  type.value = key
  if (!langs.value.includes(lang.value)) lang.value = 'it'
  phOpen.value = false
  fill()
}
async function pickLang(l) {
  if (l === lang.value) return
  if (dirty.value && !(await ui.confirm({ title: 'Lasciare le modifiche?', text: 'Le modifiche in questa lingua non sono salvate.', confirmLabel: 'Lascia le modifiche' }))) return
  lang.value = l
  fill()
}
watch(type, () => (phOpen.value = false))

/** Inserisce {{segnaposto}} dove c'è il cursore: nell'oggetto o nel testo. */
function insert(key) {
  const token = `{{${key}}}`
  phOpen.value = false
  if (lastFocus.value === 'subject' && subjectEl.value) {
    const el = subjectEl.value
    const at = el.selectionStart ?? form.value.subject.length
    const end = el.selectionEnd ?? at
    form.value.subject = form.value.subject.slice(0, at) + token + form.value.subject.slice(end)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(at + token.length, at + token.length)
    })
    return
  }
  const ed = window.tinymce?.get('pz-email-body')
  if (ed) {
    ed.focus()
    ed.insertContent(token)
  } else {
    form.value.body += token
  }
}

async function save() {
  busy.value = true
  try {
    data.value = await api.post('emails-save', { type: type.value, lang: lang.value, ...form.value })
    fill()
    ui.toast(`Modello «${tpl.value.name}» salvato.`)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
async function restore() {
  const ok = await ui.confirm({ title: 'Ripristinare il testo predefinito?', text: `Il modello «${tpl.value.name}» in ${LANGS[lang.value].toLowerCase()} torna quello di partenza.`, confirmLabel: 'Ripristina' })
  if (!ok) return
  try {
    data.value = await api.post('emails-reset', { type: type.value, lang: lang.value })
    fill()
    ui.toast('Testo predefinito ripristinato.')
  } catch (e) {
    ui.toast(e.message)
  }
}
async function openPreview() {
  phOpen.value = false
  try {
    preview.value = await api.post('emails-preview', { type: type.value, lang: lang.value, ...form.value })
    modal.value = 'preview'
  } catch (e) {
    ui.toast(e.message)
  }
}
async function sendTest() {
  busy.value = true
  try {
    await api.post('emails-test', { type: type.value, lang: lang.value, to: testTo.value, ...form.value })
    modal.value = null
    ui.toast(`Email di prova inviata a ${testTo.value}.`)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="pz-body">
    <div v-if="data" class="pz-email">
      <nav class="pz-card pz-tpl-list" aria-label="Modelli">
        <button v-for="t in TEMPLATES" :key="t.key" type="button" class="pz-tpl" :aria-current="t.key === type ? 'true' : undefined" @click="pick(t.key)">
          <span class="pz-strong">{{ t.name }}</span><span class="muted pz-small">{{ t.to }}</span>
        </button>
      </nav>
      <section class="pz-card pz-tpl-edit">
        <div class="pz-row-btns">
          <h2 class="pz-h3 pz-grow">{{ tpl.name }}</h2>
          <div v-if="langs.length > 1" class="seg" role="group" aria-label="Lingua">
            <button v-for="l in langs" :key="l" type="button" :aria-pressed="l === lang ? 'true' : 'false'" @click="pickLang(l)">{{ LANGS[l] }}</button>
          </div>
          <span v-else class="muted pz-small">Solo italiano</span>
        </div>
        <label class="field-label">Oggetto<input ref="subjectEl" v-model="form.subject" class="input" @focus="lastFocus = 'subject'" /></label>
        <div class="pz-body-field">
          <div class="pz-row-btns">
            <span class="pz-strong pz-small pz-grow">Testo</span>
            <button type="button" class="btn pz-ghost btn-small" :aria-expanded="phOpen ? 'true' : 'false'" @click="phOpen = !phOpen">Inserisci un segnaposto</button>
          </div>
          <div v-if="phOpen" class="pz-menu" role="menu">
            <button v-for="p in placeholders" :key="p.key" type="button" role="menuitem" class="pz-menu-item" @click="insert(p.key)">
              <span class="pz-ph">{{ p.key }}</span><span class="muted pz-small">{{ p.example }}</span>
            </button>
          </div>
          <!-- La key sta sul contenitore: TinyMCE aggiunge il suo riquadro accanto al campo e Vue deve sostituirli insieme -->
          <div :key="editorKey" @focusin="lastFocus = 'body'">
            <RichText id="pz-email-body" v-model="form.body" label="Testo dell'email" />
          </div>
          <p class="muted pz-small pz-m0">I segnaposto fra doppie graffe, come <span class="pz-ph">nome</span>, diventano i dati della prenotazione. Con <code v-pre>{{#if motivo}}…{{/if}}</code> una frase compare solo se c'è il motivo.</p>
        </div>
        <div class="pz-tpl-foot">
          <button type="button" class="btn pz-ghost" @click="openPreview">Anteprima</button>
          <button type="button" class="btn pz-ghost" @click="modal = 'test'">Invia una prova</button>
          <span class="pz-spacer"></span>
          <button v-if="saved?.custom" type="button" class="btn pz-ghost pz-muted-btn" @click="restore">Ripristina il testo predefinito</button>
          <button type="button" class="btn btn-primary" :disabled="busy || !dirty" @click="save">Salva il modello</button>
        </div>
      </section>
    </div>
    <p v-else class="muted">Carico…</p>

    <Modal v-if="modal === 'preview' && preview" :title="`Anteprima · ${tpl.name}`" width="640px" @close="modal = null">
      <p class="muted pz-m0">Con una prenotazione di esempio. Così la vede il cliente.</p>
      <div class="pz-mail">
        <div class="pz-mail-head">
          <span><strong>Da:</strong> {{ preview.from }}</span>
          <span><strong>Oggetto:</strong> {{ preview.subject }}</span>
        </div>
        <!-- HTML già filtrato dal server (testo formattato di Kris) -->
        <div class="pz-mail-body" v-html="preview.html"></div>
      </div>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = 'test'">Invia una prova</button>
        <button type="button" class="btn btn-primary" @click="modal = null">Chiudi</button>
      </template>
    </Modal>

    <Modal v-if="modal === 'test'" title="Invia una prova" width="440px" @close="modal = null">
      <label class="field-label">Invia a<input v-model="testTo" class="input" type="email" /></label>
      <p class="muted pz-m0">
        Ricevi l'email «{{ tpl.name }}» in {{ LANGS[lang].toLowerCase() }}, con una prenotazione di esempio e il testo che vedi ora, anche se non l'hai salvato. Se non arriva entro
        qualche minuto, controlla lo spam: alcuni hosting non consegnano bene la posta.
      </p>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = null">Annulla</button>
        <button type="button" class="btn btn-primary" :disabled="busy || !testTo" @click="sendTest">Invia la prova</button>
      </template>
    </Modal>
  </div>
</template>
