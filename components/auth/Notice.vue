<template>
  <p
    class="mb-[13px] rounded-[27px] px-[21px] py-[13px] font-bold"
    :class="error ? 'bg-red-100 text-red-900' : 'bg-green-100 text-green-900'"
    :role="error ? 'alert' : 'status'"
  ><slot /></p>
</template>

<script setup lang="ts">
defineProps<{ error?: boolean }>()
</script>
