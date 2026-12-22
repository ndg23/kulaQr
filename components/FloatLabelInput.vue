<template>
  <div>
    <div class="ff" :class="{ 'has-error': error }">
      <input
        :id="id"
        ref="control"
        :type="type"
        :value="modelValue"
        placeholder=" "
        class="ff-input"
        :class="{ 'has-trailing': $slots.trailing }"
        :disabled="disabled"
        :required="required"
        :min="min"
        :max="max"
        :step="step"
        :maxlength="maxlength"
        :pattern="pattern"
        :autocomplete="autocomplete"
        :aria-invalid="!!error"
        :aria-describedby="error || helpText ? `${id}-help` : undefined"
        v-bind="$attrs"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <label :for="id" class="ff-label">{{ label }}<span v-if="required" aria-hidden="true"> *</span></label>
      <div v-if="$slots.trailing" class="ff-trailing"><slot name="trailing" /></div>
      <p v-if="error || helpText" :id="`${id}-help`" class="ff-help">{{ error || helpText }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  id: string
  modelValue?: string | number | null
  label: string
  type?: string
  error?: string
  helpText?: string
  disabled?: boolean
  required?: boolean
  min?: string | number
  max?: string | number
  step?: string | number
  maxlength?: string | number
  pattern?: string
  autocomplete?: string
  /** Conservées pour les pages existantes : tous les champs sont en pilule, sans compteur */
  pill?: boolean
  showCharCount?: boolean
}>(), { modelValue: '', type: 'text', autocomplete: 'off' })

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const control = ref<HTMLInputElement | null>(null)
defineExpose({ control })
</script>
