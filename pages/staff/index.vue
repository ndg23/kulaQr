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

    <PageState v-if="isLoading && !orders.length" loading />
    <PageState v-else-if="loadError" title="Impossible de charger les commandes">
      <button type="button" class="h-[55px] px-[34px] rounded-full bg-gray-900 text-white font-bold" @click="loadOrders">Réessayer</button>
    </PageState>
    <PageState v-else-if="!filteredOrders.length" title="Aucune commande" />

    <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-[13px]">
      <OrderCard
        v-for="order in filteredOrders"
        :key="order.id"
        :order="order"
        :to="`/staff/order-detail/${order.id}`"
        :busy="updatingId === order.id"
        @status="updateOrderStatus(order.id, $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { useCustomToast } from '~/composables/useToast'
import { useEstablishment } from '~/composables/useEstablishment'
import { ACTIVE_ORDER_STATUSES, orderStatus } from '~/utils/orders'

const { client: supabase } = useSupabaseWrapper()
const { showToast } = useCustomToast()
const { establishment } = useEstablishment()

// State
const orders = ref<any[]>([])
const isLoading = ref(true)
const loadError = ref(false)
const isRefreshing = ref(false)
const updatingId = ref<string | null>(null)
const filterStatus = ref('active')

const role = ref('')
const activeStatuses = computed(() =>
  role.value === 'kitchen' ? ['confirmed', 'processing'] : ACTIVE_ORDER_STATUSES
)
const matchesFilter = (status: string, filter: string) =>
  filter === 'active' ? activeStatuses.value.includes(status) : status === filter

const statusFilters = [
  { value: 'active', label: 'À traiter' },
  { value: 'completed', label: 'Terminées' }
]

const filteredOrders = computed(() => orders.value.filter(order => matchesFilter(order.status, filterStatus.value)))

// Methods
const staffToken = () => JSON.parse(localStorage.getItem('staff_session') || '{}').token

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
    
    const { data, error } = await (supabase as any).rpc('staff_orders', { p_token: staffToken() })

    if (error) throw error

    orders.value = data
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
  updatingId.value = orderId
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
      throw new Error('Session expirée')
    }

    // Update local state
    const orderIndex = orders.value.findIndex(order => order.id === orderId)
    if (orderIndex !== -1) {
      orders.value[orderIndex].status = newStatus
      if (newStatus === 'confirmed' || newStatus === 'processing') {
        orders.value[orderIndex].staff_id = currentStaff.id
      }
    }
    
    showToast.success('Succès', `Commande mise à jour: ${orderStatus(newStatus).label}`)
  } catch (err) {
    console.error('Error updating order status:', err)
    showToast.error('Erreur', 'Impossible de mettre à jour le statut')
  } finally {
    updatingId.value = null
  }
}

const live = useLiveOrders()

const reloadOnChange = async () => {
  const known = new Set(orders.value.map(order => order.id))
  await loadOrders()
  if (orders.value.some(order => !known.has(order.id))) playNotificationSound()
}

const playNotificationSound = () => {
  new Audio('/sounds/new-order.mp3').play().catch(() => {})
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
  live.listen(`orders:${establishment.value!.id}`, reloadOnChange)
})


definePageMeta({
  layout: 'staff',
})
</script>
