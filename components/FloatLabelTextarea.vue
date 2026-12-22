<template>
  <div class="ff">
    <textarea
      :id="id"
      class="ff-input"
      :value="modelValue || ''"
      :rows="rows"
      :maxlength="maxlength"
      placeholder=" "
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <label :for="id" class="ff-label">{{ label }}</label>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ id: string, modelValue?: string | null, label: string, rows?: number, maxlength?: number }>(), { modelValue: '', rows: 3 })
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()
</script>
