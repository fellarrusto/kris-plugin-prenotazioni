<script setup>
import { computed, onMounted, ref } from 'vue'
import { KIcon, KSwitch, useUiStore } from '@kris/editor'
import { api, addMonths, dayLabel, monthLabel, plural, WEEKDAYS, WEEK_SHORT, ymd } from '../api'
import Modal from '../components/Modal.vue'
import CancelMany from '../components/CancelMany.vue'

/** Disponibilità: orari di un giorno, orari della settimana, regole, chiusure. */
const ui = useUiStore()
const rules = ref(null)
const closures = ref([])
const date = ref(ymd(new Date()))
const dayData = ref(null)
const busy = ref(false)
const dismissed = ref({}) // avvisi «Lasciale» già visti, per chiave
const modal = ref(null) // { kind: 'week' | 'rule' | 'closure' | 'closeDay' | 'cancel', … }

async function loadAll() {
  try {
    const r = await api.get('availability-get')
    rules.value = r.rules
    closures.value = r.closures
    await loadDay(date.value)
  } catch (e) {
    ui.toast(e.message)
  }
}
onMounted(loadAll)

async function loadDay(d) {
  date.value = d
  dayData.value = await api.get('day-get', { date: d })
}

// --- mini calendario ---------------------------------------------------------
const month = computed(() => date.value.slice(0, 7))
const cells = computed(() => {
  const days = dayData.value?.month || []
  if (!days.length) return []
  return [...Array.from({ length: days[0].weekday - 1 }, () => null), ...days]
})
async function shiftMonth(n) {
  await loadDay(`${addMonths(month.value, n)}-01`)
}

