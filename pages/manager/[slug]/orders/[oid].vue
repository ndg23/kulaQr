<template>
  <div class="mx-auto max-w-2xl">
    <NuxtLink :to="`/manager/${slug}/orders`" class="mb-[21px] h-11 px-[21px] inline-flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">
      <ArrowLeft class="w-4 h-4" />
      Commandes
    </NuxtLink>

    <PageState v-if="loading" loading />
    <PageState v-else-if="!order" title="Commande introuvable" />
    <OrderCard v-else :order="order" :busy="busyIds.length > 0" @status="changeStatus">
      <template #tools>
        <span class="flex items-center gap-2">
          <span class="text-sm font-bold text-gray-500">{{ order.payment_status === 'paid' ? 'Payée' : 'Non payée' }}</span>
          <ManagerPrintOrderButton :order="order" />
        </span>
      </template>
    </OrderCard>

    <OrderUndo :change="undoable" @undo="undoAndRefresh" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ArrowLeft } from 'lucide-vue-next'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const orderId = String(route.params.oid)

const { fetchOrder, setStatus, busyIds, undoable, undo } = useOrderList(slug)
const live = useLiveOrders()
const order = ref<any>(null)
const loading = ref(true)

const refresh = async () => {
  try {
    order.value = await fetchOrder(orderId)
  } catch (error) {
    console.error('Chargement de la commande :', error)
  } finally {
    loading.value = false
  }
}

const changeStatus = async (status: string) => {
  await setStatus(order.value, status)
  await refresh()
}

const undoAndRefresh = async () => {
  await undo()
  await refresh()
}

onMounted(async () => {
  await refresh()
  live.listen(`order:${orderId}`, refresh)
})
</script>
