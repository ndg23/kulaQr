<template>
  <PageForm
    v-if="!record"
    title="Modifier la table"
    :back-to="`/manager/${slug}/tables`"
    back-label="Retour aux tables"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Table introuvable"
    hide-actions
  />
  <ManagerTableForm v-else :slug="slug" :table="record" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { record, loading } = useManagerRecord('tables', String(route.params.tid), slug)
</script>
