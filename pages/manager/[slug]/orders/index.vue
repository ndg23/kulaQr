<template>
  <div>
    <header class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-[21px] mb-[27px]">
      <h1 class="text-[48px] lg:text-[72px] leading-[0.95] font-black tracking-tighter text-gray-900">Commandes<span class="text-kula-500">.</span></h1>
      <button
        type="button"
        class="h-[68px] px-[34px] rounded-full bg-kula-500 text-black text-[21px] font-black inline-flex items-center justify-center gap-2 hover:brightness-95 active:scale-[0.97] transition-all"
        @click="openSheet"
      >
        <Plus class="w-6 h-6" :stroke-width="3" />
        Nouvelle commande
      </button>
    </header>

    <PageTabs v-model="view" label="Affichage" :tabs="[{ name: 'En cours', value: 'active' }, { name: 'Historique', value: 'done' }]" />

    <PageState v-if="loading" loading />
    <PageState v-else-if="failed" title="Impossible de charger les commandes">
      <button type="button" class="h-12 px-6 rounded-full bg-gray-900 text-white font-bold" @click="load(view, LIMITS[view])">Réessayer</button>
    </PageState>
    <OrderBoard
      v-else-if="view === 'active'"
      :orders="orders"
      :busy-ids="busyIds"
      :link-base="`${base}/orders`"
      @status="setStatus"
    />
    <PageState v-else-if="!orders.length" title="Aucune commande terminée" />
    <OrderHistory v-else :orders="orders" :total="total" :link-base="`${base}/orders`" @more="loadMore" />

    <OrderUndo :change="undoable" @undo="undo" />
    <OrderSheet :open="sheetOpen" :establishment-id="slug" :save="save" @close="closeSheet" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Plus } from 'lucide-vue-next'
import type { OrderView } from '~/composables/useOrderList'
import type { OrderDraft } from '~/components/OrderComposer.vue'
import OrderSheet from '~/components/OrderSheet.vue'
import { useCustomToast } from '~/composables/useToast'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const LIMITS: Record<OrderView, number> = { active: 200, done: 30 }

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}`

const view = ref<OrderView>('active')
const { orders, total, loading, failed, busyIds, undoable, load, reload, loadMore, setStatus, undo } = useOrderList(slug)
const live = useLiveOrders()
const { sheetOpen, openSheet, closeSheet } = useOrderSheet()
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const save = async ({ order, items }: OrderDraft) => {
  const { data, error } = await supabase
    .from('orders')
    .insert({ ...order, establishment_id: slug, status: 'confirmed' })
    .select('id')
    .single()
  if (error) throw error

  const { error: itemsError } = await supabase.from('order_items').insert(items.map(item => ({ ...item, order_id: data.id })))
  if (itemsError) {
    // Pas de commande vide : on supprime celle qu'on vient de créer
    await supabase.from('orders').delete().eq('id', data.id)
    throw itemsError
  }
  showToast.success('Commande envoyée en cuisine')
  await closeSheet()
  if (view.value === 'active') await reload()
  else view.value = 'active'
}

watch(view, value => load(value, LIMITS[value]))

onMounted(async () => {
  await load(view.value, LIMITS[view.value])
  live.listen(`orders:${slug}`, reload)
})
</script>
