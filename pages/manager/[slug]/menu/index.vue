<template>
  <div>
    <ManagerMenuTabs />

    <PageHeader title="Produits" description="Prix et disponibilité de votre carte" :action="{ label: 'Ajouter', to: `/manager/${slug}/menu/new` }" />

    <main>
      <div class="flex flex-col sm:flex-row gap-[13px] mb-[21px]">
        <input
          v-model="search"
          type="search"
          placeholder="Rechercher un produit"
          class="flex-1 min-w-0 h-[55px] px-[21px] rounded-full border border-gray-200 focus:border-gray-900 focus:outline-none"
          @input="handleSearch"
        />
        <select v-model="activeCategory" aria-label="Catégorie" class="h-[55px] px-[21px] rounded-full border border-gray-200 bg-white">
          <option value="all">Toutes les catégories</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
        </select>
      </div>

      <PageState v-if="loading" loading />
      <PageState v-else-if="!filteredProducts.length" title="Aucun produit" :text="products.length ? 'Essayez une autre recherche' : 'Ajoutez votre premier produit'" />

      <ul v-else class="divide-y divide-gray-100 rounded-[34px] border border-gray-200">
        <li v-for="product in filteredProducts" :key="product.id" class="flex items-center gap-[13px] p-[13px]">
          <NuxtLink :to="`/manager/${slug}/menu/${product.id}/edit`" class="flex-1 min-w-0 flex items-center gap-[13px]">
            <img
              :src="product.image_url || '/images/product-empty.png'"
              alt=""
              loading="lazy"
              class="w-[55px] h-[55px] flex-shrink-0 rounded-[21px] object-cover bg-gray-100"
              :class="!product.is_available && 'grayscale opacity-50'"
            />
            <span class="min-w-0">
            <span class="block font-extrabold truncate" :class="product.is_available ? 'text-gray-900' : 'text-gray-400'">{{ product.name }}</span>
            <span class="block text-sm text-gray-500 truncate">
              {{ formatPrice(product.price) }} · {{ product.is_available ? getCategoryName(product.category_id) : 'Épuisé' }}
            </span>
            </span>
          </NuxtLink>
          <AppleSwitch
            class="flex-shrink-0"
            :model-value="!!product.is_available"
            :aria-label="`Disponibilité de ${product.name}`"
            @update:model-value="updateAvailability(product, $event)"
          />
          <button
            type="button"
            :aria-label="`Supprimer ${product.name}`"
            class="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-gray-100"
            @click="confirmDeleteProduct(product)"
          >
            <Trash2 class="w-5 h-5" />
          </button>
        </li>
      </ul>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Trash2 } from 'lucide-vue-next'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'
import { formatPrice } from '~/utils/format'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()

// State
const activeCategory = ref('all')
const categories = ref<any[]>([])
const products = ref<any[]>([])
const loading = ref(true)
const search = ref('')

// Computed
const filteredProducts = computed(() => {
  let filtered = products.value

  // Filter by category
  if (activeCategory.value !== 'all') {
    filtered = filtered.filter((product: any) => product.category_id === activeCategory.value)
  }

  // Filter by search
  if (search.value) {
    const searchLower = search.value.toLowerCase()
    filtered = filtered.filter((product: any) => 
      product.name.toLowerCase().includes(searchLower) ||
      product.description?.toLowerCase().includes(searchLower)
    )
  }

  return filtered
})

// Methods
const handleSearch = () => {
  // Reset category filter when searching
  if (search.value) {
    activeCategory.value = 'all'
  }
}

const getCategoryName = (categoryId: string) => {
  const category = categories.value.find((c: any) => c.id === categoryId) as any
  return category ? category.name : 'Sans catégorie'
}

const loadData = async () => {
  try {
    // Load categories
    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .eq('establishment_id', slug)
      .order('name')

    if (categoriesError) throw categoriesError
    categories.value = categoriesData as any[] || []
    
    // Load products directly by establishment_id
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('id, name, description, price, image_url, is_available, category_id')
      .eq('establishment_id', slug)
      .order('name')

    if (productsError) throw productsError
    products.value = productsData as any[] || []
  } catch (err) {
    console.error('Erreur chargement:', err)
    showToast.error('Erreur', 'Impossible de charger les données')
  } finally {
    loading.value = false
  }
}

const updateAvailability = async (product: any, isAvailable: boolean) => {
  try {
    const { error } = await supabase
      .from('products')
      .update({ is_available: isAvailable })
      .eq('id', product.id)

    if (error) throw error
    
    // Update local state
    product.is_available = isAvailable
    
    showToast.success(
      'Disponibilité mise à jour', 
      `Le produit "${product.name}" est maintenant ${isAvailable ? 'disponible' : 'indisponible'}`
    )
  } catch (err) {
    console.error('Erreur mise à jour:', err)
    showToast.error('Erreur', 'Impossible de mettre à jour la disponibilité')
  }
}

const confirmDeleteProduct = (product: any) => {
  if (confirm(`Êtes-vous sûr de vouloir supprimer le produit "${product.name}" ? Cette action est irréversible.`)) {
    deleteProduct(product)
  }
}

const deleteProduct = async (product: any) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)

    if (error) throw error

    // Remove from local state
    const index = products.value.findIndex((p: any) => p.id === product.id)
    if (index !== -1) {
      products.value.splice(index, 1)
    }

    showToast.success('Produit supprimé', 'Le produit a été supprimé avec succès')
  } catch (err) {
    console.error('Erreur suppression:', err)
    showToast.error('Erreur', 'Impossible de supprimer le produit')
  }
}

onMounted(loadData)
</script>
