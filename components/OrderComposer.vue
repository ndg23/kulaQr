<template>
  <div>
    <PageState v-if="loading" loading />
    <PageState v-else-if="failed" title="Impossible de charger la carte" text="Vérifiez votre connexion internet">
      <button type="button" class="h-[55px] px-[34px] rounded-full bg-gray-900 text-white font-bold" @click="loadMenu">Réessayer</button>
    </PageState>
    <PageState v-else-if="!products.length" title="Aucun produit disponible" text="Ajoutez des produits à la carte pour prendre une commande" />

    <form v-else class="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-[34px] lg:items-start" @submit.prevent="submit">
      <div class="min-w-0">
        <h2 class="mb-[13px] text-[21px] font-black text-gray-900">Table</h2>
        <div class="flex flex-wrap gap-2 mb-[34px]" role="radiogroup" aria-label="Table">
          <button
            v-for="table in [TAKEAWAY, ...tables]"
            :key="table.id"
            type="button"
            role="radio"
            :aria-checked="tableId === table.id"
            class="min-w-[55px] h-[55px] px-[21px] rounded-full text-[17px] font-black transition-colors"
            :class="tableId === table.id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'"
            @click="tableId = table.id"
          >{{ table.table_number }}</button>
        </div>

        <h2 class="mb-[13px] text-[21px] font-black text-gray-900">Produits</h2>
        <label class="relative block mb-[13px]">
          <span class="sr-only">Rechercher un produit</span>
          <Search class="absolute left-[21px] top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
          <input
            v-model="search"
            type="search"
            placeholder="Rechercher un produit"
            class="w-full h-[55px] !pl-[55px] pr-[21px] rounded-full bg-gray-100 border-0 text-[17px] focus:ring-2 focus:ring-kula-500"
            @keydown.enter.prevent
          />
        </label>
        <div class="flex gap-2 mb-[21px] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label="Catégories">
          <button
            v-for="c in [{ id: '', name: 'Tous' }, ...categories]"
            :key="c.id"
            type="button"
            :aria-pressed="category === c.id"
            class="h-11 px-[21px] flex-shrink-0 rounded-full text-sm font-bold transition-colors"
            :class="category === c.id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'"
            @click="category = c.id"
          >{{ c.name }}</button>
        </div>

        <PageState v-if="!visible.length" title="Aucun produit trouvé" />
        <ul v-else class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-[13px]">
          <li v-for="product in visible" :key="product.id" class="relative">
            <button
              type="button"
              class="w-full h-full flex flex-col rounded-[34px] overflow-hidden text-left active:scale-[0.97] transition-transform"
              :class="quantities[product.id] ? 'bg-kula-500 text-black' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'"
              :aria-label="`Ajouter ${product.name}, ${formatPrice(product.price)}`"
              @click="change(product.id, 1)"
            >
              <span class="block w-full aspect-[4/3] bg-gray-200">
                <img v-if="product.image_url" :src="product.image_url" alt="" loading="lazy" class="w-full h-full object-cover" />
                <span v-else class="w-full h-full flex items-center justify-center text-gray-400"><Utensils class="w-9 h-9" /></span>
              </span>
              <span class="block px-[17px] pt-[13px] pb-[17px]">
                <span class="block font-black leading-tight break-words">{{ product.name }}</span>
                <span class="block mt-1 text-sm font-bold opacity-70 tabular-nums">{{ formatPrice(product.price) }}</span>
              </span>
            </button>
            <span
              v-if="quantities[product.id]"
              class="absolute top-2 right-2 min-w-11 h-11 px-2 rounded-full bg-gray-900 text-white text-[17px] font-black tabular-nums flex items-center justify-center pointer-events-none"
              aria-hidden="true"
            >{{ quantities[product.id] }}</span>
          </li>
        </ul>
      </div>

      <!-- Ticket -->
      <section ref="ticket" aria-label="Commande en cours" class="mt-[34px] lg:mt-0 lg:sticky lg:top-0 rounded-[34px] bg-gray-100 p-[21px] scroll-mt-20">
        <div class="flex items-center justify-between gap-2 min-h-11">
          <h2 class="text-[21px] font-black text-gray-900">{{ tableId ? `Table ${selectedTable?.table_number}` : TAKEAWAY.table_number }}</h2>
          <button v-if="lines.length" type="button" class="h-11 px-[17px] rounded-full text-sm font-bold text-red-600 hover:bg-white" @click="quantities = {}">Vider</button>
        </div>

        <p v-if="!lines.length" class="py-[34px] text-center font-bold text-gray-500">Touchez un produit pour l'ajouter</p>
        <ul v-else class="my-[13px] space-y-2 lg:max-h-[40vh] lg:overflow-y-auto">
          <li v-for="line in lines" :key="line.id" class="flex items-center gap-2 rounded-[27px] bg-white p-1.5 pl-[17px]">
            <span class="flex-1 min-w-0">
              <span class="block font-extrabold leading-tight text-gray-900 break-words">{{ line.name }}</span>
              <span class="block text-sm text-gray-500 tabular-nums">{{ formatPrice(line.quantity * line.price) }}</span>
            </span>
            <button type="button" :aria-label="`Retirer ${line.name}`" class="w-11 h-11 flex-shrink-0 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center" @click="change(line.id, -1)">
              <Minus class="w-4 h-4" :stroke-width="3" />
            </button>
            <span class="min-w-5 text-center font-black tabular-nums">{{ line.quantity }}</span>
            <button type="button" :aria-label="`Ajouter ${line.name}`" class="w-11 h-11 flex-shrink-0 rounded-full bg-gray-900 text-white flex items-center justify-center" @click="change(line.id, 1)">
              <Plus class="w-4 h-4" :stroke-width="3" />
            </button>
          </li>
        </ul>

        <input
          v-model="notes"
          type="text"
          maxlength="300"
          aria-label="Note pour la cuisine"
          placeholder="Note pour la cuisine"
          class="w-full h-[55px] px-[21px] rounded-full !bg-white border-0"
          @keydown.enter.prevent
        />
        <p v-if="error" role="alert" class="mt-[13px] rounded-[21px] bg-red-100 px-[17px] py-3 text-sm font-bold text-red-900">{{ error }}</p>

        <div class="mt-[21px] flex items-baseline justify-between px-1">
          <span class="font-bold text-gray-700">Total</span>
          <span class="text-[28px] leading-none font-black text-gray-900 tabular-nums">{{ formatPrice(total) }}</span>
        </div>
        <button type="submit" class="hidden lg:flex mt-[17px] w-full h-[55px] rounded-full bg-kula-500 text-black text-[17px] font-black items-center justify-center gap-2 hover:brightness-95 disabled:opacity-40" :disabled="!lines.length || saving">
          <ChefHat class="w-5 h-5" />
          {{ saving ? 'Envoi...' : 'Envoyer en cuisine' }}
        </button>
      </section>

      <!-- Téléphone : le total et l'envoi restent sous le pouce -->
      <div
        v-if="lines.length"
        class="lg:hidden sticky z-20 bottom-0 mt-[21px] flex items-center gap-2 rounded-full bg-gray-900 text-white p-1.5"
      >
        <button type="button" class="flex-1 min-w-0 pl-[17px] text-left" aria-label="Voir la commande" @click="ticket?.scrollIntoView({ behavior: 'smooth' })">
          <span class="block text-[17px] leading-tight font-black tabular-nums">{{ formatPrice(total) }}</span>
          <span class="block text-xs font-bold text-white/70">{{ count }} article{{ count > 1 ? 's' : '' }}</span>
        </button>
        <button type="submit" aria-label="Envoyer en cuisine" class="h-[55px] px-[28px] rounded-full bg-kula-500 text-black font-black disabled:opacity-60" :disabled="saving">
          {{ saving ? 'Envoi...' : 'Envoyer' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ChefHat, Minus, Plus, Search, Utensils } from 'lucide-vue-next'
import { formatPrice } from '~/utils/format'
import { plainText } from '~/utils/plainText'

export interface OrderDraft {
  order: { table_id: string | null, table_number: number | null, total_amount: number, notes: string | null }
  items: { product_id: string, quantity: number, unit_price: number, subtotal: number }[]
}

// Prise de commande : même écran pour le caissier et le gérant.
// `save` enregistre la commande avec les droits de la page ; une erreur levée s'affiche dans le ticket.
const props = defineProps<{
  establishmentId: string
  save: (draft: OrderDraft) => Promise<void>
}>()

const TAKEAWAY = { id: '', table_number: 'À emporter' }

const supabase = useSupabaseClient() as any

const tables = ref<any[]>([])
const categories = ref<any[]>([])
const products = ref<any[]>([])
const quantities = ref<Record<string, number>>({})
const tableId = ref('')
const category = ref('')
const search = ref('')
const notes = ref('')
const loading = ref(true)
const failed = ref(false)
const saving = ref(false)
const error = ref('')
const ticket = ref<HTMLElement | null>(null)

const selectedTable = computed(() => tables.value.find(table => table.id === tableId.value))
const lines = computed(() =>
  products.value
    .filter(product => quantities.value[product.id])
    .map(product => ({ id: product.id, name: product.name, price: Number(product.price), quantity: quantities.value[product.id] }))
)
const count = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
const total = computed(() => lines.value.reduce((sum, line) => sum + line.quantity * line.price, 0))

const visible = computed(() => {
  const query = plainText(search.value.trim())
  return products.value.filter(product =>
    (!category.value || product.category_id === category.value) && (!query || plainText(product.name).includes(query))
  )
})

const change = (id: string, delta: number) => {
  const { [id]: quantity = 0, ...others } = quantities.value
  quantities.value = quantity + delta > 0 ? { ...quantities.value, [id]: quantity + delta } : others
}

const loadMenu = async () => {
  loading.value = true
  failed.value = false
  const id = props.establishmentId
  const [tablesRes, categoriesRes, productsRes] = await Promise.all([
    supabase.from('tables').select('id, table_number').eq('establishment_id', id).eq('is_active', true),
    supabase.from('categories').select('id, name').eq('establishment_id', id).order('order_number'),
    supabase.from('products').select('id, name, price, category_id, image_url').eq('establishment_id', id).eq('is_available', true).order('order_number')
  ])
  const loadError = tablesRes.error || categoriesRes.error || productsRes.error
  if (loadError) {
    console.error('Chargement de la carte :', loadError)
    failed.value = true
  }
  // Tri numérique : 2 avant 10
  tables.value = (tablesRes.data || []).sort((a: any, b: any) =>
    String(a.table_number).localeCompare(String(b.table_number), 'fr', { numeric: true })
  )
  // Même ordre que la carte : par catégorie, puis par produit (le tri garde l'ordre reçu)
  const rank = new Map((categoriesRes.data || []).map((c: any, index: number) => [c.id, index]))
  const rankOf = (product: any) => rank.get(product.category_id) as number ?? rank.size
  products.value = (productsRes.data || []).sort((a: any, b: any) => rankOf(a) - rankOf(b))
  categories.value = (categoriesRes.data || []).filter((c: any) => products.value.some(product => product.category_id === c.id))
  loading.value = false
}

const submit = async () => {
  if (!lines.value.length || saving.value) return
  saving.value = true
  error.value = ''
  try {
    await props.save({
      order: {
        table_id: tableId.value || null,
        table_number: parseInt(selectedTable.value?.table_number, 10) || null,
        total_amount: total.value,
        notes: notes.value.trim() || null
      },
      items: lines.value.map(line => ({
        product_id: line.id,
        quantity: line.quantity,
        unit_price: line.price,
        subtotal: line.quantity * line.price
      }))
    })
  } catch (err: any) {
    console.error('Création de la commande :', err)
    error.value = "La commande n'a pas été envoyée. Réessayez."
    ticket.value?.scrollIntoView({ behavior: 'smooth' })
  } finally {
    saving.value = false
  }
}

defineExpose({ count })

onMounted(loadMenu)
</script>
