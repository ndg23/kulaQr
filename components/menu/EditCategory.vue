<template>
  <PageForm
    v-if="!record"
    title="Modifier la catégorie"
    :back-to="`${base}/categories`"
    back-label="Retour aux catégories"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Catégorie introuvable"
    hide-actions
  />
  <ManagerCategoryForm v-else :slug="establishmentId" :base="base" :category="record" />
</template>

<script setup lang="ts">
const props = defineProps<{ id: string, establishmentId: string, base: string }>()
const { record, loading } = useManagerRecord('categories', props.id, props.establishmentId)
</script>
