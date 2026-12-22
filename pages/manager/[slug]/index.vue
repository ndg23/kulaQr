<template>
  <div>
    <PageHeader
      :title="`Bonjour, ${user?.user_metadata?.full_name?.split(' ')[0] || 'Manager'}`"
      :description="today"
      :action="{ label: 'Nouvelle commande', to: `${base}/orders/new` }"
    />

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <PageStatCard
        v-for="kpi in kpiCards"
        :key="kpi.name"
        :name="kpi.name"
        :value="kpi.value"
        :badge="kpi.badge"
        :icon="kpi.icon"
        :tone="kpi.tone"
      />
    </div>

    <section class="mt-[34px]">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-[13px]">
        <h2 class="text-[21px] font-black text-gray-900">
          À traiter<template v-if="!active.loading.value">&nbsp;· {{ active.total.value }}</template>
        </h2>
        <NuxtLink :to="`${base}/orders`" class="h-11 px-[21px] inline-flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">
          Toutes les commandes
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <PageState v-if="active.loading.value" loading />
      <PageState v-else-if="active.failed.value" title="Impossible de charger les commandes">
        <button type="button" class="h-12 px-6 rounded-full bg-gray-900 text-white font-bold" @click="refresh">Réessayer</button>
      </PageState>
      <div v-else-if="!active.orders.value.length" class="rounded-[34px] bg-gray-50 py-[34px] text-center font-bold text-gray-500">
        Rien à traiter pour le moment
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-[13px]">
        <OrderCard
          v-for="order in active.orders.value"
          :key="order.id"
          :order="order"
          :to="`${base}/orders/${order.id}`"
          :busy="active.updatingId.value === order.id"
          @status="changeStatus(order, $event)"
        />
      </div>
    </section>

    <section v-if="done.orders.value.length" class="mt-[34px]">
      <h2 class="text-[21px] font-black text-gray-900 mb-[13px]">Dernières commandes</h2>
      <ul class="space-y-2">
        <li v-for="order in done.orders.value" :key="order.id">
          <NuxtLink :to="`${base}/orders/${order.id}`" class="flex items-center gap-[13px] rounded-[34px] bg-gray-50 hover:bg-gray-100 p-[13px] pr-[21px]">
            <span class="w-[55px] h-[55px] flex-shrink-0 rounded-full bg-gray-900 text-white text-[21px] font-black flex items-center justify-center">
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
              <span class="block text-sm text-gray-500">{{ formatWhen(order.created_at) }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ArrowRight, QrCode, ShoppingCart, Banknote, ShoppingBasket } from 'lucide-vue-next'
import { useAuth } from '~/composables/useAuth'
import { formatPrice, formatWhen } from '~/utils/format'
import { orderItemName, orderStatus, orderTable } from '~/utils/orders'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}`
const supabase = useSupabaseClient() as any
const { user } = useAuth()

const today = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  .format(new Date())
  .replace(/^./, letter => letter.toUpperCase())

const active = useManagerOrders(slug)
const done = useManagerOrders(slug)
const live = useLiveOrders()

// null tant que les chiffres ne sont pas lus : les tuiles affichent « — » et non un faux 0
const kpis = ref<any>(null)

const kpiCards = computed(() => {
  const k = kpis.value
  return [
    { name: 'Commandes', value: k?.orders_count_today, badge: k && `Hier ${k.orders_count_yesterday ?? 0}`, icon: ShoppingCart, tone: 'orange' as const },
    { name: 'Ventes', value: k && formatPrice(k.revenue_today), badge: k && `Hier ${formatPrice(k.revenue_yesterday)}`, icon: Banknote, tone: 'green' as const },
    { name: 'Panier moyen', value: k && formatPrice(k.avg_order_value_today), icon: ShoppingBasket, tone: 'violet' as const },
    { name: 'Scans QR', value: k?.qr_scans_today, badge: k && `Hier ${k.qr_scans_yesterday ?? 0}`, icon: QrCode, tone: 'pink' as const }
  ]
})

const loadKpis = async () => {
  const { data, error } = await supabase.rpc('get_restaurant_kpis', { establishment_uuid: slug })
  if (error) console.error('Chargement des chiffres du jour :', error)
  else kpis.value = data
}

const refresh = () => Promise.all([active.reload(), done.reload(), loadKpis()])

const changeStatus = async (order: any, status: string) => {
  await active.setStatus(order, status)
  await Promise.all([done.reload(), loadKpis()])
}

onMounted(async () => {
  await Promise.all([active.load('active', 6), done.load('done', 10), loadKpis()])
  live.listen(`orders:${slug}`, refresh)
})
</script>
