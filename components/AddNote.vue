<template>
  <PageSheet :open="showModal" title="Une précision ?" :sub="currentItem?.name" @close="showModal = false">
    <form id="note-form" @submit.prevent="saveNote">
      <FloatLabelInput id="item-note" v-model="noteText" label="Sans piment, bien cuit..." maxlength="25" autofocus />
    </form>
    <template #foot>
      <button type="button" class="sheet-btn" @click="showModal = false">Annuler</button>
      <button type="submit" form="note-form" class="sheet-btn sheet-btn-accent">Enregistrer</button>
    </template>
  </PageSheet>
</template>

<script setup>
import { ref, computed } from 'vue'
import FloatLabelInput from '~/components/FloatLabelInput.vue'
import PageSheet from '~/components/page/Sheet.vue'

const props = defineProps(['cart'])
const emit = defineEmits(['update:cart'])

const showModal = ref(false)
const currentItemId = ref(null)
const noteText = ref('')

const currentItem = computed(() => props.cart.find(item => item.id === currentItemId.value))

const openModal = (itemId) => {
  currentItemId.value = itemId
  noteText.value = currentItem.value?.note || ''
  showModal.value = true
}

const saveNote = () => {
  emit('update:cart', props.cart.map(item =>
    item.id === currentItemId.value ? { ...item, note: noteText.value.trim() } : item
  ))
  showModal.value = false
}

defineExpose({ openModal })
</script>
