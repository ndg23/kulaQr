<template>
  <div>
    <PageState v-if="loading" loading />
    <PageState v-else-if="!establishment" title="Établissement introuvable">
      <NuxtLink to="/admin/establishments" class="h-12 px-6 inline-flex items-center rounded-full bg-gray-900 text-white font-bold">Retour aux établissements</NuxtLink>
    </PageState>

    <template v-else>
      <PageHeader :title="establishment.name" :description="[establishment.address, establishment.phone].filter(Boolean).join(' · ')">
        <template #actions>
          <label class="h-11 pl-5 pr-1.5 inline-flex items-center gap-3 rounded-full bg-gray-100 text-sm font-bold text-gray-900">
            {{ establishment.is_active ? 'Actif' : 'Inactif' }}
            <AppleSwitch :model-value="!!establishment.is_active" aria-label="Établissement actif" @update:model-value="setActive" />
          </label>
        </template>
      </PageHeader>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-[34px]">
        <PageStatCard name="Produits" :value="stats.products" :icon="UtensilsCrossed" tone="blue" :to="`${base}/menu`" />
        <PageStatCard name="Catégories" :value="stats.categories" :icon="Layers" tone="violet" :to="`${base}/categories`" />
        <PageStatCard name="Commandes" :value="stats.orders" :icon="ShoppingBag" tone="orange" />
        <PageStatCard name="Ventes" :value="stats.revenue" :icon="Banknote" tone="green" />
      </div>

      <ul class="grid sm:grid-cols-2 gap-2">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="`${base}/${link.to}`" class="flex items-center gap-[13px] min-h-[55px] px-[13px] py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors">
            <IconBadge :icon="link.icon" :tone="link.tone" />
            <span class="flex-1 min-w-0">
              <span class="block font-extrabold text-gray-900">{{ link.name }}</span>
              <span class="block text-sm text-gray-500 truncate">{{ link.hint }}</span>
            </span>
            <ChevronRight class="w-5 h-5 text-gray-400 flex-shrink-0" />
          </NuxtLink>
        </li>
      </ul>

      <button type="button" class="mt-[21px] h-11 px-5 rounded-full text-sm font-bold text-red-600 hover:bg-gray-100" @click="remove">
        Supprimer l'établissement
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref, computed, onMounted } from 'vue'
import { Banknote, ChevronRight, Layers, Pencil, QrCode, ShoppingBag, UserRound, Users, UtensilsCrossed } from 'lucide-vue-next'
import IconBadge from '~/components/ui/IconBadge.vue'
import { useCustomToast } from '~/composables/useToast'
import { formatPrice } from '~/utils/format'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const id = String(route.params.id)
const base = `/admin/establishments/${id}`
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const establishment = ref<any>(null)
const ownerName = ref('')
const loading = ref(true)
// null tant que rien n'est compté : les tuiles affichent « — »
const stats = ref<Record<string, any>>({ products: null, categories: null, orders: null, revenue: null })

const links = computed(() => [
  { name: 'Menu', hint: 'Produits, prix et catégories', to: 'menu', icon: UtensilsCrossed, tone: 'blue' as const },
  { name: 'Informations', hint: 'Nom, contact et horaires', to: 'edit', icon: Pencil, tone: 'black' as const },
  { name: 'Propriétaire', hint: ownerName.value || 'Aucun propriétaire', to: 'owner', icon: UserRound, tone: 'violet' as const },
  { name: 'Personnel', hint: 'Équipe et codes PIN', to: 'staff', icon: Users, tone: 'green' as const },
  { name: 'QR code', hint: 'QR code du menu', to: 'qr', icon: QrCode, tone: 'pink' as const }
])

const loadStats = async () => {
  const count = (table: string) =>
    supabase.from(table).select('id', { count: 'exact', head: true }).eq('establishment_id', id)
  const [products, categories, orders, kpis] = await Promise.all([
    count('products'),
    count('categories'),
    count('orders'),
    supabase.rpc('get_restaurant_kpis', { establishment_uuid: id })
  ])
  stats.value = {
    products: products.count,
    categories: categories.count,
    orders: orders.count,
    revenue: kpis.data ? formatPrice(kpis.data.revenue_total) : null
  }
}

const setActive = async (active: boolean) => {
  if (!active && !(await askConfirm(`Désactiver ${establishment.value.name} ?`, 'Désactiver', 'Il ne recevra plus de commandes.'))) return
  const { error } = await supabase.from('establishments').update({ is_active: active }).eq('id', id)
  if (error) {
    console.error("Statut de l'établissement :", error)
    return showToast.error('Erreur', 'Impossible de modifier le statut')
  }
  establishment.value.is_active = active
  showToast.success(establishment.value.name, active ? 'Actif' : 'Inactif')
}

const remove = async () => {
  if (!(await askConfirm(`Supprimer ${establishment.value.name} ?`, 'Supprimer', 'Son menu et ses commandes seront perdus définitivement.'))) return
  const { error } = await supabase.from('establishments').delete().eq('id', id)
  if (error) {
    console.error("Suppression de l'établissement :", error)
    return showToast.error('Erreur', "Impossible de supprimer l'établissement")
  }
  showToast.success('Établissement supprimé')
  await navigateTo('/admin/establishments')
}

onMounted(async () => {
  const { data, error } = await supabase.from('establishments').select('*').eq('id', id).maybeSingle()
  if (error) console.error("Chargement de l'établissement :", error)
  establishment.value = data
  loading.value = false
  if (!data) return
  loadStats()
  if (data.user_id) {
    const { data: owner } = await supabase.from('users').select('full_name').eq('id', data.user_id).maybeSingle()
    ownerName.value = owner?.full_name || ''
  }
})
</script>
