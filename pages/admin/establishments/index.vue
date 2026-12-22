<template>
  <div>
    <PageHeader title="Établissements" description="Gérez les établissements et leurs propriétaires" />

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-10">
      <PageStatCard v-for="(stat, i) in statsDisplay" :key="stat.name" :tone="cycleTone(i)" :name="stat.name" :value="stat.value" :icon="stat.icon" />
    </div>

        <DataTable
          :items="restaurants"
          :columns="tableColumns"
          :loading="loading"
          :current-page="currentPage"
          :per-page="perPage"
          :total-items="filteredRestaurants.length"
          :show-pagination="true"
          :header-buttons="[
            { label: 'Ajouter', icon: 'Plus', variant: 'primary', action: 'add' }
          ]"
          empty-title="Aucun établissement trouvé"
          empty-description="Commencez par créer votre premier établissement"
          empty-icon="fas fa-store"
          @page-change="currentPage = $event"
          @update:per-page="perPage = $event"
          @button-click="handleAction"
        >
      <!-- Restaurant Name Column -->
      <template #cell-name="{ item }">
        <NuxtLink 
          :to="`/admin/establishments/${item.id}`"
          class="flex items-center gap-2 sm:gap-3 max-w-[240px] sm:max-w-[280px] group"
        >
          <div class="h-9 w-9 sm:h-11 sm:w-11 rounded-[21px] bg-orange-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <Store class="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="font-extrabold text-gray-900 text-sm sm:text-base truncate group-hover:text-orange-600 transition-colors">{{ item.name }}</div>
            <div class="text-xs sm:text-sm text-gray-500 truncate hidden sm:block">{{ item.address || 'Adresse non définie' }}</div>
          </div>
        </NuxtLink>
      </template>

      <!-- Type Column -->
      <template #cell-type_name="{ item }">
        <div class="max-w-[100px] sm:max-w-[120px]">
          <span
            class="px-2 sm:px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap bg-gray-100 text-gray-900"
          >
            {{ formatType(item.type_name) }}
          </span>
        </div>
      </template>

      <!-- Owner Column -->
      <template #cell-owner_name="{ item }">
        <NuxtLink
          v-if="!item.user_id"
          :to="`/admin/establishments/${item.id}/owner`"
          class="inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-[#FFE0F0] text-[#A10054] text-xs font-bold hover:opacity-80 transition-opacity whitespace-nowrap"
        >
          <UserPlus class="w-3.5 h-3.5" />
          Assigner un marchand
        </NuxtLink>
        <NuxtLink
          v-else
          :to="`/admin/establishments/${item.id}/owner`"
          class="flex items-center gap-2 max-w-[180px] group"
          title="Changer de marchand"
        >
          <span class="h-8 w-8 rounded-full bg-[#7050FF] text-white flex items-center justify-center flex-shrink-0 text-xs font-bold">{{ getInitials(item.owner_name) }}</span>
          <span class="text-sm font-bold text-gray-700 truncate group-hover:underline">{{ item.owner_name }}</span>
        </NuxtLink>
      </template>

      <!-- Status Column -->
      <template #cell-is_active="{ item }">
        <div class="max-w-[80px] sm:max-w-[100px]">
          <span
            class="px-2 sm:px-3 py-1 rounded-full text-xs font-bold inline-flex items-center whitespace-nowrap"
            :class="item.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
          >
            <div 
              class="w-1.5 h-1.5 rounded-full mr-1 sm:mr-1.5 flex-shrink-0"
              :class="item.is_active ? 'bg-green-500' : 'bg-red-500'"
            />
            <span class="hidden sm:inline">{{ item.is_active ? 'Actif' : 'Inactif' }}</span>
            <span class="sm:hidden">{{ item.is_active ? 'ON' : 'OFF' }}</span>
          </span>
        </div>
      </template>

      <!-- Currency Column -->
      <template #cell-currency="{ item }">
        <div class="max-w-[80px]">
          <span class="text-sm font-bold text-gray-700">{{ item.currency || 'XOF' }}</span>
        </div>
      </template>

      <!-- Actions Column -->
      <template #cell-actions="{ item }">
        <div class="max-w-[100px] sm:max-w-[120px]">
          <ActionDropdown
            :actions="getEstablishmentActions(item)"
            @action="handleEstablishmentAction"
            trigger-text="Actions"
            class="text-sm"
          />
        </div>
      </template>
        </DataTable>

      </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { cycleTone } from '~/utils/palette'
import { ref, computed, onMounted } from 'vue'
import { useCustomToast } from '~/composables/useToast'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { ArrowRightLeft, Ban, CheckCircle, Edit, QrCode, Shield, Store, Trash2, UserPlus, Users, UtensilsCrossed } from 'lucide-vue-next'
import ActionDropdown from '~/components/admin/ActionDropdown.vue'

