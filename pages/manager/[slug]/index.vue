<template>
  <div>
    <h1 class="text-[34px] leading-tight font-black tracking-tight text-gray-900">Tableau de bord</h1>
    <p class="text-[17px] text-gray-500">Aujourd'hui</p>

    <dl class="mt-[21px] grid grid-cols-2 lg:grid-cols-4 gap-[13px]">
      <div v-for="kpi in kpis" :key="kpi.label" class="rounded-[34px] p-[21px]" :class="kpi.color">
        <dt class="text-sm font-bold">{{ kpi.label }}</dt>
        <dd class="mt-2 text-[34px] leading-none font-black tracking-tight break-words">{{ kpi.value }}</dd>
      </div>
    </dl>

    <div class="mt-[34px] mb-[13px] flex items-center justify-between gap-[13px]">
      <h2 class="text-[21px] font-black text-gray-900">Dernières commandes</h2>
      <NuxtLink
        :to="`${base}/orders`"
        class="h-11 px-[21px] inline-flex items-center rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900"
      >
        Tout voir
      </NuxtLink>
    </div>

    <p v-if="loading" class="py-[55px] text-center text-gray-500">Chargement...</p>
    <p v-else-if="failed" class="py-[55px] text-center font-bold text-red-600">Impossible de charger les commandes</p>
    <p v-else-if="!latest.length" class="py-[55px] text-center font-bold text-gray-500">Aucune commande pour le moment</p>

    <ul v-else class="space-y-2">
      <li v-for="order in latest" :key="order.id">
        <NuxtLink
          :to="`/staff/order-detail/${order.id}`"
          class="flex items-center gap-[13px] min-h-[55px] p-[13px] rounded-full bg-gray-50 hover:bg-gray-100"
        >
          <span class="w-[55px] h-[55px] flex-shrink-0 rounded-full bg-gray-900 text-white text-[21px] font-black flex items-center justify-center">
            {{ order.tables?.table_number || order.table_number || '–' }}
          </span>
          <span class="flex-1 min-w-0">
            <span class="block font-black text-gray-900 truncate">{{ formatPrice(order.total_amount) }}</span>
            <span class="block text-sm text-gray-500 truncate">{{ formatWhen(order.created_at) }}</span>
          </span>
          <span class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold whitespace-nowrap" :class="statusOf(order.status).color">
            {{ statusOf(order.status).label }}
          </span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useSupabaseClient } from '#imports'

definePageMeta({
  layout: 'manager'
})

const route = useRoute()
const supabase = useSupabaseClient()
const base = computed(() => `/manager/${route.params.slug}`)

const today = ref<any[]>([])
const latest = ref<any[]>([])
const loading = ref(true)
const failed = ref(false)

const STATUS: Record<string, { label: string, color: string }> = {
  pending: { label: 'En attente', color: 'bg-yellow-100 text-yellow-900' },
  confirmed: { label: 'Confirmée', color: 'bg-blue-100 text-blue-900' },
  processing: { label: 'En préparation', color: 'bg-orange-100 text-orange-900' },
  completed: { label: 'Terminée', color: 'bg-green-100 text-green-900' },
  cancelled: { label: 'Annulée', color: 'bg-gray-200 text-gray-700' }
}
const statusOf = (status: string) => STATUS[status] || { label: status, color: 'bg-gray-200 text-gray-700' }

const formatPrice = (price: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(price || 0)

const formatWhen = (date: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(date))

const kpis = computed(() => {
  const done = today.value.filter(o => o.status === 'completed')
  const revenue = done.reduce((sum, o) => sum + Number(o.total_amount || 0), 0)
  const active = today.value.filter(o => ['pending', 'confirmed', 'processing'].includes(o.status))
  return [
    { label: 'Ventes', value: formatPrice(revenue), color: 'bg-green-100 text-green-900' },
    { label: 'Commandes', value: today.value.filter(o => o.status !== 'cancelled').length, color: 'bg-blue-100 text-blue-900' },
    { label: 'En cours', value: active.length, color: 'bg-orange-100 text-orange-900' },
    { label: 'Panier moyen', value: formatPrice(done.length ? Math.round(revenue / done.length) : 0), color: 'bg-purple-100 text-purple-900' }
  ]
})

const load = async () => {
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)
  const [day, last] = await Promise.all([
    supabase.from('orders').select('status, total_amount')
      .eq('establishment_id', route.params.slug as string)
      .gte('created_at', startOfDay.toISOString()),
    supabase.from('orders').select('id, status, total_amount, created_at, table_number, tables(table_number)')
      .eq('establishment_id', route.params.slug as string)
      .order('created_at', { ascending: false })
      .limit(8)
  ])
  failed.value = !!(day.error || last.error)
  if (!failed.value) {
    today.value = day.data || []
    latest.value = last.data || []
  }
  loading.value = false
}

let poll: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  load()
  poll = setInterval(load, 15000)
})
onUnmounted(() => {
  if (poll) clearInterval(poll)
})
</script>
