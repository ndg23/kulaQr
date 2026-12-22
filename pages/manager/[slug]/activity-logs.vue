<template>
  <div>
    <PageHeader title="Activité" description="Historique des actions de votre personnel" />

    <div class="flex flex-col sm:flex-row gap-[13px] mb-[21px]">
      <select v-model="staffId" aria-label="Membre" class="flex-1 h-[55px] rounded-full border border-gray-200 bg-white">
        <option value="">Tous les membres</option>
        <option v-for="member in members" :key="member.id" :value="member.id">{{ member.username }}</option>
      </select>
      <select v-model="action" aria-label="Action" class="flex-1 h-[55px] rounded-full border border-gray-200 bg-white">
        <option value="">Toutes les actions</option>
        <option v-for="(style, value) in ACTIONS" :key="value" :value="value">{{ style.label }}</option>
      </select>
    </div>

    <PageState v-if="loading" loading />
    <PageState v-else-if="!logs.length" title="Aucune activité" text="Les actions de votre personnel apparaîtront ici" />

    <template v-else>
      <ul class="divide-y divide-gray-100 rounded-[34px] border border-gray-200">
        <li v-for="log in logs" :key="log.id" class="flex items-center justify-between gap-[13px] px-[21px] py-[13px]">
          <span class="min-w-0">
            <span class="block font-extrabold text-gray-900 truncate">{{ memberName(log.staff_id) }}</span>
            <span class="block text-sm text-gray-500 break-words">
              {{ [formatWhen(log.created_at), deviceOf(log.user_agent), detailsOf(log.details)].filter(Boolean).join(' · ') }}
            </span>
          </span>
          <span class="h-8 px-[13px] flex-shrink-0 inline-flex items-center rounded-full text-xs font-bold" :class="ACTIONS[log.action]?.badge || 'bg-gray-100 text-gray-900'">
            {{ ACTIONS[log.action]?.label || log.action }}
          </span>
        </li>
      </ul>

      <nav v-if="pageCount > 1" class="mt-[21px] flex items-center justify-center gap-[13px]" aria-label="Pagination">
        <button type="button" aria-label="Précédent" class="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center disabled:opacity-40" :disabled="page <= 1" @click="page--">
          <ChevronLeft class="w-5 h-5" />
        </button>
        <span class="text-sm font-bold text-gray-700">{{ page }} / {{ pageCount }}</span>
        <button type="button" aria-label="Suivant" class="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center disabled:opacity-40" :disabled="page >= pageCount" @click="page++">
          <ChevronRight class="w-5 h-5" />
        </button>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { formatWhen } from '~/utils/format'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const PAGE_SIZE = 20
const ACTIONS: Record<string, { label: string, badge: string }> = {
  login: { label: 'Connexion', badge: 'bg-green-100 text-green-900' },
  logout: { label: 'Déconnexion', badge: 'bg-gray-100 text-gray-900' },
  order_created: { label: 'Commande créée', badge: 'bg-blue-100 text-blue-900' },
  order_updated: { label: 'Commande mise à jour', badge: 'bg-yellow-100 text-yellow-900' },
  order_completed: { label: 'Commande terminée', badge: 'bg-purple-100 text-purple-900' }
}

const route = useRoute()
const slug = String(route.params.slug)
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const logs = ref<any[]>([])
const members = ref<any[]>([])
const loading = ref(true)
const total = ref(0)
const page = ref(1)
const staffId = ref('')
const action = ref('')

const pageCount = computed(() => Math.ceil(total.value / PAGE_SIZE))
const memberName = (id: string) => members.value.find(member => member.id === id)?.username || 'Inconnu'

const deviceOf = (userAgent?: string) => {
  if (!userAgent) return ''
  if (/iPad|Tablet/.test(userAgent)) return 'Tablette'
  return userAgent.includes('Mobile') ? 'Mobile' : 'Ordinateur'
}

const detailsOf = (details: any): string => {
  if (!details) return ''
  try {
    const value = typeof details === 'string' ? JSON.parse(details) : details
    return Object.entries(value).map(([key, v]) => `${key === 'method' ? 'méthode' : key} : ${v}`).join(', ')
  } catch {
    return String(details)
  }
}

let request = 0
const loadLogs = async () => {
  const id = ++request
  loading.value = true
  let query = supabase
    .from('staff_activity_logs')
    .select('*', { count: 'exact' })
    .eq('establishment_id', slug)
    .order('created_at', { ascending: false })
    .range((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE - 1)
  if (staffId.value) query = query.eq('staff_id', staffId.value)
  if (action.value) query = query.eq('action', action.value)

  const { data, error, count } = await query
  if (id !== request) return
  if (error) {
    console.error("Chargement de l'activité :", error)
    showToast.error('Erreur', "Impossible de charger l'activité")
  }
  logs.value = data || []
  total.value = count || 0
  loading.value = false
}

// Un changement de filtre repart de la première page
watch([staffId, action], () => {
  if (page.value === 1) loadLogs()
  else page.value = 1
})
watch(page, loadLogs)

onMounted(async () => {
  loadLogs()
  const { data } = await supabase.from('staff').select('id, username').eq('establishment_id', slug).order('username')
  members.value = data || []
})
</script>
