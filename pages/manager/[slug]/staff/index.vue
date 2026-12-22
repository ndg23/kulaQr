<template>
  <div>
    <PageHeader
      title="Personnel"
      description="Votre équipe, ses accès et ses codes PIN"
      :action="{ label: 'Ajouter un membre', to: `${base}/new` }"
    />

    <PageState v-if="loading" loading />
    <PageState v-else-if="!members.length" title="Aucun membre" text="Ajoutez votre premier serveur, caissier ou cuisinier" />

    <ul v-else class="divide-y divide-gray-100 rounded-[34px] border border-gray-200">
      <li v-for="member in members" :key="member.id" class="flex flex-wrap items-center gap-[13px] p-[13px]">
        <NuxtLink :to="`${base}/${member.id}/edit`" class="basis-full sm:basis-0 flex-1 min-w-0 flex items-center gap-[13px]">
          <span
            class="w-[55px] h-[55px] flex-shrink-0 rounded-full flex items-center justify-center text-[21px] font-black uppercase"
            :class="member.is_active ? 'bg-[#00E676] text-black' : 'bg-gray-200 text-gray-500'"
          >{{ member.username?.[0] }}</span>
          <span class="min-w-0">
            <span class="block font-extrabold truncate" :class="member.is_active ? 'text-gray-900' : 'text-gray-400'">{{ member.username }}</span>
            <span class="block text-sm text-gray-500">{{ staffRoleName(member.role) }}{{ member.is_active ? '' : ' · Inactif' }}</span>
          </span>
        </NuxtLink>

        <span class="flex items-center gap-1 rounded-full bg-gray-100 pl-[13px]">
          <span class="text-xs font-bold text-gray-500">PIN</span>
          <span class="font-mono font-bold text-gray-900">{{ member.pin || '––––' }}</span>
          <button
            type="button"
            :aria-label="`${member.pin ? 'Changer' : 'Créer'} le PIN de ${member.username}`"
            :title="member.pin ? 'Changer le PIN' : 'Créer un PIN'"
            class="w-11 h-11 rounded-full flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-200"
            @click="renewPin(member)"
          >
            <component :is="member.pin ? RefreshCw : Key" class="w-4 h-4" />
          </button>
        </span>

        <AppleSwitch
          class="flex-shrink-0"
          :model-value="!!member.is_active"
          :aria-label="`Accès de ${member.username}`"
          @update:model-value="setActive(member, $event)"
        />
        <button
          type="button"
          :aria-label="`Supprimer ${member.username}`"
          class="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-gray-100"
          @click="deleteMember(member)"
        >
          <Trash2 class="w-5 h-5" />
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref, onMounted } from 'vue'
import { Trash2, RefreshCw, Key } from 'lucide-vue-next'
import { useCustomToast } from '~/composables/useToast'
import { staffRoleName } from '~/utils/staffRoles'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}/staff`
const supabase = useSupabaseClient() as any
const { showToast } = useCustomToast()

const members = ref<any[]>([])
const loading = ref(true)

const fail = (error: unknown, message: string) => {
  console.error(message, error)
  showToast.error('Erreur', message)
}

const loadMembers = async () => {
  const { data, error } = await supabase
    .from('staff')
    .select('*')
    .eq('establishment_id', slug)
    .order('created_at', { ascending: false })
    .limit(100)
  if (error) fail(error, 'Impossible de charger le personnel')
  else members.value = data || []
  loading.value = false
}

const setActive = async (member: any, active: boolean) => {
  const { error } = await supabase
    .from('staff')
    .update({ is_active: active, updated_at: new Date().toISOString() })
    .eq('id', member.id)
  if (error) return fail(error, "Impossible de modifier l'accès")
  member.is_active = active
  showToast.success(member.username, active ? 'Accès activé' : 'Accès désactivé')
}

const renewPin = async (member: any) => {
  if (member.pin) {
    if (!(await askConfirm(`Changer le PIN de ${member.username} ?`, 'Changer', "L'ancien code ne fonctionnera plus."))) return
    const { data, error } = await supabase.rpc('regenerate_staff_pin', { p_staff_id: member.id })
    if (error) return fail(error, 'Impossible de changer le PIN')
    member.pin = data
    return showToast.success('PIN changé', `Nouveau PIN : ${data}`)
  }
  const { data, error } = await supabase.rpc('create_staff_pin', {
    p_username: member.username,
    p_establishment_id: slug,
    p_role: member.role
  })
  if (error) return fail(error, 'Impossible de créer un PIN')
  await loadMembers()
  showToast.success('PIN créé', `PIN : ${data.pin}`)
}

const deleteMember = async (member: any) => {
  if (!(await askConfirm(`Supprimer ${member.username} ?`, 'Supprimer'))) return
  const { error } = await supabase.from('staff').delete().eq('id', member.id)
  if (error) return fail(error, 'Impossible de supprimer ce membre')
  members.value = members.value.filter(m => m.id !== member.id)
  showToast.success('Membre supprimé')
}

onMounted(loadMembers)
</script>
