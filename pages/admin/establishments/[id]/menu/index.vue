<template>
  <div>
    <NuxtLink :to="`/admin/establishments/${id}`" class="mb-[13px] h-11 px-[21px] inline-flex items-center gap-2 rounded-full bg-gray-100 hover:bg-gray-200 text-sm font-bold text-gray-900">
      <ArrowLeft class="w-4 h-4" />
      Fiche de l'établissement
    </NuxtLink>
    <MenuProducts :establishment-id="id" :base="`/admin/establishments/${id}`" subtitle="Prix et disponibilité de la carte" />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const id = String(route.params.id)
</script>
