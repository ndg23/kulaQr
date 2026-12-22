<template>
  <PageForm
    v-if="!record"
    title="Modifier le produit"
    :back-to="`${base}/menu`"
    back-label="Retour aux produits"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Produit introuvable"
    hide-actions
  />
  <ManagerProductForm v-else :slug="establishmentId" :base="base" :product="record" />
</template>

<script setup lang="ts">
const props = defineProps<{ id: string, establishmentId: string, base: string }>()
const { record, loading } = useManagerRecord('products', props.id, props.establishmentId)
</script>
