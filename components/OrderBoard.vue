<template>
  <div>
    <!-- Petit écran : une étape à la fois. Grand écran : toutes les étapes côte à côte. -->
    <div class="lg:hidden">
      <PageTabs
        :model-value="shown"
        label="Étapes"
        fill
        :tabs="columns.map(column => ({ name: column.title, value: column.status, count: column.orders.length }))"
        @update:model-value="chosen = $event"
      />
    </div>

    <div class="grid gap-[21px] items-start" :class="columns.length === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'">
      <section
        v-for="column in columns"
        :key="column.status"
        :aria-label="column.title"
        :class="column.status !== shown && 'hidden lg:block'"
      >
        <h2 class="hidden lg:flex items-baseline justify-between gap-2 mb-[13px] px-2 text-[21px] font-black tracking-tight text-gray-900">
          <span class="inline-flex items-center gap-2"><span class="w-3 h-3 rounded-full" :class="column.dot" />{{ column.title }}</span>
          <span class="text-[34px] leading-none tabular-nums" :class="!column.orders.length && 'text-gray-300'">{{ column.orders.length }}</span>
        </h2>
        <div class="space-y-[13px]">
          <OrderCard
            v-for="order in column.orders"
            :key="order.id"
            :order="order"
            :to="`${linkBase}/${order.id}`"
            :busy="busyIds.includes(order.id)"
            hide-status
            @status="emit('status', order, $event)"
          />
          <p v-if="!column.orders.length" class="rounded-[34px] bg-gray-50 py-[34px] text-center text-sm font-bold text-gray-500">
            Aucune commande
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ORDER_STEPS } from '~/utils/orders'

// Commandes en cours rangées par étape, la plus ancienne en premier (premier arrivé, premier servi)
const props = withDefaults(defineProps<{
  orders: any[]
  linkBase: string
  busyIds?: string[]
  /** Étapes visibles (la cuisine ne voit pas les nouvelles commandes) */
  statuses?: string[]
}>(), { busyIds: () => [], statuses: undefined })

const emit = defineEmits<{ (e: 'status', order: any, status: string): void }>()

const columns = computed(() =>
  ORDER_STEPS
    .filter(step => !props.statuses || props.statuses.includes(step.status))
    .map(step => ({
      ...step,
      orders: props.orders
        .filter(order => order.status === step.status)
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
    }))
)

// Sans choix de l'utilisateur, on montre la première étape qui a des commandes
const chosen = ref('')
const shown = computed(() =>
  chosen.value || (columns.value.find(column => column.orders.length) || columns.value[0]).status
)
</script>
