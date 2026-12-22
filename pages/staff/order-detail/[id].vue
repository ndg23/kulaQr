<template>
  <div class="mx-auto max-w-2xl">
    <NuxtLink to="/staff" class="mb-[21px] h-11 px-[21px] inline-flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">
      <ArrowLeft class="w-4 h-4" />
      Commandes
    </NuxtLink>

    <PageState v-if="loading" loading />
    <PageState v-else-if="!order" title="Commande introuvable" />
    <OrderCard v-else :order="order" :busy="busy" @status="setStatus">
      <template #tools>
        <span class="text-sm font-bold text-gray-500">{{ order.payment_status === 'paid' ? 'Payée' : 'Non payée' }}</span>
      </template>
    </OrderCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { orderRef, orderStatus } from '~/utils/orders'

definePageMeta({ layout: 'staff' })

const route = useRoute()
const orderId = String(route.params.id)
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()
const live = useLiveOrders()

const order = ref<any>(null)
const loading = ref(true)
const busy = ref(false)

const staffToken = () => JSON.parse(localStorage.getItem('staff_session') || '{}').token

const loadOrder = async () => {
  const { data, error } = await supabase.rpc('staff_orders', { p_token: staffToken(), p_order_id: orderId })
  if (error) {
    console.error('Chargement de la commande :', error)
    showToast.error('Erreur', 'Impossible de charger la commande')
  } else {
    order.value = data?.[0] || null
  }
  loading.value = false
}

const setStatus = async (status: string) => {
  busy.value = true
  // La base vérifie la session, l'établissement et la transition de statut
  const { data: updated, error } = await supabase.rpc('staff_set_order_status', {
    p_token: staffToken(),
    p_order_id: orderId,
    p_status: status
  })
  if (error) {
    console.error('Mise à jour de la commande :', error)
    showToast.error('Erreur', 'Impossible de mettre à jour la commande')
  } else if (updated) {
    showToast.success(`Commande ${orderRef(orderId)}`, orderStatus(status).label)
  } else {
    showToast.error('Commande déjà mise à jour', 'Le statut de cette commande a changé')
  }
  await loadOrder()
  busy.value = false
}

onMounted(async () => {
  if (!staffToken()) return navigateTo('/auth/pin')
  await loadOrder()
  live.listen(`order:${orderId}`, loadOrder)
})
</script>
