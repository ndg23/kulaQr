<template>
  <header class="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-200">
    <div class="h-[55px] px-4 flex items-center justify-between gap-[13px]">
      <NuxtLink to="/staff" class="min-w-0">
        <span class="block font-black text-gray-900 truncate">{{ establishment.name || 'Commandes' }}</span>
        <span class="block text-xs text-gray-500 truncate">{{ staffSession.username }} · {{ getRoleName(staffSession.role) }}</span>
      </NuxtLink>
      <button
        type="button"
        aria-label="Déconnexion"
        class="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0"
        @click="logout"
      >
        <LogOut class="w-5 h-5 text-gray-900" />
      </button>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCustomToast } from '~/composables/useToast'
import { useSupabaseWrapper } from '~/composables/useSupabase'
import { LogOut } from 'lucide-vue-next'

const router = useRouter()
const { showToast } = useCustomToast()
const { client: supabase } = useSupabaseWrapper()

// État
const staffSession = ref({})
const establishment = ref({})

// Charger les données de session
onMounted(async () => {
  // Charger la session
  const session = localStorage.getItem('staff_session')
  if (session) {
    staffSession.value = JSON.parse(session)
    await loadEstablishmentData()
  }
})

// Charger les données de l'établissement
const loadEstablishmentData = async () => {
  if (!staffSession.value.establishment_id) return
  
  try {
    const { data, error } = await supabase
      .from('establishments')
      .select('name')
      .eq('id', staffSession.value.establishment_id)
      .single()
    
    if (error) throw error
    
    establishment.value = data
  } catch (err) {
    console.error('Erreur lors du chargement des données de l\'établissement:', err)
  }
}

// Obtenir le nom du rôle
const getRoleName = (role) => {
  const roles = {
    waiter: 'Serveur',
    cashier: 'Caissier',
    kitchen: 'Cuisine',
    manager: 'Manager',
    admin: 'Administrateur'
  }
  return roles[role] || role
}

// Déconnexion
const logout = async () => {
  try {
    // Invalider le jeton côté base
    if (staffSession.value?.token) {
      try {
        await supabase.rpc('staff_logout', { p_token: staffSession.value.token })
      } catch (e) {
        console.error('Erreur lors de la fermeture de la session:', e)
      }
    }

    // Enregistrer l'activité de déconnexion si la fonction existe
    if (staffSession.value && staffSession.value.staff_id) {
      try {
        await supabase.rpc('close_staff_session', {
          p_staff_id: staffSession.value.staff_id,
          p_reason: 'manual_logout'
        })
      } catch (e) {
        // Fallback si la fonction RPC n'existe pas
        await supabase.from('staff_activity_logs').insert({
          staff_id: staffSession.value.staff_id,
          establishment_id: staffSession.value.establishment_id,
          action: 'logout',
          details: { method: 'manual' },
          user_agent: navigator.userAgent
        }).catch(err => console.error('Erreur lors de l\'enregistrement de l\'activité:', err))
      }
    }
  } catch (e) {
    console.error('Erreur lors de la déconnexion:', e)
  } finally {
    // Supprimer la session
    localStorage.removeItem('staff_session')
    showToast.success('Déconnexion réussie', 'À bientôt !')
    router.push('/auth/pin')
  }
}
</script>
