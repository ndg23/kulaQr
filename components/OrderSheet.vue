<template>
  <PageSheet :open="open" title="Nouvelle commande" size="full" @close="close">
    <OrderComposer ref="composer" :establishment-id="establishmentId" :save="save" />
  </PageSheet>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref } from 'vue'
import OrderComposer, { type OrderDraft } from '~/components/OrderComposer.vue'
import PageSheet from '~/components/page/Sheet.vue'

// Volet « Nouvelle commande », pour le gérant et le personnel
defineProps<{ open: boolean, establishmentId: string, save: (draft: OrderDraft) => Promise<void> }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const composer = ref<{ count: number } | null>(null)

// Un geste à côté du volet ne doit pas effacer une commande commencée
const close = async () => {
  if (composer.value?.count && !(await askConfirm('Abandonner cette commande ?', 'Abandonner', 'Les produits choisis seront perdus.'))) return
  emit('close')
}
</script>
