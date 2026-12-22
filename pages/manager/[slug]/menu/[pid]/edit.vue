<template>
  <MenuEditProduct :id="String(route.params.pid)" :establishment-id="id" :base="`/manager/${id}`" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'manager', middleware: 'auth' })

const route = useRoute()
const id = String(route.params.slug)
</script>
