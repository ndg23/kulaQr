<template>
  <PageTabs
    label="Sections des paramètres"
    :tabs="[
      { name: 'Établissement', to: `/manager/${route.params.slug}/settings` },
      { name: 'Mon profil', to: `/manager/${route.params.slug}/settings/profile` }
    ]"
  />
</template>

<script setup lang="ts">
const route = useRoute()
</script>
