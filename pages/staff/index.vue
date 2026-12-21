<template>
  <div>
    <div class="flex items-center justify-between gap-[13px] mb-[21px]">
      <div class="inline-flex gap-1 p-1 rounded-full bg-gray-100">
        <button
          v-for="tab in statusFilters"
          :key="tab.value"
          type="button"
          class="h-11 px-[21px] rounded-full text-sm font-bold transition-colors"
          :class="filterStatus === tab.value ? 'bg-gray-900 text-white' : 'text-gray-700'"
          @click="filterStatus = tab.value"
        >
          {{ tab.label }} · {{ orders.filter(order => matchesFilter(order.status, tab.value)).length }}
        </button>
      </div>
      <button
        type="button"
        aria-label="Actualiser"
        class="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0"
        @click="refreshOrders"
      >
        <RefreshCw class="w-5 h-5" :class="isRefreshing && 'animate-spin'" />
      </button>
    </div>

    <div v-if="isLoading && !orders.length" class="flex justify-center py-[89px]">
      <Loader2 class="w-8 h-8 animate-spin text-gray-400" />
    </div>

    <div v-else-if="loadError" class="text-center py-[89px]">
      <p class="font-bold text-gray-900 mb-[13px]">Impossible de charger les commandes</p>
      <button type="button" class="h-[55px] px-[34px] rounded-full bg-gray-900 text-white font-bold" @click="loadOrders">Réessayer</button>
    </div>

    <p v-else-if="!filteredOrders.length" class="text-center py-[89px] text-gray-500 font-extrabold">Aucune commande</p>

    <ul v-else class="grid grid-cols-1 md:grid-cols-2 gap-[13px]">
      <li v-for="order in filteredOrders" :key="order.id" class="flex flex-col rounded-[34px] border border-gray-200 p-[21px]">
        <button type="button" class="flex items-start justify-between gap-[13px] text-left" @click="viewOrderDetails(order)">
          <span class="text-[34px] leading-none font-black text-gray-900">Table {{ order.tables?.table_number || order.table_number }}</span>
          <span class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold whitespace-nowrap" :class="statusStyle(order.status)">
            {{ translateStatus(order.status) }}
          </span>
        </button>
        <p class="text-sm text-gray-500 mt-1">{{ formatRelativeTime(order.created_at) }}</p>

        <ul class="my-[21px] space-y-2 flex-1">
          <li v-for="item in order.items" :key="item.id" class="flex items-center gap-[13px] text-[17px] text-gray-900">
            <img
              :src="item.products?.image_url || '/images/product-empty.png'"
              alt=""
              loading="lazy"
              class="w-[55px] h-[55px] flex-shrink-0 rounded-[21px] object-cover bg-gray-100"
            />
            <span class="min-w-0">
              <span class="font-black">{{ item.quantity }}×</span> {{ item.name }}
              <span v-if="item.notes" class="block text-sm text-gray-500">{{ item.notes }}</span>
            </span>
          </li>
        </ul>
        <p v-if="order.notes" class="rounded-[21px] bg-yellow-100 px-[13px] py-2 mb-[13px] text-sm text-yellow-900">{{ order.notes }}</p>
        <p class="text-right text-[21px] font-black text-gray-900 mb-[13px]">{{ formatPrice(order.total_amount) }}</p>

        <button
          v-if="nextStep(order.status)"
          type="button"
          class="w-full h-[55px] rounded-full bg-gray-900 text-white text-[17px] font-bold active:scale-[0.97] transition-transform"
          @click="updateOrderStatus(order.id, nextStep(order.status)!.status)"
        >
          {{ nextStep(order.status)!.label }}
        </button>
        <button
          v-if="canCancelOrder(order.status)"
          type="button"
          class="mt-2 h-11 rounded-full text-sm font-bold text-red-600"
          @click="cancelOrder(order.id)"
        >
          Annuler
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { RefreshCw, Loader2 } from 'lucide-vue-next'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'
import { useEstablishment } from '~/composables/useEstablishment'

const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()
const { establishment, fetchEstablishmentByUserId } = useEstablishment()

// State
const orders = ref<any[]>([])
const isLoading = ref(true)
const loadError = ref(false)
const isRefreshing = ref(false)
const searchQuery = ref('')
const filterStatus = ref('active')
const connectionStatus = ref<'connected' | 'disconnected'>('disconnected')

// Computed
const connectionStatusText = computed(() => 
  connectionStatus.value === 'connected' ? 'En ligne' : 'Hors ligne'
)

const role = ref('')
const activeStatuses = computed(() =>
  role.value === 'kitchen' ? ['confirmed', 'processing'] : ['pending', 'confirmed', 'processing']
)
const matchesFilter = (status: string, filter: string) =>
  filter === 'active' ? activeStatuses.value.includes(status) : status === filter

const statusFilters = [
  { value: 'active', label: 'À traiter' },
  { value: 'completed', label: 'Terminées' }
]

const NEXT_STEPS: Record<string, { status: string, label: string }> = {
  pending: { status: 'confirmed', label: 'Accepter' },
  confirmed: { status: 'processing', label: 'Préparer' },
  processing: { status: 'completed', label: 'Terminer' }
}
const nextStep = (status: string) => NEXT_STEPS[status]

