<script setup>
import { computed, ref, useId, watch } from 'vue'
import { api } from '../api'

/**
 * L'ora di una data, fra gli orari di quel giorno, con i posti rimasti. Dal pannello si può
 * superare la capienza: l'orario pieno resta sceglibile e lo dice.
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  date: { type: String, default: '' },
  people: { type: Number, default: 1 },
  exclude: { type: Number, default: -1 },
  current: { type: String, default: '' },
  disabled: Boolean,
})
const emit = defineEmits(['update:modelValue', 'info'])
const id = useId()
const day = ref(null)

watch(
  () => props.date,
  async (d) => {
    day.value = null
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return
    try {
      day.value = (await api.get('day-get', { date: d })).day
    } catch {
      day.value = null
    }
  },
  { immediate: true }
)

const options = computed(() => {
  const out = []
  for (const band of day.value?.bands || []) {
    for (const s of band.slots) {
      const own = s.time === props.current ? props.people : 0
      const left = day.value.capacity - s.booked + own
      out.push({ time: s.time, left, off: s.off })
    }
  }
  if (props.modelValue && !out.some((o) => o.time === props.modelValue)) out.unshift({ time: props.modelValue, left: null, off: false })
  return out
})
const picked = computed(() => options.value.find((o) => o.time === props.modelValue))
const hint = computed(() => {
  if (!day.value) return ''
  if (!day.value.open) return 'Questo giorno è chiuso: la prenotazione si salva lo stesso.'
  const p = picked.value
  if (!p || p.left === null) return ''
  if (p.off) return `Le ${p.time} sono disattivate in questo giorno.`
  return p.left - props.people < 0 ? `Alle ${p.time} restano ${Math.max(0, p.left)} posti: la superi, ma si può.` : `Alle ${p.time} restano ${p.left} posti.`
})
watch(hint, (h) => emit('info', h), { immediate: true })
</script>

<template>
  <div class="field-label">
    <label :for="id">Ora</label>
    <select :id="id" class="input" :value="props.modelValue" :disabled="props.disabled || !props.date" @change="emit('update:modelValue', $event.target.value)">
      <option value="" disabled>Scegli</option>
      <option v-for="o in options" :key="o.time" :value="o.time">{{ o.time }}{{ o.off ? ' · disattivato' : o.left !== null && o.left < props.people ? ' · pieno' : '' }}</option>
    </select>
  </div>
</template>
