<template>
  <div />
</template>

<script setup lang="ts">
// Le personnel et les codes PIN se gèrent sur un seul écran
definePageMeta({
  layout: 'manager',
  middleware: 'auth',
  redirect: (to) => ({ path: `/manager/${to.params.slug}/staff` })
})
</script>
