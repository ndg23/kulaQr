<template>
  <div class="py-[89px] flex flex-col items-center text-center" :role="loading ? 'status' : undefined">
    <template v-if="loading">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
      <span class="sr-only">Chargement</span>
    </template>
    <template v-else>
      <p class="text-lg font-extrabold text-gray-900">{{ title }}</p>
      <p v-if="text" class="mt-1 text-gray-500">{{ text }}</p>
      <div v-if="$slots.default" class="mt-[21px]"><slot /></div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

// Chargement, liste vide ou erreur : même présentation partout
defineProps<{ loading?: boolean, title?: string, text?: string }>()
</script>
