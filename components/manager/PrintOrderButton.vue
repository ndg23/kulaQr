<template>
  <button
    type="button"
    aria-label="Imprimer la commande"
    title="Imprimer"
    class="w-11 h-11 flex-shrink-0 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700"
    @click="print"
  >
    <Printer class="w-5 h-5" />
  </button>
</template>

<script setup lang="ts">
import { Printer } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { printOrder } from '~/utils/printOrder'

const props = defineProps<{ order: any }>()
const { showToast } = useCustomToast()

const print = () => {
  if (!printOrder(props.order)) showToast.error('Impression', 'Veuillez autoriser les popups')
}
</script>
