<template>
  <div :class="$attrs.class">
    <div class="ff" :class="{ 'has-error': error }">
      <select
        v-if="options"
        :id="id"
        ref="control"
        v-model="model"
        class="ff-input"
        :required="required"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
      >
        <option v-for="option in options" :key="String(option.value)" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
      </select>
      <input
        v-else
        :id="id"
        ref="control"
        v-model="model"
        v-bind="inputAttrs"
        :type="inputType"
        placeholder=" "
        class="ff-input"
        :class="{ 'has-trailing': type === 'password' }"
        :required="required"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
      />
      <label :for="id" class="ff-label">{{ label }}</label>
      <button
        v-if="type === 'password'"
        type="button"
        :aria-label="visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'"
        class="ff-trailing w-10 h-10 rounded-full flex items-center justify-center text-gray-700 hover:bg-white"
        @click="visible = !visible"
      >
        <component :is="visible ? EyeOff : Eye" class="w-5 h-5" />
      </button>
      <p v-if="error" :id="`${id}-error`" class="ff-help">{{ error }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, useAttrs } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  id: string
  label: string
  type?: string
  error?: string
  required?: boolean
  /** Présent : liste déroulante au lieu d'un champ */
  options?: { value: any, label: string, disabled?: boolean }[]
}>(), { type: 'text' })

const model = defineModel<any>()
// La classe donnée par la page va sur le conteneur, le reste sur le champ
const attrs = useAttrs()
const inputAttrs = computed(() => ({ ...attrs, class: undefined }))
const control = ref<HTMLInputElement | HTMLSelectElement | null>(null)
const visible = ref(false)
const inputType = computed(() => props.type === 'password' && visible.value ? 'text' : props.type)

defineExpose({ control })
</script>
