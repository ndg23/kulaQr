<template>
  <PageSheet :open="!!confirmRequest" :title="confirmRequest?.title || ''" @close="answerConfirm(false)">
    <p v-if="confirmRequest?.text" class="text-[17px] text-gray-600">{{ confirmRequest.text }}</p>
    <template #foot>
      <button type="button" class="sheet-btn" @click="answerConfirm(false)">Retour</button>
      <button type="button" class="sheet-btn sheet-btn-danger" @click="answerConfirm(true)">{{ confirmRequest?.action }}</button>
    </template>
  </PageSheet>
</template>

<script setup lang="ts">
import PageSheet from '~/components/page/Sheet.vue'
import { answerConfirm, confirmRequest } from '~/composables/useConfirm'
</script>
