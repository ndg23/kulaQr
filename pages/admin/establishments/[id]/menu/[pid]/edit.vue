<template>
  <MenuEditProduct :id="String(route.params.pid)" :establishment-id="id" :base="`/admin/establishments/${id}`" />
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

const route = useRoute()
const id = String(route.params.id)
</script>
