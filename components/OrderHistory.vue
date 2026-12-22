<template>
  <div>
    <ul class="space-y-2">
      <li v-for="order in orders" :key="order.id">
        <NuxtLink :to="`${linkBase}/${order.id}`" class="flex items-center gap-[13px] rounded-[34px] bg-gray-50 hover:bg-gray-100 p-[13px] pr-[21px]">
          <span class="w-[55px] h-[55px] flex-shrink-0 rounded-full bg-gray-900 text-white text-[21px] font-black flex items-center justify-center" :aria-label="orderTitle(order)">
            {{ orderTable(order) }}
          </span>
          <span class="flex-1 min-w-0">
            <span class="flex flex-wrap items-center justify-between gap-x-2">
              <span class="text-[17px] font-black text-gray-900">{{ formatPrice(order.total_amount) }}</span>
              <span class="h-7 px-[13px] inline-flex items-center rounded-full text-xs font-bold" :class="orderStatus(order.status).badge">
                {{ orderStatus(order.status).label }}
              </span>
            </span>
            <span class="block text-sm font-bold text-gray-700">
              {{ order.items.map((item: any) => `${item.quantity}× ${orderItemName(item)}`).join(' · ') }}
            </span>
            <span class="block text-sm text-gray-500">
              {{ [orderTitle(order), formatWhen(order.created_at), showEstablishment && order.establishments?.name].filter(Boolean).join(' · ') }}
            </span>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <div v-if="total && orders.length < total" class="mt-[21px] text-center">
      <button type="button" class="h-12 px-6 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-gray-900" @click="emit('more')">Afficher plus</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatPrice, formatWhen } from '~/utils/format'
import { orderItemName, orderStatus, orderTable, orderTitle } from '~/utils/orders'

defineProps<{ orders: any[], linkBase: string, total?: number, showEstablishment?: boolean }>()
const emit = defineEmits<{ (e: 'more'): void }>()
</script>
