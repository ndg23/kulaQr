<template>
  <PageForm
    v-if="!record"
    title="Modifier le produit"
    :back-to="`/manager/${slug}/menu`"
    back-label="Retour au menu"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Produit introuvable"
    hide-actions
  />
  <ManagerProductForm v-else :slug="slug" :product="record" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { record, loading } = useManagerRecord('products', String(route.params.pid), slug)
</script>
