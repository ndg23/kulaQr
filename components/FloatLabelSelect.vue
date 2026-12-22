<template>
  <div>
    <div class="ff" :class="{ 'has-error': error }">
      <select
        :id="id"
        class="ff-input"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :aria-invalid="!!error"
        :aria-describedby="error || helpText ? `${id}-help` : undefined"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      >
        <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
        <slot />
      </select>
      <label :for="id" class="ff-label">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
      <p v-if="error || helpText" :id="`${id}-help`" class="ff-help">{{ error || helpText }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  id: string
  modelValue?: string | number | null
  label: string
  placeholder?: string
  error?: string
  helpText?: string
  disabled?: boolean
  required?: boolean
  pill?: boolean
}>(), { modelValue: '' })
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()
</script>
