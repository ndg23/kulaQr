<template>
  <article class="flex flex-col rounded-[34px] border border-gray-200 bg-white p-[21px]">
    <component
      :is="to ? NuxtLink : 'div'"
      v-bind="to ? { to } : {}"
      class="flex items-start justify-between gap-[13px]"
    >
      <span class="min-w-0">
        <span class="block text-[28px] leading-none font-black text-gray-900">Table {{ orderTable(order) }}</span>
        <span class="mt-2 block text-sm text-gray-500">{{ meta }}</span>
      </span>
      <span class="flex flex-wrap justify-end gap-1">
        <span v-if="order.tables?.type === 'VIP'" class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold bg-purple-100 text-purple-900">VIP</span>
        <span class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold whitespace-nowrap" :class="status.badge">{{ status.label }}</span>
      </span>
    </component>

    <ul class="my-[21px] flex-1 space-y-2">
      <li v-for="item in order.items" :key="item.id" class="flex items-center gap-[13px] text-gray-900">
        <img
          :src="item.products?.image_url || '/images/product-empty.png'"
          alt=""
          loading="lazy"
          class="w-11 h-11 flex-shrink-0 rounded-[13px] object-cover bg-gray-100"
        />
        <span class="flex-1 min-w-0">
          <span class="font-black">{{ item.quantity }}×</span> {{ orderItemName(item) }}
          <span v-if="item.notes" class="block text-sm text-gray-500">{{ item.notes }}</span>
        </span>
        <span class="text-sm font-bold text-gray-500 whitespace-nowrap tabular-nums">{{ formatPrice(item.unit_price * item.quantity) }}</span>
      </li>
    </ul>

    <p v-if="order.notes" class="rounded-[21px] bg-yellow-100 px-[13px] py-2 mb-[13px] text-sm text-yellow-900">{{ order.notes }}</p>

    <div class="flex items-center justify-between gap-[13px]">
      <span class="text-[21px] font-black text-gray-900 tabular-nums">{{ formatPrice(order.total_amount) }}</span>
      <slot name="tools" />
    </div>

    <div v-if="step || canCancelOrder(order.status)" class="mt-[13px] flex gap-2">
      <button
        v-if="canCancelOrder(order.status)"
        type="button"
        class="h-[55px] px-[21px] rounded-full bg-gray-100 font-bold text-red-600 hover:bg-gray-200 disabled:opacity-50"
        :disabled="busy"
        @click="cancel"
      >
        Annuler
      </button>
      <button
        v-if="step"
        type="button"
        class="flex-1 h-[55px] rounded-full bg-gray-900 text-white text-[17px] font-bold hover:bg-gray-800 disabled:opacity-50"
        :disabled="busy"
        @click="emit('status', step.status)"
      >
        {{ step.label }}
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { NuxtLink } from '#components'
import { formatPrice, formatWhen } from '~/utils/format'
import { canCancelOrder, nextOrderStep, orderItemName, orderRef, orderStatus, orderTable } from '~/utils/orders'

// Carte de commande unique : tableau de bord, commandes du gérant et écran du personnel
const props = defineProps<{
  order: any
  to?: string
  busy?: boolean
}>()

const emit = defineEmits<{ (e: 'status', status: string): void }>()

const status = computed(() => orderStatus(props.order.status))
const meta = computed(() =>
  [orderRef(props.order.id), formatWhen(props.order.created_at), props.order.tables?.section_name, props.order.staff?.username]
    .filter(Boolean)
    .join(' · ')
)
const step = computed(() => nextOrderStep(props.order.status))

const cancel = () => {
  if (confirm('Annuler cette commande ?')) emit('status', 'cancelled')
}
</script>
