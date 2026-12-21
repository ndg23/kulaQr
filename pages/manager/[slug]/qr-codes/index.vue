<template>
  <div />
</template>

<script setup lang="ts">
const route = useRoute()
await navigateTo(`/manager/${route.params.slug}/tables`, { replace: true })
definePageMeta({ layout: 'manager' })
</script>
