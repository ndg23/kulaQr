<template>
  <nav class="inline-flex gap-1 p-1 mb-[21px] rounded-full bg-gray-100" aria-label="Sections du menu">
    <NuxtLink
      v-for="tab in tabs"
      :key="tab.suffix"
      :to="`/manager/${route.params.slug}${tab.suffix}`"
      class="h-11 px-[21px] inline-flex items-center rounded-full text-sm font-bold transition-colors"
      :class="route.path.endsWith(tab.suffix) ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'"
    >
      {{ tab.name }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const tabs = [
  { name: 'Produits', suffix: '/menu' },
  { name: 'Catégories', suffix: '/categories' }
]
</script>
