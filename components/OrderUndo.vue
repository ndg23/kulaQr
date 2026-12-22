<template>
  <Transition
    enter-active-class="transition duration-150"
    enter-from-class="translate-y-4 opacity-0"
    leave-active-class="transition duration-150"
    leave-to-class="translate-y-4 opacity-0"
  >
    <div
      v-if="change"
      role="status"
      class="fixed z-40 inset-x-3 mx-auto w-fit max-w-[calc(100%-1.5rem)] bottom-[calc(env(safe-area-inset-bottom)+5rem)] lg:bottom-6 flex items-center gap-[13px] rounded-full bg-gray-900 text-white pl-[21px] pr-1.5 py-1.5"
    >
      <span class="text-sm font-bold">{{ orderTitle(change.order) }} · {{ orderStatus(change.order.status).label }}</span>
      <button type="button" class="h-11 px-[21px] rounded-full bg-white text-sm font-bold text-gray-900" @click="emit('undo')">Annuler</button>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { orderStatus, orderTitle } from '~/utils/orders'

defineProps<{ change: { order: any } | null }>()
const emit = defineEmits<{ (e: 'undo'): void }>()
</script>