// Supabase client
const {client: supabase } = useSupabaseWrapper()
const {showToast} = useCustomToast()

// State
const restaurants = ref<any[]>([])
const loading = ref(false)
const stats = ref({
  total: 0,
  active: 0,
  subscriptions: {} as Record<string, number>
})

// Pagination
const currentPage = ref(1)
const perPage = ref(10)

// Filters
const filters = ref({
  search: '',
  type: '',
  status: ''
})


// Table columns for DataTable component
const tableColumns = [
  {
    key: 'name',
    label: 'Restaurant',
    sortable: true,
    width: '300px',
    minWidth: '280px',
    priority: 1 // Toujours visible
  },
  {
    key: 'type_name',
    label: 'Type',
    sortable: true,
    width: '120px',
    minWidth: '110px',
    priority: 2, // Visible à partir de SM
    responsive: 'sm'
  },
  {
    key: 'owner_name',
    label: 'Propriétaire',
    sortable: true,
    width: '180px',
    minWidth: '160px',
    priority: 3, // Visible à partir de MD
    responsive: 'md'
  },
  {
    key: 'is_active',
    label: 'Statut',
    sortable: true,
    width: '100px',
    minWidth: '90px',
    priority: 2, // Visible à partir de SM
    responsive: 'sm'
  },
  {
    key: 'created_at',
    label: 'Créé le',
    sortable: true,
    type: 'date' as const,
    width: '120px',
    minWidth: '110px',
    priority: 4, // Visible à partir de LG
    responsive: 'lg'
  },
  {
    key: 'actions',
    label: 'Actions',
    sortable: false,
    width: '120px',
    minWidth: '110px',
    priority: 1, // Toujours visible
    align: 'center'
  }
]

// Load restaurants data
const loadRestaurants = async () => {
  try {
    loading.value = true
    
    // Récupérer les restaurants
    const { data: establishmentsData, error: establishmentsError } = await supabase
      .from('establishments')
      .select('*')
      .order('created_at', { ascending: false })

    if (establishmentsError) throw establishmentsError
    
    // Récupérer les utilisateurs pour les associer aux restaurants
    const userIds = establishmentsData
      .filter(r => r.user_id)
      .map(r => r.user_id)
    
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('id, full_name')
      .in('id', userIds)
    
    if (usersError) throw usersError
    
    // Récupérer les types d'établissements
    const typeIds = establishmentsData
      .filter(r => r.type_id)
      .map(r => r.type_id)
    
    const { data: typesData, error: typesError } = await supabase
      .from('establishment_types')
      .select('id, name')
      .in('id', typeIds)
    
    if (typesError) throw typesError
    
    // Créer un dictionnaire pour un accès rapide
    const usersMap = {}
    usersData.forEach(u => { usersMap[u.id] = u })
    
    const typesMap = {}
    typesData.forEach(t => { typesMap[t.id] = t })
    
    // Associer les données
    restaurants.value = establishmentsData.map(restaurant => ({
      ...restaurant,
      owner_name: usersMap[restaurant.user_id]?.full_name || 'Non assigné',
      type_name: typesMap[restaurant.type_id]?.name || 'Non défini'
    }))

    // Calculer les statistiques
    const subscriptionCount = {}
    restaurants.value.forEach(r => {
      if (!subscriptionCount[r.subscription_type]) subscriptionCount[r.subscription_type] = 0
      subscriptionCount[r.subscription_type]++
    })

    stats.value = {
      total: restaurants.value.length,
      active: restaurants.value.filter(r => r.is_active).length,
      subscriptions: subscriptionCount
    }

  } catch (err) {
    console.error('Error loading restaurants:', err)
    showToast.error('Impossible de charger les restaurants', 'error')
  } finally {
    loading.value = false
  }
}

// Computed stats for display
const statsDisplay = computed(() => [
  { 
    name: 'Total restaurants', 
    value: stats.value.total.toString(),
    icon: Store,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500'
  },
  { 
    name: 'Restaurants actifs', 
    value: stats.value.active.toString(),
    icon: CheckCircle,
    iconBg: 'bg-green-50',
    iconColor: 'text-green-500'
  },
  {
    name: 'Sans marchand',
    value: restaurants.value.filter((r: any) => !r.user_id).length.toString(),
    icon: UserPlus,
    iconBg: 'bg-pink-50',
    iconColor: 'text-pink-500'
  }
])

// Filtered restaurants
const filteredRestaurants = computed(() => {
  return restaurants.value.filter(restaurant => {
    const matchesSearch = !filters.value.search || 
      restaurant.name?.toLowerCase().includes(filters.value.search.toLowerCase()) ||
      restaurant.address?.toLowerCase().includes(filters.value.search.toLowerCase())
    
    const matchesType = !filters.value.type || restaurant.type_name === filters.value.type
    const matchesStatus = !filters.value.status || 
      (filters.value.status === 'active' && restaurant.is_active) ||
      (filters.value.status === 'inactive' && !restaurant.is_active)

    return matchesSearch && matchesType && matchesStatus
  })
})

