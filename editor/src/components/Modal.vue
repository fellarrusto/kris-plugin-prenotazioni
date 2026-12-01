<script setup>
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { KIcon } from '@kris/editor'

/**
 * Una finestra del pannello: <dialog> nativo aperto con showModal (focus intrappolato,
 * Esc), chiusura con ✕ e clic sul velo. drawer: pannello da destra. alert: senza ✕,
 * per le conferme (si risponde con i pulsanti).
 */
const props = defineProps({
  title: { type: String, required: true },
  width: { type: String, default: '520px' },
  drawer: Boolean,
  alert: Boolean,
})
const emit = defineEmits(['close'])
const el = ref(null)
const id = useId()
let opener = null

onMounted(() => {
  opener = document.activeElement
  el.value?.showModal()
})
onBeforeUnmount(() => {
  el.value?.close()
  if (opener && document.contains(opener)) opener.focus()
})

function onClick(e) {
  // Il clic sul velo arriva al <dialog> stesso, fuori dal suo riquadro
  if (e.target !== el.value) return
  const r = el.value.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) emit('close')
}
</script>

<template>
  <dialog
    ref="el"
    class="pz-dialog"
    :class="{ 'pz-drawer': props.drawer }"
    :style="{ '--pz-w': props.width }"
    :role="props.alert ? 'alertdialog' : 'dialog'"
    :aria-labelledby="id"
    @cancel.prevent="emit('close')"
    @click="onClick"
  >
    <div class="pz-dialog-in">
      <div class="dialog-head">
        <div class="pz-dialog-title">
          <h2 :id="id">{{ props.title }}</h2>
          <slot name="subtitle" />
        </div>
        <button v-if="!props.alert" type="button" class="pz-icon-btn" aria-label="Chiudi" @click="emit('close')"><KIcon name="close" /></button>
      </div>
      <div class="dialog-body"><slot /></div>
      <div v-if="$slots.foot" class="dialog-foot"><slot name="foot" /></div>
    </div>
  </dialog>
</template>
