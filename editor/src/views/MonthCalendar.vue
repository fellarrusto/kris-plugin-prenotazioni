<script setup>
import { computed, inject, onBeforeUnmount, ref, watch } from 'vue'
import { KIcon } from '@kris/editor'
import { api, addMonths, monthLabel, plural, WEEK_SHORT } from '../api'

/** Il calendario del mese: quante prenotazioni per giorno; un clic apre il giorno. */
const props = defineProps({ query: { type: Object, default: () => ({}) } })
const go = inject('pz-go')
const actions = inject('pz-actions')
const data = ref(null)
const error = ref('')

const month = computed(() => (/^\d{4}-\d{2}$/.test(props.query.month || '') ? props.query.month : ''))
watch(
  month,
  async () => {
    try {
      data.value = await api.get('bookings-month', month.value ? { month: month.value } : {})
    } catch (e) {
      error.value = e.message
    }
  },
  { immediate: true }
)
actions.value = [{ label: 'Nuova prenotazione', icon: 'plus', primary: true, run: () => go('', { new: '1' }) }]
onBeforeUnmount(() => (actions.value = []))

const cells = computed(() => {
  if (!data.value) return []
  const lead = data.value.days[0].weekday - 1
  return [...Array.from({ length: lead }, () => null), ...data.value.days]
})
const shift = (n) => go('calendario', { month: addMonths(data.value.month, n) })
</script>

<template>
  <div class="pz-body">
    <div v-if="error" class="alert alert-error" role="alert"><KIcon name="warning" /><p>{{ error }}</p></div>
    <template v-if="data">
      <div class="pz-daybar">
        <button type="button" class="pz-icon-btn" aria-label="Mese precedente" @click="shift(-1)"><KIcon name="back" /></button>
        <h2 class="pz-h2">{{ monthLabel(data.month) }}</h2>
        <button type="button" class="pz-icon-btn pz-flip" aria-label="Mese successivo" @click="shift(1)"><KIcon name="back" /></button>
        <span class="muted">{{ plural(data.total, 'prenotazione', 'prenotazioni') }} nel mese</span>
        <span class="pz-spacer"></span>
        <button type="button" class="btn btn-white" @click="go('')">Torna all'elenco di oggi</button>
      </div>
      <section class="pz-card pz-month" :aria-label="monthLabel(data.month)">
        <span v-for="w in WEEK_SHORT" :key="w" class="pz-month-wd" aria-hidden="true">{{ w }}</span>
        <template v-for="(c, i) in cells" :key="i">
          <span v-if="!c" class="pz-month-empty"></span>
          <a
            v-else
            class="pz-month-day"
            :class="{ 'is-today': c.date === data.today, 'is-past': c.past, 'is-closed': c.reason }"
            :href="`#/app/prenotazioni?date=${c.date}`"
            :aria-label="`${c.day}${c.count ? ', ' + plural(c.count, 'prenotazione', 'prenotazioni') : ''}${c.label ? ', ' + c.label : ''}`"
            @click.prevent="go('', { date: c.date })"
          >
            <span class="pz-month-n">{{ c.day }}</span>
            <span v-if="c.count" class="pz-tag" :class="{ 'is-dark': c.date === data.today }">{{ plural(c.count, 'prenotazione', 'prenotazioni') }}</span>
            <span v-else-if="c.label" class="pz-tag is-quiet">{{ c.label }}</span>
          </a>
        </template>
      </section>
      <p class="muted pz-small">Tocca un giorno per vedere le sue prenotazioni.</p>
    </template>
  </div>
</template>
