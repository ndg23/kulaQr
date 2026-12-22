<template>
  <div>
    <PageHeader
      title="Support QR"
      description="Vos demandes de supports et de QR codes"
      :action="{ label: 'Nouvelle demande', to: `${base}/new` }"
    />

    <PageTabs
      v-model="view"
      :tabs="[
        { name: 'En cours', value: 'open', count: openRequests.length },
        { name: 'Toutes', value: 'all', count: requests.length }
      ]"
    />

    <PageState v-if="loading && !requests.length" loading />
    <PageState v-else-if="!visibleRequests.length" title="Aucune demande" text="Créez une demande pour obtenir de l'aide sur vos QR codes" />

    <ul v-else class="space-y-[13px]">
      <li v-for="request in visibleRequests" :key="request.id" class="rounded-[34px] border border-gray-200 p-[21px]">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <h2 class="text-lg font-extrabold text-gray-900 break-words min-w-0">{{ request.title }}</h2>
          <span class="flex gap-1">
            <span class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold" :class="PRIORITIES[request.priority]?.badge">{{ PRIORITIES[request.priority]?.label }}</span>
            <span class="h-8 px-[13px] inline-flex items-center rounded-full text-xs font-bold" :class="STATUSES[request.status]?.badge">{{ STATUSES[request.status]?.label }}</span>
          </span>
        </div>
        <p class="text-sm text-gray-500">
          {{ TYPES[request.request_type] || request.request_type }}<template v-if="request.table_number"> · Table {{ request.table_number }}</template> · {{ formatWhen(request.created_at) }}
        </p>
        <p v-if="request.description" class="mt-[13px] text-gray-700 break-words">{{ request.description }}</p>

        <div v-if="request.status === 'pending'" class="mt-[13px] flex gap-2">
          <NuxtLink :to="`${base}/${request.id}/edit`" class="h-11 px-5 inline-flex items-center rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">Modifier</NuxtLink>
          <button type="button" class="h-11 px-5 rounded-full text-sm font-bold text-red-600 hover:bg-gray-100" @click="cancel(request)">Annuler la demande</button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { askConfirm } from '~/composables/useConfirm'
import { ref, computed, onMounted } from 'vue'
import { useQrSupport } from '~/composables/useQrSupport'
import { formatWhen } from '~/utils/format'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const STATUSES: Record<string, { label: string, badge: string }> = {
  pending: { label: 'En attente', badge: 'bg-yellow-100 text-yellow-900' },
  in_progress: { label: 'En cours', badge: 'bg-blue-100 text-blue-900' },
  completed: { label: 'Terminée', badge: 'bg-green-100 text-green-900' },
  cancelled: { label: 'Annulée', badge: 'bg-gray-200 text-gray-700' },
  rejected: { label: 'Rejetée', badge: 'bg-red-100 text-red-900' }
}
const PRIORITIES: Record<string, { label: string, badge: string }> = {
  low: { label: 'Faible', badge: 'bg-gray-100 text-gray-900' },
  medium: { label: 'Moyenne', badge: 'bg-blue-100 text-blue-900' },
  high: { label: 'Élevée', badge: 'bg-orange-100 text-orange-900' },
  urgent: { label: 'Urgente', badge: 'bg-red-100 text-red-900' }
}
const TYPES: Record<string, string> = {
  new_qr: 'Nouveau QR',
  qr_replacement: 'Remplacement',
  qr_update: 'Mise à jour',
  qr_deactivation: 'Désactivation',
  bulk_qr_generation: 'Génération en masse',
  qr_customization: 'Personnalisation',
  technical_issue: 'Problème technique'
}

const route = useRoute()
const slug = String(route.params.slug)
const base = `/manager/${slug}/qr-support`

const { loading, requests, fetchRequests, cancelRequest } = useQrSupport()
const view = ref('open')

const openRequests = computed(() => requests.value.filter(r => ['pending', 'in_progress'].includes(r.status)))
const visibleRequests = computed(() => view.value === 'open' ? openRequests.value : requests.value)

const cancel = async (request: any) => {
  if (!(await askConfirm(`Annuler la demande « ${request.title} » ?`, 'Annuler la demande'))) return
  // L'erreur éventuelle est déjà affichée par useQrSupport
  await cancelRequest(request.id).catch(() => {})
}

onMounted(() => fetchRequests(slug))
</script>
