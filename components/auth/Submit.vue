<template>
  <button
    type="submit"
    class="w-full h-[68px] rounded-full bg-kula-500 text-black text-[21px] font-black flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.97] transition-all disabled:bg-gray-200 disabled:text-gray-600"
    :disabled="loading || disabled"
  >
    <Loader2 v-if="loading" class="w-6 h-6 animate-spin" />
    {{ loading ? loadingLabel : label }}
  </button>
</template>

<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

withDefaults(defineProps<{ label: string, loadingLabel?: string, loading?: boolean, disabled?: boolean }>(), {
  loadingLabel: 'Un instant...'
})
</script>
