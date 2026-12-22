<template>
  <component
    :is="modelValue === undefined ? 'nav' : 'div'"
    class="max-w-full gap-1 p-1 mb-[21px] rounded-full bg-gray-100 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    :class="fill ? 'flex w-full sm:inline-flex sm:w-auto' : 'inline-flex'"
    :aria-label="label"
  >
    <component
      :is="tab.to ? NuxtLink : 'button'"
      v-for="tab in tabs"
      :key="tab.to || tab.value"
      v-bind="tab.to ? { to: tab.to } : { type: 'button', 'aria-pressed': isActive(tab) }"
      class="inline-flex items-center justify-center rounded-full font-bold whitespace-nowrap transition-colors"
      :class="[
        fill ? 'flex-1 flex-col h-[52px] px-1 text-xs sm:flex-none sm:flex-row sm:h-11 sm:px-[21px] sm:text-sm' : 'h-11 px-[21px] text-sm',
        isActive(tab) ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-200'
      ]"
      @click="!tab.to && emit('update:modelValue', tab.value!)"
    >
      {{ tab.name }}<span v-if="tab.count !== undefined"><span :class="fill && 'hidden sm:inline'">&nbsp;· </span>{{ tab.count }}</span>
    </component>
  </component>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'

interface Tab {
  name: string
  /** Onglet de navigation */
  to?: string
  /** Onglet de filtre, avec v-model */
  value?: string
  count?: number
}

const props = defineProps<{ tabs: Tab[], modelValue?: string, label?: string, /** Tous les onglets visibles d'un coup sur téléphone */ fill?: boolean }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const route = useRoute()
const isActive = (tab: Tab) => tab.to ? route.path.replace(/\/$/, '') === tab.to : props.modelValue === tab.value
</script>
