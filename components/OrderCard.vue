<template>
  <article class="flex flex-col rounded-[34px] bg-gray-100 p-[21px]">
    <component
      :is="to ? NuxtLink : 'div'"
      v-bind="to ? { to } : {}"
      class="flex items-start justify-between gap-[13px]"
    >
      <span class="min-w-0">
        <span class="block text-[34px] leading-none font-black tracking-tight text-gray-900">{{ orderTitle(order) }}</span>
        <span class="mt-2 block text-sm text-gray-500">{{ meta }}</span>
      </span>
      <span class="flex flex-wrap justify-end gap-1">
        <span v-if="order.tables?.type === 'VIP'" class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold bg-gray-900 text-white">VIP</span>
        <span
          v-if="waiting"
          class="h-8 px-[13px] inline-flex items-center gap-1 rounded-full text-xs font-bold whitespace-nowrap"
          :class="late ? 'bg-white text-red-600' : 'bg-white text-gray-700'"
        >
          <Clock class="w-3.5 h-3.5" />{{ formatElapsed(order.created_at, now) }}
        </span>
        <span v-if="!hideStatus" class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold whitespace-nowrap" :class="status.badge">{{ status.label }}</span>
      </span>
    </component>

    <ul class="my-[21px] flex-1 space-y-2">
      <li v-for="item in order.items" :key="item.id" class="flex items-start gap-[13px] text-[17px] text-gray-900">
        <span class="min-w-8 h-8 px-1 flex-shrink-0 rounded-full bg-white inline-flex items-center justify-center text-sm font-black tabular-nums">{{ item.quantity }}</span>
        <span class="flex-1 min-w-0 pt-0.5">
          <span class="font-bold break-words">{{ orderItemName(item) }}</span>
          <span v-if="item.notes" class="block text-sm text-gray-500">{{ item.notes }}</span>
        </span>
        <span class="pt-1 text-sm text-gray-500 whitespace-nowrap tabular-nums">{{ formatPrice(item.unit_price * item.quantity) }}</span>
      </li>
    </ul>

    <p v-if="order.notes" class="rounded-[21px] bg-white px-[17px] py-[11px] mb-[13px] font-bold text-gray-900">{{ order.notes }}</p>

    <div class="flex items-center justify-between gap-[13px]">
      <span class="text-[28px] leading-none font-black tracking-tight text-gray-900 tabular-nums">{{ formatPrice(order.total_amount) }}</span>
      <slot name="tools" />
    </div>

    <template v-if="!readonly && step">
      <button
        type="button"
        class="mt-[13px] w-full h-[68px] rounded-full bg-gray-900 text-white text-[21px] font-black inline-flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50"
        :disabled="busy"
        @click="emit('status', step.status)"
      >
        <component :is="STEP_ICONS[step.status]" class="w-5 h-5" />
        {{ step.label }}
      </button>
      <button
        v-if="canCancelOrder(order.status)"
        type="button"
        class="mt-1 -mb-2 w-full h-11 rounded-full text-sm font-bold text-red-600 hover:bg-white disabled:opacity-50"
        :disabled="busy"
        @click="cancel"
      >
        Refuser la commande
      </button>
    </template>
  </article>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { computed } from 'vue'
import { Check, CheckCheck, ChefHat, Clock } from 'lucide-vue-next'
import { NuxtLink } from '#components'
import { formatElapsed, formatPrice, formatWhen } from '~/utils/format'
import {
  ACTIVE_ORDER_STATUSES, canCancelOrder, nextOrderStep, orderItemName, orderRef, orderStatus, orderTitle
} from '~/utils/orders'

// Carte de commande unique : gérant, personnel et admin.
// Un seul bouton principal : l'étape suivante.
const props = defineProps<{
  order: any
  to?: string
  busy?: boolean
  /** Dans une colonne, le titre donne déjà l'étape */
  hideStatus?: boolean
  readonly?: boolean
}>()

const emit = defineEmits<{ (e: 'status', status: string): void }>()

const LATE_AFTER_MINUTES = 20
const STEP_ICONS: Record<string, any> = { confirmed: Check, processing: ChefHat, completed: CheckCheck }

const now = useNow()
const status = computed(() => orderStatus(props.order.status))
const step = computed(() => nextOrderStep(props.order.status))
const waiting = computed(() => ACTIVE_ORDER_STATUSES.includes(props.order.status))
const late = computed(() => now.value - new Date(props.order.created_at).getTime() > LATE_AFTER_MINUTES * 60000)

const meta = computed(() =>
  [
    orderRef(props.order.id),
    !waiting.value && formatWhen(props.order.created_at),
    props.order.tables?.section_name,
    props.order.staff?.username
  ].filter(Boolean).join(' · ')
)

const cancel = async () => {
  if (await askConfirm(`Refuser la commande « ${orderTitle(props.order)} » ?`, 'Refuser')) emit('status', 'cancelled')
}
</script>
