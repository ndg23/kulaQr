<template>
  <PageForm
    v-if="!record"
    title="Modifier la demande"
    :back-to="`/manager/${slug}/qr-support`"
    back-label="Retour aux demandes"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Demande introuvable"
    hide-actions
  />
  <ManagerSupportRequestForm v-else :slug="slug" :request="record" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { record, loading } = useManagerRecord('qr_support_requests', String(route.params.rid), slug)
</script>