const getInitials = (name: string) => {
  if (!name) return '?'
  const parts = name.trim().split(' ')
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return name.substring(0, 2).toUpperCase()
}

const formatType = (type: string) => {
  const formats: Record<string, string> = {
    'restaurant': 'Restaurant',
    'cafe': 'Café',
    'bar': 'Bar',
    'fast_food': 'Fast Food',
    'hotel': 'Hôtel'
  }
  return formats[type] || type
}

// Methods
const handleAction = (action: string) => {
  if (action === 'add') {
    navigateTo('/admin/establishments/new')
  }
}

const editRestaurant = (restaurant: any) => navigateTo(`/admin/establishments/${restaurant.id}/edit`)

// Get establishment actions for dropdown
const getEstablishmentActions = (establishment: any) => {
  const actions = [
    {
      id: 'view',
      label: 'Voir Détails',
      icon: Shield,
      variant: 'primary' as const,
      callback: () => navigateTo(`/admin/establishments/${establishment.id}`)
    },
    {
      id: 'edit',
      label: 'Modifier',
      icon: Edit,
      variant: 'primary' as const,
      callback: () => editRestaurant(establishment)
    },
    {
      id: 'menu',
      label: 'Menu',
      icon: UtensilsCrossed,
      variant: 'primary' as const,
      callback: () => navigateTo(`/admin/establishments/${establishment.id}/menu`)
    },
    {
      id: 'staff',
      label: 'Gérer Personnel',
      icon: Users,
      variant: 'primary' as const,
      callback: () => manageStaff(establishment)
    },
    {
      id: 'qr',
      label: 'QR Code',
      icon: QrCode,
      variant: 'secondary' as const,
      callback: () => manageQrCodes(establishment)
    },
    {
      id: 'transfer',
      label: establishment.user_id ? 'Changer de marchand' : 'Assigner un marchand',
      icon: establishment.user_id ? ArrowRightLeft : UserPlus,
      variant: establishment.user_id ? 'secondary' as const : 'primary' as const,
      callback: () => transferEstablishment(establishment)
    }
  ]
  if (!establishment.user_id) actions.unshift(actions.pop()!)

  // Add status-specific actions
  if (establishment.is_active) {
    actions.push({
      id: 'deactivate',
      label: 'Désactiver',
      icon: Ban,
      variant: 'danger' as const,
      callback: () => toggleRestaurantStatus(establishment)
    })
  } else {
    actions.push({
      id: 'activate',
      label: 'Activer',
      icon: CheckCircle,
      variant: 'primary' as const,
      callback: () => toggleRestaurantStatus(establishment)
    })
  }

  actions.push({
    id: 'delete',
    label: 'Supprimer',
    icon: Trash2,
    variant: 'danger' as const,
    callback: () => deleteRestaurant(establishment.id)
  })

  return actions
}

// Action handlers : chaque action a sa page
const manageStaff = (establishment: any) => navigateTo(`/admin/establishments/${establishment.id}/staff`)

const transferEstablishment = (establishment: any) => navigateTo(`/admin/establishments/${establishment.id}/owner`)

// Handle action from dropdown
const handleEstablishmentAction = (action: any) => {
  // Actions are handled by their callbacks
}

const deleteRestaurant = async (id: string) => {
  if (!(await askConfirm('Supprimer cet établissement ?', 'Supprimer', 'Son menu et ses commandes seront perdus.'))) return

  try {
    loading.value = true
    const { error } = await supabase
      .from('establishments')
      .delete()
      .eq('id', id)

    if (error) throw error

    showToast.success('L\'établissement a été supprimé avec succès', 'success')
    await loadRestaurants() // Reload restaurants list
    
  } catch (error) {
    console.error('Error deleting restaurant:', error)
    showToast.error("Une erreur s'est produite lors de la suppression", 'error')
  } finally {
    loading.value = false
  }
}

const manageQrCodes = (restaurant: any) => navigateTo(`/admin/establishments/${restaurant.id}/qr`)

const toggleRestaurantStatus = async (restaurant: any) => {
  try {
    loading.value = true
    const { error } = await supabase
      .from('establishments')
      .update({ is_active: !restaurant.is_active })
      .eq('id', restaurant.id)

    if (error) throw error

    showToast.success(`Restaurant ${restaurant.is_active ? 'désactivé' : 'activé'} avec succès`, 'success')
    await loadRestaurants()
  } catch (error) {
    console.error('Error toggling restaurant status:', error)
    showToast.error("Une erreur s'est produite", 'error')
  } finally {
    loading.value = false
  }
}

// Initialisation
onMounted(() => {
  loadRestaurants()
})

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
</script> 