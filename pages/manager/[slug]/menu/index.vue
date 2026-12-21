<template>
  <div>
    <ManagerMenuTabs />

    <!-- Modern Header -->
    <ManagerModernHeader
      title="Menu"
      subtitle="Gérez vos produits et catégories"
      :icon="MenuIcon"
      :primary-action="{
        label: 'Ajouter',
        icon: Plus,
        action: openAddProduct
      }"
    
    />

    <!-- Search Bar -->
    <!-- <div class="max-w-7xl mx-auto px-8 py-6">
      <div class="relative">
        <Search class="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
          v-model="search"
                type="text"
                placeholder="Rechercher un produit..."
          class="w-full pl-12 pr-6 py-4 bg-white border border-gray-200 rounded-2xl text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
        />
      </div>
    </div> -->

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

      <p v-if="loading" class="py-[89px] text-center text-gray-500">Chargement...</p>
      <p v-else-if="!filteredProducts.length" class="py-[89px] text-center text-gray-500 font-semibold">Aucun produit</p>

      <ul v-else class="divide-y divide-gray-100 rounded-[34px] border border-gray-200">
        <li v-for="product in filteredProducts" :key="product.id" class="flex items-center gap-[13px] p-[13px]">
          <button type="button" class="flex-1 min-w-0 flex items-center gap-[13px] text-left" @click="editProduct(product)">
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
          </button>
          <button
            type="button"
            role="switch"
            :aria-checked="product.is_available"
            :aria-label="`Disponibilité de ${product.name}`"
            class="relative inline-flex h-[31px] w-[51px] flex-shrink-0 items-center rounded-full transition-colors"
            :class="product.is_available ? 'bg-green-500' : 'bg-gray-300'"
            @click="updateAvailability(product, !product.is_available)"
          >
            <span
              class="inline-block h-[27px] w-[27px] rounded-full bg-white shadow transition-transform"
              :class="product.is_available ? 'translate-x-[22px]' : 'translate-x-[2px]'"
            />
          </button>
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
import { ref, computed, onMounted, watch } from 'vue'
import { Plus, Menu as MenuIcon, Trash2 } from 'lucide-vue-next'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'
import { useEstablishment } from '~/composables/useEstablishment'

const route = useRoute()
const slug = route.params.slug
const { client: supabase } = useSupabaseWrapper()
const {showToast} = useCustomToast()
const { establishment } = useEstablishment()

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
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(price)
}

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
  loading.value = true
  try {
    // Load categories
    const { data: categoriesData, error: categoriesError } = await supabase
      .from('categories')
      .select('*')
      .eq('establishment_id', establishment.value?.id)
      .order('name')

    if (categoriesError) throw categoriesError
    categories.value = categoriesData as any[] || []
    
    // Load products directly by establishment_id
    const { data: productsData, error: productsError } = await supabase
      .from('products')
      .select('*, category:categories(name)')
      .eq('establishment_id', establishment.value?.id)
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
    // Revert the change
    product.is_available = !isAvailable
  }
}

const editProduct = (product: any) => navigateTo(`/manager/${slug}/menu/${product.id}/edit`)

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

const openAddProduct = () => navigateTo(`/manager/${slug}/menu/new`)

// Initial load
onMounted(loadData)

// Watch for route changes to reload data
watch(() => route.path, async (newPath, oldPath) => {
  if (newPath && newPath !== oldPath) {
    await loadData()
  }
}, { immediate: true })

definePageMeta({
  layout: 'manager'
})
</script>

<style scoped>
/* Smooth element appearance animation */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.grid > div {
  animation: fadeInUp 0.4s ease-out;
  animation-fill-mode: both;
}

.grid > div:nth-child(1) { animation-delay: 0.05s; }
.grid > div:nth-child(2) { animation-delay: 0.1s; }
.grid > div:nth-child(3) { animation-delay: 0.15s; }
.grid > div:nth-child(4) { animation-delay: 0.2s; }
.grid > div:nth-child(5) { animation-delay: 0.25s; }
.grid > div:nth-child(6) { animation-delay: 0.3s; }
.grid > div:nth-child(7) { animation-delay: 0.35s; }
.grid > div:nth-child(8) { animation-delay: 0.4s; }
.grid > div:nth-child(9) { animation-delay: 0.45s; }
.grid > div:nth-child(10) { animation-delay: 0.5s; }
.grid > div:nth-child(11) { animation-delay: 0.55s; }
.grid > div:nth-child(12) { animation-delay: 0.6s; }

/* Enhanced hover effects */
.ManagerModernCard {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.ManagerModernCard:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* Improved focus states */
input:focus, button:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Better scrollbar styling */
.overflow-x-auto::-webkit-scrollbar {
  height: 6px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Line clamp utility */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-clamp: 2;
  overflow: hidden;
}
</style> 