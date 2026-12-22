<template>
  <div class="mx-auto max-w-2xl">
    <NuxtLink to="/admin/orders" class="mb-[21px] h-11 px-[21px] inline-flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">
      <ArrowLeft class="w-4 h-4" />
      Commandes
    </NuxtLink>

    <PageState v-if="loading" loading />
    <PageState v-else-if="!order" title="Commande introuvable" />
    <div v-else class="space-y-[13px]">
      <OrderCard :order="order" readonly>
        <template #tools><ManagerPrintOrderButton :order="order" /></template>
      </OrderCard>

      <NuxtLink
        v-if="order.establishments"
        :to="`/admin/establishments/${order.establishments.id}`"
        class="flex items-center gap-[13px] rounded-[34px] bg-gray-50 hover:bg-gray-100 p-[21px]"
      >
        <span class="flex-1 min-w-0">
          <span class="block font-extrabold text-gray-900 truncate">{{ order.establishments.name }}</span>
          <span class="block text-sm text-gray-500">
            {{ order.establishments.is_active ? 'Établissement actif' : 'Établissement inactif' }}<template v-if="owner"> · {{ owner.full_name || 'Propriétaire' }}</template>
          </span>
        </span>
        <ChevronRight class="w-5 h-5 text-gray-400" />
      </NuxtLink>
      <p v-if="owner && !owner.is_active" class="rounded-[21px] bg-red-50 px-[21px] py-3 text-sm font-bold text-red-800">
        Propriétaire bloqué : cet établissement ne reçoit plus de commandes.
      </p>

      <div :key="revision" class="rounded-[34px] border border-gray-200 p-[21px] grid sm:grid-cols-2 gap-[13px]">
        <label>
          <span class="block mb-2 px-1 text-sm font-extrabold text-gray-900">Étape</span>
          <select :value="order.status" :disabled="saving" class="w-full h-[52px] rounded-full bg-gray-100 border-0 font-bold" @change="save({ status: ($event.target as HTMLSelectElement).value })">
            <option v-for="status in STATUS_CHOICES" :key="status" :value="status">{{ orderStatus(status).label }}</option>
          </select>
        </label>
        <label>
          <span class="block mb-2 px-1 text-sm font-extrabold text-gray-900">Paiement</span>
          <select :value="order.payment_status" :disabled="saving" class="w-full h-[52px] rounded-full bg-gray-100 border-0 font-bold" @change="save({ payment_status: ($event.target as HTMLSelectElement).value })">
            <option value="unpaid">Non payée</option>
            <option value="paid">Payée</option>
          </select>
        </label>
        <p v-if="order.payment_method" class="sm:col-span-2 px-1 text-sm text-gray-500">Moyen de paiement : {{ order.payment_method }}</p>
      </div>

      <div v-if="order.rating" class="rounded-[34px] border border-gray-200 p-[21px]">
        <p class="font-extrabold text-gray-900">Avis du client : {{ order.rating }}/5</p>
        <p v-if="order.rating_comment" class="mt-1 text-gray-700">{{ order.rating_comment }}</p>
      </div>

      <button type="button" class="w-full h-[52px] rounded-full font-bold text-red-600 hover:bg-gray-100 disabled:opacity-50" :disabled="saving" @click="remove">
        Supprimer la commande
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref, onMounted } from 'vue'
import { ArrowLeft, ChevronRight } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { orderRef, orderStatus } from '~/utils/orders'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const STATUS_CHOICES = ['pending', 'confirmed', 'processing', 'ready', 'delivered', 'completed', 'cancelled']

const route = useRoute()
const orderId = String(route.params.id)
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()
const { fetchOrder } = useOrderList()

const order = ref<any>(null)
const owner = ref<any>(null)
const loading = ref(true)
const saving = ref(false)
// Change après chaque enregistrement : les listes déroulantes réaffichent la valeur réelle
const revision = ref(0)

const refresh = async () => {
  try {
    order.value = await fetchOrder(orderId)
  } catch (error) {
    console.error('Chargement de la commande :', error)
    showToast.error('Erreur', 'Impossible de charger la commande')
  } finally {
    loading.value = false
  }
}

const save = async (changes: Record<string, string>) => {
  saving.value = true
  const { error } = await supabase
    .from('orders')
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq('id', orderId)
  if (error) {
    console.error('Mise à jour de la commande :', error)
    showToast.error('Erreur', 'Impossible de mettre à jour la commande')
  } else {
    showToast.success('Commande mise à jour')
  }
  // Relue dans tous les cas : terminer une commande enregistre aussi son paiement
  await refresh()
  revision.value++
  saving.value = false
}

const remove = async () => {
  if (!(await askConfirm(`Supprimer la commande ${orderRef(orderId)} ?`, 'Supprimer', 'Elle sera perdue définitivement.'))) return
  saving.value = true
  const { error } = await supabase.from('orders').delete().eq('id', orderId)
  saving.value = false
  if (error) {
    console.error('Suppression de la commande :', error)
    return showToast.error('Erreur', 'Impossible de supprimer la commande')
  }
  showToast.success('Commande supprimée')
  await navigateTo('/admin/orders')
}

onMounted(async () => {
  await refresh()
  const ownerId = order.value?.establishments?.user_id
  if (!ownerId) return
  const { data } = await supabase.from('users').select('id, full_name, is_active').eq('id', ownerId).maybeSingle()
  owner.value = data
})
</script>
