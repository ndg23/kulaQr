<template>
  <div>
    <ManagerMenuTabs />
    <PageHeader
      title="Catégories"
      description="Organisez vos produits en catégories"
      :action="{ label: 'Nouvelle catégorie', to: `${base}/new` }"
    />

    <PageState v-if="loading" loading />
    <PageState v-else-if="!categories.length" title="Commencez votre menu" text="Créez une catégorie pour y ranger vos produits" />

    <ul v-else class="divide-y divide-gray-100 rounded-[34px] border border-gray-200">
      <li v-for="category in categories" :key="category.id" class="flex items-center gap-[13px] p-[13px]">
        <NuxtLink :to="`${base}/${category.id}/edit`" class="flex-1 min-w-0 flex items-center gap-[13px]">
          <img
            v-if="category.image_url && !category.imageError"
            :src="category.image_url"
            alt=""
            loading="lazy"
            class="w-[55px] h-[55px] flex-shrink-0 rounded-[21px] object-cover bg-gray-100"
            @error="category.imageError = true"
          />
          <span v-else class="w-[55px] h-[55px] flex-shrink-0 rounded-[21px] bg-blue-100 text-blue-600 flex items-center justify-center">
            <component :is="categoryIcon(category.name)" class="w-6 h-6" />
          </span>
          <span class="min-w-0">
            <span class="block font-extrabold text-gray-900 truncate">{{ category.name }}</span>
            <span class="block text-sm text-gray-500 truncate">
              {{ countLabel(category) }}<template v-if="category.description"> · {{ category.description }}</template>
            </span>
          </span>
        </NuxtLink>
        <button
          type="button"
          :aria-label="`Supprimer ${category.name}`"
          class="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-gray-100"
          @click="deleteCategory(category)"
        >
          <Trash2 class="w-5 h-5" />
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Trash2, UtensilsCrossed, Coffee, Pizza, IceCream, Wine, Beer } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}/categories`
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const categories = ref<any[]>([])
const loading = ref(true)

const productCount = (category: any): number => category.products?.[0]?.count || 0
const countLabel = (category: any) => {
  const count = productCount(category)
  return `${count} produit${count > 1 ? 's' : ''}`
}

const ICONS: [RegExp, any][] = [
  [/pizza|pâte/, Pizza],
  [/bière|alcool/, Beer],
  [/boisson|vin/, Wine],
  [/glace|dessert/, IceCream],
  [/café|thé/, Coffee]
]
const categoryIcon = (name = '') =>
  ICONS.find(([pattern]) => pattern.test(name.toLowerCase()))?.[1] || UtensilsCrossed

const loadCategories = async () => {
  const { data, error } = await supabase
    .from('categories')
    .select('*, products(count)')
    .eq('establishment_id', slug)
    .order('order_number')
  if (error) {
    console.error('Chargement des catégories :', error)
    showToast.error('Erreur', 'Impossible de charger les catégories')
  }
  categories.value = data || []
  loading.value = false
}

const deleteCategory = async (category: any) => {
  const warning = productCount(category)
    ? `« ${category.name} » contient ${countLabel(category)}, qui seront aussi supprimés. Supprimer la catégorie ?`
    : `Supprimer la catégorie « ${category.name} » ?`
  if (!confirm(warning)) return

  const { error } = await supabase.from('categories').delete().eq('id', category.id)
  if (error) {
    console.error('Suppression de la catégorie :', error)
    return showToast.error('Erreur', 'Impossible de supprimer la catégorie')
  }
  categories.value = categories.value.filter(c => c.id !== category.id)
  showToast.success('Catégorie supprimée')
}

onMounted(loadCategories)
</script>
