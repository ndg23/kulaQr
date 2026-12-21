<template>
  <div class="max-w-2xl">
    <PageHeader title="Plus" description="Tout le reste de votre établissement" />

    <ul class="space-y-2">
      <li v-for="link in links" :key="link.suffix">
        <NuxtLink
          :to="base + link.suffix"
          class="flex items-center gap-[13px] min-h-[55px] px-[13px] py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <IconBadge :icon="link.icon" :tone="link.tone" />
          <span class="flex-1 min-w-0">
            <span class="block font-extrabold text-gray-900">{{ link.name }}</span>
            <span class="block text-sm text-gray-500 truncate">{{ link.hint }}</span>
          </span>
          <ChevronRight class="w-5 h-5 text-gray-400 flex-shrink-0" />
        </NuxtLink>
      </li>
    </ul>

    <button
      type="button"
      class="mt-[21px] w-full h-[55px] inline-flex items-center justify-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-red-600 transition-colors"
      @click="handleLogout"
    >
      <LogOut class="w-5 h-5" />
      Déconnexion
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Home, Users, Share2, Settings, Activity, LifeBuoy, ChevronRight, LogOut } from 'lucide-vue-next'
import IconBadge from '~/components/ui/IconBadge.vue'
import { useAuth } from '~/composables/useAuth'
import type { Tone } from '~/utils/palette'

definePageMeta({
  layout: 'manager',
  middleware: 'auth'
})

const route = useRoute()
const { logout } = useAuth()
const base = computed(() => `/manager/${route.params.slug}`)

const links: { name: string, hint: string, suffix: string, icon: any, tone: Tone }[] = [
  { name: "Vue d'ensemble", hint: 'Chiffres du jour et commandes en cours', suffix: '', icon: Home, tone: 'yellow' },
  { name: 'Personnel', hint: 'Serveurs, codes PIN et permissions', suffix: '/staff', icon: Users, tone: 'green' },
  { name: 'Partage', hint: 'Diffuser le lien de votre menu', suffix: '/share', icon: Share2, tone: 'pink' },
  { name: 'Paramètres', hint: 'Établissement et profil', suffix: '/settings', icon: Settings, tone: 'black' },
  { name: 'Activité', hint: 'Historique des actions', suffix: '/activity-logs', icon: Activity, tone: 'black' },
  { name: 'Support QR', hint: 'Demander des supports imprimés', suffix: '/qr-support', icon: LifeBuoy, tone: 'pink' }
]

const handleLogout = async () => {
  await logout()
  navigateTo('/auth/login')
}
</script>
