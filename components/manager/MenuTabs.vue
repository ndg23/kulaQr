<template>
  <PageTabs
    label="Sections du menu"
    :tabs="[
      { name: 'Produits', to: `/manager/${route.params.slug}/menu` },
      { name: 'Catégories', to: `/manager/${route.params.slug}/categories` }
    ]"
  />
</template>

<script setup lang="ts">
const route = useRoute()
</script>
