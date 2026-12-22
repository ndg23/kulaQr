<template>
  <dialog
    v-if="open"
    ref="dialog"
    class="sheet"
    :class="{ 'sheet-wide': size === 'wide', 'sheet-full': size === 'full' }"
    :aria-label="title"
    @cancel.prevent="emit('close')"
    @keydown.esc.prevent.stop="emit('close')"
    @click.self="emit('close')"
  >
    <div class="sheet-body">
      <div class="sheet-grabber" />
      <header class="sheet-head">
        <div class="min-w-0">
          <h2>{{ title }}</h2>
          <p v-if="sub">{{ sub }}</p>
        </div>
        <button type="button" class="sheet-close" aria-label="Fermer" @click="emit('close')"><X class="w-5 h-5" :stroke-width="2.5" /></button>
      </header>
      <div class="sheet-content"><slot /></div>
      <footer v-if="$slots.foot" class="sheet-foot"><slot name="foot" /></footer>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { X } from 'lucide-vue-next'

// Fenêtre « sheet » : fond assombri, feuille arrondie qui monte du bas, poignée, titre, fermeture.
// Échap ou clic dehors ferme. L'élément <dialog> garde le clavier et le lecteur d'écran à l'intérieur.
const props = withDefaults(defineProps<{
  open: boolean
  title: string
  sub?: string
  size?: 'normal' | 'wide' | 'full'
}>(), { size: 'normal' })
const emit = defineEmits<{ (e: 'close'): void }>()

const dialog = ref<HTMLDialogElement | null>(null)
watch(() => props.open, async (open) => {
  if (!open) return
  await nextTick()
  if (dialog.value && !dialog.value.open) dialog.value.showModal()
}, { immediate: true, flush: 'post' })
</script>
