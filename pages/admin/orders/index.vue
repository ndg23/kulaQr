<template>
  <div>
    <PageHeader title="Commandes" description="Toutes les commandes de la plateforme" />

    <div class="flex flex-wrap items-start gap-[13px]">
      <PageTabs v-model="view" label="Affichage" :tabs="[{ name: 'En cours', value: 'active' }, { name: 'Historique', value: 'done' }]" />
      <select v-model="establishmentId" aria-label="Établissement" class="h-[52px] w-full sm:w-auto sm:min-w-56 rounded-full bg-gray-100 border-0 font-bold text-gray-900 focus:ring-2 focus:ring-gray-900">
        <option value="">Tous les établissements</option>
        <option v-for="e in establishments" :key="e.id" :value="e.id">{{ e.name }}</option>
      </select>
      <select v-model="payment" aria-label="Paiement" class="h-[52px] w-full sm:w-auto mb-[21px] rounded-full bg-gray-100 border-0 font-bold text-gray-900 focus:ring-2 focus:ring-gray-900">
        <option value="">Tous les paiements</option>
        <option value="unpaid">Non payées</option>
        <option value="paid">Payées</option>
      </select>
    </div>

    <PageState v-if="loading" loading />
    <PageState v-else-if="failed" title="Impossible de charger les commandes">
      <button type="button" class="h-12 px-6 rounded-full bg-gray-900 text-white font-bold" @click="show">Réessayer</button>
    </PageState>
    <PageState v-else-if="!orders.length" :title="view === 'active' ? 'Aucune commande en cours' : 'Aucune commande'" />
    <OrderHistory v-else :orders="orders" :total="total" link-base="/admin/orders" show-establishment @more="loadMore" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import type { OrderView } from '~/composables/useOrderList'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const supabase = useSupabaseClient() as any
const { orders, total, loading, failed, load, loadMore } = useOrderList()

const view = ref<OrderView>('active')
const establishmentId = ref('')
const payment = ref('')
const establishments = ref<any[]>([])

const show = () => load(view.value, undefined, { establishment_id: establishmentId.value, payment_status: payment.value })
watch([view, establishmentId, payment], show)

onMounted(async () => {
  show()
  const { data } = await supabase.from('establishments').select('id, name').order('name')
  establishments.value = data || []
})
</script>
