<template>
  <PageTabs label="Sections du menu" :tabs="[{ name: 'Produits', to: `${base}/menu` }, { name: 'Catégories', to: `${base}/categories` }]" />
</template>

<script setup lang="ts">
defineProps<{ base: string }>()
</script>