// --- orari del giorno -------------------------------------------------------------
const day = computed(() => dayData.value?.day)
const bandName = (band, i, all) => (all.length === 2 ? (i === 0 ? 'Pranzo' : 'Cena') : `${band.from}–${band.to}`)
async function toggle(slot) {
  busy.value = true
  try {
    dayData.value = await api.post('day-toggle', { date: date.value, time: slot.time })
    ui.toast(slot.off ? `Le ${slot.time} di nuovo prenotabili.` : `Le ${slot.time} disattivate solo ${dayLabel(date.value)}.`)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
const offWarning = computed(() => {
  const list = day.value?.affected_off || []
  const key = 'off:' + date.value + ':' + list.map((x) => x.id).join(',')
  if (!list.length || dismissed.value[key]) return null
  return { key, list, people: list.reduce((a, x) => a + x.people, 0) }
})
const closedText = computed(() => {
  const d = day.value
  if (!d || d.open) return ''
  if (d.reason === 'rest') return `${WEEKDAYS[d.weekday - 1]} è giorno di riposo. Lo cambi in «Orari della settimana».`
  if (d.reason === 'closure') return `Questo giorno è nella chiusura «${d.closure.note || d.closure.message || 'senza nome'}». La cambi in «Chiusure».`
  return 'Hai chiuso questo giorno.' + (d.message ? ` Sul sito: «${d.message}».` : '')
})

function openCloseDay() {
  modal.value = { kind: 'closeDay', cancel: true, message: '', reason: '' }
}
async function closeDay() {
  const m = modal.value
  busy.value = true
  try {
    const r = await api.post('day-close', { date: date.value, message: m.message, cancel: m.cancel && dayData.value.booked > 0, reason: m.reason })
    dayData.value = r
    modal.value = null
    ui.toast(`${dayLabel(date.value)} chiuso.` + (r.cancelled ? ` ${plural(r.cancelled, 'prenotazione annullata', 'prenotazioni annullate')}.` : ''))
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
async function reopen() {
  try {
    dayData.value = await api.post('day-reopen', { date: date.value })
    ui.toast(`${dayLabel(date.value)} di nuovo aperto.`)
  } catch (e) {
    ui.toast(e.message)
  }
}

// --- orari della settimana --------------------------------------------------------------
const week = computed(() =>
  WEEKDAYS.map((name, i) => {
    const bands = rules.value?.week?.[String(i + 1)] || []
    const count = bands.reduce((a, b) => a + timesOf(b[0], b[1]).length, 0)
    return { key: String(i + 1), name, bands, label: bands.length ? bands.map((b) => `${b[0]}–${b[1]}${b[2] ? ` (${b[2]} posti)` : ''}`).join(' · ') : 'Chiuso', count }
  })
)
function timesOf(from, to) {
  const c = Number(rules.value?.cadence || 30)
  const m = (s) => (/^\d{2}:\d{2}$/.test(s || '') ? Number(s.slice(0, 2)) * 60 + Number(s.slice(3)) : NaN)
  const out = []
  for (let t = m(from); t <= m(to) && out.length < 96; t += c) out.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`)
  return out
}
function editWeek(d) {
  modal.value = { kind: 'week', day: d.key, name: d.name, open: d.bands.length > 0, bands: (d.bands.length ? d.bands : [['19:00', '22:00']]).map((b) => [...b]) }
}
const weekPreview = computed(() => {
  const m = modal.value
  if (m?.kind !== 'week' || !m.open) return ''
  const all = m.bands.flatMap((b) => timesOf(b[0], b[1]))
  return all.length ? `${plural(all.length, 'orario', 'orari')}: ${all.join(', ')}` : 'Nessun orario: controlla primo e ultimo arrivo.'
})
async function saveRules(patch, message) {
  busy.value = true
  try {
    rules.value = (await api.post('availability-update', { rules: patch })).rules
    modal.value = null
    ui.toast(message)
    await loadDay(date.value)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
function saveWeek() {
  const m = modal.value
  saveRules({ week: { [m.day]: m.open ? m.bands : [] } }, `Orari di ${m.name.toLowerCase()} salvati. Valgono per le nuove prenotazioni.`)
}

// --- regole --------------------------------------------------------------------------------
const RULES = [
  { key: 'cadence', label: 'Un orario ogni', unit: 'minuti', value: (r) => `${r.cadence} minuti`, hint: 'Gli orari di arrivo: ogni mezz\'ora o ogni ora.', choices: [30, 60] },
  { key: 'turn_capacity', label: 'Posti per turno', unit: 'persone', value: (r) => (r.turn_capacity ? `${r.turn_capacity} persone` : 'Nessun limite'), hint: 'Quante persone in tutto il turno, per esempio a cena. Vale per i turni senza un numero proprio, che si scrive in «Orari della settimana». 0 = nessun limite.' },
  { key: 'capacity', label: 'Posti per orario di arrivo', unit: 'persone', value: (r) => (r.capacity ? `${r.capacity} persone` : 'Nessun limite'), hint: 'Facoltativo: quante persone possono arrivare alla stessa ora, per non averle tutte insieme. 0 = nessun limite.' },
  { key: 'people', label: 'Persone per prenotazione', value: (r) => `da ${r.min_people} a ${r.max_people}`, hint: 'Il cliente sceglie in questo intervallo. Per gruppi più grandi ti chiama.' },
  { key: 'notice_hours', label: 'Preavviso minimo', unit: 'ore prima', value: (r) => `${r.notice_hours} ore`, hint: 'Entro questo tempo dall\'orario non si prenota più online.' },
  { key: 'horizon_days', label: 'Prenotabile fino a', unit: 'giorni in avanti', value: (r) => `${r.horizon_days} giorni in avanti`, hint: 'Oltre, i giorni nel calendario del sito sono chiusi.' },
  { key: 'cancel_hours', label: 'Annullamento online fino a', unit: 'ore prima', value: (r) => (r.cancel_hours ? `${r.cancel_hours} ore prima` : 'fino all\'orario'), hint: 'Dopo, la pagina del link invita a telefonare. 0 = fino all\'orario.' },
]
function editRule(rule) {
  const r = rules.value
  modal.value = { kind: 'rule', rule, num: rule.key === 'people' ? null : r[rule.key], min: r.min_people, max: r.max_people }
}
function saveRule() {
  const m = modal.value
  const patch = m.rule.key === 'people' ? { min_people: Number(m.min), max_people: Number(m.max) } : { [m.rule.key]: Number(m.num) }
  saveRules(patch, `${m.rule.label}: salvato.`)
}

// --- chiusure ------------------------------------------------------------------------------
function editClosure(c) {
  modal.value = c ? { kind: 'closure', id: c.id, from: c.from, to: c.to === c.from ? '' : c.to, note: c.note, message: c.message } : { kind: 'closure', id: null, from: date.value, to: '', note: '', message: '' }
}
async function saveClosure() {
  const m = modal.value
  busy.value = true
  try {
    const r = await api.post('closures-save', { id: m.id, from: m.from, to: m.to, note: m.note, message: m.message })
    closures.value = r.closures
    modal.value = null
    ui.toast('Chiusura salvata.' + (r.closure?.affected?.length ? ` Ci sono ${plural(r.closure.affected.length, 'prenotazione', 'prenotazioni')} in questi giorni.` : ''))
    await loadDay(date.value)
  } catch (e) {
    ui.toast(e.message)
  } finally {
    busy.value = false
  }
}
async function deleteClosure() {
  const m = modal.value
  const ok = await ui.confirm({ title: 'Eliminare questa chiusura?', text: 'I giorni tornano prenotabili sul sito secondo gli orari della settimana.', confirmLabel: 'Elimina chiusura' })
  if (!ok) return
  try {
    closures.value = (await api.post('closures-delete', { id: m.id })).closures
    modal.value = null
    ui.toast('Chiusura eliminata.')
    await loadDay(date.value)
  } catch (e) {
    ui.toast(e.message)
  }
}

function askCancel(list, reason = '') {
  modal.value = { kind: 'cancel', list, reason }
}
async function cancelled(text) {
  modal.value = null
  ui.toast(text)
  await loadAll()
}
</script>

<template>
  <div class="pz-body pz-narrow">
    <h2 class="pz-section">Orari di un giorno</h2>
    <section v-if="dayData" class="pz-card pz-daygrid">
      <div class="pz-mini">
        <div class="pz-mini-head">
          <button type="button" class="pz-icon-btn" aria-label="Mese precedente" @click="shiftMonth(-1)"><KIcon name="back" /></button>
          <span class="pz-strong pz-small">{{ monthLabel(month) }}</span>
          <button type="button" class="pz-icon-btn pz-flip" aria-label="Mese successivo" @click="shiftMonth(1)"><KIcon name="back" /></button>
        </div>
        <div class="pz-mini-grid">
          <span v-for="w in WEEK_SHORT" :key="w" class="pz-mini-wd" aria-hidden="true">{{ w.slice(0, 1) }}</span>
          <template v-for="(c, i) in cells" :key="i">
            <span v-if="!c"></span>
            <button
              v-else
              type="button"
              class="pz-mini-day"
              :class="{ 'is-closed': c.reason, 'has-off': c.has_off, 'is-today': c.date === ymd(new Date()) }"
              :aria-pressed="c.date === date ? 'true' : 'false'"
              :aria-label="`${c.day}${c.label ? ', ' + c.label : ''}${c.has_off ? ', con orari disattivati' : ''}`"
              @click="loadDay(c.date)"
            >
              {{ c.day }}
            </button>
          </template>
        </div>
      </div>
      <div class="pz-dayslots">
        <div class="pz-row-btns">
          <h3 class="pz-h3 pz-grow">{{ day.label.charAt(0).toUpperCase() + day.label.slice(1) }}</h3>
          <button v-if="day.open" type="button" class="btn pz-ghost pz-muted-btn" @click="openCloseDay">Chiudi tutto il giorno</button>
          <button v-else-if="day.reason === 'manual'" type="button" class="btn btn-white" @click="reopen">Riapri il giorno</button>
        </div>
        <template v-if="day.open">
          <p class="muted pz-small pz-m0">Tocca un orario per disattivarlo solo in questo giorno.</p>
          <div v-for="(band, i) in day.bands" :key="band.from" class="pz-band">
            <span class="muted pz-small">{{ bandName(band, i, day.bands) }} · {{ band.capacity ? `${band.booked} posti occupati su ${band.capacity}` : plural(band.booked, 'persona', 'persone') }}</span>
            <div class="pz-slots">
              <button
                v-for="s in band.slots"
                :key="s.time"
                type="button"
                class="pz-slot"
                :class="{ 'is-off': s.off, 'is-busy': s.booked }"
                :aria-pressed="s.off ? 'true' : 'false'"
                :aria-label="`${s.time}, ${s.off ? 'disattivato' : s.booked ? s.booked + ' persone' : 'libero'}`"
                :disabled="busy"
                @click="toggle(s)"
              >
                <span class="mono">{{ s.time }}</span>
                <span class="pz-slot-sub">{{ s.off ? 'Disattivato' : s.booked ? `${s.booked} persone` : 'Libero' }}</span>
              </button>
            </div>
          </div>
          <div v-if="offWarning" class="pz-alert pz-alert-warn">
            <span class="pz-grow">Negli orari che hai disattivato ci sono già {{ plural(offWarning.people, 'persona prenotata', 'persone prenotate') }}.</span>
            <button type="button" class="btn btn-primary btn-small" @click="askCancel(offWarning.list)">Annulla e avvisa i clienti</button>
            <button type="button" class="btn btn-white btn-small" @click="dismissed[offWarning.key] = true">Lasciale</button>
          </div>
        </template>
        <p v-else class="pz-note">{{ closedText }}</p>
      </div>
    </section>

    <h2 class="pz-section">Orari della settimana</h2>
    <section v-if="rules" class="pz-card pz-rows">
      <div v-for="d in week" :key="d.key" class="pz-setrow">
        <span class="pz-strong pz-w-day" :class="{ 'is-muted': !d.bands.length }">{{ d.name }}</span>
        <span class="mono pz-grow pz-small" :class="{ 'is-muted': !d.bands.length }">{{ d.label }}</span>
        <span v-if="d.count" class="muted pz-small">{{ plural(d.count, 'orario', 'orari') }}</span>
        <button type="button" class="btn pz-ghost" :aria-label="`Modifica ${d.name}`" @click="editWeek(d)">Modifica</button>
      </div>
      <p class="muted pz-small pz-foot-note">Un orario ogni {{ rules.cadence }} minuti{{ rules.turn_capacity ? `, ${rules.turn_capacity} posti per turno dove non è scritto altro` : '' }}. Le modifiche non toccano le prenotazioni già fatte.</p>
    </section>

    <h2 class="pz-section">Regole</h2>
    <section v-if="rules" class="pz-card pz-rows">
      <div v-for="r in RULES" :key="r.key" class="pz-setrow">
        <span class="pz-grow">{{ r.label }}</span>
        <span class="pz-strong">{{ r.value(rules) }}</span>
        <button type="button" class="btn pz-ghost" :aria-label="`Modifica ${r.label}`" @click="editRule(r)">Modifica</button>
      </div>
    </section>

    <div class="pz-section-head">
      <h2 class="pz-section pz-grow">Chiusure</h2>
      <button type="button" class="btn btn-primary" @click="editClosure(null)"><KIcon name="plus" />Nuova chiusura</button>
    </div>
    <section class="pz-card pz-rows">
      <p v-if="!closures.length" class="pz-empty">Nessuna chiusura. Aggiungi ferie e festività: in quei giorni il sito non accetta prenotazioni.</p>
      <div v-for="c in closures" :key="c.id" class="pz-setrow pz-wrap">
        <div class="pz-grow">
          <div class="pz-strong">{{ c.label }}</div>
          <div class="muted pz-small">{{ c.note ? c.note + ' · ' : '' }}{{ c.message ? `Sul sito: «${c.message}»` : 'Nessun messaggio sul sito' }}</div>
        </div>
        <button type="button" class="btn pz-ghost" @click="editClosure(c)">Modifica</button>
        <div v-if="c.affected.length && !dismissed['cl:' + c.id + ':' + c.affected.length]" class="pz-alert pz-alert-warn pz-full">
          <span class="pz-grow">Ci sono {{ plural(c.affected.length, 'prenotazione', 'prenotazioni') }} in questi giorni.</span>
          <button type="button" class="btn btn-primary btn-small" @click="askCancel(c.affected, c.message)">Annulla e avvisa i clienti</button>
          <button type="button" class="btn btn-white btn-small" @click="dismissed['cl:' + c.id + ':' + c.affected.length] = true">Lasciale</button>
        </div>
      </div>
    </section>

    <!-- finestre -->
    <Modal v-if="modal?.kind === 'week'" :title="`Orari di ${modal.name.toLowerCase()}`" @close="modal = null">
      <KSwitch v-model="modal.open" label="Aperto" :text="modal.open ? 'Aperto' : 'Chiuso tutto il giorno'" />
      <template v-if="modal.open">
        <div v-for="(b, i) in modal.bands" :key="i" class="pz-band-edit">
          <label class="field-label">Primo arrivo<input v-model="b[0]" class="input mono" type="time" step="1800" /></label>
          <label class="field-label">Ultimo arrivo<input v-model="b[1]" class="input mono" type="time" step="1800" /></label>
          <label class="field-label">Posti<input v-model="b[2]" class="input" type="number" min="0" :placeholder="rules.turn_capacity || 'Tutti'" /></label>
          <button type="button" class="pz-icon-btn" aria-label="Togli questo turno" :disabled="modal.bands.length === 1" @click="modal.bands.splice(i, 1)"><KIcon name="trash" /></button>
        </div>
        <button type="button" class="btn btn-white btn-small pz-dashed" @click="modal.bands.push(['19:00', '22:00'])"><KIcon name="plus" />Aggiungi turno</button>
        <p class="muted pz-small pz-m0">Posti: quante persone in tutto il turno. Vuoto: {{ rules.turn_capacity ? `${rules.turn_capacity}, come nelle regole` : 'nessun limite' }}.</p>
        <p class="muted pz-small pz-m0">{{ weekPreview }}</p>
      </template>
      <p class="muted pz-small pz-m0">Le modifiche valgono per le nuove prenotazioni.</p>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = null">Annulla</button>
        <button type="button" class="btn btn-primary" :disabled="busy" @click="saveWeek">Salva gli orari</button>
      </template>
    </Modal>

    <Modal v-if="modal?.kind === 'rule'" :title="modal.rule.label" width="440px" @close="modal = null">
      <div v-if="modal.rule.key === 'people'" class="pz-grid2">
        <label class="field-label">Minimo<input v-model="modal.min" class="input" type="number" min="1" /></label>
        <label class="field-label">Massimo<input v-model="modal.max" class="input" type="number" min="1" /></label>
      </div>
      <label v-else-if="modal.rule.choices" class="field-label"
        >{{ modal.rule.label }}
        <select v-model="modal.num" class="input"><option v-for="c in modal.rule.choices" :key="c" :value="c">{{ c }} minuti</option></select>
      </label>
      <label v-else class="field-label"
        >{{ modal.rule.label }}
        <span class="pz-inline"><input v-model="modal.num" class="input pz-num" type="number" min="0" /><span class="muted">{{ modal.rule.unit }}</span></span>
      </label>
      <p class="muted pz-small pz-m0">{{ modal.rule.hint }}</p>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = null">Annulla</button>
        <button type="button" class="btn btn-primary" :disabled="busy" @click="saveRule">Salva</button>
      </template>
    </Modal>

    <Modal v-if="modal?.kind === 'closure'" :title="modal.id === null ? 'Nuova chiusura' : 'Modifica chiusura'" @close="modal = null">
      <div class="pz-grid2">
        <label class="field-label">Dal<input v-model="modal.from" class="input" type="date" /></label>
        <label class="field-label">Al <span class="muted">Vuoto per un giorno solo</span><input v-model="modal.to" class="input" type="date" /></label>
      </div>
      <label class="field-label">Motivo <span class="muted">Lo vedi solo tu</span><input v-model="modal.note" class="input" placeholder="Per esempio: ferie di Natale" /></label>
      <label class="field-label">Messaggio sul sito <span class="muted">Facoltativo. Compare nel calendario del modulo.</span><input v-model="modal.message" class="input" /></label>
      <template #foot>
        <button v-if="modal.id !== null" type="button" class="btn pz-ghost pz-danger" @click="deleteClosure">Elimina chiusura</button>
        <span class="pz-spacer"></span>
        <button type="button" class="btn btn-white" @click="modal = null">Annulla</button>
        <button type="button" class="btn btn-primary" :disabled="busy || !modal.from" @click="saveClosure">Salva chiusura</button>
      </template>
    </Modal>

    <Modal v-if="modal?.kind === 'closeDay'" :title="`Chiudere ${dayLabel(date)}?`" alert width="480px" @close="modal = null">
      <p class="pz-m0">
        Il sito non accetta più prenotazioni per questo giorno.
        <template v-if="dayData.booked">Ci sono già {{ plural(dayData.booked, 'persona prenotata', 'persone prenotate') }}.</template>
      </p>
      <fieldset v-if="dayData.booked" class="pz-fieldset">
        <legend class="pz-strong">E le prenotazioni di quel giorno?</legend>
        <label class="pz-radio"><input v-model="modal.cancel" type="radio" :value="true" name="pz-cd" />Annullale e scrivi ai clienti</label>
        <label class="pz-radio"><input v-model="modal.cancel" type="radio" :value="false" name="pz-cd" />Lasciale, li avviso io</label>
      </fieldset>
      <label v-if="dayData.booked && modal.cancel" class="field-label">Motivo nell'email <span class="muted">Facoltativo</span><input v-model="modal.reason" class="input" /></label>
      <label class="field-label">Messaggio sul sito <span class="muted">Facoltativo</span><input v-model="modal.message" class="input" placeholder="Per esempio: chiusi per un evento privato" /></label>
      <template #foot>
        <button type="button" class="btn btn-white" @click="modal = null">Lascia aperto</button>
        <button type="button" class="btn btn-danger" :disabled="busy" @click="closeDay">Chiudi il giorno</button>
      </template>
    </Modal>

    <CancelMany v-if="modal?.kind === 'cancel'" :list="modal.list" :reason="modal.reason" @close="modal = null" @done="cancelled" />
  </div>
</template>