const statusStyle = (status: string) => ({
  pending: 'bg-yellow-100 text-yellow-900',
  confirmed: 'bg-blue-100 text-blue-900',
  processing: 'bg-orange-100 text-orange-900',
  completed: 'bg-green-100 text-green-900'
}[status] || 'bg-gray-100 text-gray-700')

const filteredOrders = computed(() => {
  let filtered = orders.value

  // Filter by status
  filtered = filtered.filter(order => matchesFilter(order.status, filterStatus.value))
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(order => 
      order.orderNumber?.toLowerCase().includes(query) ||
      order.table_number?.toString().includes(query) ||
      order.items.some((item: any) => item.name.toLowerCase().includes(query))
    )
  }

  return filtered
})

// Methods
const loadOrders = async () => {
  isLoading.value = true
  loadError.value = false
  
  try {
    // Pour l'interface staff, récupérer l'établissement depuis la session staff
    const currentStaff = await getCurrentStaff()
    if (!currentStaff) {
      throw new Error('Session du personnel non trouvée')
    }
    
    // Charger l'établissement directement avec l'ID du staff
    if (!establishment.value) {
      const { data: establishmentData, error } = await supabase
        .from('establishments')
        .select('*')
        .eq('id', currentStaff.establishment_id)
        .single()
      
      if (error) throw error
      establishment.value = establishmentData
    }
    
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        tables (
          id,
          table_number,
          type,
          section_name,
          floor_level,
          capacity,
          location_description
        ),
        id,
        table_number,
        status,
        total_amount,
        payment_status,
        notes,
        created_at,
        updated_at,
        staff_id,
        staff:staff_id (
          id,
          username
        ),
        items:order_items(
          id,
          quantity,
          unit_price,
          notes,
          products(
            id,
            name,
            description,
            price,
            image_url
          )
        )
      `)
      .eq('establishment_id', establishment.value.id)
      .order('created_at', { ascending: false })
      .limit(50)
    
    if (error) throw error
    
    orders.value = data.map((order, index) => ({
      ...order,
      orderNumber: String(index + 1).padStart(3, '0'),
      items: order.items.map((item: any) => ({
        ...item,
        name: item.products?.name || 'Produit inconnu',
        productId: item.products?.id
      }))
    }))
    
    connectionStatus.value = 'connected'
    
    console.log('✅ Commandes chargées depuis l\'API:', orders.value.length)
  } catch (error) {
    console.error('Error loading orders:', error)
    showToast.error('Erreur', 'Impossible de charger les commandes')
    loadError.value = true
  } finally {
    isLoading.value = false
  }
}

const loadEstablishment = async () => {
  try {
    // Pour l'interface staff, utiliser la session PIN au lieu de Supabase Auth
    const currentStaff = await getCurrentStaff()
    if (!currentStaff) {
      throw new Error('Session du personnel non trouvée')
    }
    
    const { data: establishmentData, error } = await supabase
      .from('establishments')
      .select('*')
      .eq('id', currentStaff.establishment_id)
      .single()
    
    if (error) throw error
    establishment.value = establishmentData
  } catch (error) {
    console.error('Error loading establishment:', error)
    // Rediriger vers la page de connexion staff si pas de session
    navigateTo('/auth/pin')
  }
}

const refreshOrders = async () => {
  isRefreshing.value = true
  await loadOrders()
  isRefreshing.value = false
}

// Helper function to get current staff info (prioritizes PIN auth for staff interface)
const getCurrentStaff = async () => {
  try {
    const staffSession = localStorage.getItem('staff_session')
    if (staffSession) {
      const sessionData = JSON.parse(staffSession)
      if (sessionData.auth_type === 'pin') {
        if (sessionData.token) {
          // Le jeton est vérifié côté base : session valide, non expirée, compte toujours actif
          const { data: staffData, error } = await (supabase as any).rpc('staff_session_info', {
            p_token: sessionData.token
          })
          if (!error && staffData) return staffData
        } else if (sessionData.staff_id) {
          // Session sans jeton (fonctions SQL non installées) : ancienne vérification directe
          const { data: staffData, error } = await supabase
            .from('staff')
            .select('id, username, role, establishment_id')
            .eq('id', sessionData.staff_id)
            .eq('is_active', true)
            .maybeSingle()
          if (!error && staffData) return staffData
        }
        console.warn('⚠️ Session du personnel expirée ou invalide')
        localStorage.removeItem('staff_session')
      }
    }

    return null
  } catch (error) {
    console.error('Error getting current staff:', error)
    return null
  }
}

const updateOrderStatus = async (orderId: string, newStatus: string) => {
  try {
    // Récupérer l'ID du staff actuel (gère les deux types d'authentification)
    const currentStaff = await getCurrentStaff()
    if (!currentStaff) {
      showToast.error('Erreur', 'Informations du personnel non trouvées')
      return
    }

    const token = JSON.parse(localStorage.getItem('staff_session') || '{}').token

    if (token) {
      // La base vérifie la session, l'établissement et la transition de statut
      const { data: updated, error } = await (supabase as any).rpc('staff_set_order_status', {
        p_token: token,
        p_order_id: orderId,
        p_status: newStatus
      })

      if (error) throw error

      if (!updated) {
        showToast.error('Commande déjà mise à jour', 'Le statut de cette commande a changé')
        await loadOrders() // Recharger pour voir l'état actuel
        return
      }
    } else {
      // Session sans jeton : ancienne mise à jour directe
      const updateData: any = { status: newStatus, updated_at: new Date().toISOString() }
      if (newStatus === 'confirmed' || newStatus === 'processing') {
        updateData.staff_id = currentStaff.id
      }
      let expected = 'pending'
      if (newStatus === 'processing') expected = 'confirmed'
      else if (newStatus === 'completed') expected = 'processing'

      const { data: rows, error } = await (supabase as any)
        .from('orders')
        .update(updateData)
        .eq('id', orderId)
        .eq('status', expected)
        .select('id')

      if (error) throw error

      if (!rows || rows.length === 0) {
        showToast.error('Commande déjà mise à jour', 'Le statut de cette commande a changé')
        await loadOrders()
        return
      }
    }

    // Update local state
    const orderIndex = orders.value.findIndex(order => order.id === orderId)
    if (orderIndex !== -1) {
      orders.value[orderIndex].status = newStatus
      if (newStatus === 'confirmed' || newStatus === 'processing') {
        orders.value[orderIndex].staff_id = currentStaff.id
      }
    }
    
    showToast.success('Succès', `Commande mise à jour: ${translateStatus(newStatus)}`)
    
    console.log(`✅ Statut mis à jour: Commande ${orderId} → ${newStatus}`)
  } catch (err) {
    console.error('Error updating order status:', err)
    showToast.error('Erreur', 'Impossible de mettre à jour le statut')
  }
}

const cancelOrder = async (orderId: string) => {
  if (!confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
    return
  }
  
  try {
    await updateOrderStatus(orderId, 'cancelled')
    showToast.success('Commande annulée', 'La commande a été annulée avec succès')
  } catch (err) {
    console.error('Error cancelling order:', err)
    showToast.error('Erreur', 'Impossible d\'annuler la commande')
  }
}

// Une commande ne peut être annulée que si elle est en attente (pas encore acceptée)
const canCancelOrder = (status: string) => {
  return status === 'pending'
}

const viewOrderDetails = (order: any) => {
  navigateTo(`/staff/order-detail/${order.id}`)
}

// Utility functions
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF'
  }).format(price)
}

const translateStatus = (status: string) => {
  const translations: any = {
    'pending': 'En attente',
    'confirmed': 'Confirmée',
    'processing': 'En traitement',
    'completed': 'Terminée',
    'cancelled': 'Annulée'
  }
  
  return translations[status] || 'Inconnu'
}

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  const diffInHours = Math.floor(diffInMinutes / 60)
  const diffInDays = Math.floor(diffInHours / 24)
  
  if (diffInSeconds < 30) return 'À l\'instant'
  if (diffInSeconds < 60) return 'il y a 1 min'
  if (diffInMinutes < 60) return `il y a ${diffInMinutes} min`
  if (diffInHours < 24) return `il y a ${diffInHours}h`
  if (diffInDays < 7) return `il y a ${diffInDays}j`
  if (diffInDays < 30) return `il y a ${Math.floor(diffInDays / 7)} sem`
  if (diffInDays < 365) return `il y a ${Math.floor(diffInDays / 30)} mois`
  return `il y a ${Math.floor(diffInDays / 365)} an`
}

// Realtime subscription
let subscription: any = null

const setupRealtimeConnection = () => {
  if (!establishment.value?.id) return
  
  if (subscription) {
    subscription.unsubscribe()
  }
  
  subscription = supabase
    .channel(`orders-${establishment.value.id}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'orders',
        filter: `establishment_id=eq.${establishment.value.id}`
      },
      (payload) => {
        console.log('🔄 Mise à jour en temps réel:', payload)
        loadOrders()
        playNotificationSound()
      }
    )
    .subscribe((status) => {
      connectionStatus.value = status === 'SUBSCRIBED' ? 'connected' : 'disconnected'
    })
}

const playNotificationSound = () => {
  const audio = new Audio('/sounds/new-order.mp3')
  audio.play().catch(() => {
    // Gérer l'erreur silencieusement (les navigateurs peuvent bloquer l'autoplay)
  })
}
// Lifecycle
onMounted(async () => {
  // Vérifier d'abord si on a une session staff valide
  const currentStaff = await getCurrentStaff()
  if (!currentStaff) {
    console.warn('Aucune session staff trouvée, redirection vers login')
    navigateTo('/auth/pin')
    return
  }
  
  role.value = currentStaff.role
  await loadEstablishment()
  await loadOrders()
  setupRealtimeConnection()
})

onUnmounted(() => {
  if (subscription) {
    subscription.unsubscribe()
  }
})

definePageMeta({
  layout: 'staff',
})
</script>
