<template>
  <div>
    <MenuTabs :base="base" />
    <PageHeader title="Produits" :description="subtitle" :action="{ label: 'Nouveau produit', to: `${base}/menu/new` }" />

    <PageState v-if="loading" loading />
    <PageState v-else-if="failed" title="Impossible de charger les produits" text="Vérifiez votre connexion internet">
      <button type="button" class="h-12 px-6 rounded-full bg-gray-900 text-white font-bold" @click="loadProducts">Réessayer</button>
    </PageState>
    <PageState v-else-if="!products.length" title="Votre carte est vide" text="Ajoutez votre premier produit" />

    <template v-else>
      <label class="relative block mb-[13px]">
        <span class="sr-only">Rechercher un produit</span>
        <Search class="absolute left-[21px] top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
        <input
          v-model="search"
          type="search"
          placeholder="Rechercher un produit"
          class="w-full h-[55px] !pl-[55px] rounded-full bg-gray-100 border-0 focus:ring-2 focus:ring-gray-900"
        />
      </label>

      <div class="flex flex-wrap items-start gap-[13px]">
        <select v-model="category" aria-label="Catégorie" class="h-[52px] w-full sm:w-auto sm:min-w-56 rounded-full bg-gray-100 border-0 font-bold text-gray-900 focus:ring-2 focus:ring-gray-900">
          <option value="">Toutes les catégories</option>
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <PageTabs
          v-model="stock"
          label="Disponibilité"
          fill
          :tabs="[
            { name: 'Tous', value: 'all', count: products.length },
            { name: 'Disponibles', value: 'on', count: products.length - soldOut },
            { name: 'Épuisés', value: 'off', count: soldOut }
          ]"
        />
      </div>

      <PageState v-if="!visible.length" title="Aucun produit trouvé" text="Essayez une autre recherche ou une autre catégorie" />
      <ul v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[13px]">
        <li v-for="product in visible" :key="product.id" class="relative flex flex-col rounded-[34px] border border-gray-200 bg-white overflow-hidden hover:border-gray-400 transition-colors">
          <NuxtLink :to="`${base}/menu/${product.id}/edit`" :aria-label="`Modifier ${product.name}`" class="flex-1">
            <span class="block aspect-[4/3] bg-gray-50">
              <img
                v-if="product.image_url && !broken.has(product.id)"
                :src="product.image_url"
                alt=""
                loading="lazy"
                class="w-full h-full object-cover"
                :class="!product.is_available && 'grayscale opacity-50'"
                @error="broken.add(product.id)"
              />
              <span v-else class="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon class="w-9 h-9" /></span>
            </span>
            <span class="block px-[21px] pt-[13px]">
              <span class="block font-extrabold leading-tight text-gray-900 line-clamp-2">{{ product.name }}</span>
              <span class="block mt-1 font-black text-gray-900 tabular-nums">{{ formatPrice(product.price) }}</span>
            </span>
          </NuxtLink>

          <span v-if="!product.is_available" class="absolute top-[13px] left-[13px] h-7 px-[13px] inline-flex items-center rounded-full bg-[#FFEA00] text-xs font-black text-black">Épuisé</span>
          <button
            type="button"
            :aria-label="`Supprimer ${product.name}`"
            class="absolute top-2 right-2 w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-red-600"
            @click="deleteProduct(product)"
          >
            <Trash2 class="w-4 h-4" />
          </button>

          <div class="flex items-center justify-between gap-2 px-[21px] pt-2 pb-[17px]">
            <span class="min-w-0 text-xs text-gray-500 truncate">{{ product.categories?.name || 'Sans catégorie' }}</span>
            <AppleSwitch
              class="flex-shrink-0"
              :model-value="!!product.is_available"
              :aria-label="`${product.name} disponible`"
              @update:model-value="setAvailable(product, $event)"
            />
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref, reactive, computed, onMounted } from 'vue'
import { ImageIcon, Search, Trash2 } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { formatPrice } from '~/utils/format'
import { plainText } from '~/utils/plainText'

// Carte d'un établissement : même grille pour le gérant et l'admin
const props = defineProps<{
  establishmentId: string
  /** Début des liens : /manager/<id> ou /admin/establishments/<id> */
  base: string
  subtitle?: string
}>()

const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const products = ref<any[]>([])
const categories = ref<any[]>([])
const loading = ref(true)
const failed = ref(false)
const search = ref('')
const category = ref('')
const stock = ref('all')
const broken = reactive(new Set<string>())

const soldOut = computed(() => products.value.filter(product => !product.is_available).length)
const subtitle = computed(() => props.subtitle || 'Prix et disponibilité de votre carte')

const visible = computed(() => {
  const query = plainText(search.value.trim())
  return products.value.filter(product =>
    (!category.value || product.category_id === category.value)
    && (stock.value === 'all' || !!product.is_available === (stock.value === 'on'))
    && (!query || plainText(`${product.name} ${product.description || ''}`).includes(query))
  )
})

const loadProducts = async () => {
  loading.value = true
  failed.value = false
  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from('products')
      .select('id, name, description, price, image_url, is_available, category_id, categories(name)')
      .eq('establishment_id', props.establishmentId)
      .order('name'),
    supabase.from('categories').select('id, name').eq('establishment_id', props.establishmentId).order('order_number')
  ])
  const error = productsRes.error || categoriesRes.error
  if (error) {
    console.error('Chargement des produits :', error)
    failed.value = true
  }
  products.value = productsRes.data || []
  categories.value = categoriesRes.data || []
  loading.value = false
}

const setAvailable = async (product: any, available: boolean) => {
  product.is_available = available
  const { error } = await supabase.from('products').update({ is_available: available }).eq('id', product.id)
  if (error) {
    console.error('Disponibilité du produit :', error)
    product.is_available = !available
    return showToast.error('Erreur', 'Impossible de modifier la disponibilité')
  }
  showToast.success(product.name, available ? 'Disponible' : 'Épuisé')
}

const deleteProduct = async (product: any) => {
  if (!(await askConfirm(`Supprimer « ${product.name} » ?`, 'Supprimer', 'Le produit disparaît de la carte.'))) return
  const { error } = await supabase.from('products').delete().eq('id', product.id)
  if (error) {
    console.error('Suppression du produit :', error)
    return showToast.error('Erreur', 'Impossible de supprimer le produit')
  }
  products.value = products.value.filter(p => p.id !== product.id)
  showToast.success('Produit supprimé')
}

onMounted(loadProducts)
</script>
