<template>
  <PageForm
    v-if="!record"
    title="Modifier la catégorie"
    :back-to="`/manager/${slug}/categories`"
    back-label="Retour aux catégories"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Catégorie introuvable"
    hide-actions
  />
  <ManagerCategoryForm v-else :slug="slug" :category="record" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { record, loading } = useManagerRecord('categories', String(route.params.cid), slug)
</script>
