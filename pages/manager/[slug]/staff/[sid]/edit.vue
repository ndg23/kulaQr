<template>
  <PageForm
    v-if="!record"
    title="Modifier le membre"
    :back-to="`/manager/${slug}/staff`"
    back-label="Retour au personnel"
    :loading-data="loading"
    :not-found="!loading"
    not-found-text="Membre introuvable"
    hide-actions
  />
  <ManagerStaffForm v-else :slug="slug" :member="record" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const slug = String(route.params.slug)
const { record, loading } = useManagerRecord('staff', String(route.params.sid), slug)
</script>
