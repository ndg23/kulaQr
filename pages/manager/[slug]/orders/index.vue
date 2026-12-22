<template>
  <div>
    <PageHeader
      title="Commandes"
      description="Mises à jour en temps réel"
      :action="{ label: 'Nouvelle commande', to: `${base}/orders/new` }"
    />

    <PageTabs v-model="view" :tabs="[{ name: 'À traiter', value: 'active' }, { name: 'Toutes', value: 'all' }]" />

    <PageState v-if="loading" loading />
    <PageState v-else-if="failed" title="Impossible de charger les commandes">
      <button type="button" class="h-12 px-6 rounded-full bg-gray-900 text-white font-bold" @click="load(view)">Réessayer</button>
    </PageState>
    <PageState
      v-else-if="!orders.length"
      :title="view === 'active' ? 'Rien à traiter' : 'Aucune commande'"
      text="Les nouvelles commandes apparaîtront ici"
    />

    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-[13px]">
        <OrderCard
          v-for="order in orders"
          :key="order.id"
          :order="order"
          :to="`${base}/orders/${order.id}`"
          :busy="updatingId === order.id"
          @status="setStatus(order, $event)"
        >
          <template #tools><ManagerPrintOrderButton :order="order" /></template>
        </OrderCard>
      </div>
      <div v-if="orders.length < total" class="mt-[21px] text-center">
        <button type="button" class="h-12 px-6 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-gray-900" @click="loadMore">
          Afficher plus
        </button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import type { OrderView } from '~/composables/useManagerOrders'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}`

const view = ref<OrderView>('active')
const { orders, total, loading, failed, updatingId, load, reload, loadMore, setStatus } = useManagerOrders(slug)
const live = useLiveOrders()

watch(view, value => load(value))

onMounted(async () => {
  await load(view.value)
  live.listen(`orders:${slug}`, reload)
})
</script>
