<template>
  <div class="max-w-2xl">
    <PageHeader title="Plus" description="Tout le reste de votre établissement" />

    <ul class="space-y-2">
      <li v-for="page in MANAGER_MORE" :key="page.suffix">
        <NuxtLink
          :to="`/manager/${route.params.slug}${page.suffix}`"
          class="flex items-center gap-[13px] min-h-[55px] px-[13px] py-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <IconBadge :icon="page.icon" :tone="page.tone" />
          <span class="flex-1 min-w-0">
            <span class="block font-extrabold text-gray-900">{{ page.name }}</span>
            <span class="block text-sm text-gray-500 truncate">{{ page.hint }}</span>
          </span>
          <ChevronRight class="w-5 h-5 text-gray-400 flex-shrink-0" />
        </NuxtLink>
      </li>
    </ul>

    <!-- Sur grand écran, la déconnexion est dans le menu du compte -->
    <button
      type="button"
      class="lg:hidden mt-[21px] w-full h-[55px] inline-flex items-center justify-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-red-600 transition-colors"
      @click="handleLogout"
    >
      <LogOut class="w-5 h-5" />
      Déconnexion
    </button>
  </div>
</template>

<script setup lang="ts">
import { ChevronRight, LogOut } from 'lucide-vue-next'
import IconBadge from '~/components/ui/IconBadge.vue'
import { useAuth } from '~/composables/useAuth'
import { MANAGER_MORE } from '~/utils/managerNav'

definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const { logout } = useAuth()

const handleLogout = async () => {
  await logout()
  navigateTo('/auth/login')
}
</script>
