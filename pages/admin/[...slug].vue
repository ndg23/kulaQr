<template>
  <PageState title="Page introuvable" text="Cette page n'existe pas ou a été déplacée">
    <NuxtLink to="/admin" class="h-12 px-6 inline-flex items-center rounded-full bg-gray-900 text-white font-bold">Retour à l'accueil</NuxtLink>
  </PageState>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'admin' })
</script>
